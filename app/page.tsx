"use client";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import SearchBar from "@/components/SearchBar";
import ProfileHeader from "@/components/ProfileHeader";
import StatsBar from "@/components/StatsBar";
import ProfileMeta from "@/components/ProfileMeta";
import RepoList from "@/components/RepoList";
import type { GitHubUser } from "@/lib/types";

async function fetchUser(username: string): Promise<GitHubUser> {
  const res = await fetch(`/api/github/${encodeURIComponent(username)}`);
  if (res.status === 404) throw new Error("User not found");
  if (!res.ok) throw new Error(`Request failed (${res.status})`);
  return res.json();
}

export default function Home() {
  const [username, setUsername] = useState("");

  const { data, error, isFetching } = useQuery({
    queryKey: ["user", username],
    queryFn: () => fetchUser(username),
    enabled: !!username,
  });

  return (
    <main className="mx-auto flex max-w-3xl flex-col items-center gap-6 p-8">
      <h1 className="text-3xl font-bold">GitHub Profile Finder</h1>
      <SearchBar onSearch={setUsername} loading={isFetching} />

      {error && <p className="text-red-600">{(error as Error).message}</p>}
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
