import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  PENNY_MEMORY_MS,
  clearCachedMessages,
  loadCachedMessages,
  pennyPerson,
  saveCachedMessages,
} from "../../src/features/penny/storage";
import { clearKidSession } from "../../src/lib/kid-session";
import type { ChatMessage } from "../../src/features/penny/types";

const store = new Map<string, string>();
const msg = (id: string, text = id): ChatMessage => ({ id, role: "user", text });

beforeEach(() => {
  store.clear();
  vi.stubGlobal("window", {
    localStorage: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
      removeItem: (k: string) => void store.delete(k),
      get length() { return store.size; },
      key: (i: number) => [...store.keys()][i] ?? null,
    },
  });
});
afterEach(() => vi.unstubAllGlobals());

describe("Penny memory", () => {
  it("keys people as parent and kid:<id>", () => {
    expect(pennyPerson("parent")).toBe("parent");
    expect(pennyPerson("kid", "k1")).toBe("kid:k1");
  });

  it("remembers a conversation for 24 hours, then forgets it", () => {
    const t0 = 1_000_000;
    saveCachedMessages("kid:a", [msg("1"), msg("2")], t0);
    expect(loadCachedMessages("kid:a", t0 + PENNY_MEMORY_MS - 1)?.length).toBe(2);
    expect(loadCachedMessages("kid:a", t0 + PENNY_MEMORY_MS)).toBeNull();
  });

  it("expires each message from when it was first saved", () => {
    const t0 = 5_000_000;
    saveCachedMessages("parent", [msg("1")], t0);
    saveCachedMessages("parent", [msg("1"), msg("2")], t0 + PENNY_MEMORY_MS - 10);
    const later = loadCachedMessages("parent", t0 + PENNY_MEMORY_MS + 10);
    expect(later?.map((m) => m.id)).toEqual(["2"]);
  });

  it("keeps each person's chat apart", () => {
    saveCachedMessages("kid:a", [msg("a1")]);
    saveCachedMessages("kid:b", [msg("b1")]);
    saveCachedMessages("parent", [msg("p1")]);
    expect(loadCachedMessages("kid:a")?.[0].id).toBe("a1");
    expect(loadCachedMessages("kid:b")?.[0].id).toBe("b1");
    expect(loadCachedMessages("parent")?.[0].id).toBe("p1");
  });

  it("clears one person on sign-out and leaves the others", () => {
    saveCachedMessages("kid:a", [msg("a1")]);
    saveCachedMessages("kid:b", [msg("b1")]);
    clearCachedMessages("kid:a");
    expect(loadCachedMessages("kid:a")).toBeNull();
    expect(loadCachedMessages("kid:b")).not.toBeNull();
    clearCachedMessages();
    expect(loadCachedMessages("kid:b")).toBeNull();
  });

  it("ignores corrupt storage", () => {
    store.set("centsibility.penny.messages.parent", "{not json");
    expect(loadCachedMessages("parent")).toBeNull();
  });

  it("clearKidSession (sign-out) forgets that child's chat only", () => {
    vi.stubGlobal("localStorage", (globalThis as unknown as { window: { localStorage: Storage } }).window.localStorage);
    store.set("centsibility.kid", JSON.stringify({ kidId: "a", code: "c", name: "n", expiresAt: Date.now() + 1e6 }));
    saveCachedMessages("kid:a", [msg("a1")]);
    saveCachedMessages("kid:b", [msg("b1")]);
    clearKidSession();
    expect(loadCachedMessages("kid:a")).toBeNull();
    expect(loadCachedMessages("kid:b")).not.toBeNull();
    vi.unstubAllGlobals();
  });
});
