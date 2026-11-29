import { beforeEach, describe, expect, it, vi } from "vitest";

const { gh } = vi.hoisted(() => ({
  gh: vi.fn(),
}));

vi.mock("@/lib/github", () => ({ gh }));

import { GET } from "./route";

const TOKEN = "github_pat_" + "a".repeat(20);

describe("GET /api/github/[username]/repos", () => {
  beforeEach(() => {
    gh.mockReset();
  });

  it("rejects invalid usernames", async () => {
    const response = await GET(
      new Request("http://localhost/api/github/../repos"),
      { params: Promise.resolve({ username: ".." }) }
    );

    expect(response.status).toBe(400);
    expect(gh).not.toHaveBeenCalled();
  });

  it("clamps repository pages to the maximum of 10", async () => {
    gh.mockResolvedValue(
      new Response(JSON.stringify([{ id: 1 }]), { status: 200 })
    );

    const response = await GET(
      new Request("http://localhost/api/github/octocat/repos?page=999", {
        headers: { "x-github-token": TOKEN },
      }),
      { params: Promise.resolve({ username: "octocat" }) }
    );

    expect(response.status).toBe(200);
    expect(gh).toHaveBeenCalledWith(
      "/users/octocat/repos?per_page=100&page=10&sort=updated",
      TOKEN
    );
    expect(response.headers.get("Cache-Control")).toBe("private, no-store");
  });

  it("defaults an invalid page number to page one", async () => {
    gh.mockResolvedValue(
      new Response(JSON.stringify([]), { status: 200 })
    );

    await GET(
      new Request("http://localhost/api/github/octocat/repos?page=invalid"),
      { params: Promise.resolve({ username: "octocat" }) }
    );

    expect(gh).toHaveBeenCalledWith(
      "/users/octocat/repos?per_page=100&page=1&sort=updated",
      undefined
    );
  });
});
