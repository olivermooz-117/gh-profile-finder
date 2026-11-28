import { updateRateLimit } from "./rateLimit";
import { getToken } from "./token";

export type ApiErrorKind =
  | "not-found"
  | "rate-limit"
  | "auth"
  | "invalid"
  | "network"
  | "timeout"
  | "unknown";

export class ApiError extends Error {
  kind: ApiErrorKind;
  status?: number;
  reset?: number;

  constructor(kind: ApiErrorKind, message: string, status?: number, reset?: number) {
    super(message);
    this.name = "ApiError";
    this.kind = kind;
    this.status = status;
    this.reset = reset;
  }
}

function num(v: string | null): number | null {
  if (v === null || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

export async function apiFetch<T>(url: string, timeoutMs = 10000): Promise<T> {
  const headers: Record<string, string> = {};
  const token = getToken();
  if (token) headers["x-github-token"] = token;

  let res: Response;
  try {
    res = await fetch(url, { headers, signal: AbortSignal.timeout(timeoutMs) });
  } catch (err) {
    if (err instanceof DOMException && err.name === "TimeoutError") {
      throw new ApiError("timeout", "The request took too long.");
    }
    throw new ApiError("network", "Network error.");
  }

  const limit = num(res.headers.get("x-ratelimit-limit"));
  const remaining = num(res.headers.get("x-ratelimit-remaining"));
  const reset = num(res.headers.get("x-ratelimit-reset"));
  if (limit !== null && remaining !== null && reset !== null) {
    updateRateLimit({ limit, remaining, reset });
  }

  if (res.ok) return (await res.json()) as T;

  if (res.status === 404) throw new ApiError("not-found", "Not found", 404);
  if (res.status === 400) throw new ApiError("invalid", "Invalid request", 400);
  if (res.status === 401) throw new ApiError("auth", "Token rejected", 401);
  if (res.status === 429 || (res.status === 403 && remaining === 0)) {
    throw new ApiError("rate-limit", "Rate limit reached", res.status, reset ?? undefined);
  }
  if (res.status >= 500) {
    throw new ApiError("network", "GitHub is not responding", res.status);
  }
  throw new ApiError("unknown", `Request failed (${res.status})`, res.status);
}

/** Reads the current quota (free: /rate_limit doesn't count against it). */
export async function refreshRateLimit() {
  try {
    await apiFetch("/api/rate-limit");
  } catch {
    /* indicator simply stays as it was */
  }
}
