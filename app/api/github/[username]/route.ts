import { gh } from "@/lib/github";

const USERNAME_RE = /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,38})$/;

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ username: string }> }
) {
  const { username } = await params;

  if (!USERNAME_RE.test(username)) {
    return Response.json({ message: "Invalid username" }, { status: 400 });
  }

  const res = await gh(`/users/${username}`);

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    "x-ratelimit-remaining": res.headers.get("x-ratelimit-remaining") ?? "",
    "x-ratelimit-reset": res.headers.get("x-ratelimit-reset") ?? "",
  };
  if (res.ok) {
    headers["Cache-Control"] = "s-maxage=300, stale-while-revalidate=600";
  }

  return new Response(res.body, { status: res.status, headers });
}
