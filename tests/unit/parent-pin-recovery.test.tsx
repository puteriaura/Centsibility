import fs from "node:fs";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getAppearanceCopy, getParentPinCopy } from "@/lib/i18n";
import { effectiveMotionState } from "@/lib/theme";

class MockStorage {
  private map = new Map<string, string>();
  getItem(k: string) {
    return this.map.get(k) ?? null;
  }
  setItem(k: string, v: string) {
    this.map.set(k, String(v));
  }
  removeItem(k: string) {
    this.map.delete(k);
  }
  clear() {
    this.map.clear();
  }
}

const sessionMock = new MockStorage();
const localMock = new MockStorage();
const mockInvoke = vi.fn();

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    functions: {
      invoke: (...args: unknown[]) => mockInvoke(...args),
    },
  },
}));

import {
  clearParentPinRecovery,
  edgeParentCompletePinRecovery,
  getParentPinRecovery,
  getParentPinSession,
  saveParentPinRecovery,
} from "@/lib/edge";

describe("parent PIN recovery client & guards", () => {
  beforeEach(() => {
    sessionMock.clear();
    localMock.clear();
    mockInvoke.mockReset();
    vi.stubGlobal("window", { sessionStorage: sessionMock, localStorage: localMock, dispatchEvent: vi.fn() });
    vi.stubGlobal("sessionStorage", sessionMock);
    vi.stubGlobal("localStorage", localMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("stores, retrieves, clears, and expires parent PIN recovery claims", () => {
    const future = new Date(Date.now() + 10 * 60 * 1000).toISOString();
    saveParentPinRecovery("tok-abc", future);
    expect(getParentPinRecovery()).toEqual({ token: "tok-abc", expiresAt: future });

    clearParentPinRecovery();
    expect(getParentPinRecovery()).toBeNull();

    const past = new Date(Date.now() - 1000).toISOString();
    saveParentPinRecovery("tok-old", past);
    expect(getParentPinRecovery()).toBeNull();
  });

  it("edgeParentCompletePinRecovery persists the newly issued parent PIN session", async () => {
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000).toISOString();
    mockInvoke.mockResolvedValue({
      data: { ok: true, pinSession: "new-sess", pinSessionExpiresAt: expiresAt },
      error: null,
    });

    await edgeParentCompletePinRecovery({ pin: "654321", recoveryToken: "tok-1" });
    expect(getParentPinSession()).toEqual({ token: "new-sess", expiresAt });
    expect(mockInvoke).toHaveBeenCalledWith(
      "parent-finance",
      expect.objectContaining({
        body: expect.objectContaining({
          action: "complete-pin-recovery",
          pin: "654321",
          recoveryToken: "tok-1",
        }),
      }),
    );
  });

  it("keeps Forgot PIN visible on the parent gate with forced Google account choice and EN/BM copy", () => {
    const parentSrc = fs.readFileSync(path.resolve("src/routes/parent.tsx"), "utf8");
    expect(parentSrc).toContain("pinCopy.forgotPin");
    expect(parentSrc).toContain('prompt: "select_account"');
    expect(parentSrc).toContain("edgeParentStartPinRecovery");
    expect(parentSrc).toContain("edgeParentCompletePinRecovery");
    expect(parentSrc).not.toContain("disabled={attemptStatus.locked}\n              >\n                {pinCopy.forgotPin}");

    for (const lang of ["en", "ms"] as const) {
      const copy = getParentPinCopy(lang);
      expect(copy.forgotPin.length).toBeGreaterThan(0);
      expect(copy.forgotBody.length).toBeGreaterThan(0);
      expect(copy.recoveryTitle.length).toBeGreaterThan(0);
      expect(Object.values(copy).filter((v) => typeof v === "string").join(" ")).not.toMatch(/[—–]/);
    }
  });
});

describe("effective motion state & toggle switch polish", () => {
  it("forces switch checked and disabled when OS prefers reduced motion", () => {
    expect(effectiveMotionState(false, true)).toEqual({
      checked: true,
      disabled: true,
      reduced: true,
    });
    expect(effectiveMotionState(true, true)).toEqual({
      checked: true,
      disabled: true,
      reduced: true,
    });
    expect(effectiveMotionState(false, false)).toEqual({
      checked: false,
      disabled: false,
      reduced: false,
    });
    expect(effectiveMotionState(true, false)).toEqual({
      checked: true,
      disabled: false,
      reduced: true,
    });
  });

  it("uses one unified toggle-switch rule without the conflicting 44px height override", () => {
    const css = fs.readFileSync(path.resolve("src/styles.css"), "utf8");
    const heightOverrides = css.match(/input\.toggle-switch\[type="checkbox"\]\s*\{[^}]*height:\s*44px/g) ?? [];
    expect(heightOverrides.length).toBe(0);
    expect(css).toContain('input.toggle-switch[type="checkbox"]:focus-visible');

    for (const lang of ["en", "ms"] as const) {
      const copy = getAppearanceCopy(lang);
      expect(copy.reducedByDevice.length).toBeGreaterThan(0);
      expect(copy.reducedActive.length).toBeGreaterThan(0);
      expect(Object.values(copy).join(" ")).not.toMatch(/[—–]/);
    }
  });
});
