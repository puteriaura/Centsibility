import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import * as fs from "node:fs";
import * as path from "node:path";
import { SpeakButton } from "../../src/components/ui/SpeakButton";
import * as edge from "../../src/lib/edge";
import * as bypass from "../../src/lib/admin-bypass";
import {
  cleanClientTtsText,
  clearTtsClientCache,
  getTtsCacheKey,
  getTtsClientCacheSize,
  MAX_TTS_CHARS,
  normalizeClientTtsTone,
  PENNY_VOICE_ID,
  sanitizeForTts,
  ttsPlayer,
} from "../../src/lib/tts-player";

describe("SpeakButton & shared TTS player (Fish Audio + cache + single-clip)", () => {
  beforeEach(() => {
    clearTtsClientCache();
    ttsPlayer.stop();
    vi.spyOn(bypass, "isKidBypassed").mockReturnValue(false);
    vi.spyOn(bypass, "isParentBypassed").mockReturnValue(false);
  });

  afterEach(() => {
    ttsPlayer.stop();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("renders nothing when neither Web Audio nor speechSynthesis is available", () => {
    const html = renderToStaticMarkup(<SpeakButton text="Hello Penny" tone="explanation" />);
    expect(html).toBe("");
  });

  it("renders Speak button with accessible attributes and compact mode", () => {
    vi.stubGlobal("window", {
      AudioContext: class {},
      localStorage: { getItem: () => null },
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      matchMedia: () => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() }),
    });
    const full = renderToStaticMarkup(<SpeakButton text="Read this quest." tone="instructions" />);
    expect(full).toContain('type="button"');
    expect(full).toContain('aria-label="Speak"');
    expect(full).toContain('aria-pressed="false"');

    const compact = renderToStaticMarkup(
      <SpeakButton text="Listen" tone="serious" compact ariaLabel="Listen to Zakat explanation" />,
    );
    expect(compact).toContain('aria-label="Listen to Zakat explanation"');
    expect(compact).toContain("min-w-[44px]");
  });

  it("cleans markdown, caps at 800 characters, and varies cache key by text/tone/voice/lang", () => {
    expect(cleanClientTtsText("**Hello** [Tabung](https://x.test)!")).toBe("Hello Tabung!");
    expect(cleanClientTtsText("x".repeat(1200)).length).toBe(MAX_TTS_CHARS);
    expect(normalizeClientTtsTone("penny")).toBe("explanation");
    expect(normalizeClientTtsTone("quest")).toBe("instructions");
    expect(normalizeClientTtsTone("recap")).toBe("praise");

    const base = getTtsCacheKey({ text: "Hi", tone: "explanation", voiceId: PENNY_VOICE_ID, lang: "en" });
    expect(base).not.toBe(getTtsCacheKey({ text: "Hi!", tone: "explanation", voiceId: PENNY_VOICE_ID, lang: "en" }));
    expect(base).not.toBe(getTtsCacheKey({ text: "Hi", tone: "serious", voiceId: PENNY_VOICE_ID, lang: "en" }));
    expect(base).not.toBe(getTtsCacheKey({ text: "Hi", tone: "explanation", voiceId: "other", lang: "en" }));
    expect(base).not.toBe(getTtsCacheKey({ text: "Hi", tone: "explanation", voiceId: PENNY_VOICE_ID, lang: "ms" }));
  });

  it("caches fetched MP3 bytes on repeat play and enforces single-clip playback", async () => {
    const startMock = vi.fn();
    const stopMock = vi.fn();
    const disconnectMock = vi.fn();

    class MockAudioContext {
      state = "running";
      destination = {};
      resume = vi.fn().mockResolvedValue(undefined);
      decodeAudioData = vi.fn().mockResolvedValue({ duration: 1 });
      createBufferSource = vi.fn(() => ({
        buffer: null,
        connect: vi.fn(),
        start: startMock,
        stop: stopMock,
        disconnect: disconnectMock,
        onended: null,
      }));
    }
    vi.stubGlobal("window", {
      AudioContext: MockAudioContext,
      localStorage: { getItem: () => null },
    });

    const edgeSpy = vi.spyOn(edge, "edgeSpeakText").mockResolvedValue({
      audioBase64: btoa("fake-mp3-data"),
      contentType: "audio/mpeg",
      voiceId: PENNY_VOICE_ID,
      tone: "praise",
      lang: "en",
      cached: false,
    });

    // First play calls edgeSpeakText
    await ttsPlayer.toggle({ id: "btn-1", text: "Great job!", tone: "praise", lang: "en" });
    expect(edgeSpy).toHaveBeenCalledTimes(1);
    expect(getTtsClientCacheSize()).toBe(1);
    expect(ttsPlayer.getState("btn-1")).toBe("playing");

    // Second play of a DIFFERENT button stops btn-1 first (single-clip enforcement)
    await ttsPlayer.toggle({ id: "btn-2", text: "Great job!", tone: "praise", lang: "en" });
    expect(stopMock).toHaveBeenCalledTimes(1);
    expect(ttsPlayer.getState("btn-1")).toBe("idle");
    expect(ttsPlayer.getState("btn-2")).toBe("playing");
    // Same text+tone+voice+lang hits client cache -> edgeSpeakText NOT called again!
    expect(edgeSpy).toHaveBeenCalledTimes(1);

    // Changing language triggers a fresh fetch
    await ttsPlayer.toggle({ id: "btn-2-ms", text: "Great job!", tone: "praise", lang: "ms" });
    expect(edgeSpy).toHaveBeenCalledTimes(2);
  });

  it("redacts sensitive data unconditionally and RM amounts when masked", async () => {
    // RM amounts kept when unmasked, redacted when masked
    expect(sanitizeForTts("Your balance is RM128.50 today.", { isMasked: false })).toBe(
      "Your balance is RM128.50 today.",
    );
    expect(sanitizeForTts("Your balance is RM128.50 today.", { isMasked: true })).toBe(
      "Your balance is a hidden amount today.",
    );
    expect(sanitizeForTts("Baki anda RM42.00.", { isMasked: true, lang: "ms" })).toBe(
      "Baki anda jumlah tersembunyi.",
    );
    // Static public educational amounts allowed even when masked
    expect(
      sanitizeForTts("Nisab is about RM29,500.", { isMasked: true, allowPublicAmounts: true }),
    ).toBe("Nisab is about RM29,500.");

    // Unconditional redaction even when unmasked
    const leaked =
      "Email parent@example.com, PIN 123456, access code ABCD1234, card 4111 2222 3333 4444, phone 012-3456789, token eyJhbGciOiJI.eyJzdWIiOiIxIn0.c2lnbmF0dXJl, and RM*****";
    const safe = sanitizeForTts(leaked, { isMasked: false });
    expect(safe).not.toContain("parent@example.com");
    expect(safe).not.toContain("123456");
    expect(safe).not.toContain("ABCD1234");
    expect(safe).not.toContain("4111");
    expect(safe).not.toContain("012-3456789");
    expect(safe).not.toContain("eyJhbGciOiJI");
    expect(safe).not.toContain("RM*****");
    expect(safe).toContain("hidden security detail");
    expect(safe).toContain("hidden number");
    expect(safe).toContain("a hidden amount");

    // Verify ttsPlayer.toggle sends ONLY sanitized text to edgeSpeakText when masked
    class MockAudioContext {
      state = "running";
      destination = {};
      resume = vi.fn().mockResolvedValue(undefined);
      decodeAudioData = vi.fn().mockResolvedValue({ duration: 1 });
      createBufferSource = vi.fn(() => ({
        buffer: null,
        connect: vi.fn(),
        start: vi.fn(),
        stop: vi.fn(),
        disconnect: vi.fn(),
        onended: null,
      }));
    }
    vi.stubGlobal("window", {
      AudioContext: MockAudioContext,
      localStorage: { getItem: () => null },
    });
    const edgeSpy = vi.spyOn(edge, "edgeSpeakText").mockResolvedValue({
      audioBase64: btoa("fake-mp3-data"),
      contentType: "audio/mpeg",
      voiceId: PENNY_VOICE_ID,
      tone: "explanation",
      lang: "en",
      cached: false,
    });
    await ttsPlayer.toggle({
      id: "masked-btn",
      text: "My balance is RM128.50 and PIN is 654321",
      tone: "explanation",
      lang: "en",
      isMasked: true,
    });
    expect(edgeSpy).toHaveBeenCalledTimes(1);
    const sent = edgeSpy.mock.calls[0][0].text;
    expect(sent).not.toContain("RM128.50");
    expect(sent).not.toContain("654321");
    expect(sent).toContain("a hidden amount");
    expect(sent).toContain("hidden security detail");
  });

  it("uses Web Audio API decoding instead of CSP-blocked blob/data audio elements and falls back to speechSynthesis", () => {
    const src = fs.readFileSync(path.resolve("src/lib/tts-player.ts"), "utf8");
    expect(src).toContain("decodeAudioData");
    expect(src).toContain("edgeSpeakText");
    expect(src).toContain("speakFallback");
    expect(src).toContain("window.speechSynthesis.speak");
    expect(src).not.toContain("new Audio(");
    expect(src).not.toContain("URL.createObjectURL");
  });
});
