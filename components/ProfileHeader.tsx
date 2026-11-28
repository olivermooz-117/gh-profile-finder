import type { GitHubUser } from "@/lib/types";

export default function ProfileHeader({ user }: { user: GitHubUser }) {
  return (
    <section className="flex w-full flex-col items-center gap-5 rounded-xl border border-gray-200 bg-white p-6 text-center dark:border-gray-700 dark:bg-gray-900 sm:flex-row sm:items-start sm:text-left">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`${user.avatar_url}&s=240`}
        alt={`${user.login} avatar`}
        width={112}
        height={112}
        className="h-28 w-28 rounded-full border border-gray-200 dark:border-gray-600"
      />
      <div className="flex-1">
        <h2 className="text-2xl font-bold">{user.name ?? user.login}</h2>
        <p className="text-gray-500 dark:text-gray-400">@{user.login}</p>
        {user.bio && <p className="mt-2">{user.bio}</p>}
        <a
          href={user.html_url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-block text-blue-600 hover:underline"
        >
          View on GitHub →
        </a>
      </div>
    </section>
  );
}
