export function isPushSupported(): boolean {
  return (
    typeof window !== "undefined" &&
    "serviceWorker" in navigator &&
    "PushManager" in window &&
    "Notification" in window
  );
}

export interface PushEnvironment {
  userAgent: string;
  platform: string;
  maxTouchPoints: number;
  standalone: boolean;
  hasServiceWorker: boolean;
  hasPushManager: boolean;
  hasNotification: boolean;
  permission: NotificationPermission | "unavailable";
  vapidReady: boolean;
}

export type PushReadiness =
  | "ready"
  | "ios-needs-install"
  | "unsupported"
  | "denied"
  | "no-vapid";

export function readPushEnvironment(): PushEnvironment {
  const hasWindow = typeof window !== "undefined" && typeof navigator !== "undefined";
  return {
    userAgent: hasWindow ? navigator.userAgent || "" : "",
    platform: hasWindow ? navigator.platform || "" : "",
    maxTouchPoints: hasWindow ? navigator.maxTouchPoints || 0 : 0,
    standalone: hasWindow
      ? Boolean(window.matchMedia?.("(display-mode: standalone)")?.matches) ||
        (navigator as Navigator & { standalone?: boolean }).standalone === true
      : false,
    hasServiceWorker: hasWindow && "serviceWorker" in navigator,
    hasPushManager: hasWindow && "PushManager" in window,
    hasNotification: hasWindow && "Notification" in window,
    permission: hasWindow && "Notification" in window ? Notification.permission : "unavailable",
    vapidReady: Boolean(getPublicVapidKey()),
  };
}

function isIosDevice(env: PushEnvironment): boolean {
  return (
    /iPhone|iPad|iPod/i.test(env.userAgent) ||
    (env.platform === "MacIntel" && env.maxTouchPoints > 1)
  );
}

/**
 * What the push card should do. On iPhone and iPad, Web Push exists only in the
 * Home Screen app, so a Safari tab is reported as "ios-needs-install" before
 * anything else (Safari tabs also hide PushManager, which would otherwise read
 * as "unsupported" and hide the real reason).
 */
export function getPushReadiness(env: PushEnvironment): PushReadiness {
  if (isIosDevice(env) && !env.standalone) return "ios-needs-install";
  if (!env.hasServiceWorker || !env.hasPushManager || !env.hasNotification) return "unsupported";
  if (env.permission === "denied") return "denied";
  if (!env.vapidReady) return "no-vapid";
  return "ready";
}

export function isIosNeedsHomeScreen(): boolean {
  return getPushReadiness(readPushEnvironment()) === "ios-needs-install";
}

export function getPublicVapidKey(): string {
  return (import.meta.env.VITE_VAPID_PUBLIC_KEY ?? "").trim();
}

export function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = atob(base64);
  const buffer = new ArrayBuffer(rawData.length);
  const outputArray = new Uint8Array(buffer);
  for (let i = 0; i < rawData.length; i++) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export async function registerAppServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) return null;
  try {
    return await navigator.serviceWorker.register("/sw.js", { scope: "/" });
  } catch {
    return null;
  }
}

/** Wait until the worker is active; pushManager.subscribe fails on a worker that is still installing. */
async function activeRegistration(timeoutMs = 10000): Promise<ServiceWorkerRegistration> {
  const timeout = new Promise<never>((_, reject) =>
    setTimeout(
      () => reject(new Error("The notification service worker did not start. Close and reopen the app, then try again.")),
      timeoutMs,
    ),
  );
  return Promise.race([navigator.serviceWorker.ready, timeout]);
}

/**
 * Must be called straight from a tap handler. `Notification.requestPermission()`
 * is the first awaited call so iOS still counts it as a user gesture.
 */
export async function subscribeBrowserPush(): Promise<PushSubscriptionJSON> {
  const readiness = getPushReadiness(readPushEnvironment());
  if (readiness === "ios-needs-install") {
    throw new Error("Open Centsibility from your Home Screen first (Share, then Add to Home Screen).");
  }
  if (readiness === "unsupported") {
    throw new Error("Push notifications are not supported in this browser.");
  }
  if (readiness === "denied") {
    throw new Error("Notifications are blocked for Centsibility. Turn them on in your device settings, then try again.");
  }
  if (readiness === "no-vapid") {
    throw new Error("Push notifications are waiting on server VAPID configuration.");
  }
  const permission = await Notification.requestPermission();
  if (permission !== "granted") {
    throw new Error(
      permission === "denied"
        ? "Notifications are blocked for Centsibility. Turn them on in your device settings, then try again."
        : "Notification permission was not granted.",
    );
  }
  const registered = await registerAppServiceWorker();
  if (!registered) throw new Error("Could not register the notification service worker.");
  const reg = await activeRegistration();
  const existing = await reg.pushManager.getSubscription();
  const sub =
    existing ??
    (await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(getPublicVapidKey()),
    }));
  return sub.toJSON();
}

export async function unsubscribeBrowserPush(): Promise<string | undefined> {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) return undefined;
  const reg = await navigator.serviceWorker.getRegistration("/");
  const existing = await reg?.pushManager.getSubscription();
  if (!existing) return undefined;
  const endpoint = existing.endpoint;
  await existing.unsubscribe();
  return endpoint;
}
