import { gh } from "@/lib/github";
import { customToken, proxyHeaders } from "@/lib/proxy";

const OWNER_RE = /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,38})$/;
const REPO_RE = /^[a-zA-Z0-9._-]{1,100}$/;

export async function GET(
  req: Request,
  { params }: { params: Promise<{ owner: string; repo: string }> }
) {
  const { owner, repo } = await params;

  if (
    !OWNER_RE.test(owner) ||
    !REPO_RE.test(repo) ||
    repo === "." ||
    repo === ".."
  ) {
    return Response.json(
      { message: "Invalid repository" },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const token = customToken(req);
  const res = await gh(`/repos/${owner}/${repo}/readme`, token);
  const headers = proxyHeaders(res, !!token);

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

  return Response.json(
    { content, name: data.name, html_url: data.html_url },
    { status: 200, headers }
  );
}
