import { gh } from "@/lib/github";
import { customToken } from "@/lib/proxy";

export async function GET(req: Request) {
  const noStore = { "Cache-Control": "no-store" };
  const res = await gh("/rate_limit", customToken(req));

  if (!res.ok) {
    return Response.json(
      { message: "Could not read rate limit" },
      { status: res.status, headers: noStore }
    );
  }

  const core = (await res.json()).resources?.core;
  if (!core) {
    return Response.json(
      { message: "Unexpected response" },
      { status: 502, headers: noStore }
    );
  }

  return Response.json(core, {
    headers: {
      ...noStore,
      "x-ratelimit-limit": String(core.limit),
      "x-ratelimit-remaining": String(core.remaining),
      "x-ratelimit-reset": String(core.reset),
    },
  });
}
