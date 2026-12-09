# Money&Me

**Live app:** [https://moneyandme.vercel.app](https://moneyandme.vercel.app/)

**Money&Me** (*Money and Me*) — *Kiến thức tài chính cùng Gen Z* — is a bilingual (Vietnamese / English) personal finance platform built for Vietnamese Gen Z and high-school students. It combines practical money education with everyday student spending tools.

## Explore the live app

- **Home:** [https://moneyandme.vercel.app](https://moneyandme.vercel.app/)
- **Student-Budget Food Map (Bản đồ quán ăn giá học sinh):** [https://moneyandme.vercel.app/food](https://moneyandme.vercel.app/food) — Tasty, affordable spots near schools with student prices, tags, and community reviews.
- **Article Library (Thư viện bài viết):** [Vietnamese](https://moneyandme.vercel.app/library) · [English](https://moneyandme.vercel.app/en/library) — Short, down-to-earth articles on spending, saving, inflation, debt, tax, scams, and investing.
- **My Wallet (`/wallet`):** Personal spending jars, saving challenges, daily-life money guides, and money-mindset reflections (free account).

## Tech stack

- **Framework:** Next.js 15 (App Router), React 19, TypeScript (strict)
- **Styling:** Tailwind CSS 4
- **Database:** Prisma 6 on PostgreSQL (Neon in production)
- **Maps:** Google Maps JavaScript API (`@vis.gl/react-google-maps`)
- **Hosting:** Vercel
- **Roles:** Two roles only (`LEARNER` and `ADMIN`)

## Running locally

```bash
pnpm install
cp .env.example .env          # fill AUTH_SECRET at minimum
pnpm db:local                 # embedded Postgres on 5544, leave running
pnpm exec prisma migrate deploy
pnpm db:seed                  # seed accounts, articles, challenges, and food spots
pnpm dev
```

The seed creates `admin@moneylab.local` / `admin12345` and `learner@moneylab.local` / `learner12345`.

## Quality & verification

| Command | What it covers |
|---|---|
| `pnpm lint` | ESLint flat config (`next/core-web-vitals` + `next/typescript`) |
| `pnpm typecheck` | TypeScript strict check (`noUncheckedIndexedAccess`) |
| `pnpm test` | Unit and API integration tests against an isolated Postgres instance on port 5545 |
| `pnpm build` | Production Next.js build |
| `pnpm smoke` | Headless Chrome walk across routes checking console errors, 4xx/5xx, and security headers |

`pnpm lint`, `pnpm typecheck`, `pnpm test`, and `pnpm build` run in CI on every push and pull request (`.github/workflows/ci.yml`).

## Deploying (Vercel + Neon)

Vercel hosts the full-stack Next.js app (App Router pages + `src/app/api/**/route.ts` serverless routes) backed by Neon Postgres.

`vercel.json` runs `pnpm vercel-build`, which generates the Prisma client, applies committed migrations, syncs editorial articles from `content/`, and builds the production bundle without touching user-owned records.

### Required production environment variables

| Variable | Description |
|---|---|
| `DATABASE_URL` | Neon pooled connection string (`-pooler` host) |
| `DIRECT_URL` | Neon direct connection string (`DATABASE_URL_UNPOOLED`) |
| `AUTH_SECRET` | Random secret of at least 32 characters |
| `APP_ORIGIN` | Exact public origin, e.g. `https://moneyandme.vercel.app` |

### Optional environment variables

| Variable | Description |
|---|---|
| `GOOGLE_MAPS_API_KEY` | Google Maps JS API key (restricted by HTTP referrer in Cloud Console) |
| `GOOGLE_MAPS_MAP_ID` | Optional custom Map ID for Advanced Markers |
| `GOOGLE_CLIENT_ID` / `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Enables Google Identity Services sign-in when both are set |
| `GOOGLE_SITE_VERIFICATION` | Optional Google Search Console HTML meta tag token |

`robots.txt`, `sitemap.xml`, canonical URLs, Open Graph tags, and JSON-LD structured data all derive from `APP_ORIGIN`.

## Documentation

Architecture, data model, API, content schema, and QA docs live in [`docs/`](docs/):

- [docs/00-OVERVIEW.md](docs/00-OVERVIEW.md) — Product scope, personas, and core rules
- [docs/01-ARCHITECTURE.md](docs/01-ARCHITECTURE.md) — Stack, layout, auth/JWT, rate limits, and security
- [docs/02-DATA-MODEL.md](docs/02-DATA-MODEL.md) — Database tables and indexes
- [docs/05-CONTENT-SCHEMA.md](docs/05-CONTENT-SCHEMA.md) — Article authoring JSON schema (`content/{locale}/articles.json`)
- [docs/08-PRODUCTION-QA.md](docs/08-PRODUCTION-QA.md) — Production QA checklist and runtime assumptions
- [docs/10-MAP-DATA-PIPELINE.md](docs/10-MAP-DATA-PIPELINE.md) — Student food map data pipeline
