import { useSyncExternalStore } from "react";

const KEY = "ghpf:history";
const MAX = 10;
const EMPTY: string[] = [];

let cachedRaw: string | null | undefined;
let cached: string[] = EMPTY;
const listeners = new Set<() => void>();

function read(): string[] {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    /* storage unavailable */
  }
  if (raw === cachedRaw) return cached;
  cachedRaw = raw;
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    cached = Array.isArray(parsed)
      ? parsed.filter((x): x is string => typeof x === "string").slice(0, MAX)
      : EMPTY;
  } catch {
    cached = EMPTY;
  }
  return cached;
}

function write(list: string[]) {
  const raw = JSON.stringify(list);
  try {
    localStorage.setItem(KEY, raw);
  } catch {
    /* storage unavailable */
  }
  cachedRaw = raw;
  cached = list;
  listeners.forEach((l) => l());
}

export function addToHistory(name: string) {
  const list = read();
  const next = [
    name,
    ...list.filter((n) => n.toLowerCase() !== name.toLowerCase()),
  ].slice(0, MAX);
  if (next.length === list.length && next.every((n, i) => n === list[i])) return;
  write(next);
}

export function clearHistory() {
  write([]);
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY || e.key === null) cb();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

export function useSearchHistory(): string[] {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}
