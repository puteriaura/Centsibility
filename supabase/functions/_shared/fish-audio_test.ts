import { assertEquals, assertNotEquals, assertThrows } from "https://deno.land/std@0.224.0/assert/mod.ts";
import {
  PENNY_VOICE_ID,
  FISH_AUDIO_MODEL,
  MAX_TTS_CHARS,
  TTS_PRESETS,
  buildFishAudioPayload,
  cleanTtsText,
  clearFishAudioCacheForTest,
  normalizeTtsLang,
  normalizeTtsTone,
  synthesizeFishAudio,
  ttsCacheKey,
} from "./fish-audio.ts";

Deno.test("fish-audio: supports all 5 documented tone presets and aliases within valid prosody bounds", () => {
  assertEquals(PENNY_VOICE_ID, "44b80dac201f4ff0b172303a26364392");
  assertEquals(FISH_AUDIO_MODEL, "s3-pro");

  const expectedTones = ["explanation", "instructions", "praise", "celebration", "serious"] as const;
  for (const tone of expectedTones) {
    const preset = TTS_PRESETS[tone];
    assertEquals(preset.speed >= 0.5 && preset.speed <= 2.0, true);
    assertEquals(preset.volume >= -20 && preset.volume <= 20, true);
    assertEquals(preset.emotionTag.startsWith("["), true);
    assertEquals(preset.emotionTag.endsWith("]"), true);
    const payload = buildFishAudioPayload("**Sample** line for reading.", tone);
    assertEquals(payload.reference_id, PENNY_VOICE_ID);
    assertEquals(payload.format, "mp3");
    assertEquals(payload.latency, "balanced");
    assertEquals(payload.text.includes("**"), false);
    assertEquals(payload.prosody.speed, preset.speed);
    assertEquals(payload.prosody.volume, preset.volume);
  }

  // Serious tone must never sound playful or excited
  const seriousTag = TTS_PRESETS.serious.emotionTag.toLowerCase();
  assertEquals(seriousTag.includes("happy"), false);
  assertEquals(seriousTag.includes("excited"), false);
  assertEquals(seriousTag.includes("delighted"), false);

  // Backwards-compatible aliases
  assertEquals(normalizeTtsTone("penny"), "explanation");
  assertEquals(normalizeTtsTone("quest"), "instructions");
  assertEquals(normalizeTtsTone("recap"), "praise");
  assertEquals(normalizeTtsTone("calm"), "serious");
  assertEquals(normalizeTtsTone("unknown"), "explanation");
  assertEquals(normalizeTtsLang("ms"), "ms");
  assertEquals(normalizeTtsLang("en"), "en");
  assertEquals(normalizeTtsLang("fr"), "en");

  // 800-char cap and empty rejection
  assertEquals(cleanTtsText("a".repeat(1200)).length, MAX_TTS_CHARS);
  assertThrows(() => buildFishAudioPayload("   ", "explanation"));
});

Deno.test("fish-audio: cache key varies by text, tone, voice, and language", async () => {
  const base = await ttsCacheKey({ text: "Hello", tone: "explanation", voiceId: PENNY_VOICE_ID, lang: "en" });
  const diffText = await ttsCacheKey({ text: "Hello!", tone: "explanation", voiceId: PENNY_VOICE_ID, lang: "en" });
  const diffTone = await ttsCacheKey({ text: "Hello", tone: "serious", voiceId: PENNY_VOICE_ID, lang: "en" });
  const diffVoice = await ttsCacheKey({ text: "Hello", tone: "explanation", voiceId: "other-voice", lang: "en" });
  const diffLang = await ttsCacheKey({ text: "Hello", tone: "explanation", voiceId: PENNY_VOICE_ID, lang: "ms" });

  assertNotEquals(base, diffText);
  assertNotEquals(base, diffTone);
  assertNotEquals(base, diffVoice);
  assertNotEquals(base, diffLang);
});

