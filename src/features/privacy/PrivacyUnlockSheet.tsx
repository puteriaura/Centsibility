import * as React from "react";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { NumericKeypad, PIN_KEYPAD_KEYS } from "@/components/ui/numeric-keypad";
import { AppIcon } from "@/components/ui/app-icon";
import { sfx } from "@/lib/sounds";
import { useLang } from "@/lib/theme";
import { edgeKidUnlock, edgeParentVerifyPin } from "@/lib/edge";
import { getKidSession } from "@/lib/kid-session";
import { usePinStatus } from "@/hooks/use-pin-status";

export interface PrivacyUnlockSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  mode?: "kid" | "parent";
  title?: string;
  description?: string;
}

export function PrivacyUnlockSheet({
  isOpen,
  onClose,
  onSuccess,
  mode = "kid",
  title,
  description,
}: PrivacyUnlockSheetProps) {
  const [lang] = useLang();
  const isMs = lang === "ms";
  const [pin, setPin] = React.useState("");
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [shake, setShake] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const attemptStatus = usePinStatus(mode, isOpen);

  React.useEffect(() => {
    if (isOpen) {
      setPin("");
      setErrorMsg(null);
      setShake(false);
      setBusy(false);
    }
  }, [isOpen]);

  const triggerError = React.useCallback((message: string) => {
    setErrorMsg(message);
    setShake(true);
    window.setTimeout(() => setShake(false), 320);
    sfx.error();
    setPin("");
  }, []);

  const handleKeyPress = React.useCallback(async (key: string) => {
    if (busy || attemptStatus.locked) return;
    setErrorMsg(null);

    if (key === "delete" || key === "⌫") {
      setPin((prev) => prev.slice(0, -1));
      return;
    }

    if (!/^\d$/.test(key)) return;

    if (pin.length < 6) {
      const nextPin = pin + key;
      setPin(nextPin);

      if (nextPin.length === 6) {
        setBusy(true);
        try {
          if (mode === "kid") {
            const session = getKidSession();
            if (!session?.code) {
              triggerError(isMs ? "Sesi tamat. Sila log masuk semula." : "Session missing. Please log in again.");
              return;
            }

            const res = await edgeKidUnlock({
              code: session.code,
              pin: nextPin,
            });
            if (res.ok) {
              sfx.success();
              onSuccess();
              onClose();
            } else {
              triggerError(isMs ? "Pengesahan PIN gagal." : "PIN verification failed");
            }
          } else {
            const res = await edgeParentVerifyPin({ pin: nextPin });
            if (res.valid) {
              sfx.success();
              onSuccess();
              onClose();
            } else {
              triggerError(isMs ? "PIN itu tidak tepat." : "That PIN isn't right.");
            }
          }
        } catch (err: unknown) {
          const msg =
            err instanceof Error ? err.message : (isMs ? "Pengesahan PIN gagal." : "PIN verification failed");
          triggerError(msg.replace(/\s*\d+ (?:tries|try|attempts?) (?:left|remaining)\.?/gi, ""));
        } finally {
          setBusy(false);
        }
      }
    }
  }, [busy, attemptStatus.locked, pin, mode, isMs, onSuccess, onClose, triggerError]);

  React.useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (busy || attemptStatus.locked) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = (document.activeElement as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (/^\d$/.test(e.key)) {
        e.preventDefault();
        void handleKeyPress(e.key);
      } else if (e.key === "Backspace") {
        e.preventDefault();
        void handleKeyPress("delete");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, busy, attemptStatus.locked, handleKeyPress]);

  const badgeLabel =
    mode === "parent"
      ? (isMs ? "PIN Ibu Bapa" : "Parent PIN")
      : (isMs ? "PIN Anak" : "Young saver PIN");

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={onClose}
      title={
        title ??
        (mode === "parent"
          ? (isMs ? "Masukkan PIN ibu bapa" : "Enter parent PIN")
          : (isMs ? "Masukkan PIN untuk lihat wang anda" : "Enter your PIN to see your money"))
      }
      description={
        description ??
        (mode === "parent"
          ? (isMs ? "Sahkan PIN anda untuk meneruskan." : "Confirm your PIN to proceed.")
          : (isMs ? "Pastikan baki dan jumlah anda kekal peribadi." : "Keep your balance and figures private."))
      }
    >
      <div className="pin-sheet space-y-3">
        <div className="auth-pin-badge mb-0 mt-1">
          <AppIcon name="lock" size={14} aria-hidden="true" />
          <span>{badgeLabel}</span>
        </div>

        {/* 6 tactile PIN boxes */}
        <div
          className={`auth-pin-boxes${shake ? " pin-dots--shake" : ""}`}
          role="status"
          aria-label={isMs ? `${pin.length} daripada 6 digit dimasukkan` : `${pin.length} of 6 digits entered`}
        >
          {Array.from({ length: 6 }).map((_, i) => {
            const filled = i < pin.length;
            const active = i === pin.length && !busy && !attemptStatus.locked;
            return (
              <span
                key={i}
                className={`pin-box${filled ? " is-filled pin-dot--filled" : ""}${active ? " is-active" : ""}`}
                aria-hidden="true"
              >
                {filled ? "●" : ""}
              </span>
            );
          })}
        </div>

        {errorMsg && (
          <p
            className="m-0 rounded-full bg-[var(--error-bg)] px-3.5 py-1.5 text-xs font-semibold text-[var(--error-text)] text-center max-w-xs"
            role="alert"
          >
            {errorMsg}
          </p>
        )}

        <p role="status" className="m-0 text-xs font-medium text-[var(--text-secondary)] text-center">
          {attemptStatus.message}
        </p>

        <div className="w-full max-w-[300px] mx-auto">
          <NumericKeypad
            variant="pin"
            keys={PIN_KEYPAD_KEYS}
            disabled={busy || attemptStatus.locked}
            onKeyPress={handleKeyPress}
            className="auth-pin-keypad"
          />
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-2 inline-flex min-h-[44px] items-center justify-center rounded-full border border-[var(--line-strong)] bg-[var(--surface)] px-6 text-sm font-semibold text-[var(--action-text)] shadow-[0_2px_0_var(--edge)] hover:bg-[var(--surface-hover)]"
        >
          {isMs ? "Batal" : "Cancel"}
        </button>
      </div>
    </BottomSheet>
  );
}
