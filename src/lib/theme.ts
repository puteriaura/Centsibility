import { useEffect, useLayoutEffect, useSyncExternalStore } from "react";

export type ThemePreference = "light" | "dark" | "system";
export type AppLanguage = "en" | "ms";
export type KidCardTheme =
  | "periwinkle"
  | "pandan"
  | "senja"
  | "telang"
  | "langit"
  | "malam";

export interface KidCardThemeOption {
  id: KidCardTheme;
  label: string;
  card: string;
  text: string;
  ratio: string;
}

export const KID_CARD_THEMES: readonly KidCardThemeOption[] = [
  { id: "periwinkle", label: "Periwinkle", card: "#A0B0DA", text: "#151E31", ratio: "7.70:1" },
  { id: "pandan", label: "Pandan", card: "#A8D8C0", text: "#10302A", ratio: "8.96:1" },
  { id: "senja", label: "Senja", card: "#F4B8A0", text: "#3A1A10", ratio: "9.15:1" },
  { id: "telang", label: "Telang", card: "#C6B3E6", text: "#23153F", ratio: "8.79:1" },
  { id: "langit", label: "Langit", card: "#9CCBEA", text: "#0F2A3D", ratio: "8.56:1" },
  { id: "malam", label: "Malam", card: "#2A3558", text: "#EEF0F8", ratio: "10.55:1" },
];

export const THEME_KEY = "centsibility.appearance";
export const MOTION_KEY = "centsibility.reduce-animations";
export const KID_THEME_KEY = "centsibility.kid-theme";
export const LANG_KEY = "centsibility.lang";
const changeEvent = "centsibility:appearance";
const KID_SESSION_KEY = "centsibility.kid";
const fallback: Record<string, string> = {};

/**
 * Appearance is stored per person on the device: `<key>:parent` and
 * `<key>:kid:<kidId>`. A person who has not chosen anything yet falls back to
 * the old shared `<key>` value, which is how each person is seeded.
 */
