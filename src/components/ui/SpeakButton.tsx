import { useEffect, useId, useSyncExternalStore } from "react";
import { AppIcon } from "@/components/ui/app-icon";
import { usePrivacy } from "@/features/privacy/PrivacyContext";
import type { TtsTone } from "@/lib/edge";
import { useLang } from "@/lib/theme";
import { ttsPlayer, cleanClientTtsText } from "@/lib/tts-player";

export interface SpeakButtonProps {
  text: string;
  maskedText?: string;
  allowPublicAmounts?: boolean;
  label?: string;
  ariaLabel?: string;
  tone?: TtsTone;
  compact?: boolean;
  stopPropagation?: boolean;
  className?: string;
  onPlayStateChange?: (active: boolean) => void;
}

export function SpeakButton({
  text,
  maskedText,
  allowPublicAmounts = false,
  label,
  ariaLabel,
  tone = "explanation",
  compact = false,
  stopPropagation = false,
  className = "",
  onPlayStateChange,
}: SpeakButtonProps) {
  const id = useId();
  const [lang] = useLang();
  const { isMasked } = usePrivacy();
  const state = useSyncExternalStore(
    (cb) => ttsPlayer.subscribe(cb),
    () => ttsPlayer.getState(id),
    () => "idle" as const,
  );

  const isActive = state === "loading" || state === "playing";
  const effectiveText = isMasked && maskedText ? maskedText : text;

  useEffect(() => {
    onPlayStateChange?.(isActive);
  }, [isActive, onPlayStateChange]);

  useEffect(() => {
    if (isMasked && !allowPublicAmounts) {
      ttsPlayer.stop(id);
    }
  }, [isMasked, allowPublicAmounts, id]);

  useEffect(() => {
    return () => {
      ttsPlayer.stop(id);
    };
  }, [id]);

  const speechSupported =
    typeof window !== "undefined" &&
    "speechSynthesis" in window &&
    typeof SpeechSynthesisUtterance !== "undefined";

  const audioSupported =
    typeof window !== "undefined" &&
    ("AudioContext" in window || "webkitAudioContext" in window);

  if ((!speechSupported && !audioSupported) || !cleanClientTtsText(effectiveText)) {
    return null;
  }

  const defaultLabel =
    state === "loading"
      ? lang === "ms"
        ? "Memuatkan..."
        : "Loading..."
      : state === "playing"
        ? lang === "ms"
          ? "Henti"
          : "Stop"
        : lang === "ms"
          ? "Dengar"
          : "Speak";

  const textLabel = label ?? defaultLabel;
  const accessibleLabel =
    state === "loading" || state === "playing"
      ? defaultLabel
      : ariaLabel ?? textLabel;

  return (
    <button
      type="button"
      onClick={(e) => {
        if (stopPropagation) e.stopPropagation();
        void ttsPlayer.toggle({
          id,
          text: effectiveText,
          tone,
          lang,
          isMasked,
          allowPublicAmounts,
        });
      }}
      aria-label={accessibleLabel}
      aria-pressed={state === "playing"}
      aria-busy={state === "loading"}
      style={{ color: "var(--ink)" }}
      className={`inline-flex min-h-[44px] ${compact ? "min-w-[44px] justify-center px-2.5" : "px-3"} shrink-0 items-center gap-1.5 rounded-full border border-[var(--line-strong)] bg-[var(--surface)] py-1.5 text-xs font-semibold text-[var(--ink)] transition-colors hover:bg-[var(--surface-sunken)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--action)] ${className}`}
    >
      {state === "loading" ? (
        <span
          className="h-4 w-4 animate-spin rounded-full border-2 border-[var(--action-text)] border-t-transparent"
          aria-hidden="true"
        />
      ) : (
        <AppIcon
          name={state === "playing" ? "volume-x" : "volume-2"}
          className="h-4 w-4 text-[var(--action-text)]"
        />
      )}
      {!compact && <span style={{ color: "var(--ink)" }}>{textLabel}</span>}
    </button>
  );
}
