# levian.dev — personal digital workspace

A responsive editorial portfolio built with Next.js 16, React 19, and TypeScript. The confirmed Fishing Village brief is preserved as one entry in a larger archive. Personal facts stay configurable and unfilled values are hidden rather than invented. The identity graph and particle canvas are interactive website experiments, not claims of shipped project work.

## Run locally

Requirements: Node.js 20.9+ and npm.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Configure personal content

Edit `src/data/profile.ts`. Add accurate biography, portrait path, technologies actually used, experience, education, certifications, milestones, interests, development setup, contact/social links, CV and project evidence. Empty fields and collections are hidden. See `PERSONAL_DATA_REQUIRED.md` for every field that can be configured.

Project detail fields include overview, objective/problem, contribution, process, architecture, challenges, results, future improvements, images, technologies, repository and demo. Add evidence only when it is real. The Fishing Village entry currently describes the confirmed in-development scope brief; no implementation claim, screenshot, personal contribution, code link or result was provided.

The terminal reads configured profile data through an allowlisted local parser; it does not invoke a system shell. Open it via the navigation button or ` and use the predefined commands. Ctrl/Cmd+K opens the command palette.

GitHub activity is intentionally absent until an actual public account is configured. Never place private tokens in frontend code. Technology logos can load from `cdn.simpleicons.org`; use local icon paths for a self-hosted build.

## Checks

```bash
npm run lint
npm run typecheck
npm run build
```

## Deployment

Deploy as a standard Next.js application on Vercel or another Node-compatible host. Set `NEXT_PUBLIC_SITE_URL` to the canonical public origin. A self-hosted server runs with `npm run build` followed by `npm run start`.

## Routes

- `/` — levian.dev workspace, archive, timeline and interactive experiments.
- `/work/[slug]` — data-driven case-study pages for configured projects.
- `/robots.txt`, `/sitemap.xml` — search indexing support.

Design decisions and verified QA status are documented in `DESIGN_SYSTEM.md`, `MOTION_SYSTEM.md`, and `ANTISLOP_AUDIT.md`.
