export async function gh(
  path: string,
  token: string | undefined = process.env.GITHUB_TOKEN
) {
  try {
    return await fetch(`https://api.github.com${path}`, {
      headers: {
        Accept: "application/vnd.github+json",
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
  } catch {
    return Response.json({ message: "GitHub is unreachable" }, { status: 504 });
  }
}
