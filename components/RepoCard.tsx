import type { Repo } from "@/lib/types";
import { formatNumber, timeAgo } from "@/lib/format";

export default function RepoCard({
  repo,
  onOpen,
}: {
  repo: Repo;
  onOpen: (repo: Repo) => void;
}) {
  const topics = (repo.topics ?? []).slice(0, 5);

  return (
    <li className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
      <div className="flex flex-wrap items-center gap-2">
        <a
          href={repo.html_url}
          target="_blank"
          rel="noopener noreferrer"
          className="break-all font-semibold text-blue-600 hover:underline"
        >
          {repo.name}
        </a>
        {repo.fork && (
          <span className="rounded-full border border-gray-300 px-2 text-xs text-gray-500 dark:border-gray-600 dark:text-gray-400">
            Fork
          </span>
        )}
        {repo.archived && (
          <span className="rounded-full border border-amber-300 bg-amber-50 px-2 text-xs font-medium text-amber-700 dark:border-amber-600 dark:bg-amber-900/30 dark:text-amber-400">
            Archived
          </span>
        )}
        <button
          onClick={() => onOpen(repo)}
          className="ml-auto rounded-lg border border-gray-300 px-3 py-1 text-sm hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-800"
        >
          Details
        </button>
      </div>

      <p className="mt-1 text-sm text-gray-700 dark:text-gray-300">
        {repo.description ?? "No description provided"}
      </p>

      {topics.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1">
          {topics.map((t) => (
            <span
              key={t}
              className="rounded-full bg-blue-50 px-2 py-0.5 text-xs text-blue-700 dark:bg-blue-900/40 dark:text-blue-300"
            >
              {t}
            </span>
          ))}
        </div>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-500 dark:text-gray-400">
        <span className="rounded-full bg-gray-100 px-2 py-0.5 text-gray-700 dark:bg-gray-800 dark:text-gray-300">
          {repo.language ?? "Plain Text / Other"}
        </span>
        <span>★ {formatNumber(repo.stargazers_count)}</span>
        <span>⑂ {formatNumber(repo.forks_count)}</span>
        <span>Updated {timeAgo(repo.updated_at)}</span>
      </div>
    </li>
  );
}
