export const PENNY_VOICE_ID = "44b80dac201f4ff0b172303a26364392";
export const FISH_AUDIO_MODEL = "s3-pro";
export const FISH_AUDIO_ENDPOINT = "https://api.fish.audio/v1/tts";
export const MAX_TTS_CHARS = 800;
export const MAX_CACHE_ENTRIES = 60;

export type TtsTone =
  | "explanation"
  | "instructions"
  | "praise"
  | "celebration"
  | "serious";

export type TtsToneInput = TtsTone | "penny" | "quest" | "recap" | "calm";
export type TtsLang = "en" | "ms";

export interface TtsPreset {
  emotionTag: string;
  speed: number;
  volume: number;
  latency: "normal" | "balanced" | "low";
  description: string;
}

/**
 * All emotion tags and prosody ranges follow Fish Audio's official S3 Pro docs:
 * - Inline square-bracket tags: [calm], [confident], [proud], [happy], [delighted], [excited], [empathetic]
 * - prosody.speed: 0.5 to 2.0 (1.0 is natural speed)
 * - prosody.volume: -20 to 20 (0 is default)
 * - latency: "normal" | "balanced" | "low"
 */
export const TTS_PRESETS: Record<TtsTone, TtsPreset> = {
  explanation: {
    emotionTag: "[calm]",
    speed: 0.96,
    volume: 0,
    latency: "balanced",
    description: "Clear, warm, measured pace for concepts and breakdowns.",
  },
  instructions: {
    emotionTag: "[confident]",
    speed: 0.93,
    volume: 0,
    latency: "balanced",
    description: "Steady and slightly slower for quests, prompts, and steps.",
  },
  praise: {
    emotionTag: "[proud] [happy]",
    speed: 1.02,
    volume: 0,
    latency: "balanced",
    description: "Encouraging warmth for wins, streaks, and correct answers.",
  },
  celebration: {
    emotionTag: "[delighted] [excited]",
    speed: 1.05,
    volume: 1,
    latency: "balanced",
    description: "Upbeat joy for reward unlocks and completed milestones.",
  },
  serious: {
    emotionTag: "[calm] [empathetic]",
    speed: 0.92,
    volume: 0,
    latency: "balanced",
    description: "Respectful and grounded for faith, Zakat, debt, safety, and overspending.",
  },
};

export function normalizeTtsTone(tone?: unknown): TtsTone {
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
    case "calm":
      return "serious";
    default:
      return "explanation";
  }
}

export function normalizeTtsLang(lang?: unknown): TtsLang {
  return lang === "ms" ? "ms" : "en";
}

const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const BEARER_RE = /\bBearer\s+[A-Za-z0-9._~+/=-]+/gi;
const JWT_RE = /\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\b/g;
const SECRET_VALUE_RE =
  /\b(?:pin|passcode|access\s*code|password|kod\s*akses|kata\s*laluan)(?:\s+(?:is|adalah|code|kod))?\s*[:=-]?\s*[A-Za-z0-9]{4,}\b/gi;
const CARD_OR_ACCOUNT_RE = /\b(?:\d[ -]?){12,19}\b/g;
const MY_PHONE_RE = /(?:\+?60|0)1[0-9][ -]?\d{3,4}[ -]?\d{4}\b/g;
const MASKED_TOKEN_RE = /(?:RM\s*\*+|\*{4,}|•{4,})/gi;

