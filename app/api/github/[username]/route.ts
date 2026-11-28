import { gh } from "@/lib/github";
import { customToken, proxyHeaders } from "@/lib/proxy";

const USERNAME_RE = /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,38})$/;

export async function GET(
  req: Request,
  { params }: { params: Promise<{ username: string }> }
) {
  const { username } = await params;

  if (!USERNAME_RE.test(username)) {
    return Response.json(
      { message: "Invalid username" },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const token = customToken(req);
  const res = await gh(`/users/${username}`, token);

  return new Response(res.body, {
    status: res.status,
    headers: proxyHeaders(res, !!token, { "Content-Type": "application/json" }),
  });
}
