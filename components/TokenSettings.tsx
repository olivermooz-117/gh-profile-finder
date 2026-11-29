"use client";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ApiError, apiFetch, refreshRateLimit } from "@/lib/api";
import { clearRateLimit } from "@/lib/rateLimit";
import { setToken, useHasToken } from "@/lib/token";

const TOKEN_RE = /^[A-Za-z0-9_-]{20,255}$/;

export default function TokenSettings() {
  const hasToken = useHasToken();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const t = value.trim();
    if (!TOKEN_RE.test(t)) {
      setMessage({ ok: false, text: "That doesn't look like a GitHub token." });
      return;
    }

    if (!setToken(t)) {
      setMessage({
        ok: false,
        text: "Your browser blocked session storage. Enable site storage and try again.",
      });
      return;
    }

    setBusy(true);
    clearRateLimit();
    try {
      await apiFetch("/api/rate-limit");
      setValue("");
      setMessage({ ok: true, text: "Token saved for this tab. Your limit is now active." });
      queryClient.invalidateQueries();
    } catch (err) {
      if (err instanceof ApiError && err.kind === "auth") {
        setToken(null);
        setMessage({
          ok: false,
          text: "GitHub rejected this token. Check that you copied all of it.",
        });
      } else {
        setValue("");
        setMessage({
          ok: true,
          text: "Token saved, but it couldn't be verified right now.",
        });
      }
    } finally {
      setBusy(false);
    }
  }

  function remove() {
    setToken(null);
    clearRateLimit();
    setMessage(null);
    queryClient.invalidateQueries();
    refreshRateLimit();
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="text-blue-600 hover:underline"
      >
        Personal token{hasToken ? " (active)" : ""}
      </button>

      {open && (
        <div className="w-full rounded-xl border border-gray-200 p-4 dark:border-gray-700">
          <p className="text-gray-600 dark:text-gray-400">
            Optional. Raises GitHub&apos;s limit from 60 to 5,000 requests/hour. It
            is kept in this browser tab only and cleared when you close it. Use a{" "}
            <a
              href="https://github.com/settings/personal-access-tokens/new"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:underline"
            >
              fine-grained token
            </a>{" "}
            with <strong>Public repositories (read-only)</strong>, never one with
            write access.
          </p>

          <form onSubmit={save} className="mt-3 flex gap-2">
            <input
              type="password"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="github_pat_..."
              autoComplete="off"
              spellCheck={false}
              aria-label="GitHub personal access token"
              className="min-w-0 flex-1 rounded-lg border border-gray-300 px-3 py-1.5 text-black outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-900 dark:text-white"
            />
            <button
              type="submit"
              disabled={busy || !value.trim()}
              className="rounded-lg bg-blue-600 px-4 py-1.5 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {busy ? "Checking..." : "Save"}
            </button>
            {hasToken && (
              <button
                type="button"
                onClick={remove}
                className="rounded-lg border border-gray-300 px-4 py-1.5 hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-800"
              >
                Remove
              </button>
            )}
          </form>

          {message && (
            <p className={`mt-2 ${message.ok ? "text-green-700 dark:text-green-400" : "text-red-600"}`}>
              {message.text}
            </p>
          )}
        </div>
      )}
    </>
  );
}
