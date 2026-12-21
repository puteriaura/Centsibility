import { afterEach, describe, expect, it, vi } from "vitest";
import {
  getPushReadiness,
  subscribeBrowserPush,
  type PushEnvironment,
} from "@/lib/push";

const base: PushEnvironment = {
  userAgent: "Mozilla/5.0 (Linux; Android 14) Chrome/120",
  platform: "Linux armv8l",
  maxTouchPoints: 5,
  standalone: false,
  hasServiceWorker: true,
  hasPushManager: true,
  hasNotification: true,
  permission: "default",
  vapidReady: true,
};
const iphone = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15";

describe("getPushReadiness", () => {
  it("is ready on a capable browser", () => {
    expect(getPushReadiness(base)).toBe("ready");
  });

  it("asks an iPhone Safari tab to add the app to the Home Screen, even though Safari hides PushManager", () => {
    expect(
      getPushReadiness({ ...base, userAgent: iphone, hasPushManager: false, hasNotification: false }),
    ).toBe("ios-needs-install");
  });

  it("treats iPadOS that reports as a Mac the same way", () => {
    expect(
      getPushReadiness({ ...base, userAgent: "Mozilla/5.0 (Macintosh)", platform: "MacIntel", maxTouchPoints: 5 }),
    ).toBe("ios-needs-install");
  });

  it("is ready in the iPhone Home Screen app", () => {
    expect(getPushReadiness({ ...base, userAgent: iphone, standalone: true })).toBe("ready");
  });

  it("reports an old iOS Home Screen app without PushManager as unsupported", () => {
    expect(getPushReadiness({ ...base, userAgent: iphone, standalone: true, hasPushManager: false })).toBe(
      "unsupported",
    );
  });

  it("reports blocked notifications and a missing public key", () => {
    expect(getPushReadiness({ ...base, permission: "denied" })).toBe("denied");
    expect(getPushReadiness({ ...base, vapidReady: false })).toBe("no-vapid");
  });
});

describe("subscribeBrowserPush gesture chain", () => {
  afterEach(() => vi.unstubAllGlobals());

  function stubBrowser(order: string[]) {
    const subscription = { toJSON: () => ({ endpoint: "https://push.example/abc", keys: { p256dh: "p", auth: "a" } }) };
    const reg = {
      pushManager: {
        getSubscription: async () => {
          order.push("getSubscription");
          return null;
        },
        subscribe: async () => {
          order.push("subscribe");
          return subscription;
        },
      },
    };
    vi.stubGlobal("window", { matchMedia: () => ({ matches: true }), PushManager: class {}, Notification: {} });
    vi.stubGlobal("navigator", {
      userAgent: iphone,
      platform: "iPhone",
      maxTouchPoints: 5,
      standalone: true,
      serviceWorker: {
        register: async () => {
          order.push("register");
          return reg;
        },
        ready: Promise.resolve(reg),
      },
    });
    vi.stubGlobal("Notification", {
      permission: "default",
      requestPermission: async () => {
        order.push("requestPermission");
        return "granted";
      },
    });
    vi.stubEnv("VITE_VAPID_PUBLIC_KEY", "BEl62iUYgUivxIkv69yViEuiBIa-Ib9-SkvMeAtA3LFgDzkrxZJjSgSnfckjBJuBkr3qBUYIHBQFLXYp5Nksh8U");
  }

  it("asks for permission first, before registering the worker or reading any subscription", async () => {
    const order: string[] = [];
    stubBrowser(order);
    const json = await subscribeBrowserPush();
    expect(order).toEqual(["requestPermission", "register", "getSubscription", "subscribe"]);
    expect(json.endpoint).toBe("https://push.example/abc");
  });

  it("explains a Safari tab instead of silently doing nothing", async () => {
    const order: string[] = [];
    stubBrowser(order);
    vi.stubGlobal("navigator", { userAgent: iphone, platform: "iPhone", maxTouchPoints: 5, serviceWorker: {} });
    vi.stubGlobal("window", { matchMedia: () => ({ matches: false }) });
    await expect(subscribeBrowserPush()).rejects.toThrow(/Home Screen/);
    expect(order).toEqual([]);
  });

  it("surfaces a denied permission prompt", async () => {
    const order: string[] = [];
    stubBrowser(order);
    vi.stubGlobal("Notification", { permission: "default", requestPermission: async () => "denied" });
    await expect(subscribeBrowserPush()).rejects.toThrow(/blocked/);
  });
});
