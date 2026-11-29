"use client";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { useDebounce } from "@/lib/useDebounce";

interface Suggestion {
  login: string;
  avatar_url: string;
}

export default function SearchBar({
  value,
  onChange,
  onSearch,
  loading,
}: {
  value: string;
  onChange: (value: string) => void;
  onSearch: (username: string) => void;
  loading?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);

  const typed = value.trim();
  const debounced = useDebounce(typed, 300);

  const { data, isFetching, isError } = useQuery({
    queryKey: ["suggest", debounced.toLowerCase()],
    queryFn: () =>
      apiFetch<{ items: Suggestion[] }>(
        `/api/search/users?q=${encodeURIComponent(debounced)}`
      ),
    enabled: open && debounced.length >= 3,
    staleTime: 60_000,
  });

  const items =
    typed.length >= 3 && typed === debounced && !isFetching && !isError
      ? (data?.items ?? [])
      : [];

  const showList = open && items.length > 0;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const picked = showList && active >= 0 ? items[active].login : typed;
    setOpen(false);
    setActive(-1);
    if (picked) onSearch(picked);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Escape") {
      setOpen(false);
      setActive(-1);
      return;
    }
    if (!showList) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => (i + 1) % items.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => (i <= 0 ? items.length - 1 : i - 1));
    }
  }

  return (
    <form onSubmit={submit} className="flex w-full max-w-xl gap-2">
      <div className="relative flex-1">
        <input
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            setOpen(true);
            setActive(-1);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          onKeyDown={onKeyDown}
          placeholder="Enter a GitHub username"
          aria-label="GitHub username"
          role="combobox"
          aria-expanded={showList}
          aria-controls="user-suggestions"
          aria-autocomplete="list"
          aria-activedescendant={
            showList && active >= 0 ? `suggestion-${active}` : undefined
          }
          autoComplete="off"
          className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-black outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-900 dark:text-white"
        />

        {showList && (
          <ul
            id="user-suggestions"
            role="listbox"
            className="absolute left-0 right-0 top-full z-20 mt-1 overflow-hidden rounded-lg border border-gray-200 bg-white shadow-lg dark:border-gray-700 dark:bg-gray-900"
          >
            {items.map((s, i) => (
              <li
                key={s.login}
                id={`suggestion-${i}`}
                role="option"
                aria-selected={i === active}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  setOpen(false);
                  setActive(-1);
                  onSearch(s.login);
                }}
                className={`flex cursor-pointer items-center gap-3 px-3 py-2 text-black dark:text-white ${
                  i === active
                    ? "bg-blue-50 dark:bg-blue-900/40"
                    : "hover:bg-gray-50 dark:hover:bg-gray-800"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`${s.avatar_url}&s=48`}
                  alt=""
                  width={24}
                  height={24}
                  className="h-6 w-6 rounded-full"
                />
                {s.login}
              </li>
            ))}
          </ul>
        )}

        {open && typed.length >= 3 && typed === debounced && isFetching && (
          <p
            role="status"
            className="absolute left-0 right-0 top-full z-20 mt-1 rounded-lg border border-gray-200 bg-white p-3 text-sm text-gray-500 shadow-lg dark:border-gray-700 dark:bg-gray-900"
          >
            Searching GitHub users...
          </p>
        )}

        {open && typed.length >= 3 && typed === debounced && isError && (
          <p
            role="status"
            className="absolute left-0 right-0 top-full z-20 mt-1 rounded-lg border border-gray-200 bg-white p-3 text-sm text-gray-500 shadow-lg dark:border-gray-700 dark:bg-gray-900"
          >
            Suggestions are unavailable. You can still press Enter to search.
          </p>
        )}

        {open &&
          typed.length >= 3 &&
          typed === debounced &&
          !isFetching &&
          !isError &&
          data &&
          items.length === 0 && (
            <p
              role="status"
              className="absolute left-0 right-0 top-full z-20 mt-1 rounded-lg border border-gray-200 bg-white p-3 text-sm text-gray-500 shadow-lg dark:border-gray-700 dark:bg-gray-900"
            >
              No matching users found.
            </p>
          )}
      </div>

      <button
        type="submit"
        disabled={loading}
        className="rounded-lg bg-blue-600 px-5 py-2 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
      >
        {loading ? "Searching..." : "Search"}
      </button>
    </form>
  );
}
