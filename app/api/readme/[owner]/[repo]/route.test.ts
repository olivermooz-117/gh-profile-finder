import { beforeEach, describe, expect, it, vi } from "vitest";

const { gh } = vi.hoisted(() => ({
  gh: vi.fn(),
}));

vi.mock("@/lib/github", () => ({ gh }));

import { GET } from "./route";

describe("GET /api/readme/[owner]/[repo]", () => {
  beforeEach(() => {
    gh.mockReset();
  });

  it("rejects invalid repository paths", async () => {
    const response = await GET(
      new Request("http://localhost/api/readme/../demo"),
      {
        params: Promise.resolve({
          owner: "..",
          repo: "demo",
        }),
      }
    );

    expect(response.status).toBe(400);
    expect(gh).not.toHaveBeenCalled();
  });

  it("decodes a Base64 README correctly", async () => {
    const content = "# Demo README\n\nHello GitHub!";
    const encoded = Buffer.from(content).toString("base64");

    gh.mockResolvedValue(
      new Response(
        JSON.stringify({
          content: encoded,
          encoding: "base64",
          name: "README.md",
          html_url: "https://github.com/octocat/demo/blob/main/README.md",
        }),
        { status: 200 }
      )
    );

    const response = await GET(
      new Request("http://localhost/api/readme/octocat/demo"),
      {
        params: Promise.resolve({
          owner: "octocat",
          repo: "demo",
        }),
      }
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({
      content,
      name: "README.md",
    });

    expect(gh).toHaveBeenCalledWith(
      "/repos/octocat/demo/readme",
      undefined
    );
  });

  it("returns a clear response when a README does not exist", async () => {
    gh.mockResolvedValue(
      new Response(JSON.stringify({ message: "Not Found" }), {
        status: 404,
      })
    );

    const response = await GET(
      new Request("http://localhost/api/readme/octocat/missing"),
      {
        params: Promise.resolve({
          owner: "octocat",
          repo: "missing",
        }),
      }
    );

    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({ message: "No README" });
  });
});
