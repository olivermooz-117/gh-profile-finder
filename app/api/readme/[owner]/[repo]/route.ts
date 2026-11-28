import { gh } from "@/lib/github";

const OWNER_RE = /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,38})$/;
const REPO_RE = /^[a-zA-Z0-9._-]{1,100}$/;

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ owner: string; repo: string }> }
) {
  const { owner, repo } = await params;

  if (
    !OWNER_RE.test(owner) ||
    !REPO_RE.test(repo) ||
    repo === "." ||
    repo === ".."
  ) {
    return Response.json({ message: "Invalid repository" }, { status: 400 });
  }

  const res = await gh(`/repos/${owner}/${repo}/readme`);

  const headers: Record<string, string> = {
    "x-ratelimit-remaining": res.headers.get("x-ratelimit-remaining") ?? "",
    "x-ratelimit-reset": res.headers.get("x-ratelimit-reset") ?? "",
  };

  if (!res.ok) {
    return Response.json(
      { message: res.status === 404 ? "No README" : "GitHub error" },
      { status: res.status, headers }
    );
  }

  const data = await res.json();
  const content = Buffer.from(
    data.content ?? "",
    data.encoding === "base64" ? "base64" : "utf-8"
  ).toString("utf-8");

  headers["Cache-Control"] = "s-maxage=300, stale-while-revalidate=600";
  return Response.json(
    { content, name: data.name, html_url: data.html_url },
    { status: 200, headers }
  );
}
