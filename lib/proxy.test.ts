import { describe, expect, it } from "vitest";
import { customToken, proxyHeaders } from "./proxy";

describe("customToken", () => {
  it("accepts a valid token header", () => {
    const token = "github_pat_" + "a".repeat(20);
    const req = new Request("http://localhost", {
      headers: { "x-github-token": token },
    });

    expect(customToken(req)).toBe(token);
  });

  it("rejects malformed token headers", () => {
    const req = new Request("http://localhost", {
      headers: { "x-github-token": "short!value" },
    });

    expect(customToken(req)).toBeUndefined();
  });
});

describe("proxyHeaders", () => {
  it("copies GitHub rate-limit headers", () => {
    const res = new Response("{}", {
      headers: {
        "x-ratelimit-limit": "5000",
        "x-ratelimit-remaining": "4999",
        "x-ratelimit-reset": "1795869937",
      },
    });

    const headers = proxyHeaders(res, false);

    expect(headers.get("x-ratelimit-limit")).toBe("5000");
    expect(headers.get("x-ratelimit-remaining")).toBe("4999");
    expect(headers.get("x-ratelimit-reset")).toBe("1795869937");
  });

  it("preserves an explicit cache policy", () => {
    const res = new Response("{}", { status: 200 });
    const headers = proxyHeaders(res, false, {
      "Cache-Control": "s-maxage=60, stale-while-revalidate=120",
    });

    expect(headers.get("Cache-Control")).toBe(
      "s-maxage=60, stale-while-revalidate=120"
    );
  });

  it("uses private no-store caching for custom tokens", () => {
    const res = new Response("{}", { status: 200 });

    expect(proxyHeaders(res, true).get("Cache-Control")).toBe(
      "private, no-store"
    );
  });
});
