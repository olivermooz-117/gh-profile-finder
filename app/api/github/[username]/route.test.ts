import { beforeEach, describe, expect, it, vi } from "vitest";

const { gh } = vi.hoisted(() => ({
  gh: vi.fn(),
}));

vi.mock("@/lib/github", () => ({ gh }));

import { GET } from "./route";

describe("GET /api/github/[username]", () => {
  beforeEach(() => {
    gh.mockReset();
  });

  it("rejects invalid usernames", async () => {
    const response = await GET(
      new Request("http://localhost/api/github/'test'"),
      { params: Promise.resolve({ username: "'test'" }) }
    );

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ message: "Invalid username" });
    expect(gh).not.toHaveBeenCalled();
  });

  it("returns a GitHub profile response", async () => {
    gh.mockResolvedValue(
      new Response(JSON.stringify({ login: "octocat" }), {
        status: 200,
        headers: { "x-ratelimit-remaining": "9" },
      })
    );

    const response = await GET(
      new Request("http://localhost/api/github/octocat"),
      { params: Promise.resolve({ username: "octocat" }) }
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ login: "octocat" });
    expect(gh).toHaveBeenCalledWith("/users/octocat", undefined);
  });
});
