# GitHub Profile Finder

Search any GitHub username and browse their public repositories without signing in.

**Live demo:** https://gh-profile-finder-psi.vercel.app

## Features

- Username search with debounced autocomplete and recent-search history
- Profile header, stats bar and contact/metadata (null fields hidden cleanly)
- Repository explorer: sort (stars, forks, updated, name), keyword and language filters, fork toggle
- Repo details modal with license, issues, topics, clone URLs and a sanitized Markdown README preview
- Live API quota indicator with reset countdown
- Friendly 404, empty, timeout and rate-limit states
- Optional personal access token, kept in the browser tab only

## Stack

Next.js (App Router), TypeScript, Tailwind CSS, TanStack Query, deployed on Vercel.
GitHub requests go through serverless API routes so the server token never reaches the browser.

## Run locally

```bash
npm install
echo "GITHUB_TOKEN=your_fine_grained_token" > .env.local
npm run dev
```

Create a fine-grained token with **Public repositories (read-only)** at
https://github.com/settings/personal-access-tokens/new

## Environment variables

| Name | Purpose |
| --- | --- |
| `GITHUB_TOKEN` | Server-side token that raises the GitHub API limit from 60 to 5,000 requests/hour |
