"use client";
import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSanitize from "rehype-sanitize";
import type { Repo } from "@/lib/types";
import { formatNumber } from "@/lib/format";
import { ApiError, apiFetch } from "@/lib/api";
import ErrorMessage from "./ErrorMessage";

async function fetchReadme(owner: string, repo: string): Promise<{ content: string } | null> {
  try {
    return await apiFetch<{ content: string }>(
      `/api/readme/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`
    );
  } catch (err) {
    if (err instanceof ApiError && err.kind === "not-found") return null;
    throw err;
  }
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard unavailable */
    }
  }

  return (
    <button
      onClick={copy}
      className="shrink-0 rounded-md border border-gray-300 px-2 py-1 text-xs hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-800"
    >
      {copied ? "Copied" : "Copy"}
    </button>
  );
}

export default function RepoModal({
  repo,
  onClose,
}: {
  repo: Repo;
  onClose: () => void;
}) {
  const [owner, name] = repo.full_name.split("/");

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["readme", owner, name],
    queryFn: () => fetchReadme(owner, name),
  });

  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const previousFocus =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const dialog = dialogRef.current;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }

      if (e.key !== "Tab" || !dialog) return;

      const focusable = Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      );

      if (focusable.length === 0) {
        e.preventDefault();
        dialog.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKey);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;

      if (previousFocus?.isConnected) {
        previousFocus.focus();
      }
    };
  }, [onClose]);

  // make relative README paths point at GitHub, block unsafe protocols
  const urlTransform = (url: string, key: string) => {
    if (/^(https?:|mailto:|#)/i.test(url)) return url;
    if (url.startsWith("//")) return `https:${url}`;
    if (/^[a-z][a-z0-9+.-]*:/i.test(url)) return "";
    const clean = url.replace(/^\.?\//, "");
    return key === "src"
      ? `https://raw.githubusercontent.com/${owner}/${name}/HEAD/${clean}`
      : `https://github.com/${owner}/${name}/blob/HEAD/${clean}`;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        role="dialog"
        tabIndex={-1}
        aria-modal="true"
        aria-label={`${repo.name} details`}
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl bg-white text-gray-900 shadow-xl dark:bg-gray-900 dark:text-gray-100"
      >
        <div className="flex items-start justify-between gap-3 border-b border-gray-200 p-5 dark:border-gray-700">
          <div className="min-w-0">
            <h2 className="break-all text-xl font-bold">{repo.full_name}</h2>
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
              {repo.description ?? "No description provided"}
            </p>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-md border border-gray-300 px-3 py-1 text-sm hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-800"
          >
            ✕
          </button>
        </div>

        <div className="overflow-y-auto p-5">
          <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-3">
            <div>
              <dt className="text-gray-500 dark:text-gray-400">License</dt>
              <dd className="font-medium">{repo.license?.name ?? "No license"}</dd>
            </div>
            <div>
              <dt className="text-gray-500 dark:text-gray-400">Open issues</dt>
              <dd className="font-medium">{formatNumber(repo.open_issues_count)}</dd>
            </div>
            <div>
              <dt className="text-gray-500 dark:text-gray-400">Language</dt>
              <dd className="font-medium">{repo.language ?? "Plain Text / Other"}</dd>
            </div>
          </dl>

          {(repo.topics ?? []).length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1">
              {(repo.topics ?? []).map((t) => (
                <span
                  key={t}
                  className="rounded-full bg-blue-50 px-2 py-0.5 text-xs text-blue-700 dark:bg-blue-900/40 dark:text-blue-300"
                >
                  {t}
                </span>
              ))}
            </div>
          )}

          <div className="mt-4 flex flex-col gap-2 text-sm">
            {[
              { label: "HTTPS", url: repo.clone_url },
              { label: "SSH", url: repo.ssh_url },
            ].map((c) => (
              <div key={c.label} className="flex items-center gap-2">
                <span className="w-12 shrink-0 text-gray-500 dark:text-gray-400">{c.label}</span>
                <code className="min-w-0 flex-1 truncate rounded bg-gray-100 px-2 py-1 dark:bg-gray-800">
                  {c.url}
                </code>
                <CopyButton text={c.url} />
              </div>
            ))}
          </div>

          <a
            href={repo.html_url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-block text-sm text-blue-600 hover:underline"
          >
            Open on GitHub →
          </a>

          <hr className="my-5 border-gray-200 dark:border-gray-700" />

          <h3 className="mb-2 text-lg font-bold">README</h3>
          {isLoading && <p className="text-gray-500 dark:text-gray-400">Loading README...</p>}
          {error && <ErrorMessage error={error} onRetry={() => refetch()} />}
          {data === null && (
            <p className="text-gray-500 dark:text-gray-400">This repository has no README.</p>
          )}
          {data && (
            <div className="readme">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                rehypePlugins={[rehypeSanitize]}
                urlTransform={urlTransform}
                components={{
                  a: ({ href, children }) => (
                    <a href={href} target="_blank" rel="noopener noreferrer">
                      {children}
                    </a>
                  ),
                }}
              >
                {data.content}
              </ReactMarkdown>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
