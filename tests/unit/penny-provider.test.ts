import { describe, it, expect, beforeEach, afterEach } from "vitest";
import React from "react";
import { renderToString } from "react-dom/server";
import {
  getPennyStorageKey,
  loadCachedMessages,
  saveCachedMessages,
  clearCachedMessages,
  PENNY_STORAGE_KEY_PREFIX,
} from "../../src/features/penny/storage";
import { usePenny } from "../../src/features/penny/PennyProvider";
import { ParentLoadingState } from "../../src/routes/parent";
import type { ChatMessage } from "../../src/features/penny/types";

class MockStorage {
  private store = new Map<string, string>();
  getItem(key: string) {
    return this.store.get(key) ?? null;
  }
  setItem(key: string, value: string) {
    this.store.set(key, String(value));
  }
  removeItem(key: string) {
    this.store.delete(key);
  }
  clear() {
    this.store.clear();
  }
  get length() {
    return this.store.size;
  }
  key(i: number) {
    return [...this.store.keys()][i] ?? null;
  }
}

const mockStorage = new MockStorage();

(globalThis as unknown as { window: unknown }).window = {
  localStorage: mockStorage,
};

describe("Penny message persistence (T34)", () => {
  beforeEach(() => {
    mockStorage.clear();
  });

  afterEach(() => {
    mockStorage.clear();
  });

  it("constructs correct storage keys for kid and parent modes", () => {
    expect(getPennyStorageKey("kid:k1")).toBe(`${PENNY_STORAGE_KEY_PREFIX}kid:k1`);
    expect(getPennyStorageKey("parent")).toBe(
      `${PENNY_STORAGE_KEY_PREFIX}parent`,
    );
  });

  it("returns null when no messages are cached", () => {
    expect(loadCachedMessages("kid:k1")).toBeNull();
    expect(loadCachedMessages("parent")).toBeNull();
  });

  it("saves and reloads kid chat messages across drawer close / page switch", () => {
    const testMessages: ChatMessage[] = [
      { id: "welcome", role: "assistant", text: "Salam! I'm Penny." },
      { id: "u-1", role: "user", text: "How much did I spend this week?" },
      { id: "a-1", role: "assistant", text: "You spent RM 12.50 on snacks." },
    ];

    saveCachedMessages("kid:k1", testMessages);

    // Verify raw storage
    const raw = mockStorage.getItem(`${PENNY_STORAGE_KEY_PREFIX}kid:k1`);
    expect(raw).toBeTruthy();
    expect(JSON.parse(raw!).items.map((item: { message: ChatMessage }) => item.message)).toEqual(testMessages);

    // Verify loading back (simulating closing drawer and opening full page)
    const reloaded = loadCachedMessages("kid:k1");
    expect(reloaded).toEqual(testMessages);
    expect(reloaded?.length).toBe(3);
    expect(reloaded?.[2].text).toBe("You spent RM 12.50 on snacks.");
  });

  it("separates kid and parent session messages", () => {
    const kidMessages: ChatMessage[] = [
      { id: "welcome-kid", role: "assistant", text: "Salam kid!" },
    ];
    const parentMessages: ChatMessage[] = [
      { id: "welcome-parent", role: "assistant", text: "Salam parent!" },
    ];

    saveCachedMessages("kid:k1", kidMessages);
    saveCachedMessages("parent", parentMessages);

    expect(loadCachedMessages("kid:k1")).toEqual(kidMessages);
    expect(loadCachedMessages("parent")).toEqual(parentMessages);
  });

  it("safely handles corrupted storage without throwing", () => {
    mockStorage.setItem(`${PENNY_STORAGE_KEY_PREFIX}kid:k1`, "invalid-json{}}");
    expect(loadCachedMessages("kid:k1")).toBeNull();

    mockStorage.setItem(
      `${PENNY_STORAGE_KEY_PREFIX}kid:k1`,
      JSON.stringify("not-an-array"),
    );
    expect(loadCachedMessages("kid:k1")).toBeNull();

    mockStorage.setItem(`${PENNY_STORAGE_KEY_PREFIX}kid:k1`, JSON.stringify([]));
    expect(loadCachedMessages("kid:k1")).toBeNull();
  });

  it("clears cached messages on request", () => {
    const testMessages: ChatMessage[] = [
      { id: "welcome", role: "assistant", text: "Salam!" },
    ];
    saveCachedMessages("kid:k1", testMessages);
    saveCachedMessages("parent", testMessages);

    clearCachedMessages("kid:k1");
    expect(loadCachedMessages("kid:k1")).toBeNull();
    expect(loadCachedMessages("parent")).toEqual(testMessages);

    clearCachedMessages();
    expect(loadCachedMessages("parent")).toBeNull();
  });

  it("renders a component calling usePenny() without provider and returns fallback", () => {
    function ConsumerWithoutProvider() {
      const penny = usePenny();
      return React.createElement(
        "div",
        null,
        `isOpen:${penny.isOpen},messages:${penny.messages.length}`,
      );
    }

    expect(() => {
      const html = renderToString(React.createElement(ConsumerWithoutProvider));
      expect(html).toContain("isOpen:false,messages:0");
    }).not.toThrow();
  });

  it("renders ParentLoadingState without throwing", () => {
    expect(() => {
      const html = renderToString(React.createElement(ParentLoadingState));
      expect(html).toContain("Loading…");
    }).not.toThrow();
  });
});

