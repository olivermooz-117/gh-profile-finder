"use client";
import { useState } from "react";
import { ApiError } from "@/lib/api";

function describe(error: unknown, now: number) {
  if (error instanceof ApiError) {
    switch (error.kind) {
      case "not-found":
        return {
          title: "User not found",
          text: "We couldn't find that GitHub username. Check the spelling and try again.",
          retry: false,
        };
      case "invalid":
        return {
          title: "Invalid username",
          text: "GitHub usernames can only contain letters, numbers and hyphens.",
          retry: false,
        };
      case "auth":
        return {
          title: "Token rejected",
          text: "GitHub rejected your personal access token. Remove or replace it in the token settings.",
          retry: false,
        };
      case "rate-limit": {
        const when = error.reset
          ? `in about ${Math.max(1, Math.ceil((error.reset * 1000 - now) / 60000))} min`
          : "in a few minutes";
        return {
          title: "Rate limit reached",
          text: `GitHub's request limit has been used up. It resets ${when}. Adding a personal token raises the limit.`,
          retry: true,
        };
      }
      case "timeout":
        return {
          title: "Request timed out",
          text: "GitHub took too long to respond. Please try again.",
          retry: true,
        };
      case "network":
        return {
          title: "Connection problem",
          text: "We couldn't reach GitHub. Check your connection and try again.",
          retry: true,
        };
    }
  }
  return {
    title: "Something went wrong",
    text: error instanceof Error ? error.message : "Please try again.",
    retry: true,
  };
}

export default function ErrorMessage({
  error,
  onRetry,
}: {
  error: unknown;
  onRetry?: () => void;
}) {
  const [now] = useState(() => Date.now());
  const { title, text, retry } = describe(error, now);

  return (
    <div
      role="alert"
      className="w-full rounded-xl border border-red-200 bg-red-50 p-4 text-red-800 dark:border-red-800 dark:bg-red-950/40 dark:text-red-200"
    >
      <p className="font-semibold">{title}</p>
      <p className="mt-1 text-sm">{text}</p>
      {retry && onRetry && (
        <button
          onClick={onRetry}
          className="mt-3 rounded-lg border border-red-300 bg-white px-3 py-1 text-sm font-medium hover:bg-red-100 dark:border-red-700 dark:bg-red-900/50 dark:hover:bg-red-900"
        >
          Try again
        </button>
      )}
    </div>
  );
}
