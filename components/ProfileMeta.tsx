import type { GitHubUser } from "@/lib/types";
import { formatDate, withProtocol } from "@/lib/format";

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <li className="flex gap-3 py-2">
      <span className="w-24 shrink-0 text-gray-500 dark:text-gray-400">{label}</span>
      <span className="min-w-0 break-words">{children}</span>
    </li>
  );
}

export default function ProfileMeta({ user }: { user: GitHubUser }) {
  const blog = user.blog?.trim();

  return (
    <section className="w-full rounded-xl border border-gray-200 bg-white px-6 py-2 dark:border-gray-700 dark:bg-gray-900">
      <ul className="divide-y divide-gray-100 dark:divide-gray-800">
        {user.company && <Row label="Company">{user.company}</Row>}
        {user.location && <Row label="Location">{user.location}</Row>}
        {blog && (
          <Row label="Website">
            <a
              href={withProtocol(blog)}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:underline"
            >
              {blog}
            </a>
          </Row>
        )}
        {user.twitter_username && (
          <Row label="X / Twitter">
            <a
              href={`https://x.com/${user.twitter_username}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:underline"
            >
              @{user.twitter_username}
            </a>
          </Row>
        )}
        <Row label="Joined">{formatDate(user.created_at)}</Row>
      </ul>
    </section>
  );
}
