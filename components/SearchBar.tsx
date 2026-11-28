"use client";
import { useState } from "react";

export default function SearchBar({
  onSearch,
  loading,
}: {
  onSearch: (username: string) => void;
  loading?: boolean;
}) {
  const [value, setValue] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const name = value.trim();
    if (name) onSearch(name);
  }

  return (
    <form onSubmit={submit} className="flex w-full max-w-xl gap-2">
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Enter a GitHub username"
        aria-label="GitHub username"
        className="flex-1 rounded-lg border border-gray-300 px-4 py-2 text-black outline-none focus:ring-2 focus:ring-blue-500"
      />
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
