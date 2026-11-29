import { beforeEach, describe, expect, it, vi } from "vitest";

const { gh } = vi.hoisted(() => ({
  gh: vi.fn(),
}));

vi.mock("@/lib/github", () => ({ gh }));

import { GET } from "./route";

describe("GET /api/search/users", () => {
  beforeEach(() => {
    gh.mockReset();
  });

  it("does not call GitHub for short queries", async () => {
    const response = await GET(
      new Request("http://localhost/api/search/users?q=ab")
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ items: [] });
    expect(gh).not.toHaveBeenCalled();
  });

  it("returns suggestions with a short edge cache and no search-quota headers", async () => {
    gh.mockResolvedValue(
      new Response(
        JSON.stringify({
          items: [{ login: "octocat", avatar_url: "https://example.test/avatar" }],
        }),
        {
          status: 200,
          headers: {
            "x-ratelimit-limit": "10",
            "x-ratelimit-remaining": "9",
            "x-ratelimit-reset": "1795869937",
          },
        }
      )
    );

    const response = await GET(
      new Request("http://localhost/api/search/users?q=octo")
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      items: [{ login: "octocat", avatar_url: "https://example.test/avatar" }],
    });
    expect(response.headers.get("Cache-Control")).toBe(
      "s-maxage=60, stale-while-revalidate=120"
    );
    expect(response.headers.get("x-ratelimit-remaining")).toBeNull();
  });
});
