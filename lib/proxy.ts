const TOKEN_RE = /^[A-Za-z0-9_-]{20,255}$/;

/** Optional personal token sent by the visitor. Never log this value. */
export function customToken(req: Request): string | undefined {
  const t = req.headers.get("x-github-token")?.trim();
  return t && TOKEN_RE.test(t) ? t : undefined;
}

const RATE_HEADERS = [
  "x-ratelimit-limit",
  "x-ratelimit-remaining",
  "x-ratelimit-reset",
];

export function proxyHeaders(
  res: Response,
  custom: boolean,
  extra: Record<string, string> = {}
): Headers {
  const headers = new Headers(extra);
  for (const name of RATE_HEADERS) {
    const value = res.headers.get(name);
    if (value) headers.set(name, value);
  }
  if (!headers.has("Cache-Control")) {
    headers.set(
      "Cache-Control",
      !res.ok
        ? "no-store"
        : custom
          ? "private, no-store"
          : "s-maxage=300, stale-while-revalidate=600"
    );
  }
  return headers;
}
