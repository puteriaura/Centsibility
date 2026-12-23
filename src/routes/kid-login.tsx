import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useRef, useState } from "react";
import {
  edgeKidLogin,
  edgeKidVerifyAccessCode,
  edgeKidSetInitialPin,
} from "@/lib/edge";
import { setKidSession } from "@/lib/kid-session";
import { markJustUnlocked } from "@/features/privacy";
import { adminBypassKid, ADMIN_BYPASS } from "@/lib/admin-bypass";
import { useLang } from "@/lib/theme";
import { getAuthCopy } from "@/lib/i18n";
import { AuthBrandPanel } from "@/features/auth/AuthBrandPanel";
import { AppIcon } from "@/components/ui/app-icon";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/kid-login")({
  head: () => ({ meta: [{ title: "Kid Login | Centsibility" }] }),
  component: KidLogin,
});

function KidLogin() {
  const nav = useNavigate();
  const [lang, setLang] = useLang();
  const copy = getAuthCopy(lang);
  const [step, setStep] = useState<"login" | "code" | "create_pin">("login");
  const [username, setUsername] = useState("");
  const [pin, setPin] = useState("");
  const [quickCode, setQuickCode] = useState("");
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);

  const [codeVerifiedKid, setCodeVerifiedKid] = useState<{
    kidId: string;
    username: string | null;
    needsUsername?: boolean;
    name: string;
    needsBirthday?: boolean;
  } | null>(null);
  const [newUsername, setNewUsername] = useState("");
  const [comfortName, setComfortName] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [newPin, setNewPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");

  const handleLogin = async (e?: React.FormEvent, pinToUse?: string) => {
    e?.preventDefault();
    if (busyRef.current) return;
    const cleanUsername = username.trim().replace(/^@+/, "").toLowerCase();
    const cleanPin = (pinToUse ?? pin).trim();
    if (!cleanUsername) {
      toast.error("Please enter your username first");
      return;
    }
    if (cleanPin.length !== 6) return;

    busyRef.current = true;
    setBusy(true);
    try {
      const res = await edgeKidLogin({ username: cleanUsername, pin: cleanPin });
      setKidSession({ kidId: res.kidId, code: res.code || "", name: res.name });
      markJustUnlocked();
      nav({ to: "/kid" });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Invalid username or PIN";
      toast.error(msg);
      setPin("");
      if (msg.toLowerCase().includes("access code")) {
        setStep("code");
      }
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busyRef.current) return;
    const cleanCode = quickCode.trim().toUpperCase();
    if (!cleanCode) return;
    busyRef.current = true;
    setBusy(true);
    try {
      const res = await edgeKidVerifyAccessCode({ loginCode: cleanCode });
      setCodeVerifiedKid(res);
      setComfortName(res.name);
      setNewUsername(res.username ?? "");
      if (res.username) {
        setUsername(res.username);
      }
      setStep("create_pin");
      toast.success("Code verified. Set your PIN.");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Invalid or expired access code.");
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  };

  const handleCreatePin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!codeVerifiedKid || busyRef.current) return;
    const needsUsername = !codeVerifiedKid.username;
    const cleanNewUsername = newUsername.trim().replace(/^@+/, "").toLowerCase();
    if (needsUsername && !/^[a-z0-9._-]{3,24}$/.test(cleanNewUsername)) {
      toast.error(copy.usernameHint);
      return;
    }
    if (codeVerifiedKid.needsBirthday && !birthDate) {
      toast.error("Please enter your birthday so we can find your quests!");
      return;
    }
    if (newPin.length !== 6 || !/^\d{6}$/.test(newPin)) {
      toast.error("Your secret PIN must be exactly 6 numbers");
      return;
    }
    if (newPin !== confirmPin) {
      toast.error("PINs do not match. Please re-enter.");
      return;
    }
    busyRef.current = true;
    setBusy(true);
    try {
      const cleanCode = quickCode.trim().toUpperCase();
      const res = await edgeKidSetInitialPin({
        loginCode: cleanCode,
        pin: newPin,
        username: needsUsername ? cleanNewUsername : undefined,
        comfortName: comfortName.trim() || undefined,
        birthDate: birthDate || undefined,
      });
      setKidSession({ kidId: res.kidId, code: res.code || "", name: res.name });
      markJustUnlocked();
      const savedUsername = res.username || (needsUsername ? cleanNewUsername : codeVerifiedKid.username);
      toast.success(
        savedUsername
          ? `All set, ${res.name}! Sign in next time with "${savedUsername}" and your new PIN.`
          : `All set, ${res.name}! Your 6-digit PIN is active.`,
      );
      nav({ to: "/kid" });
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to activate PIN. Please try again.");
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  };

  return (
    <div className="auth-shell">
      <AuthBrandPanel lang={lang} />

      <main className="auth-main">
        <header className="auth-topbar">
          <Link to="/" className="auth-brand">
            <img src="/icons/centsibility-app.svg" alt="" width={34} height={34} />
            <span>Centsibility</span>
          </Link>
          <div className="auth-lang-toggle" role="group" aria-label="Language">
            <button
              type="button"
              aria-pressed={lang === "en"}
              onClick={() => setLang("en")}
            >
              EN
            </button>
            <button
              type="button"
              aria-pressed={lang === "ms"}
              onClick={() => setLang("ms")}
            >
              BM
            </button>
          </div>
        </header>

        <section className="auth-panel">
          <div className="auth-mobile-emblem" aria-hidden="true">
            <span className="auth-mobile-emblem__ring">
              <img src="/icons/centsibility-app.svg" alt="" width={38} height={38} />
            </span>
          </div>

          <nav className="auth-role-switch" aria-label="Account type">
            <Link to="/login">
              {copy.parentRole}
            </Link>
            <Link to="/kid-login" aria-current="page">
              {copy.kidRole}
            </Link>
          </nav>

          {step === "login" && (
            <>
              <div className="mb-6">
                <h1 className="m-0 font-display text-[28px] font-extrabold leading-tight tracking-tight text-[var(--ink)]">
                  {copy.kidHeading}
                </h1>
                <p className="m-0 mt-1.5 text-[15px] leading-relaxed text-[var(--text-2)]">
                  {copy.kidSub}
                </p>
              </div>

              <form onSubmit={handleLogin} className="flex flex-col gap-4">
                <div>
                  <label htmlFor="kid-username" className="mb-1.5 block text-sm font-semibold text-[var(--text)]">
                    {copy.usernameLabel}
                  </label>
                  <Input
                    id="kid-username"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder={copy.usernamePlaceholder}
                    autoComplete="username"
                  />
                </div>
                <div>
                  <label htmlFor="kid-pin" className="mb-1.5 block text-sm font-semibold text-[var(--text)]">
                    {copy.pinLabel}
                  </label>
                  <Input
                    id="kid-pin"
                    required
                    type="password"
                    inputMode="numeric"
                    pattern="\d{6}"
                    maxLength={6}
                    disabled={busy}
                    value={pin}
                    onChange={(e) => {
                      if (busy) return;
                      const next = e.target.value.replace(/\D/g, "").slice(0, 6);
                      setPin(next);
                      if (next.length === 6 && username.trim()) {
                        void handleLogin(undefined, next);
                      }
                    }}
                    placeholder="••••••"
                    autoComplete="current-password"
                    className="tracking-[0.35em] text-center font-bold"
                  />
                </div>

                <Button type="submit" variant="primary" size="lg" disabled={busy} className="mt-1 w-full">
                  {busy ? copy.checking : copy.kidSignIn}
                </Button>
              </form>

              <button
                type="button"
                onClick={() => {
                  setStep("code");
                  setCodeVerifiedKid(null);
                }}
                className="auth-helper-btn mt-4"
              >
                <span className="auth-helper-btn__icon" aria-hidden="true">
                  <AppIcon name="key" size={16} />
                </span>
                <span>{copy.forgotOrFirst}</span>
              </button>
            </>
          )}

          {step === "code" && (
            <>
              <div className="mb-6">
                <h1 className="m-0 font-display text-[28px] font-extrabold leading-tight tracking-tight text-[var(--ink)]">
                  {copy.codeHeading}
                </h1>
                <p className="m-0 mt-1.5 text-[15px] leading-relaxed text-[var(--text-2)]">
                  {copy.codeSub}
                </p>
              </div>

              <form onSubmit={handleVerifyCode} className="flex flex-col gap-4">
                <div>
                  <label htmlFor="kid-code" className="mb-1.5 block text-sm font-semibold text-[var(--text)]">
                    {copy.codeLabel}
                  </label>
                  <Input
                    id="kid-code"
                    required
                    value={quickCode}
                    onChange={(e) => setQuickCode(e.target.value.toUpperCase())}
                    placeholder="ABC123"
                    autoCapitalize="characters"
                    autoCorrect="off"
                    spellCheck={false}
                    className="text-center font-bold tracking-[0.2em] uppercase"
                  />
                </div>
                <Button type="submit" variant="primary" size="lg" disabled={busy} className="w-full">
                  {busy ? copy.checking : copy.continueBtn}
                </Button>
              </form>

              <button
                type="button"
                onClick={() => setStep("login")}
                className="auth-helper-btn mt-4"
              >
                <span className="auth-helper-btn__icon" aria-hidden="true">
                  <AppIcon name="back" size={16} />
                </span>
                <span>{copy.backToPin}</span>
              </button>
            </>
          )}

          {step === "create_pin" && codeVerifiedKid && (
            <>
              <div className="mb-6">
                <h1 className="m-0 font-display text-[28px] font-extrabold leading-tight tracking-tight text-[var(--ink)]">
                  {copy.createPinHeading}
                </h1>
                <p className="m-0 mt-1.5 text-[15px] leading-relaxed text-[var(--text-2)]">
                  {copy.createPinSub}
                </p>
              </div>

              <form onSubmit={handleCreatePin} className="flex flex-col gap-4">
                {codeVerifiedKid.username ? (
                  <div className="rounded-xl border border-[var(--line)] bg-[var(--surface-subtle)] p-3.5">
                    <span className="block text-xs font-semibold text-[var(--text-2)]">
                      {copy.yourUsernameLabel}
                    </span>
                    <strong className="mt-0.5 block font-mono text-base font-bold text-[var(--ink)]">
                      {codeVerifiedKid.username}
                    </strong>
                    <span className="mt-1 block text-xs text-[var(--text-2)]">
                      {copy.yourUsernameHint}
                    </span>
                  </div>
                ) : (
                  <div>
                    <label htmlFor="kid-new-username" className="mb-1.5 block text-sm font-semibold text-[var(--text)]">
                      {copy.chooseUsernameLabel}
                    </label>
                    <Input
                      id="kid-new-username"
                      autoCapitalize="none"
                      autoCorrect="off"
                      spellCheck={false}
                      required
                      maxLength={24}
                      value={newUsername}
                      onChange={(e) =>
                        setNewUsername(e.target.value.toLowerCase().replace(/[^a-z0-9._-]/g, ""))
                      }
                      placeholder={copy.usernamePlaceholder}
                      autoComplete="username"
                      helperText={copy.usernameHint}
                    />
                  </div>
                )}
                <div>
                  <label htmlFor="kid-comfort-name" className="mb-1.5 block text-sm font-semibold text-[var(--text)]">
                    {copy.nicknameLabel}
                  </label>
                  <Input
                    id="kid-comfort-name"
                    value={comfortName}
                    onChange={(e) => setComfortName(e.target.value)}
                    placeholder={copy.nicknamePlaceholder}
                  />
                </div>
                {codeVerifiedKid.needsBirthday && (
                  <div>
                    <label htmlFor="kid-birthday" className="mb-1.5 block text-sm font-semibold text-[var(--text)]">
                      {copy.birthdayLabel}
                    </label>
                    <Input
                      id="kid-birthday"
                      type="date"
                      required
                      value={birthDate}
                      onChange={(e) => setBirthDate(e.target.value)}
                    />
                  </div>
                )}
                <div>
                  <label htmlFor="kid-new-pin" className="mb-1.5 block text-sm font-semibold text-[var(--text)]">
                    {copy.newPinLabel}
                  </label>
                  <Input
                    id="kid-new-pin"
                    required
                    type="password"
                    inputMode="numeric"
                    pattern="\d{6}"
                    maxLength={6}
                    value={newPin}
                    onChange={(e) => setNewPin(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    placeholder="••••••"
                    className="tracking-[0.35em] text-center font-bold"
                  />
                </div>
                <div>
                  <label htmlFor="kid-confirm-pin" className="mb-1.5 block text-sm font-semibold text-[var(--text)]">
                    {copy.confirmPinLabel}
                  </label>
                  <Input
                    id="kid-confirm-pin"
                    required
                    type="password"
                    inputMode="numeric"
                    pattern="\d{6}"
                    maxLength={6}
                    value={confirmPin}
                    onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    placeholder="••••••"
                    className="tracking-[0.35em] text-center font-bold"
                  />
                </div>
                <Button type="submit" variant="primary" size="lg" disabled={busy} className="w-full">
                  {busy ? copy.checking : copy.savePinBtn}
                </Button>
              </form>
            </>
          )}

          <p className="m-0 pt-3 text-center">
            <Link
              to="/privacy"
              className="inline-flex min-h-[44px] items-center text-sm font-medium text-[var(--text-2)] underline underline-offset-4 hover:text-[var(--ink)]"
            >
              {copy.privacy}
            </Link>
          </p>

          {import.meta.env.DEV && (
            <div className="mt-8 rounded-2xl border border-dashed border-[var(--line-strong)] bg-[var(--surface-subtle)] p-4">
              <Button
                type="button"
                variant="outline"
                disabled={busy}
                onClick={async () => {
                  setBusy(true);
                  try {
                    const name = await adminBypassKid();
                    toast.success(`Signed in as ${name} (demo mode)`);
                    nav({ to: "/kid" });
                  } catch (err: unknown) {
                    toast.error(err instanceof Error ? err.message : "Demo bypass failed");
                  } finally {
                    setBusy(false);
                  }
                }}
                className="w-full"
              >
                <AppIcon name="shield" size={16} />
                <span>Dev Mode: Demo Kid</span>
              </Button>
              <p className="m-0 mt-2 text-center text-xs text-[var(--text-2)]">
                {ADMIN_BYPASS.kid.username
                  ? `Logs in as ${ADMIN_BYPASS.kid.username}`
                  : "Demo kid: Aiman"}
              </p>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
