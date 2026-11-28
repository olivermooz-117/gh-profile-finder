import { useSyncExternalStore } from "react";

export interface RateLimit {
  limit: number;
  remaining: number;
  reset: number; // epoch seconds
}

let state: RateLimit | null = null;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

export function updateRateLimit(next: RateLimit) {
  if (state) {
    if (next.reset < state.reset) return; // stale response from an older window
    if (next.reset === state.reset && next.limit === state.limit) {
      // edge-cached responses can carry an older, higher count
      next = { ...next, remaining: Math.min(state.remaining, next.remaining) };
    }
    if (
      next.reset === state.reset &&
      next.limit === state.limit &&
      next.remaining === state.remaining
    ) {
      return;
    }
  }
  state = next;
  emit();
}

export function clearRateLimit() {
  state = null;
  emit();
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

export function useRateLimit(): RateLimit | null {
  return useSyncExternalStore(subscribe, () => state, () => null);
}
