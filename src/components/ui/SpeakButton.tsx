import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { AppIcon } from "@/components/ui/app-icon";
import { edgeSpeakText, type TtsTone } from "@/lib/edge";
import { isKidBypassed, isParentBypassed } from "@/lib/admin-bypass";
import { useLang } from "@/lib/theme";

interface SpeakButtonProps {
  text: string;
  label?: string;
  tone?: TtsTone;
  className?: string;
}

type SpeakState = "idle" | "loading" | "playing";

function base64ToArrayBuffer(b64: string): ArrayBuffer {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

export function SpeakButton({
  text,
  label,
  tone = "penny",
  className = "",
}: SpeakButtonProps) {
  const [state, setState] = useState<SpeakState>("idle");
  const [lang] = useLang();
  const audioCtxRef = useRef<AudioContext | null>(null);
  const sourceRef = useRef<AudioBufferSourceNode | null>(null);
  const cancelledRef = useRef(false);

  const speechSupported =
    typeof window !== "undefined" &&
    "speechSynthesis" in window &&
    typeof SpeechSynthesisUtterance !== "undefined";

  const audioSupported =
    typeof window !== "undefined" &&
    ("AudioContext" in window || "webkitAudioContext" in window);

  const stopAll = () => {
    cancelledRef.current = true;
    if (sourceRef.current) {
      try {
        sourceRef.current.stop();
      } catch {
        // Already stopped
      }
      sourceRef.current.disconnect();
      sourceRef.current = null;
    }
    if (speechSupported) {
      window.speechSynthesis.cancel();
    }
    setState("idle");
  };

  useEffect(() => {
    return () => {
      stopAll();
      if (audioCtxRef.current) {
        void audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if ((!speechSupported && !audioSupported) || !text.trim()) return null;

  const speakWithBrowserFallback = () => {
    if (!speechSupported) {
      setState("idle");
      toast.error(
        lang === "ms"
          ? "Suara tidak tersedia pada pelayar ini."
          : "Voice playback is unavailable on this browser.",
      );
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = lang === "ms" ? "ms-MY" : "en-MY";
    utter.rate = tone === "quest" ? 0.92 : tone === "recap" ? 1.0 : 0.98;
    utter.onend = () => setState("idle");
    utter.onerror = () => setState("idle");
    setState("playing");
    window.speechSynthesis.speak(utter);
  };

  const handleSpeak = async () => {
    if (state === "loading" || state === "playing") {
      stopAll();
      return;
    }

    cancelledRef.current = false;

    // In local demo bypass mode without backend session, use browser fallback cleanly
    if (isKidBypassed() || isParentBypassed() || !audioSupported) {
      speakWithBrowserFallback();
      return;
    }

    setState("loading");
    try {
      const res = await edgeSpeakText({ text, tone });
      if (cancelledRef.current) return;

      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = audioCtxRef.current ?? new AudioCtx();
      audioCtxRef.current = ctx;
      if (ctx.state === "suspended") {
        await ctx.resume();
      }

      const buffer = await ctx.decodeAudioData(base64ToArrayBuffer(res.audioBase64));
      if (cancelledRef.current) return;

      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(ctx.destination);
      source.onended = () => {
        if (sourceRef.current === source) {
          sourceRef.current = null;
          setState("idle");
        }
      };
      sourceRef.current = source;
      setState("playing");
      source.start(0);
    } catch {
      if (cancelledRef.current) return;
      // Graceful fallback to browser speechSynthesis when Fish Audio proxy is offline or unset
      speakWithBrowserFallback();
    }
  };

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

  return (
    <button
      type="button"
      onClick={() => void handleSpeak()}
      aria-label={textLabel}
      aria-pressed={state === "playing"}
      aria-busy={state === "loading"}
      style={{ color: "var(--ink)" }}
      className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[var(--line-strong)] bg-[var(--surface)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] transition-colors hover:bg-[var(--surface-sunken)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--action)] ${className}`}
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
      <span style={{ color: "var(--ink)" }}>{textLabel}</span>
    </button>
  );
}
