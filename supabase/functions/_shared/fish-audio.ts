export const PENNY_VOICE_ID = "44b80dac201f4ff0b172303a26364392";
export const FISH_AUDIO_MODEL = "s3-pro";
export const FISH_AUDIO_ENDPOINT = "https://api.fish.audio/v1/tts";
export const MAX_TTS_CHARS = 800;

export type TtsTone = "penny" | "quest" | "recap";

export interface TtsPreset {
  emotionTag: string;
  speed: number;
  volume: number;
}

export const TTS_PRESETS: Record<TtsTone, TtsPreset> = {
  penny: { emotionTag: "[warm] [happy]", speed: 1.02, volume: 0 },
  quest: { emotionTag: "[calm]", speed: 0.94, volume: 0 },
  recap: { emotionTag: "[warm] [excited]", speed: 1.0, volume: 0 },
};

export function normalizeTtsTone(tone?: unknown): TtsTone {
  return tone === "quest" || tone === "recap" ? tone : "penny";
}

export function getFishAudioApiKey(): string | null {
  const key = Deno.env.get("FISH_AUDIO_API_KEY") || Deno.env.get("FISH_AUDIO_API") || "";
  return key.trim() || null;
}

export function buildFishAudioPayload(text: string, tone: TtsTone = "penny") {
  const cleaned = text.trim().slice(0, MAX_TTS_CHARS);
  if (!cleaned) {
    throw new Error("Text is required for speech synthesis.");
  }
  const preset = TTS_PRESETS[tone] ?? TTS_PRESETS.penny;
  return {
    text: `${preset.emotionTag} ${cleaned}`,
    reference_id: PENNY_VOICE_ID,
    format: "mp3" as const,
    prosody: {
      speed: preset.speed,
      volume: preset.volume,
    },
  };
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
}

export async function synthesizeFishAudio(
  text: string,
  tone: TtsTone = "penny",
  fetchImpl: typeof fetch = fetch,
): Promise<FishAudioResult> {
  const apiKey = getFishAudioApiKey();
  if (!apiKey) {
    const err = new Error("Voice service unavailable");
    (err as Error & { code?: string; status?: number }).code = "tts_unavailable";
    (err as Error & { code?: string; status?: number }).status = 503;
    throw err;
  }

  const payload = buildFishAudioPayload(text, tone);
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
  return {
    audioBase64: bytesToBase64(buffer),
    contentType: "audio/mpeg",
    voiceId: PENNY_VOICE_ID,
    tone,
  };
}
