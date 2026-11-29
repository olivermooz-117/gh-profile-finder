// @vitest-environment jsdom

import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import type { Repo } from "@/lib/types";
import RepoModal from "./RepoModal";

vi.mock("@tanstack/react-query", () => ({
  useQuery: () => ({
    data: null,
    isLoading: false,
    error: null,
    refetch: vi.fn(),
  }),
}));

const repo = {
  id: 1,
  name: "demo",
  full_name: "octocat/demo",
  description: "Demo repository",
  license: null,
  open_issues_count: 0,
  language: "TypeScript",
  topics: [],
  clone_url: "https://github.com/octocat/demo.git",
  ssh_url: "git@github.com:octocat/demo.git",
  html_url: "https://github.com/octocat/demo",
} as unknown as Repo;

function ModalHarness() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Open details
      </button>

      {open && (
        <RepoModal
          repo={repo}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}

afterEach(() => {
  cleanup();
});

describe("RepoModal accessibility", () => {
  it("closes with Escape and restores focus to the opener", async () => {
    render(<ModalHarness />);

    const opener = screen.getByRole("button", {
      name: "Open details",
    });

    opener.focus();
    fireEvent.click(opener);

    const close = await screen.findByRole("button", {
      name: "Close",
    });

    expect(document.activeElement).toBe(close);

    fireEvent.keyDown(document, { key: "Escape" });

    await waitFor(() => {
      expect(screen.queryByRole("dialog")).toBeNull();
    });

    expect(document.activeElement).toBe(opener);
  });

  it("keeps keyboard focus inside the modal", async () => {
    render(<ModalHarness />);

    fireEvent.click(
      screen.getByRole("button", { name: "Open details" })
    );

    const dialog = await screen.findByRole("dialog");

    const close = screen.getByRole("button", { name: "Close" });
    const lastLink = screen.getByRole("link", {
      name: /Open on GitHub/,
    });

    close.focus();

    fireEvent.keyDown(close, {
      key: "Tab",
      shiftKey: true,
    });

    expect(document.activeElement).toBe(lastLink);

    fireEvent.keyDown(lastLink, { key: "Tab" });

    expect(document.activeElement).toBe(close);
    expect(dialog.contains(document.activeElement)).toBe(true);
  });
});
