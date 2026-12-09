# Money&Me

**Kiến thức tài chính cùng Gen Z** — Practical, bilingual (Vietnamese / English) personal finance platform for Vietnamese Gen Z and high-school students.

**Live:** [https://moneyandme.vercel.app](https://moneyandme.vercel.app/)

---

## Overview

Money&Me combines everyday student spending tools with approachable financial education:

- **Student-Budget Food Map** ([/food](https://moneyandme.vercel.app/food)) — Discover affordable, student-friendly places to eat near schools with price ranges, tags, and community reviews.
- **Article Library** ([Vietnamese](https://moneyandme.vercel.app/library) · [English](https://moneyandme.vercel.app/en/library)) — Concise, practical guides on budgeting, saving, inflation, debt, taxes, scams, and investing.
- **My Wallet** ([/wallet](https://moneyandme.vercel.app/wallet)) — Spending jars, saving challenges, daily-life money guides, and reflection tools for building healthy financial habits.

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15 (App Router), React 19, TypeScript (strict) |
| Styling | Tailwind CSS 4 |
| Database | PostgreSQL (Neon) with Prisma 6 |
| Maps | Google Maps JavaScript API (`@vis.gl/react-google-maps`) |
| Hosting | Vercel |
| Testing | Vitest, ESLint, TypeScript, Playwright smoke suite |

## Local Development

### Prerequisites

- Node.js 20+
- `pnpm`

### Setup

```bash
pnpm install
cp .env.example .env          # configure environment variables (see .env.example)
pnpm db:local                 # starts a local Postgres instance on port 5544
pnpm exec prisma migrate deploy
pnpm db:seed
pnpm dev
```

### Verification

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

All four checks run automatically in GitHub Actions on every push and pull request.

## Production Deployment

Deployed on **Vercel** with **Neon** Postgres. `vercel.json` runs `pnpm vercel-build`, which generates the Prisma client, applies migrations, syncs editorial content, and builds the production bundle.

### Environment Variables

| Variable | Required | Purpose |
|---|---|---|
| `DATABASE_URL` | Yes | Neon pooled Postgres connection string |
| `DIRECT_URL` | Yes | Neon direct Postgres connection string for migrations |
| `AUTH_SECRET` | Yes | Signing secret (minimum 32 characters) |
| `APP_ORIGIN` | Yes | Canonical public URL (`https://moneyandme.vercel.app`) |
| `GOOGLE_MAPS_API_KEY` | Optional | Google Maps JS API key (HTTP referrer-restricted) |
| `GOOGLE_MAPS_MAP_ID` | Optional | Custom Google Maps Map ID |
| `GOOGLE_CLIENT_ID` / `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Optional | Enables Google Sign-In when configured |
| `GOOGLE_SITE_VERIFICATION` | Optional | Google Search Console HTML verification token |