let activeScope: string | null = null;
export function scopedKey(key: string, scope: string | null) {
  return scope ? `${key}:${scope}` : key;
}
export function getThemeScope() {
  return activeScope;
}
/** Which person's appearance applies on this route. Landing and sign-in pages use the shared value. */
export function themeScopeForPath(pathname: string, kidId?: string | null): string | null {
  if (pathname === "/parent" || pathname.startsWith("/parent/")) return "parent";
  if ((pathname === "/kid" || pathname.startsWith("/kid/")) && kidId) return `kid:${kidId}`;
  return null;
}
function storedKidId(): string | null {
  try {
    const raw = window.localStorage.getItem(KID_SESSION_KEY);
    const id = raw ? (JSON.parse(raw) as { kidId?: unknown }).kidId : null;
    return typeof id === "string" && id ? id : null;
  } catch {
    return null;
  }
}
/** Test hook: the scope normally comes from the route through useThemeScope. */
export function __setScopeForTest(scope: string | null) {
  activeScope = scope;
}
/** Call while rendering so the first paint of every child already uses the right person's values. */
export function useThemeScope(pathname: string) {
  const scope = themeScopeForPath(pathname, typeof window === "undefined" ? null : storedKidId());
  activeScope = scope;
  useLayoutEffect(() => {
    window.dispatchEvent(new Event(changeEvent));
  }, [scope]);
}
function readRaw(key: string) {
  try { return window.localStorage.getItem(key) ?? fallback[key] ?? null; } catch { return fallback[key] ?? null; }
}
function read(key: string) {
  return readRaw(scopedKey(key, activeScope)) ?? readRaw(key);
}
export function normalizeTheme(value: unknown): ThemePreference {
  return value === "light" || value === "dark" ? value : "system";
}
export function normalizeKidTheme(value: unknown): KidCardTheme {
  return value === "pandan" || value === "senja" || value === "telang" || value === "langit" || value === "malam"
    ? value
    : "periwinkle";
}
export function normalizeLang(value: unknown): AppLanguage {
  return value === "ms" ? "ms" : "en";
}
export function getLang(): AppLanguage {
  return normalizeLang(readRaw(LANG_KEY));
}
export function applyLang(lang: AppLanguage) {
  if (typeof document !== "undefined") {
    document.documentElement.lang = lang;
  }
}
export function setLang(next: AppLanguage) {
  persist(LANG_KEY, next, false);
  applyLang(next);
}
export function resolveTheme(preference: ThemePreference, systemDark: boolean): "light" | "dark" {
  return preference === "system" ? (systemDark ? "dark" : "light") : preference;
}
export function getTheme() {
  return resolveTheme(
    normalizeTheme(read(THEME_KEY)),
    typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches,
  );
}
export function applyTheme(theme: "light" | "dark") {
  document.documentElement.dataset.theme = theme;
  document.documentElement.classList.toggle("dark", theme === "dark");
  document.documentElement.style.colorScheme = theme;
  // Tint the browser status bar with the app canvas, not a fixed brand blue.
  const canvas = getComputedStyle(document.documentElement)
    .getPropertyValue("--canvas")
    .trim();
  if (canvas) {
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", canvas);
  }
}
export function systemPrefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}
export function effectiveMotionState(motionPreference: boolean, systemReduced: boolean) {
  return {
    checked: motionPreference || systemReduced,
    disabled: systemReduced,
    reduced: motionPreference || systemReduced,
  };
}
export function reduceAnimations() {
  return read(MOTION_KEY) === "true" || systemPrefersReducedMotion();
}
function snapshot() {
  const sysReduced = systemPrefersReducedMotion();
  const savedMotion = read(MOTION_KEY) === "true";
  return `${normalizeTheme(read(THEME_KEY))}:${getTheme()}:${savedMotion}:${savedMotion || sysReduced}:${sysReduced}:${normalizeKidTheme(read(KID_THEME_KEY))}`;
}
function subscribe(listener: () => void) {
  const dark = window.matchMedia("(prefers-color-scheme: dark)");
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  window.addEventListener("storage", listener);
  window.addEventListener(changeEvent, listener);
  dark.addEventListener("change", listener);
  motion.addEventListener("change", listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener(changeEvent, listener);
    dark.removeEventListener("change", listener);
    motion.removeEventListener("change", listener);
  };
}
function persist(baseKey: string, value: string, scoped = true) {
  const key = scoped ? scopedKey(baseKey, activeScope) : baseKey;
  try { window.localStorage.setItem(key, value); delete fallback[key]; } catch { fallback[key] = value; }
  window.dispatchEvent(new Event(changeEvent));
}
function langSnapshot() {
  return getLang();
}
export function useLang(): [AppLanguage, (next: AppLanguage) => void] {
  const lang = useSyncExternalStore(subscribe, langSnapshot, () => "en" as AppLanguage);
  useEffect(() => {
    applyLang(lang);
  }, [lang]);
  return [lang, setLang];
}
export function useTheme() {
  const value = useSyncExternalStore(subscribe, snapshot, () => "system:light:false:false:false:periwinkle");
  const [preference, theme, motionPreference, reduced, systemReduced, kidTheme] = value.split(":");
  useEffect(() => {
    applyTheme(theme as "light" | "dark");
    document.documentElement.dataset.motion = reduced === "true" ? "reduced" : "full";
    document.documentElement.dataset.kidTheme = kidTheme;
    delete document.documentElement.dataset.season;
    applyLang(getLang());
  }, [theme, reduced, kidTheme]);
  return {
    preference: preference as ThemePreference,
    theme: theme as "light" | "dark",
    reduced: reduced === "true",
    systemReduced: systemReduced === "true",
    motionPreference: motionPreference === "true",
    kidTheme: kidTheme as KidCardTheme,
    setPreference: (next: ThemePreference) => persist(THEME_KEY, next),
    setMotionPreference: (next: boolean) => persist(MOTION_KEY, String(next)),
    setKidTheme: (next: KidCardTheme) => persist(KID_THEME_KEY, next),
  };
}
