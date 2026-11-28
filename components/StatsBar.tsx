import type { GitHubUser } from "@/lib/types";
import { formatNumber } from "@/lib/format";

export default function StatsBar({ user }: { user: GitHubUser }) {
  const stats = [
    { label: "Repositories", value: user.public_repos },
    { label: "Gists", value: user.public_gists },
    { label: "Followers", value: user.followers },
    { label: "Following", value: user.following },
  ];

  return (
    <section className="grid w-full grid-cols-2 gap-3 sm:grid-cols-4">
      {stats.map((s) => (
        <div
          key={s.label}
          className="rounded-xl border border-gray-200 bg-white p-4 text-center dark:border-gray-700 dark:bg-gray-900"
        >
          <div className="text-2xl font-bold">{formatNumber(s.value)}</div>
          <div className="text-sm text-gray-500 dark:text-gray-400">{s.label}</div>
        </div>
      ))}
    </section>
  );
}
