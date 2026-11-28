import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError, apiFetch } from "./api";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("apiFetch", () => {
  it("returns parsed JSON for successful responses", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        new Response(JSON.stringify({ login: "octocat" }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        })
      )
    );

    await expect(apiFetch<{ login: string }>("/api/test")).resolves.toEqual({
      login: "octocat",
    });
  });

  it("maps 404 responses to not-found errors", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("{}", { status: 404 }))
    );

    await expect(apiFetch("/api/missing")).rejects.toMatchObject({
      kind: "not-found",
      status: 404,
    } satisfies Partial<ApiError>);
  });

  it("maps exhausted 403 responses to rate-limit errors", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        new Response("{}", {
          status: 403,
          headers: {
            "x-ratelimit-limit": "60",
            "x-ratelimit-remaining": "0",
            "x-ratelimit-reset": "1795869937",
          },
        })
      )
    );

    await expect(apiFetch("/api/github/test")).rejects.toMatchObject({
      kind: "rate-limit",
      status: 403,
      reset: 1795869937,
    } satisfies Partial<ApiError>);
  });
});
