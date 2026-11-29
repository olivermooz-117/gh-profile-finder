// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { Repo } from "@/lib/types";

const mocks = vi.hoisted(() => ({
  apiFetch: vi.fn(),
}));

vi.mock("@/lib/api", () => ({
  apiFetch: mocks.apiFetch,
}));

vi.mock("./RepoCard", () => ({
  default: ({ repo }: { repo: { name: string } }) => (
    <li>{repo.name}</li>
  ),
}));

vi.mock("./RepoModal", () => ({
  default: () => null,
}));

import RepoList from "./RepoList";

function makeRepos(start: number, count: number): Repo[] {
  return Array.from({ length: count }, (_, index) => {
    const number = start + index;

    return {
      id: number + 1,
      name: `repo-${number}`,
      full_name: `octocat/repo-${number}`,
      description: null,
      fork: false,
      archived: false,
      language: "TypeScript",
      topics: [],
      stargazers_count: 0,
      forks_count: 0,
      updated_at: "2026-01-01T00:00:00Z",
    } as unknown as Repo;
  });
}

function renderRepoList() {
  const client = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });

  return render(
    <QueryClientProvider client={client}>
      <RepoList username="octocat" />
    </QueryClientProvider>
  );
}

beforeEach(() => {
  mocks.apiFetch.mockReset();
});

afterEach(() => {
  cleanup();
});

describe("RepoList pagination", () => {
  it("shows 100 additional repositories after loading the next page", async () => {
    const firstPage = makeRepos(0, 100);
    const secondPage = makeRepos(100, 100);

    mocks.apiFetch.mockImplementation(async (url: string) => {
      const page = new URL(url, "http://localhost").searchParams.get("page");
      return page === "1" ? firstPage : secondPage;
    });

    renderRepoList();

    const list = await screen.findByRole("list");

    await waitFor(() => {
      expect(within(list).getAllByRole("listitem")).toHaveLength(30);
    });

    fireEvent.click(
      screen.getByRole("button", {
        name: "Load next 100 repositories",
      })
    );

    await waitFor(() => {
      expect(within(list).getAllByRole("listitem")).toHaveLength(130);
    });

    expect(within(list).getByText("repo-129")).toBeTruthy();
    expect(within(list).queryByText("repo-130")).toBeNull();
  });

  it("does not display more repositories than have been loaded", async () => {
    const firstPage = makeRepos(0, 100);
    const lastPage = makeRepos(100, 35);

    mocks.apiFetch.mockImplementation(async (url: string) => {
      const page = new URL(url, "http://localhost").searchParams.get("page");
      return page === "1" ? firstPage : lastPage;
    });

    renderRepoList();

    const list = await screen.findByRole("list");

    await waitFor(() => {
      expect(within(list).getAllByRole("listitem")).toHaveLength(30);
    });

    fireEvent.click(
      screen.getByRole("button", {
        name: "Load next 100 repositories",
      })
    );

    await waitFor(() => {
      expect(within(list).getAllByRole("listitem")).toHaveLength(130);
    });

    // The pagination button reveals 100 additional items, not
    // necessarily every item in a shorter final page.
    expect(within(list).getByText("repo-129")).toBeTruthy();
    expect(within(list).queryByText("repo-130")).toBeNull();

    fireEvent.click(
      screen.getByRole("button", {
        name: "Show more (5 remaining)",
      })
    );

    await waitFor(() => {
      expect(within(list).getAllByRole("listitem")).toHaveLength(135);
    });

    expect(within(list).getByText("repo-134")).toBeTruthy();
  });
});