Deno.test("fish-audio: server cache returns cached audio on repeat request without calling Fish twice", async () => {
  clearFishAudioCacheForTest();
  const prev = Deno.env.get("FISH_AUDIO_API_KEY");
  Deno.env.set("FISH_AUDIO_API_KEY", "test-key");
  let calls = 0;
  const fakeFetch: typeof fetch = async () => {
    calls += 1;
    return new Response(new Uint8Array([1, 2, 3, 4]), { status: 200 });
  };

  try {
    const first = await synthesizeFishAudio("Great saving today!", "praise", fakeFetch, "en");
    assertEquals(first.cached, false);
    assertEquals(calls, 1);

    const second = await synthesizeFishAudio("Great saving today!", "praise", fakeFetch, "en");
    assertEquals(second.cached, true);
    assertEquals(second.audioBase64, first.audioBase64);
    assertEquals(calls, 1);

    // Different language triggers a fresh fetch
    const malay = await synthesizeFishAudio("Great saving today!", "praise", fakeFetch, "ms");
    assertEquals(malay.cached, false);
    assertEquals(calls, 2);

    // Different tone triggers a fresh fetch
    const serious = await synthesizeFishAudio("Great saving today!", "serious", fakeFetch, "en");
    assertEquals(serious.cached, false);
    assertEquals(calls, 3);
  } finally {
    clearFishAudioCacheForTest();
    if (prev !== undefined) Deno.env.set("FISH_AUDIO_API_KEY", prev);
    else Deno.env.delete("FISH_AUDIO_API_KEY");
  }
});

Deno.test("fish-audio: redacts sensitive details and masked placeholders server-side", () => {
  const dirty =
    "Contact mom@example.com, PIN: 123456, access code XYZ999, card 4111-2222-3333-4444, phone 019-8765432, Bearer abc.def.ghi, jwt eyJhbGciOiJI.eyJzdWIiOiIxIn0.c2lnbmF0dXJl, balance RM*****";
  const cleaned = cleanTtsText(dirty);
  assertEquals(cleaned.includes("mom@example.com"), false);
  assertEquals(cleaned.includes("123456"), false);
  assertEquals(cleaned.includes("XYZ999"), false);
  assertEquals(cleaned.includes("4111"), false);
  assertEquals(cleaned.includes("019-8765432"), false);
  assertEquals(cleaned.includes("abc.def.ghi"), false);
  assertEquals(cleaned.includes("eyJhbGciOiJI"), false);
  assertEquals(cleaned.includes("RM*****"), false);
  assertEquals(cleaned.includes("hidden security detail"), true);
  assertEquals(cleaned.includes("hidden number"), true);
  assertEquals(cleaned.includes("a hidden amount"), true);

  const payload = buildFishAudioPayload("PIN 987654 and balance RM*****", "explanation");
  assertEquals(payload.text.includes("987654"), false);
  assertEquals(payload.text.includes("RM*****"), false);
});

Deno.test("fish-audio: returns 503 tts_unavailable when API key is missing", async () => {
  clearFishAudioCacheForTest();
  const prevA = Deno.env.get("FISH_AUDIO_API_KEY");
  const prevB = Deno.env.get("FISH_AUDIO_API");
  Deno.env.delete("FISH_AUDIO_API_KEY");
  Deno.env.delete("FISH_AUDIO_API");
  try {
    let caught: (Error & { code?: string; status?: number }) | null = null;
    try {
      await synthesizeFishAudio("Hello", "explanation");
    } catch (e) {
      caught = e as Error & { code?: string; status?: number };
    }
    assertEquals(caught?.status, 503);
    assertEquals(caught?.code, "tts_unavailable");
  } finally {
    if (prevA !== undefined) Deno.env.set("FISH_AUDIO_API_KEY", prevA);
    if (prevB !== undefined) Deno.env.set("FISH_AUDIO_API", prevB);
  }
});
