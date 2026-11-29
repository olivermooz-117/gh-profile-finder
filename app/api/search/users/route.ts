import { gh } from "@/lib/github";
import { customToken } from "@/lib/proxy";

export async function GET(req: Request) {
  const q = (new URL(req.url).searchParams.get("q") ?? "").trim();

  if (q.length < 3 || q.length > 39 || !/^[a-zA-Z0-9-]+$/.test(q)) {
    return Response.json({ items: [] }, { headers: { "Cache-Control": "no-store" } });
  }

  const token = customToken(req);
  const res = await gh(
    `/search/users?q=${encodeURIComponent(`${q} in:login`)}&per_page=6`,
    token
  );

  if (!res.ok) {
    return Response.json(
      { message: "Search unavailable" },
      { status: res.status, headers: { "Cache-Control": "no-store" } }
    );
  }

  const data = await res.json();
  const items = (data.items ?? []).map(
    (u: { login: string; avatar_url: string }) => ({
      login: u.login,
      avatar_url: u.avatar_url,
    })
  );

  // The search API has its own small quota, so its X-RateLimit headers are
  // deliberately NOT forwarded (the quota indicator tracks the core limit).
  return Response.json(
    { items },
    {
      headers: {
        "Cache-Control": token
          ? "private, no-store"
          : "s-maxage=60, stale-while-revalidate=120",
      },
    }
  );
}
