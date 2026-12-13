# Starlight Citadel

Run `npm ci` on a fresh checkout, then `npm run dev`. Built with Node 24.18.0. The default local address is http://127.0.0.1:5173/.

## Personalize

Edit [citadelData.ts](src/data/citadelData.ts). The GitHub handle and project descriptions follow ManthanM06's public repositories. Ranks and class names are narrative labels. Project metrics are from repository documentation or feature counts, not production benchmarks. Add each project's public demo URL to its `live` field to replace the pending label.

Fill in LinkedIn and LeetCode profile URLs and replace the example email. Replace example books, notes, and difficulty counts, then update their example labels in [World.tsx](src/components/World.tsx). The 12 strings in `weeks` run from oldest week to newest, with one digit per day from rest (0) to heavy (3).

For production set `VITE_SITE_URL=https://your-domain.example` in .env.local before building. This makes the Open Graph image URL absolute. Serve the contents of dist at the domain root.

## Checks

- `npx tsc --noEmit && npm run build && npm run check` runs static checks, the deterministic game and path tests, then serves a temporary preview for both-theme screenshots at 375, 768 and 1440 pixels. Chrome must be installed.
- With the dev server running, `npm run journey` checks the interactive flows and blocked sprites. Set TEST_URL if the port differs. The dev-only fixture picker at `/?data=worst#stage2` also offers demo, empty, one and 1,000 quest states.
- [QA notes](QA.md) cover the review, test environment and limitations.
