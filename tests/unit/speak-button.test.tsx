import { describe, expect, it, vi, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { SpeakButton } from "../../src/components/ui/SpeakButton";
import * as fs from "node:fs";
import * as path from "node:path";

describe("SpeakButton (Fish Audio proxy + Web Audio API)", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("renders nothing when neither Web Audio nor speechSynthesis is available", () => {
    const html = renderToStaticMarkup(<SpeakButton text="Hello Penny" tone="penny" />);
    expect(html).toBe("");
  });

  it("renders Speak button with accessible attributes when Web Audio is available", () => {
    vi.stubGlobal("window", {
      AudioContext: class {},
      localStorage: { getItem: () => null },
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      matchMedia: () => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() }),
    });
    const html = renderToStaticMarkup(<SpeakButton text="Read this quest." tone="quest" />);
    expect(html).toContain('type="button"');
    expect(html).toContain('aria-label="Speak"');
    expect(html).toContain('aria-pressed="false"');
    expect(html).toContain('aria-busy="false"');
  });

  it("uses Web Audio API decoding instead of CSP-blocked blob/data audio elements and falls back to speechSynthesis", () => {
    const src = fs.readFileSync(path.resolve("src/components/ui/SpeakButton.tsx"), "utf8");
    expect(src).toContain("decodeAudioData");
    expect(src).toContain("edgeSpeakText");
    expect(src).toContain("speakWithBrowserFallback");
    expect(src).toContain("window.speechSynthesis.speak");
    expect(src).not.toContain("new Audio(");
    expect(src).not.toContain("URL.createObjectURL");
  });
});