export function cleanTtsText(text: string): string {
  return (text || "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(MASKED_TOKEN_RE, "a hidden amount")
    .replace(BEARER_RE, "hidden security detail")
    .replace(JWT_RE, "hidden security detail")
    .replace(EMAIL_RE, "hidden security detail")
    .replace(SECRET_VALUE_RE, "hidden security detail")
    .replace(CARD_OR_ACCOUNT_RE, "hidden number")
    .replace(MY_PHONE_RE, "hidden number")
    .replace(/[*_`#]+/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, MAX_TTS_CHARS);
}

function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

export function getFishAudioApiKey(): string | null {
  const key =
    Deno.env.get("FISH_AUDIO_API_KEY") || Deno.env.get("FISH_AUDIO_API") || "";
  return key.trim() || null;
}

export function buildFishAudioPayload(text: string, toneInput: unknown = "explanation") {
  const cleaned = cleanTtsText(text);
  if (!cleaned) {
    throw new Error("Text is required for speech synthesis.");
  }
  const tone = normalizeTtsTone(toneInput);
  const preset = TTS_PRESETS[tone];
  return {
    text: `${preset.emotionTag} ${cleaned}`,
    reference_id: PENNY_VOICE_ID,
    format: "mp3" as const,
    latency: preset.latency,
    prosody: {
      speed: clamp(preset.speed, 0.5, 2.0),
      volume: clamp(preset.volume, -20, 20),
    },
  };
}

export async function ttsCacheKey(params: {
  text: string;
  tone: TtsToneInput;
  voiceId?: string;
  lang?: TtsLang;
}): Promise<string> {
  const normalized = [
    cleanTtsText(params.text),
    normalizeTtsTone(params.tone),
    params.voiceId ?? PENNY_VOICE_ID,
    normalizeTtsLang(params.lang),
  ].join("|");
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(normalized),
  );
  return Array.from(new Uint8Array(digest), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

export interface FishAudioResult {
  audioBase64: string;
  contentType: "audio/mpeg";
  voiceId: string;
  tone: TtsTone;
  lang: TtsLang;
  cached: boolean;
}

const audioCache = new Map<string, Omit<FishAudioResult, "cached">>();

export function clearFishAudioCacheForTest() {
  audioCache.clear();
}

function setCached(key: string, value: Omit<FishAudioResult, "cached">) {
  if (audioCache.has(key)) audioCache.delete(key);
  audioCache.set(key, value);
  if (audioCache.size > MAX_CACHE_ENTRIES) {
    const oldest = audioCache.keys().next().value;
    if (oldest !== undefined) audioCache.delete(oldest);
  }
}

export async function synthesizeFishAudio(
  text: string,
  toneInput: TtsToneInput = "explanation",
  fetchImpl: typeof fetch = fetch,
  langInput: TtsLang = "en",
): Promise<FishAudioResult> {
  const tone = normalizeTtsTone(toneInput);
  const lang = normalizeTtsLang(langInput);
  const cleaned = cleanTtsText(text);
  if (!cleaned) {
    const err = new Error("Text is required for speech synthesis.");
    (err as Error & { code?: string; status?: number }).code = "empty_text";
    (err as Error & { code?: string; status?: number }).status = 400;
    throw err;
  }

  const key = await ttsCacheKey({ text: cleaned, tone, voiceId: PENNY_VOICE_ID, lang });
  const hit = audioCache.get(key);
  if (hit) {
    // Refresh LRU order
    audioCache.delete(key);
    audioCache.set(key, hit);
    return { ...hit, cached: true };
  }

  const apiKey = getFishAudioApiKey();
  if (!apiKey) {
    const err = new Error("Voice service unavailable");
    (err as Error & { code?: string; status?: number }).code = "tts_unavailable";
    (err as Error & { code?: string; status?: number }).status = 503;
    throw err;
  }

  const payload = buildFishAudioPayload(cleaned, tone);
  const res = await fetchImpl(FISH_AUDIO_ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      model: FISH_AUDIO_MODEL,
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const err = new Error(`Fish Audio request failed (${res.status})`);
    (err as Error & { code?: string; status?: number }).code = "tts_failed";
    (err as Error & { code?: string; status?: number }).status = 502;
    throw err;
  }

  const buffer = new Uint8Array(await res.arrayBuffer());
  const entry: Omit<FishAudioResult, "cached"> = {
    audioBase64: bytesToBase64(buffer),
    contentType: "audio/mpeg",
    voiceId: PENNY_VOICE_ID,
    tone,
    lang,
  };
  setCached(key, entry);
  return { ...entry, cached: false };
}
