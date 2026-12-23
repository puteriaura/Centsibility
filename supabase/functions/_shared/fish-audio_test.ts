import { assertEquals, assertThrows } from "https://deno.land/std@0.224.0/assert/mod.ts";
import {
  PENNY_VOICE_ID,
  FISH_AUDIO_MODEL,
  buildFishAudioPayload,
  normalizeTtsTone,
  synthesizeFishAudio,
} from "./fish-audio.ts";

Deno.test("fish-audio: builds payload with Penny voice id and tone presets", () => {
  assertEquals(PENNY_VOICE_ID, "44b80dac201f4ff0b172303a26364392");
  assertEquals(FISH_AUDIO_MODEL, "s3-pro");

  const penny = buildFishAudioPayload("Hello Aiman!", "penny");
  assertEquals(penny.reference_id, PENNY_VOICE_ID);
  assertEquals(penny.format, "mp3");
  assertEquals(penny.text.startsWith("[warm] [happy] "), true);
  assertEquals(penny.prosody.speed, 1.02);

  const quest = buildFishAudioPayload("Pick the best choice.", "quest");
  assertEquals(quest.text.startsWith("[calm] "), true);
  assertEquals(quest.prosody.speed, 0.94);

  const recap = buildFishAudioPayload("Great week!", "recap");
  assertEquals(recap.text.startsWith("[warm] [excited] "), true);

  assertEquals(normalizeTtsTone("quest"), "quest");
  assertEquals(normalizeTtsTone("unknown"), "penny");
  assertThrows(() => buildFishAudioPayload("   ", "penny"));
});

Deno.test("fish-audio: returns 503 tts_unavailable when API key is missing", async () => {
  const prevA = Deno.env.get("FISH_AUDIO_API_KEY");
  const prevB = Deno.env.get("FISH_AUDIO_API");
  Deno.env.delete("FISH_AUDIO_API_KEY");
  Deno.env.delete("FISH_AUDIO_API");
  try {
    let caught: (Error & { code?: string; status?: number }) | null = null;
    try {
      await synthesizeFishAudio("Hello", "penny");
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
