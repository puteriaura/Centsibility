// PIN and onboarding screens centre on the keypad by convention (AEON's PIN screen does too).
// avoid-ai-design-ignore-file: L1, SD4w
import { createFileRoute, Navigate, Outlet } from "@tanstack/react-router";
import { useEffect, useState, useCallback } from "react";
import {
  edgeParentGetPin,
  edgeParentSetPin,
  edgeParentVerifyPin,
  edgeParentGetProfile,
  edgeParentStartPinRecovery,
  edgeParentCheckPinRecovery,
  edgeParentCompletePinRecovery,
  saveParentPinRecovery,
  getParentPinRecovery,
  clearParentPinRecovery,
} from "@/lib/edge";
import { Modal } from "@/components/ui/modal";
import { useAuth } from "@/providers/auth";
import { AppShell } from "@/components/AppShell";
import { PrivacyProvider, markJustUnlocked } from "@/features/privacy";
import { PennyProvider } from "@/features/penny";
import { toast } from "sonner";
import { sfx } from "@/lib/sounds";
import { supabase } from "@/integrations/supabase/client";
import { NumericKeypad, PIN_KEYPAD_KEYS } from "@/components/ui/numeric-keypad";
import { AppIcon } from "@/components/ui/app-icon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { endParentUnlock, isParentBypassed } from "@/lib/admin-bypass";
import { usePinStatus } from "@/hooks/use-pin-status";
import { useLang } from "@/lib/theme";
import { getParentPinCopy } from "@/lib/i18n";
import { AuthBrandPanel } from "@/features/auth/AuthBrandPanel";

export const Route = createFileRoute("/parent")({
  component: ParentLayout,
});

// ---------------------------------------------------------------------------
// Helpers (outside component so they're stable references)
// ---------------------------------------------------------------------------

/** Sign out + redirect — returns a never-resolving promise so callers can
 *  `return await ejectUser(…)` and TypeScript knows nothing runs after it. */
async function ejectUser(message: string, to = "/kid-login"): Promise<never> {
  endParentUnlock();
  await supabase.auth.signOut();
  toast.error(message);
  window.location.href = to;
  // Never resolves — the page navigates away
  return new Promise(() => {});
}

const SESSION_DURATION_MS = 30 * 60 * 1000; // 30 minutes

export function ParentLoadingState() {
  return (
    <div className="min-h-[100dvh] w-full flex flex-col items-center justify-center p-6 text-center bg-[var(--canvas)]">
      <div className="inline-block h-8 w-8 animate-spin rounded-full border-3 border-[var(--primary)] border-t-transparent mb-3" />
      <p className="text-sm font-medium text-[var(--ink-muted)]">Loading…</p>
    </div>
  );
}

