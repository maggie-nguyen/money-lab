#!/usr/bin/env tsx
/**
 * Backfill external ratings (Foody's own avgRating on a 0-10 scale and
 * totalReview count) onto existing food spots, matched by sourceRef.
 *
 * The Foody crawl cache (prisma/data/foody/stores-*.json) already carries
 * these numbers; the spot importer only kept them inside the note text.
 * This script copies them into the dedicated extRating / extReviewCount
 * columns so the UI can show a credited rating without re-crawling.
 *
 * Usage:
 *   pnpm exec tsx --tsconfig tsconfig.json scripts/map-import/import-ext-ratings.ts --dry-run
 *   pnpm exec tsx --tsconfig tsconfig.json scripts/map-import/import-ext-ratings.ts
 *
 * Idempotent: safe to re-run; only rows whose values changed are updated.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { prisma } from "../../src/server/db";

const DATA_DIR = path.join(process.cwd(), "prisma/data/foody");
const CITIES = ["ho-chi-minh", "ha-noi"];

type Store = {
  id: number;
  detailUrl: string;
  avgRating: string | null;
  totalReview: number;
};

async function main(): Promise<void> {
  const dryRun = process.argv.includes("--dry-run");
  const byRef = new Map<string, { rating: number | null; count: number | null }>();

  for (const city of CITIES) {
    const file = path.join(DATA_DIR, `stores-${city}.json`);
    let stores: Record<string, Store>;
    try {
      stores = JSON.parse(readFileSync(file, "utf8"));
    } catch {
      console.warn(`no store cache for ${city}, skipped`);
      continue;
    }
    for (const store of Object.values(stores)) {
      const rating = store.avgRating != null ? Number(store.avgRating) : null;
      byRef.set(`https://www.foody.vn${store.detailUrl}`, {
        rating: rating != null && Number.isFinite(rating) ? rating : null,
        count: store.totalReview > 0 ? store.totalReview : null,
      });
    }
  }

  const spots = await prisma.foodSpot.findMany({
    where: { source: "foody" },
    select: { id: true, name: true, sourceRef: true, note: true, extRating: true, extReviewCount: true },
  });

  // The importer baked "· N đánh giá" into the note text; the UI now shows the
  // count in a dedicated credited chip, so strip the suffix to avoid duplication.
  const NOTE_COUNT_SUFFIX = / · [\d.,]+ đánh giá$/;

  let updated = 0;
  let unmatched = 0;
  for (const spot of spots) {
    const ext = byRef.get(spot.sourceRef);
    if (!ext) {
      unmatched++;
      continue;
    }
    const cleanNote = spot.note.replace(NOTE_COUNT_SUFFIX, "");
    const noteChanged = cleanNote !== spot.note;
    if (spot.extRating === ext.rating && spot.extReviewCount === ext.count && !noteChanged) continue;
    if (!dryRun) {
      await prisma.foodSpot.update({
        where: { id: spot.id },
        data: {
          extRating: ext.rating,
          extReviewCount: ext.count,
          ...(noteChanged ? { note: cleanNote } : {}),
        },
      });
    }
    updated++;
  }

  console.log(
    `${dryRun ? "[dry-run] would update" : "updated"}=${updated} unmatched=${unmatched} foodySpots=${spots.length}`,
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());