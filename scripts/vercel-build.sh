#!/usr/bin/env bash
# Vercel build. Database migrations and the catalog seed write to whatever
# DATABASE_URL this deployment has, so they run only for production deploys.
# A preview with its own database (a Neon branch, say) opts in by setting
# RUN_DB_SETUP=1 in the Preview environment.
set -euo pipefail

pnpm prisma generate

if [ "${VERCEL_ENV:-}" = "production" ] || [ "${RUN_DB_SETUP:-}" = "1" ]; then
  pnpm prisma migrate deploy
  pnpm content:seed:catalog
else
  echo "Skipping migrations and catalog seed for VERCEL_ENV=${VERCEL_ENV:-unset} (set RUN_DB_SETUP=1 to run them)."
fi

pnpm next build