function ParentLayout() {
  const { user, loading: authLoading } = useAuth();
  const [lang, setLang] = useLang();
  const pinCopy = getParentPinCopy(lang);

  // --- UI state ---
  const [initialising, setInitialising] = useState(true);
  const [pinVerified, setPinVerified] = useState(false);
  const [isSettingPin, setIsSettingPin] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [pinProcessing, setPinProcessing] = useState(false);
  const attemptStatus = usePinStatus("parent", Boolean(user) && !initialising && !pinVerified && !isSettingPin);
  const [onboardingStep, setOnboardingStep] = useState<1 | 2 | 3>(1);
  const [comfortNameInput, setComfortNameInput] = useState(() => {
    const meta = (user?.user_metadata as any);
    return meta?.comfort_name || meta?.name || "";
  });
  const [showForgotPinModal, setShowForgotPinModal] = useState(false);
  const [startingRecovery, setStartingRecovery] = useState(false);
  const [recoveryMode, setRecoveryMode] = useState(false);
  const [recoveryStep, setRecoveryStep] = useState<"enter" | "confirm">("enter");
  const [recoveryFirstPin, setRecoveryFirstPin] = useState("");
  const [recoveryToken, setRecoveryToken] = useState<string | null>(null);

  // -----------------------------------------------------------------------
  // Listen for server-side 403 PIN required events
  // -----------------------------------------------------------------------
  useEffect(() => {
    const handlePinRequired = () => {
      endParentUnlock();
      setPinVerified(false);
      setPinInput("");
      toast.error("Enter your PIN to continue");
    };

    window.addEventListener("centsibility:pin-required", handlePinRequired);
    return () => {
      window.removeEventListener("centsibility:pin-required", handlePinRequired);
    };
  }, []);

  // -----------------------------------------------------------------------
  // 1️⃣  INIT — runs once when auth settles
  //     Order: role check → session check → PIN existence check
  // -----------------------------------------------------------------------
  useEffect(() => {
    if (authLoading) return; // wait for auth to resolve

    let cancelled = false; // guard against unmount during async work

    (async () => {
      // No user at all — let child routes handle it
      if (!user) {
        setInitialising(false);
        return;
      }

      // ------ STEP 1: Verify profile exists ------
      if (!isParentBypassed()) {
        try {
          const profile = await edgeParentGetProfile();
          if (cancelled) return;

          if (!profile) {
            return await ejectUser("Profile not found.");
          }
        } catch {
          return await ejectUser("Unable to verify your profile.");
        }
      }

      // ------ STEP 2: Valid session? Skip PIN entirely ------
      const validUntil = sessionStorage.getItem("parentSessionValidUntil");
      if (validUntil && Number(validUntil) > Date.now()) {
        if (!cancelled) {
          setPinVerified(true);
          setInitialising(false);
        }
        return;
      }

      // ------ STEP 3: Does a PIN already exist? ------
      try {
        const { hasPin } = await edgeParentGetPin();
        if (cancelled) return;

        if (hasPin) {
          // PIN exists — check if returning from fresh Google OAuth recovery
          const storedRecovery = getParentPinRecovery();
          if (storedRecovery) {
            try {
              const check = await edgeParentCheckPinRecovery({ recoveryToken: storedRecovery.token });
              if (cancelled) return;
              if (check.valid) {
                setRecoveryToken(storedRecovery.token);
                setRecoveryMode(true);
                setRecoveryStep("enter");
                setRecoveryFirstPin("");
                setPinInput("");
                setIsSettingPin(false);
              } else {
                clearParentPinRecovery();
                toast.error(check.error || pinCopy.recoveryExpired);
                setIsSettingPin(false);
              }
            } catch {
              clearParentPinRecovery();
              toast.error(pinCopy.recoveryExpired);
              setIsSettingPin(false);
            }
          } else {
            // PIN exists → user must enter it
            setIsSettingPin(false);
          }
        } else {
          clearParentPinRecovery();
          // No PIN yet — allow setting unconditionally
          setIsSettingPin(true);
        }
      } catch {
        return await ejectUser("Failed to load PIN status.", "/login");
      }

      if (!cancelled) setInitialising(false);
    })();

    return () => {
      cancelled = true;
    };
  }, [user, authLoading]);

  const handleStartForgotPin = useCallback(async () => {
    if (startingRecovery) return;
    setStartingRecovery(true);
    const wasBypassed = isParentBypassed();
    try {
      const res = await edgeParentStartPinRecovery();
      saveParentPinRecovery(res.recoveryToken, res.expiresAt);
      setShowForgotPinModal(false);
      endParentUnlock();
      await supabase.auth.signOut();
      if (wasBypassed) {
        window.location.href = "/login";
        return;
      }
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/login`,
          queryParams: { prompt: "select_account" },
        },
      });
      if (error) {
        clearParentPinRecovery();
        toast.error(error.message);
        setStartingRecovery(false);
      }
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Could not start PIN recovery.");
      setStartingRecovery(false);
    }
  }, [startingRecovery]);

  // -----------------------------------------------------------------------
  // 2️⃣  Keypad
  // -----------------------------------------------------------------------
  const submitPin = useCallback(async (overridePin?: string) => {
    const pinToUse = overridePin ?? pinInput;
    if (pinToUse.length !== 6 || pinProcessing) {
      return;
    }

    if (recoveryMode) {
      if (recoveryStep === "enter") {
        setRecoveryFirstPin(pinToUse);
        setPinInput("");
        setRecoveryStep("confirm");
        sfx.pop();
        return;
      }
      if (pinToUse !== recoveryFirstPin) {
        toast.error(pinCopy.recoveryMismatch);
        sfx.error();
        setPinInput("");
        return;
      }
      if (!recoveryToken) {
        clearParentPinRecovery();
        setRecoveryMode(false);
        toast.error(pinCopy.recoveryExpired);
        setPinInput("");
        return;
      }
      setPinProcessing(true);
      try {
        const res = await edgeParentCompletePinRecovery({
          pin: pinToUse,
          recoveryToken,
        });
        clearParentPinRecovery();
        setRecoveryToken(null);
        setRecoveryFirstPin("");
        setRecoveryMode(false);
        const expiry = res.pinSessionExpiresAt
          ? new Date(res.pinSessionExpiresAt).getTime()
          : Date.now() + SESSION_DURATION_MS;
        sessionStorage.setItem("parentSessionValidUntil", String(expiry));
        markJustUnlocked();
        sfx.success();
        toast.success(pinCopy.recoverySaved);
        setPinVerified(true);
      } catch (e: any) {
        const msg = e?.message ?? "PIN recovery failed";
        toast.error(msg);
        sfx.error();
        setPinInput("");
        if (/expired|used|invalid recovery|different account|fresh google/i.test(msg)) {
          clearParentPinRecovery();
          setRecoveryToken(null);
          setRecoveryFirstPin("");
          setRecoveryMode(false);
        }
      } finally {
        setPinProcessing(false);
      }
      return;
    }

    setPinProcessing(true);

    try {
      if (isSettingPin) {
        // ---- SET new PIN ----
        const res = await edgeParentSetPin({ pin: pinToUse });

        if (comfortNameInput.trim()) {
          try {
            await supabase.auth.updateUser({
              data: { comfort_name: comfortNameInput.trim() },
            });
          } catch {
            // Non-critical if user metadata fails
          }
        }

        const expiry = res.pinSessionExpiresAt
          ? new Date(res.pinSessionExpiresAt).getTime()
          : Date.now() + SESSION_DURATION_MS;
        sessionStorage.setItem("parentSessionValidUntil", String(expiry));
        markJustUnlocked();
        sfx.success();
        setOnboardingStep(3);
      } else {
        // ---- VERIFY existing PIN ----
        const res = await edgeParentVerifyPin({ pin: pinToUse });

        if (res.valid) {
          setPinVerified(true);
          const expiry = res.pinSessionExpiresAt
            ? new Date(res.pinSessionExpiresAt).getTime()
            : Date.now() + SESSION_DURATION_MS;
          sessionStorage.setItem("parentSessionValidUntil", String(expiry));
          markJustUnlocked();
          sfx.success();
        } else {
          const attemptsMsg = res.attemptsLeft !== undefined
            ? `Incorrect PIN. ${res.attemptsLeft} attempt${res.attemptsLeft === 1 ? "" : "s"} left`
            : "Incorrect PIN";
          toast.error(attemptsMsg);
          sfx.error();
          setPinInput("");
        }
      }
    } catch (e: any) {
      toast.error(e?.message ?? "PIN operation failed");
      sfx.error();
      setPinInput("");
    } finally {
      setPinProcessing(false);
    }
  }, [
    pinInput,
    pinProcessing,
    recoveryMode,
    recoveryStep,
    recoveryFirstPin,
    recoveryToken,
    isSettingPin,
    comfortNameInput,
    pinCopy.recoveryMismatch,
    pinCopy.recoveryExpired,
    pinCopy.recoverySaved,
  ]);

  // -----------------------------------------------------------------------
  // 2️⃣  Keypad
  // -----------------------------------------------------------------------
  const handleKeyPress = useCallback((key: string) => {
    if (pinProcessing) return;

    if (key === "⌫" || key === "delete") {
      setPinInput((p) => p.slice(0, -1));
      return;
    }

    if (pinInput.length >= 6) return;
    if (key !== "00" && !/^\d$/.test(key)) return;
    const next = (pinInput + key).slice(0, 6);
    setPinInput(next);
    // Event handlers are not replayed as functional state updaters are.
    if (next.length === 6) void submitPin(next);
  }, [pinInput, pinProcessing, submitPin]);

  // Allow physical keyboard entry (0-9, Backspace) on desktop PIN gate & onboarding step 2
  const pinEntryVisible =
    !authLoading &&
    !initialising &&
    Boolean(user) &&
    !pinVerified &&
    (!isSettingPin || onboardingStep === 2);

  useEffect(() => {
    if (!pinEntryVisible) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (!recoveryMode && attemptStatus.locked) return;
      if (showForgotPinModal) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = (document.activeElement as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (/^\d$/.test(e.key)) {
        e.preventDefault();
        handleKeyPress(e.key);
      } else if (e.key === "Backspace") {
        e.preventDefault();
        handleKeyPress("delete");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [pinEntryVisible, recoveryMode, attemptStatus.locked, showForgotPinModal, handleKeyPress]);

  // -----------------------------------------------------------------------
  // 4️⃣  Render
  // -----------------------------------------------------------------------

  // Loading state
  if (authLoading || initialising) {
    return <ParentLoadingState />;
  }

  // Signed out (expired session, another tab, a bookmark): child routes have no guard of their own.
  if (!user) return <Navigate to="/login" replace />;

  // PIN not yet verified: show Onboarding (if setting PIN) or PIN unlock screen
  if (!pinVerified) {
    const langToggle = (
      <div className="auth-lang-toggle" role="group" aria-label="Language">
        <button type="button" aria-pressed={lang === "en"} onClick={() => setLang("en")}>
          EN
        </button>
        <button type="button" aria-pressed={lang === "ms"} onClick={() => setLang("ms")}>
          BM
        </button>
      </div>
    );

    if (recoveryMode) {
      return (
        <div className="auth-shell">
          <AuthBrandPanel lang={lang} />
          <main className="auth-main">
            <div className="auth-pin-topbar">
              <button
                type="button"
                onClick={() => {
                  clearParentPinRecovery();
                  setRecoveryToken(null);
                  setRecoveryFirstPin("");
                  setRecoveryMode(false);
                  setPinInput("");
                }}
                className="auth-pin-icon-btn"
                aria-label={pinCopy.cancelAria}
              >
                <AppIcon name="close" size={20} />
              </button>
              {langToggle}
            </div>

            <section className="auth-pin-panel text-center">
              <div className="auth-pin-badge">
                <AppIcon name="key" size={14} />
                <span>{pinCopy.recoveryBadge}</span>
              </div>

              <h1 className="m-0 font-display text-[28px] sm:text-[32px] font-extrabold leading-tight tracking-tight text-[var(--ink)]">
                {recoveryStep === "enter" ? pinCopy.recoveryTitle : pinCopy.recoveryConfirmTitle}
              </h1>
              <p className="m-0 text-[15px] text-[var(--text-2)] mt-1.5">
                {recoveryStep === "enter" ? pinCopy.recoverySub : pinCopy.recoveryConfirmSub}
              </p>

              <div className="auth-pin-boxes">
                {Array.from({ length: 6 }).map((_, i) => {
                  const filled = i < pinInput.length;
                  const active = i === pinInput.length;
                  return (
                    <div
                      key={i}
                      className={`pin-box${filled ? " is-filled" : ""}${active ? " is-active" : ""}`}
                      aria-hidden="true"
                    >
                      {filled ? "●" : ""}
                    </div>
                  );
                })}
              </div>

              <p className="m-0 text-xs text-[var(--text-3)] hidden sm:block">
                {pinCopy.keyboardHint}
              </p>

              <NumericKeypad
                keys={PIN_KEYPAD_KEYS}
                onKeyPress={handleKeyPress}
                disabled={pinProcessing}
                variant="pin"
                className="auth-pin-keypad"
              />

              {recoveryStep === "confirm" && (
                <button
                  type="button"
                  onClick={() => {
                    setRecoveryStep("enter");
                    setRecoveryFirstPin("");
                    setPinInput("");
                  }}
                  className="mt-3 text-sm font-semibold text-[var(--action-text)] min-h-[44px] inline-flex items-center justify-center rounded-xl px-3 hover:bg-[var(--surface-subtle)]"
                >
                  {pinCopy.recoveryStartOver}
                </button>
              )}
            </section>
          </main>
        </div>
      );
    }

    if (isSettingPin) {
      return (
        <div className="auth-shell">
          <AuthBrandPanel lang={lang} />
          <main className="auth-main">
            <div className="auth-pin-topbar">
              <button
                type="button"
                onClick={() => {
                  endParentUnlock();
                  supabase.auth.signOut().then(() => {
                    window.location.href = "/login";
                  });
                }}
                className="auth-pin-icon-btn"
                aria-label={pinCopy.cancelAria}
              >
                <AppIcon name="close" size={20} />
              </button>
              {langToggle}
            </div>

            <section className="auth-pin-panel">
              {/* Top Progress Header */}
              <div className="mb-4">
                <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-2)] mb-2">
                  <span>{pinCopy.stepLabel(onboardingStep)}</span>
                  <span>
                    {onboardingStep === 1
                      ? pinCopy.stepName
                      : onboardingStep === 2
                        ? pinCopy.stepPin
                        : pinCopy.stepDone}
                  </span>
                </div>
                <div className="w-full bg-[var(--surface-subtle)] h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-[var(--action)] h-full rounded-full transition-colors duration-300"
                    style={{
                      width: onboardingStep === 1 ? "33%" : onboardingStep === 2 ? "66%" : "100%",
                    }}
                  />
                </div>
              </div>

              {/* Step 1: Comfort Name */}
              {onboardingStep === 1 && (
                <div className="py-4 space-y-4">
                  <div className="w-16 h-16 rounded-full bg-[var(--action-tint)] flex items-center justify-center mx-auto">
                    <AppIcon name="penny" size={32} color="var(--action)" />
                  </div>
                  <div className="text-center">
                    <h1 className="m-0 font-display text-2xl font-extrabold text-[var(--ink)] tracking-tight">
                      {pinCopy.onboardTitle}
                    </h1>
                    <p className="m-0 text-sm text-[var(--text-2)] mt-1.5">
                      {pinCopy.onboardSub}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <p className="text-sm font-semibold text-[var(--ink)] m-0">
                      {pinCopy.pickOrType}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {["Mama", "Papa", "Ummi", "Baba", "Abi", "Coach Dan"].map((suggestion) => (
                        <button
                          key={suggestion}
                          type="button"
                          onClick={() => {
                            setComfortNameInput(suggestion);
                            sfx.pop();
                          }}
                          aria-pressed={comfortNameInput === suggestion}
                          className={`kid-chip px-3.5 ${comfortNameInput === suggestion ? "is-active" : ""}`}
                        >
                          {suggestion}
                        </button>
                      ))}
                    </div>
                  </div>

                  <Input
                    label={pinCopy.comfortLabel}
                    value={comfortNameInput}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setComfortNameInput(e.target.value)}
                    placeholder={pinCopy.comfortPlaceholder}
                    maxLength={30}
                  />

                  <p className="m-0 text-sm text-[var(--text-2)] text-center">
                    {pinCopy.previewCall}{" "}
                    <strong className="text-[var(--ink)]">{comfortNameInput.trim() || "Parent"}</strong>
                  </p>

                  <Button
                    variant="primary"
                    disabled={!comfortNameInput.trim()}
                    onClick={() => {
                      sfx.tap();
                      setOnboardingStep(2);
                    }}
                    size="lg"
                    className="w-full mt-2"
                  >
                    {pinCopy.nextSetPin}
                  </Button>
                </div>
              )}

              {/* Step 2: 6-Digit PIN */}
              {onboardingStep === 2 && (
                <div className="py-4 text-center">
                  <div className="auth-pin-badge">
                    <AppIcon name="lock" size={14} />
                    <span>{pinCopy.badge}</span>
                  </div>
                  <h1 className="m-0 font-display text-2xl font-extrabold text-[var(--ink)] tracking-tight">
                    {pinCopy.createPinTitle}
                  </h1>
                  <p className="m-0 text-sm text-[var(--text-2)] mt-1.5">
                    {pinCopy.createPinSub}
                  </p>

                  <div className="auth-pin-boxes">
                    {Array.from({ length: 6 }).map((_, i) => {
                      const filled = i < pinInput.length;
                      const active = i === pinInput.length;
                      return (
                        <div
                          key={i}
                          className={`pin-box${filled ? " is-filled" : ""}${active ? " is-active" : ""}`}
                          aria-hidden="true"
                        >
                          {filled ? "●" : ""}
                        </div>
                      );
                    })}
                  </div>

                  <p className="m-0 text-xs text-[var(--text-3)] hidden sm:block">
                    {pinCopy.keyboardHint}
                  </p>

                  <NumericKeypad
                    keys={PIN_KEYPAD_KEYS}
                    onKeyPress={handleKeyPress}
                    disabled={pinProcessing}
                    variant="pin"
                    className="auth-pin-keypad"
                  />

                  <button
                    type="button"
                    onClick={() => setOnboardingStep(1)}
                    className="text-sm font-semibold text-[var(--action-text)] mt-4 min-h-[44px] inline-flex items-center"
                  >
                    {pinCopy.backToName}
                  </button>
                </div>
              )}

              {/* Step 3: All Set Celebration */}
              {onboardingStep === 3 && (
                <div className="py-4 space-y-5 text-center">
                  <div className="w-16 h-16 rounded-full bg-[var(--pos-bg)] flex items-center justify-center mx-auto">
                    <AppIcon name="check" size={32} color="var(--pos)" />
                  </div>
                  <div>
                    <h1 className="m-0 font-display text-2xl font-extrabold text-[var(--ink)] tracking-tight">
                      {pinCopy.allSetTitle(comfortNameInput.trim() || "Parent")}
                    </h1>
                    <p className="m-0 text-sm text-[var(--text-2)] mt-1.5">
                      {pinCopy.allSetSub}
                    </p>
                  </div>

                  <div className="p-4 bg-[var(--surface)] border border-[var(--line)] rounded-2xl text-left space-y-3 shadow-[var(--paper-shadow)]">
                    <div className="flex items-center gap-2.5 text-sm text-[var(--ink)]">
                      <AppIcon name="check" size={20} color="var(--pos)" className="shrink-0" />
                      <span><strong>6-digit PIN</strong> {pinCopy.checkPin}</span>
                    </div>
                    <div className="flex items-center gap-2.5 text-sm text-[var(--ink)]">
                      <AppIcon name="check" size={20} color="var(--pos)" className="shrink-0" />
                      <span><strong>Savings and Hibah</strong> {pinCopy.checkSavings}</span>
                    </div>
                    <div className="flex items-center gap-2.5 text-sm text-[var(--ink)]">
                      <AppIcon name="check" size={20} color="var(--pos)" className="shrink-0" />
                      <span><strong>Penny</strong> {pinCopy.checkPenny}</span>
                    </div>
                  </div>

                  <Button
                    variant="primary"
                    onClick={() => {
                      sfx.coin();
                      setPinVerified(true);
                      setIsSettingPin(false);
                      toast.success("Welcome to your dashboard!");
                    }}
                    size="lg"
                    className="w-full"
                  >
                    {pinCopy.openDashboard}
                  </Button>
                </div>
              )}
            </section>
          </main>
        </div>
      );
    }

    // Returning parent PIN unlock screen
    return (
      <div className="auth-shell">
        <AuthBrandPanel lang={lang} />
        <main className="auth-main">
          <div className="auth-pin-topbar">
            <button
              type="button"
              onClick={() => {
                endParentUnlock();
                supabase.auth.signOut().then(() => {
                  window.location.href = "/kid-login";
                });
              }}
              className="auth-pin-icon-btn"
              aria-label={pinCopy.cancelAria}
            >
              <AppIcon name="close" size={20} />
            </button>

            <div className="flex items-center gap-2">
              {langToggle}
              <button
                type="button"
                onClick={() => {
                  toast(pinCopy.helpToast);
                }}
                className="auth-pin-icon-btn"
                aria-label={pinCopy.helpAria}
              >
                <AppIcon name="messagecircle" size={20} />
              </button>
            </div>
          </div>

          <section className="auth-pin-panel text-center">
            <div className="auth-pin-badge">
              <AppIcon name="lock" size={14} />
              <span>{pinCopy.badge}</span>
            </div>

            <h1 className="m-0 font-display text-[28px] sm:text-[32px] font-extrabold leading-tight tracking-tight text-[var(--ink)]">
              {pinCopy.unlockTitle}
            </h1>
            <p className="m-0 text-[15px] text-[var(--text-2)] mt-1.5">
              {pinCopy.unlockSub}
            </p>

            <div className="auth-pin-boxes">
              {Array.from({ length: 6 }).map((_, i) => {
                const filled = i < pinInput.length;
                const active = i === pinInput.length && !attemptStatus.locked;
                return (
                  <div
                    key={i}
                    className={`pin-box${filled ? " is-filled" : ""}${active ? " is-active" : ""}`}
                    aria-hidden="true"
                  >
                    {filled ? "●" : ""}
                  </div>
                );
              })}
            </div>

            <p role="status" className="m-0 min-h-[20px] text-xs font-semibold text-[var(--text-2)]">
              {attemptStatus.message}
            </p>

            <NumericKeypad
              keys={PIN_KEYPAD_KEYS}
              onKeyPress={handleKeyPress}
              disabled={pinProcessing || attemptStatus.locked}
              variant="pin"
              className="auth-pin-keypad"
            />

            <p className="m-0 mt-3 text-xs text-[var(--text-3)] hidden sm:block">
              {pinCopy.keyboardHint}
            </p>

            <div className="mt-3 flex flex-col items-center gap-1">
              <button
                type="button"
                onClick={() => setShowForgotPinModal(true)}
                className="text-sm font-semibold text-[var(--ink)] underline underline-offset-4 min-h-[44px] inline-flex items-center justify-center rounded-xl px-4 hover:bg-[var(--surface-subtle)]"
              >
                {pinCopy.forgotPin}
              </button>
              <button
                type="button"
                onClick={() => {
                  endParentUnlock();
                  supabase.auth.signOut().then(() => {
                    window.location.href = "/login";
                  });
                }}
                className="text-sm font-semibold text-[var(--action-text)] min-h-[44px] inline-flex items-center justify-center rounded-xl px-3 hover:bg-[var(--surface-subtle)]"
              >
                <span>{pinCopy.googleInstead}</span>
              </button>
            </div>
          </section>
        </main>

        <Modal
          isOpen={showForgotPinModal}
          onClose={() => {
            if (!startingRecovery) setShowForgotPinModal(false);
          }}
          title={pinCopy.forgotTitle}
          description={pinCopy.forgotBody}
        >
          <div className="flex flex-col-reverse sm:flex-row justify-end gap-2.5 pt-2">
            <Button
              type="button"
              variant="secondary"
              disabled={startingRecovery}
              onClick={() => setShowForgotPinModal(false)}
            >
              {pinCopy.forgotCancel}
            </Button>
            <Button
              type="button"
              variant="primary"
              disabled={startingRecovery}
              loading={startingRecovery}
              onClick={() => void handleStartForgotPin()}
            >
              {startingRecovery ? pinCopy.forgotBusy : pinCopy.forgotContinue}
            </Button>
          </div>
        </Modal>
      </div>
    );
  }

  // PIN verified: render the actual parent child routes
  return (
    <PrivacyProvider mode="parent">
      <PennyProvider mode="parent">
        <AppShell mode="parent">
          <Outlet />
        </AppShell>
      </PennyProvider>
    </PrivacyProvider>
  );
}
