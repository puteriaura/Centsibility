import type { ChatMessage } from "./types";

export const PENNY_STORAGE_KEY_PREFIX = "centsibility.penny.messages.";
/** Penny remembers a conversation for one day. */
export const PENNY_MEMORY_MS = 24 * 60 * 60 * 1000;

/** `parent`, or `kid:<kidId>`: the same person ids the per-person theme keys use. */
export type PennyPerson = "parent" | `kid:${string}`;

export function pennyPerson(mode: "kid" | "parent", kidId?: string | null): PennyPerson {
  return mode === "kid" && kidId ? `kid:${kidId}` : "parent";
}

export function getPennyStorageKey(person: PennyPerson): string {
  return `${PENNY_STORAGE_KEY_PREFIX}${person}`;
}

interface StoredItem {
  at: number;
  message: ChatMessage;
}

function readItems(person: PennyPerson, now: number): StoredItem[] {
  try {
    const raw = window.localStorage.getItem(getPennyStorageKey(person));
    if (!raw) return [];
    const parsed = JSON.parse(raw) as { items?: unknown };
    if (!Array.isArray(parsed.items)) return [];
    return (parsed.items as StoredItem[]).filter(
      (item) =>
        item &&
        typeof item.at === "number" &&
        now - item.at < PENNY_MEMORY_MS &&
        item.message &&
        typeof item.message.id === "string",
    );
  } catch {
    return [];
  }
}

export function loadCachedMessages(person: PennyPerson, now = Date.now()): ChatMessage[] | null {
  if (typeof window === "undefined") return null;
  const items = readItems(person, now);
  return items.length > 0 ? items.map((item) => item.message) : null;
}

export function saveCachedMessages(person: PennyPerson, msgs: ChatMessage[], now = Date.now()) {
  if (typeof window === "undefined") return;
  try {
    // A message keeps the time it was first saved, so it expires 24 h after it was written.
    const seen = new Map(readItems(person, now).map((item) => [item.message.id, item.at]));
    const items: StoredItem[] = msgs.map((message) => ({ at: seen.get(message.id) ?? now, message }));
    window.localStorage.setItem(getPennyStorageKey(person), JSON.stringify({ v: 2, items }));
  } catch {
    // storage failure is non-fatal
  }
}

/** One person on sign-out, or every saved conversation when no person is given. */
export function clearCachedMessages(person?: PennyPerson) {
  if (typeof window === "undefined") return;
  try {
    if (person) {
      window.localStorage.removeItem(getPennyStorageKey(person));
      return;
    }
    for (let i = window.localStorage.length - 1; i >= 0; i--) {
      const key = window.localStorage.key(i);
      if (key?.startsWith(PENNY_STORAGE_KEY_PREFIX)) window.localStorage.removeItem(key);
    }
  } catch {
    // storage failure is non-fatal
  }
}

/** Earlier builds kept the chat in sessionStorage; drop what they left behind. */
export function removeLegacySessionChat() {
  try {
    window.sessionStorage.removeItem(`${PENNY_STORAGE_KEY_PREFIX}kid`);
    window.sessionStorage.removeItem(`${PENNY_STORAGE_KEY_PREFIX}parent`);
  } catch {
    // ignore
  }
}
