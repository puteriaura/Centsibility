import { toast } from "sonner";
import { edgeSpeakText, type TtsTone } from "@/lib/edge";
import { isKidBypassed, isParentBypassed } from "@/lib/admin-bypass";

export const PENNY_VOICE_ID = "44b80dac201f4ff0b172303a26364392";
export const MAX_TTS_CHARS = 800;
const MAX_CLIENT_CACHE = 60;

export type SpeakPlaybackState = "idle" | "loading" | "playing";
export type ResolvedTtsTone =
  | "explanation"
  | "instructions"
  | "praise"
  | "celebration"
  | "serious";

export function normalizeClientTtsTone(tone?: TtsTone): ResolvedTtsTone {
  switch (tone) {
    case "explanation":
    case "penny":
      return "explanation";
    case "instructions":
    case "quest":
      return "instructions";
    case "praise":
    case "recap":
      return "praise";
    case "celebration":
      return "celebration";
    case "serious":
      return "serious";
    default:
      return "explanation";
  }
}

export function cleanClientTtsText(text: string): string {
  return (text || "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[*_`#]+/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, MAX_TTS_CHARS);
}

export interface SanitizeTtsOptions {
  isMasked?: boolean;
  lang?: "en" | "ms";
  allowPublicAmounts?: boolean;
}

const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const BEARER_RE = /\bBearer\s+[A-Za-z0-9._~+/=-]+/gi;
const JWT_RE = /\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\b/g;
const SECRET_VALUE_RE =
  /\b(?:pin|passcode|access\s*code|password|kod\s*akses|kata\s*laluan)(?:\s+(?:is|adalah|code|kod))?\s*[:=-]?\s*[A-Za-z0-9]{4,}\b/gi;
const CARD_OR_ACCOUNT_RE = /\b(?:\d[ -]?){12,19}\b/g;
const MY_PHONE_RE = /(?:\+?60|0)1[0-9][ -]?\d{3,4}[ -]?\d{4}\b/g;
const MASKED_TOKEN_RE = /(?:RM\s*\*+|\*{4,}|•{4,})/gi;
const RM_AMOUNT_RE = /[+-]?RM\s?[\d,]+(?:\.\d{1,2})?/gi;

export function sanitizeForTts(
  text: string,
  options: SanitizeTtsOptions = {},
): string {
  const isMs = options.lang === "ms";
  const hiddenAmount = isMs ? "jumlah tersembunyi" : "a hidden amount";
  const hiddenDetail = isMs
    ? "maklumat keselamatan tersembunyi"
    : "hidden security detail";
  const hiddenNumber = isMs ? "nombor tersembunyi" : "hidden number";

  // Pre-pass before stripping markdown asterisks so RM***** is caught cleanly
  let safe = (text || "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
  safe = safe
    .replace(MASKED_TOKEN_RE, hiddenAmount)
    .replace(BEARER_RE, hiddenDetail)
    .replace(JWT_RE, hiddenDetail)
    .replace(EMAIL_RE, hiddenDetail)
    .replace(SECRET_VALUE_RE, hiddenDetail)
    .replace(CARD_OR_ACCOUNT_RE, hiddenNumber)
    .replace(MY_PHONE_RE, hiddenNumber);

  if (options.isMasked && !options.allowPublicAmounts) {
    safe = safe.replace(RM_AMOUNT_RE, hiddenAmount);
  }

  return cleanClientTtsText(safe);
}

/** Deterministic FNV-1a 64-bit-ish hex hash for synchronous cache keys. */
function hashString(input: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < input.length; i++) {
    const c = input.charCodeAt(i);
    h1 ^= c;
    h1 = Math.imul(h1, 0x01000193) >>> 0;
    h2 ^= c + i;
    h2 = Math.imul(h2, 0x85ebca6b) >>> 0;
  }
  return `${h1.toString(16).padStart(8, "0")}${h2.toString(16).padStart(8, "0")}`;
}

export function getTtsCacheKey(params: {
  text: string;
  tone?: TtsTone;
  voiceId?: string;
  lang?: "en" | "ms";
}): string {
  const cleaned = cleanClientTtsText(params.text);
  const tone = normalizeClientTtsTone(params.tone);
  const voice = params.voiceId ?? PENNY_VOICE_ID;
  const lang = params.lang === "ms" ? "ms" : "en";
  return hashString(`${cleaned}|${tone}|${voice}|${lang}`);
}

function base64ToArrayBuffer(b64: string): ArrayBuffer {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

const audioByteCache = new Map<string, ArrayBuffer>();

export function clearTtsClientCache() {
  audioByteCache.clear();
}

export function getTtsClientCacheSize() {
  return audioByteCache.size;
}

function putCachedAudio(key: string, bytes: ArrayBuffer) {
  if (audioByteCache.has(key)) audioByteCache.delete(key);
  audioByteCache.set(key, bytes);
  if (audioByteCache.size > MAX_CLIENT_CACHE) {
    const oldest = audioByteCache.keys().next().value;
    if (oldest !== undefined) audioByteCache.delete(oldest);
  }
}

type Listener = () => void;

class TtsPlayer {
  private activeId: string | null = null;
  private activeState: SpeakPlaybackState = "idle";
  private runToken = 0;
  private audioCtx: AudioContext | null = null;
  private source: AudioBufferSourceNode | null = null;
  private listeners = new Set<Listener>();

  subscribe(listener: Listener) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit() {
    this.listeners.forEach((fn) => fn());
  }

  getState(id: string): SpeakPlaybackState {
    return this.activeId === id ? this.activeState : "idle";
  }

  stop(ifId?: string) {
    if (ifId && this.activeId !== ifId) return;
    this.runToken += 1;
    if (this.source) {
      try {
        this.source.stop();
      } catch {
        // Already stopped
      }
      this.source.disconnect();
      this.source = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    this.activeId = null;
    this.activeState = "idle";
    this.emit();
  }

  private speakFallback(id: string, token: number, text: string, tone: ResolvedTtsTone, lang: "en" | "ms") {
    const supported =
      typeof window !== "undefined" &&
      "speechSynthesis" in window &&
      typeof SpeechSynthesisUtterance !== "undefined";
    if (!supported) {
      if (this.runToken === token) {
        this.activeId = null;
        this.activeState = "idle";
        this.emit();
        toast.error(
          lang === "ms"
            ? "Suara tidak tersedia pada pelayar ini."
            : "Voice playback is unavailable on this browser.",
        );
      }
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = lang === "ms" ? "ms-MY" : "en-MY";
    utter.rate =
      tone === "serious"
        ? 0.9
        : tone === "instructions"
          ? 0.92
          : tone === "celebration"
            ? 1.04
            : tone === "praise"
              ? 1.01
              : 0.96;
    utter.onend = () => {
      if (this.runToken === token) {
        this.activeId = null;
        this.activeState = "idle";
        this.emit();
      }
    };
    utter.onerror = () => {
      if (this.runToken === token) {
        this.activeId = null;
        this.activeState = "idle";
        this.emit();
      }
    };
    this.activeId = id;
    this.activeState = "playing";
    this.emit();
    window.speechSynthesis.speak(utter);
  }

  async toggle(params: {
    id: string;
    text: string;
    tone?: TtsTone;
    lang?: "en" | "ms";
    isMasked?: boolean;
    allowPublicAmounts?: boolean;
  }) {
    const { id } = params;
    if (this.activeId === id && (this.activeState === "loading" || this.activeState === "playing")) {
      this.stop(id);
      return;
    }

    const tone = normalizeClientTtsTone(params.tone);
    const lang = params.lang === "ms" ? "ms" : "en";
    const cleaned = sanitizeForTts(params.text, {
      isMasked: params.isMasked,
      lang,
      allowPublicAmounts: params.allowPublicAmounts,
    });
    if (!cleaned) return;

    // Stop any previous clip before starting the new one
    this.stop();
    const token = ++this.runToken;
    this.activeId = id;
    this.activeState = "loading";
    this.emit();

    const audioSupported =
      typeof window !== "undefined" &&
      ("AudioContext" in window || "webkitAudioContext" in window);

    if (isKidBypassed() || isParentBypassed() || !audioSupported) {
      this.speakFallback(id, token, cleaned, tone, lang);
      return;
    }

    const cacheKey = getTtsCacheKey({ text: cleaned, tone, voiceId: PENNY_VOICE_ID, lang });

    try {
      let rawBytes = audioByteCache.get(cacheKey);
      if (!rawBytes) {
        const res = await edgeSpeakText({ text: cleaned, tone, lang });
        if (this.runToken !== token) return;
        rawBytes = base64ToArrayBuffer(res.audioBase64);
        putCachedAudio(cacheKey, rawBytes);
      } else {
        // Refresh LRU order
        audioByteCache.delete(cacheKey);
        audioByteCache.set(cacheKey, rawBytes);
      }

      if (this.runToken !== token) return;

      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = this.audioCtx ?? new AudioCtx();
      this.audioCtx = ctx;
      if (ctx.state === "suspended") {
        await ctx.resume();
      }

      // Copy buffer because decodeAudioData detaches its input ArrayBuffer
      const bufferCopy = rawBytes.slice(0);
      const buffer = await ctx.decodeAudioData(bufferCopy);
      if (this.runToken !== token) return;

      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(ctx.destination);
      source.onended = () => {
        if (this.runToken === token && this.source === source) {
          this.source = null;
          this.activeId = null;
          this.activeState = "idle";
          this.emit();
        }
      };
      this.source = source;
      this.activeId = id;
      this.activeState = "playing";
      this.emit();
      source.start(0);
    } catch {
      if (this.runToken !== token) return;
      this.speakFallback(id, token, cleaned, tone, lang);
    }
  }
}

export const ttsPlayer = new TtsPlayer();
