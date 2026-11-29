import { beforeEach, describe, expect, it, vi } from "vitest";

const { gh } = vi.hoisted(() => ({
  gh: vi.fn(),
}));

vi.mock("@/lib/github", () => ({ gh }));

import { GET } from "./route";

const TOKEN = "github_pat_" + "a".repeat(20);

describe("GET /api/rate-limit", () => {
  beforeEach(() => {
    gh.mockReset();
  });

  it("returns GitHub core rate-limit information", async () => {
    const core = {
      limit: 5000,
      remaining: 4990,
      reset: 1795869937,
    };

    gh.mockResolvedValue(
      new Response(
        JSON.stringify({
          resources: { core },
        }),
        { status: 200 }
      )
    );

    const response = await GET(
      new Request("http://localhost/api/rate-limit", {
        headers: { "x-github-token": TOKEN },
      })
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual(core);
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    expect(response.headers.get("x-ratelimit-remaining")).toBe("4990");
    expect(gh).toHaveBeenCalledWith("/rate_limit", TOKEN);
  });

  it("returns a 502 for an unexpected GitHub response", async () => {
    gh.mockResolvedValue(
      new Response(JSON.stringify({ resources: {} }), {
        status: 200,
      })
    );

    const response = await GET(
      new Request("http://localhost/api/rate-limit")
    );

    expect(response.status).toBe(502);
    expect(await response.json()).toEqual({
      message: "Unexpected response",
    });
  });
});
