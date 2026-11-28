"use client";
import { useEffect, useMemo, useState } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import type { Repo } from "@/lib/types";
import RepoCard from "./RepoCard";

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

async function fetchRepos(username: string, page: number): Promise<Repo[]> {
  const res = await fetch(
    `/api/github/${encodeURIComponent(username)}/repos?page=${page}`
  );
  if (!res.ok) throw new Error(`Could not load repositories (${res.status})`);
  return res.json();
}

export default function RepoList({ username }: { username: string }) {
  const [sort, setSort] = useState<SortKey>("stars");
  const [visible, setVisible] = useState(PAGE_SIZE);

  const {
    data,
    error,
    isLoading,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: ["repos", username],
    queryFn: ({ pageParam }) => fetchRepos(username, pageParam),
    initialPageParam: 1,
    getNextPageParam: (lastPage, pages) =>
      lastPage.length === PER_PAGE && pages.length < MAX_PAGES
        ? pages.length + 1
        : undefined,
  });

  // keep fetching until every page is loaded so sorting covers all repos
  useEffect(() => {
    if (hasNextPage && !isFetchingNextPage) fetchNextPage();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const repos = useMemo(() => data?.pages.flat() ?? [], [data]);
  const sorted = useMemo(() => [...repos].sort(sorters[sort]), [repos, sort]);

  if (isLoading) return <p className="text-gray-500">Loading repositories...</p>;
  if (error) return <p className="text-red-600">{(error as Error).message}</p>;
  if (repos.length === 0) {
    return <p className="text-gray-500">This user has no public repositories.</p>;
  }

  return (
    <section className="w-full">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold">
          Repositories ({sorted.length}
          {hasNextPage || isFetchingNextPage ? "+" : ""})
        </h2>
        <label className="flex items-center gap-2 text-sm text-gray-600">
          Sort by
          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value as SortKey);
              setVisible(PAGE_SIZE);
            }}
            className="rounded-lg border border-gray-300 px-3 py-1.5 text-black"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <ul className="flex flex-col gap-3">
        {sorted.slice(0, visible).map((repo) => (
          <RepoCard key={repo.id} repo={repo} />
        ))}
      </ul>

      {visible < sorted.length && (
        <button
          onClick={() => setVisible((v) => v + PAGE_SIZE)}
          className="mt-4 w-full rounded-lg border border-gray-300 py-2 font-medium hover:bg-gray-50"
        >
          Show more ({sorted.length - visible} remaining)
        </button>
      )}
    </section>
  );
}
