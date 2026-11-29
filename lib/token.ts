import { useSyncExternalStore } from "react";

const KEY = "ghpf:token";
const listeners = new Set<() => void>();

export function getToken(): string | null {
  try {
    return sessionStorage.getItem(KEY);
  } catch {
    return null; // storage unavailable
  }
}

export function setToken(token: string | null): boolean {
  try {
    if (token) sessionStorage.setItem(KEY, token);
    else sessionStorage.removeItem(KEY);
  } catch {
    return false;
  }

  listeners.forEach((l) => l());
  return true;
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

export function useHasToken(): boolean {
  return useSyncExternalStore(subscribe, () => getToken() !== null, () => false);
}
