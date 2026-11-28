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

  return new Response(res.body, {
    status: res.status,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "s-maxage=300, stale-while-revalidate=600",
      "x-ratelimit-remaining": res.headers.get("x-ratelimit-remaining") ?? "",
      "x-ratelimit-reset": res.headers.get("x-ratelimit-reset") ?? "",
    },
  });
}
