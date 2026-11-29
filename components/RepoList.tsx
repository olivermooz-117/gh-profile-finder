"use client";
import { useCallback, useMemo, useState } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import type { Repo } from "@/lib/types";
import { apiFetch } from "@/lib/api";
import ErrorMessage from "./ErrorMessage";
import RepoCard from "./RepoCard";
import RepoModal from "./RepoModal";

const PER_PAGE = 100;
const MAX_PAGES = 10;
const PAGE_SIZE = 30;

type SortKey = "stars" | "forks" | "updated" | "name";

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "stars", label: "Most stars" },
  { value: "forks", label: "Most forks" },
  { value: "updated", label: "Recently updated" },
  { value: "name", label: "Name (A–Z)" },
];

const sorters: Record<SortKey, (a: Repo, b: Repo) => number> = {
  stars: (a, b) => (b.stargazers_count ?? 0) - (a.stargazers_count ?? 0),
  forks: (a, b) => (b.forks_count ?? 0) - (a.forks_count ?? 0),
  updated: (a, b) => Date.parse(b.updated_at) - Date.parse(a.updated_at),
  name: (a, b) =>
    a.name.localeCompare(b.name, undefined, { sensitivity: "base" }),
};

const langOf = (r: Repo) => r.language ?? "Plain Text / Other";

const fetchRepos = (username: string, page: number) =>
  apiFetch<Repo[]>(
    `/api/github/${encodeURIComponent(username)}/repos?page=${page}`
  );

