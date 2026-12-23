import { describe, expect, it, beforeEach, afterEach, vi } from "vitest";
import { getLang, setLang, LANG_KEY } from "../../src/lib/theme";
import {
  getAppearanceCopy,
  getAuthCopy,
  getKidCopy,
  getLandingCopy,
  getNavCopy,
  getParentCopy,
} from "../../src/lib/i18n";

describe("EN/BM language switching", () => {
  const store = new Map<string, string>();
  const docEl = { lang: "en" };

  beforeEach(() => {
    store.clear();
    docEl.lang = "en";
    vi.stubGlobal("window", {
      localStorage: {
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => void store.set(k, v),
        removeItem: (k: string) => void store.delete(k),
      },
      dispatchEvent: vi.fn(),
    });
    vi.stubGlobal("document", { documentElement: docEl });
    setLang("en");
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("persists language choice and updates document.documentElement.lang", () => {
    expect(getLang()).toBe("en");
    expect(docEl.lang).toBe("en");

    setLang("ms");
    expect(getLang()).toBe("ms");
    expect(store.get(LANG_KEY)).toBe("ms");
    expect(docEl.lang).toBe("ms");

    setLang("en");
    expect(getLang()).toBe("en");
    expect(docEl.lang).toBe("en");
  });

  it("provides distinct natural copy for English and Bahasa Melayu", () => {
    expect(getKidCopy("10-12", "en").myBalance).not.toBe(getKidCopy("10-12", "ms").myBalance);
    expect(getAppearanceCopy("en").language).not.toBe(getAppearanceCopy("ms").language);
    expect(getAuthCopy("en").parentHeading).not.toBe(getAuthCopy("ms").parentHeading);
    expect(getNavCopy("en").settings).not.toBe(getNavCopy("ms").settings);
    expect(getParentCopy("en").familyTotal).not.toBe(getParentCopy("ms").familyTotal);
    expect(getLandingCopy("en").heroPrimary).not.toBe(getLandingCopy("ms").heroPrimary);
  });
});
