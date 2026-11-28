"use client";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import SearchBar from "@/components/SearchBar";
import SearchHistory from "@/components/SearchHistory";
import RateLimitIndicator from "@/components/RateLimitIndicator";
import TokenSettings from "@/components/TokenSettings";
import ErrorMessage from "@/components/ErrorMessage";
import ProfileHeader from "@/components/ProfileHeader";
import StatsBar from "@/components/StatsBar";
import ProfileMeta from "@/components/ProfileMeta";
import RepoList from "@/components/RepoList";
import { apiFetch } from "@/lib/api";
import { addToHistory, clearHistory, useSearchHistory } from "@/lib/history";
import type { GitHubUser } from "@/lib/types";

export default function Home() {
  const [input, setInput] = useState("");
  const [username, setUsername] = useState("");
  const history = useSearchHistory();

  const { data, error, isFetching, refetch } = useQuery({
    queryKey: ["user", username.toLowerCase()],
    queryFn: () =>
      apiFetch<GitHubUser>(`/api/github/${encodeURIComponent(username)}`),
    enabled: !!username,
  });

  // only usernames that actually resolved are remembered
  useEffect(() => {
    if (data) addToHistory(data.login);
  }, [data]);

  function search(name: string) {
    setInput(name);
    if (error && name.toLowerCase() === username.toLowerCase()) refetch();
    setUsername(name);
  }

  return (
    <main className="mx-auto flex max-w-3xl flex-col items-center gap-6 p-8">
      <h1 className="text-3xl font-bold">GitHub Profile Finder</h1>

      <SearchBar
        value={input}
        onChange={setInput}
        onSearch={search}
        loading={isFetching}
      />
      <SearchHistory items={history} onPick={search} onClear={clearHistory} />

      <div className="flex w-full max-w-xl flex-wrap items-center justify-between gap-2 text-sm">
        <RateLimitIndicator />
        <TokenSettings />
      </div>

      {error && <ErrorMessage error={error} onRetry={() => refetch()} />}
      {data && (
        <>
          <ProfileHeader user={data} />
          <StatsBar user={data} />
          <ProfileMeta user={data} />
          <RepoList key={data.login} username={data.login} />
        </>
      )}
    </main>
  );
}