export default function RepoList({ username }: { username: string }) {
  const [sort, setSort] = useState<SortKey>("stars");
  const [keyword, setKeyword] = useState("");
  const [language, setLanguage] = useState("all");
  const [showForks, setShowForks] = useState(true);
  const [showArchived, setShowArchived] = useState(true);
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [selected, setSelected] = useState<Repo | null>(null);

  const closeModal = useCallback(() => setSelected(null), []);

  const {
    data,
    error,
    isLoading,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
    refetch,
  } = useInfiniteQuery({
    queryKey: ["repos", username],
    queryFn: ({ pageParam }) => fetchRepos(username, pageParam),
    initialPageParam: 1,
    getNextPageParam: (lastPage, pages) =>
      lastPage.length === PER_PAGE && pages.length < MAX_PAGES
        ? pages.length + 1
        : undefined,
  });

  const repos = useMemo(() => data?.pages.flat() ?? [], [data]);

  const languages = useMemo(
    () => [...new Set(repos.map(langOf))].sort((a, b) => a.localeCompare(b)),
    [repos]
  );

  const sorted = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return repos
      .filter(
        (r) =>
          (showForks || !r.fork) &&
          (showArchived || !r.archived) &&
          (language === "all" || langOf(r) === language) &&
          (!q ||
            r.name.toLowerCase().includes(q) ||
            (r.description ?? "").toLowerCase().includes(q) ||
            (r.topics ?? []).some((t) => t.toLowerCase().includes(q)))
      )
      .sort(sorters[sort]);
  }, [repos, keyword, language, showForks, showArchived, sort]);

  function clearFilters() {
    setKeyword("");
    setLanguage("all");
    setShowForks(true);
    setShowArchived(true);
    setVisible(PAGE_SIZE);
  }

  async function loadNextPage() {
    const result = await fetchNextPage();

    if (result.isError || !result.data) return;

    const loadedCount = result.data.pages.reduce(
      (total, page) => total + page.length,
      0
    );

    setVisible((current) =>
      Math.min(current + PER_PAGE, loadedCount)
    );
  }

  if (isLoading) return <p className="text-gray-500">Loading repositories...</p>;
  if (repos.length === 0 && error) {
    return <ErrorMessage error={error} onRetry={() => refetch()} />;
  }
  if (repos.length === 0) {
    return (
      <div className="w-full rounded-xl border border-dashed border-gray-300 p-6 text-center text-gray-500 dark:border-gray-600">
        This user has no public repositories yet.
      </div>
    );
  }

  const loadingMore = hasNextPage || isFetchingNextPage;
  const countLabel =
    sorted.length === repos.length
      ? `${sorted.length}`
      : `${sorted.length} of ${repos.length}`;

  return (
    <section className="w-full">
      <h2 className="mb-3 text-xl font-bold">
        Repositories ({countLabel}
        {loadingMore ? "+" : ""})
      </h2>

      {isFetchNextPageError && (
        <div className="mb-4">
          <ErrorMessage error={error} onRetry={() => fetchNextPage()} />
        </div>
      )}

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <input
          value={keyword}
          onChange={(e) => {
            setKeyword(e.target.value);
            setVisible(PAGE_SIZE);
          }}
          placeholder="Filter by keyword"
          aria-label="Filter repositories by keyword"
          className="min-w-[10rem] flex-1 rounded-lg border border-gray-300 px-3 py-1.5 text-black outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-900 dark:text-white"
        />

        <select
          value={language}
          onChange={(e) => {
            setLanguage(e.target.value);
            setVisible(PAGE_SIZE);
          }}
          aria-label="Filter by language"
          className="rounded-lg border border-gray-300 px-3 py-1.5 text-black dark:border-gray-600 dark:bg-gray-900 dark:text-white"
        >
          <option value="all">All languages</option>
          {languages.map((l) => (
            <option key={l} value={l}>
              {l}
            </option>
          ))}
        </select>

        <select
          value={sort}
          onChange={(e) => {
            setSort(e.target.value as SortKey);
            setVisible(PAGE_SIZE);
          }}
          aria-label="Sort repositories"
          className="rounded-lg border border-gray-300 px-3 py-1.5 text-black dark:border-gray-600 dark:bg-gray-900 dark:text-white"
        >
          {SORT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>

        <label className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
          Show forks
          <button
            type="button"
            role="switch"
            aria-checked={showForks}
            onClick={() => {
              setShowForks((v) => !v);
              setVisible(PAGE_SIZE);
            }}
            className={`relative h-6 w-11 rounded-full transition-colors ${
              showForks ? "bg-blue-600" : "bg-gray-300 dark:bg-gray-600"
            }`}
          >
            <span
              className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
                showForks ? "translate-x-5" : ""
              }`}
            />
          </button>
        </label>

        <label className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
          Show archived
          <button
            type="button"
            role="switch"
            aria-checked={showArchived}
            onClick={() => {
              setShowArchived((v) => !v);
              setVisible(PAGE_SIZE);
            }}
            className={`relative h-6 w-11 rounded-full transition-colors ${
              showArchived ? "bg-blue-600" : "bg-gray-300 dark:bg-gray-600"
            }`}
          >
            <span
              className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
                showArchived ? "translate-x-5" : ""
              }`}
            />
          </button>
        </label>
      </div>

      {sorted.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-300 p-6 text-center text-gray-500 dark:border-gray-600">
          No repositories match your filters.{" "}
          <button onClick={clearFilters} className="text-blue-600 hover:underline">
            Clear filters
          </button>
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {sorted.slice(0, visible).map((repo) => (
            <RepoCard key={repo.id} repo={repo} onOpen={setSelected} />
          ))}
        </ul>
      )}

      {visible < sorted.length && (
        <button
          type="button"
          onClick={() => setVisible((v) => v + PAGE_SIZE)}
          className="mt-4 w-full rounded-lg border border-gray-300 py-2 font-medium hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-800"
        >
          Show more ({sorted.length - visible} remaining)
        </button>
      )}

      {hasNextPage && (
        <button
          type="button"
          onClick={() => void loadNextPage()}
          disabled={isFetchingNextPage}
          className="mt-3 w-full rounded-lg bg-blue-600 py-2 font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isFetchingNextPage
            ? "Loading next page..."
            : "Load next 100 repositories"}
        </button>
      )}

      {!hasNextPage && repos.length >= PER_PAGE * MAX_PAGES && (
        <p className="mt-3 text-center text-sm text-gray-500 dark:text-gray-400">
          This view is limited to the first{" "}
          {(PER_PAGE * MAX_PAGES).toLocaleString()} repositories.
        </p>
      )}

      {selected && <RepoModal repo={selected} onClose={closeModal} />}
    </section>
  );
}
