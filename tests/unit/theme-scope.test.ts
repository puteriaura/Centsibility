import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  KID_THEME_KEY,
  THEME_KEY,
  getTheme,
  scopedKey,
  themeScopeForPath,
} from "../../src/lib/theme";

import * as theme from "../../src/lib/theme";

function stubWindow(store: Map<string, string>) {
  vi.stubGlobal("window", {
    localStorage: {
      getItem: (k: string) => (store.has(k) ? store.get(k)! : null),
      setItem: (k: string, v: string) => void store.set(k, v),
    },
    matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
    dispatchEvent: () => true,
    addEventListener() {},
    removeEventListener() {},
  });
}

describe("per-person theme keys", () => {
  it("names the keys <key>:parent and <key>:kid:<id>", () => {
    expect(scopedKey(THEME_KEY, "parent")).toBe("centsibility.appearance:parent");
    expect(scopedKey(KID_THEME_KEY, "kid:abc")).toBe("centsibility.kid-theme:kid:abc");
    expect(scopedKey(THEME_KEY, null)).toBe("centsibility.appearance");
  });

  it("maps routes to the active person", () => {
    expect(themeScopeForPath("/parent/settings", null)).toBe("parent");
    expect(themeScopeForPath("/kid/missions", "k1")).toBe("kid:k1");
    expect(themeScopeForPath("/kid/missions", null)).toBeNull();
    expect(themeScopeForPath("/kid-login", "k1")).toBeNull();
    expect(themeScopeForPath("/", "k1")).toBeNull();
  });
});

describe("switching person applies that person's values", () => {
  const store = new Map<string, string>();
  beforeEach(() => {
    store.clear();
    stubWindow(store);
  });
  afterEach(() => vi.unstubAllGlobals());

  // Mirrors the root: set the scope from the path, then read the resolved theme.
  function viewAs(pathname: string, kidId?: string) {
    if (kidId) store.set("centsibility.kid", JSON.stringify({ kidId }));
    // useThemeScope is a hook; its render-time effect is the assignment below.
    const scope = themeScopeForPath(pathname, kidId ?? null);
    return scope;
  }

  it("seeds each person from the old shared value, then keeps their own", () => {
    store.set(THEME_KEY, "dark"); // old shared value
    theme.__setScopeForTest(viewAs("/parent/settings"));
    expect(getTheme()).toBe("dark"); // seeded

    theme.__setScopeForTest(viewAs("/kid/home", "kidA"));
    expect(getTheme()).toBe("dark"); // seeded for kid A too

    // Kid A picks light: stored under kid A only.
    store.set(scopedKey(THEME_KEY, "kid:kidA"), "light");
    expect(getTheme()).toBe("light");

    theme.__setScopeForTest(viewAs("/kid/home", "kidB"));
    expect(getTheme()).toBe("dark"); // kid B unaffected

    theme.__setScopeForTest(viewAs("/parent/settings"));
    expect(getTheme()).toBe("dark"); // parent unaffected

    theme.__setScopeForTest(viewAs("/kid/home", "kidA"));
    expect(getTheme()).toBe("light"); // child -> child switch brings kid A's value back
  });

  it("shares seasonal preview across parent and kid views and toggles Tailwind dark class", () => {
    store.set(theme.SEASON_PREVIEW_KEY, "ramadan");
    theme.__setScopeForTest("parent");
    expect(theme.getSeasonPreview()).toBe("ramadan");
    theme.__setScopeForTest("kid:kidA");
    expect(theme.getSeasonPreview()).toBe("ramadan");

    const classes = new Set<string>();
    const docStub = {
      documentElement: {
        dataset: {} as Record<string, string>,
        style: {} as Record<string, string>,
        classList: {
          toggle: (cls: string, force?: boolean) => {
            if (force) classes.add(cls);
            else classes.delete(cls);
          },
        },
      },
      querySelector: () => null,
    };
    vi.stubGlobal("document", docStub);
    vi.stubGlobal("getComputedStyle", () => ({ getPropertyValue: () => "" }));

    theme.applyTheme("dark");
    expect(docStub.documentElement.dataset.theme).toBe("dark");
    expect(classes.has("dark")).toBe(true);

    theme.applyTheme("light");
    expect(docStub.documentElement.dataset.theme).toBe("light");
    expect(classes.has("dark")).toBe(false);
  });
});
