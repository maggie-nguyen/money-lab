#!/usr/bin/env tsx
/**
 * Import Foody.vn cached stores as VERIFIED, map-visible food spots — using
 * Foody's own coordinates plus a review-count filter to screen out the
 * virtual/ghost kitchens that Foody also lists (they rarely accumulate reviews,
 * while a real storefront does).
 *
 * This is the FREE verification path: no Google Places API, no browser scraping,
 * no Nominatim. A spot counts as a real physical storefront when it has a real
 * address, is not drink-only, sits inside the city box, and has at least
 * --min-reviews community reviews on Foody (default 10).
 *
 * Usage:
 *   pnpm map:import:foody-verified --dry-run
 *   pnpm map:import:foody-verified
 *   pnpm map:import:foody-verified --min-reviews=5
 *
 * Idempotent: dedup key (osmType="foody", osmId=storeId); re-running skips existing.
 * Reads the resumable cache in prisma/data/foody/ (refresh with `pnpm map:crawl:foody`).
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { FoodSpotSource } from "@prisma/client";
import { prisma } from "../../src/server/db";
import { uuidv7 } from "../../src/server/lib/ids";

const DATA_DIR = path.join(process.cwd(), "prisma/data/foody");
const CHEAP_MAX_VND = 60_000;
const CHEAP_MIN_VND = 1_000;
const DEFAULT_MIN_REVIEWS = 10;

const BBOX: Record<string, [number, number, number, number]> = {
  hanoi: [20.95, 105.72, 21.12, 106.0],
  saigon: [10.68, 106.55, 10.92, 106.85],
};

const CITY_CLUSTER: Record<string, string> = {
  "ho-chi-minh": "saigon",
  "ha-noi": "hanoi",
};

/** Drink-only stalls (trà sữa, cà phê, nước ép…) are not meals — excluded. */
const DRINK_RE =
  /(tra sua|trachanh|tra gung|daoa|dua tac|ca phe|caphe|cafe|coffee|milk ?tea|bubble tea|boba|nuoc ep|sinh to|smothie|smoothie|nuoc mia|da xay|bac xiu|yogurt|sua chua|kombucha|espresse|pepsi|coca)/i;

function normalize(s: string): string {
  return s.normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/g, "d").toLowerCase();
}

type Store = {
  id: number;
  name: string;
  address: string;
  district: string | null;
  lat: number | null;
  lng: number | null;
  detailUrl: string;
  cuisines: string[];
  avgRating: string | null;
  totalReview: number;
};

type PriceInfo = { min: number; max: number };

function priceTierTag(avg: number): string | null {
  if (avg <= 25_000) return "under-25k";
  if (avg <= 35_000) return "under-35k";
  if (avg <= 50_000) return "under-50k";
  return null;
}

/** Conservative dish→tag mapping; only canonical FoodTag slugs are emitted. */
function dishTags(name: string): string[] {
  const n = name.toLowerCase();
  const tags = new Set<string>();
  if (/phở|\bpho\b/.test(n)) tags.add("pho");
  if (/bún|\bbun\b|hủ tiếu|mì quảng/.test(n)) tags.add("noodles");
  if (/cơm|\bcom\b/.test(n)) tags.add("rice");
  if (/bánh mì|\bbanh mi\b/.test(n)) tags.add("banh-mi");
  if (/xôi|\bxoi\b/.test(n)) tags.add("sticky-rice");
  if (/ăn vặt|an vat|xiên|cá viên|ca vien|kimbap|tokbokki|bánh tráng|banh trang|cha|bún đậu/.test(n)) tags.add("snacks");
  if (/chè|\bche\b|kem|tráng miệng|sữa chua|sua chua/.test(n)) tags.add("dessert");
  return [...tags];
}

function loadJson<T>(file: string, fallback: T): T {
  const p = path.join(DATA_DIR, file);
  try {
    return JSON.parse(readFileSync(p, "utf8")) as T;
  } catch {
    return fallback;
  }
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const dryRun = args.includes("--dry-run");
  const minReviewsArg = args.find((a) => a.startsWith("--min-reviews="));
  const minReviews = minReviewsArg ? Number(minReviewsArg.slice("--min-reviews=".length)) : DEFAULT_MIN_REVIEWS;
  if (!Number.isInteger(minReviews) || minReviews < 0) {
    console.error("invalid --min-reviews (expected a non-negative integer)");
    process.exit(1);
  }

  // One-pass dedup set keyed on sourceRef (unique per Foody store, always set).
  // osmId is intentionally left null here, so sourceRef is the reliable idempotency key.
  const existingFoody = await prisma.foodSpot.findMany({
    where: { source: FoodSpotSource.foody },
    select: { sourceRef: true },
  });
  const existingRefs = new Set(
    existingFoody.map((s) => s.sourceRef).filter((x): x is string => x != null && x.length > 0),
  );

  let imported = 0;
  let skippedReviews = 0;
  let skippedOther = 0;
  const perCity: Record<string, number> = { hanoi: 0, saigon: 0 };

  for (const [citySlug, clusterSlug] of Object.entries(CITY_CLUSTER)) {
    const cluster = await prisma.foodCluster.findUnique({ where: { slug: clusterSlug } });
    if (!cluster) {
      console.warn(`skip (no cluster ${clusterSlug})`);
      continue;
    }
    const stores = loadJson<Record<string, Store>>(`stores-${citySlug}.json`, {});
    const prices = loadJson<Record<string, PriceInfo>>(`prices-${citySlug}.json`, {});
    const bbox = BBOX[clusterSlug]!;

    for (const store of Object.values(stores)) {
      const sourceRef = `https://www.foody.vn${store.detailUrl}`;
      const price = prices[String(store.id)];
      if (!price || !(price.min > 0)) {
        skippedOther++;
        continue;
      }
      const avg = Math.round((price.min + price.max) / 2);
      if (avg > CHEAP_MAX_VND || avg < CHEAP_MIN_VND) {
        skippedOther++;
        continue;
      }
      if (`${store.name} ${store.address}`.toLowerCase().includes("online")) {
        skippedOther++;
        continue;
      }
      if (DRINK_RE.test(normalize(store.name))) {
        skippedOther++;
        continue;
      }
      if (
        store.lat == null ||
        store.lng == null ||
        store.lat < bbox[0] ||
        store.lat > bbox[2] ||
        store.lng < bbox[1] ||
        store.lng > bbox[3]
      ) {
        skippedOther++;
        continue;
      }
      // Ghost-kitchen proxy: a real storefront has accumulated community reviews.
      if ((store.totalReview || 0) < minReviews) {
        skippedReviews++;
        continue;
      }
      if (existingRefs.has(sourceRef)) {
        skippedOther++;
        continue;
      }

      perCity[clusterSlug] = (perCity[clusterSlug] ?? 0) + 1;

      if (dryRun) {
        imported++;
        continue;
      }

      const tags = dishTags(store.name);
      const tier = priceTierTag(avg);
      if (tier) tags.push(tier);
      const rangeLabel =
        price.min === price.max
          ? `${Math.round(price.min / 1000)}k`
          : `${Math.round(price.min / 1000)}–${Math.round(price.max / 1000)}k`;

      await prisma.foodSpot.create({
        data: {
          id: uuidv7(),
          clusterId: cluster.id,
          name: store.name,
          address: [store.address, store.district].filter(Boolean).join(", "),
          lat: store.lat,
          lng: store.lng,
          avgPriceVnd: BigInt(avg),
          tags,
          note: `Giá bình quân đầu người ${rangeLabel} · Nguồn: Foody · ${store.totalReview} đánh giá`,
          source: FoodSpotSource.foody,
          sourceRef,
          verified: true,
          order: 500 + imported,
        },
      });
      existingRefs.add(sourceRef);
      imported++;
      if (imported % 100 === 0) console.log(`imported ${imported}…`);
    }
  }

  console.log(
    `Foody verified import${dryRun ? " (dry run — nothing written)" : ""}: ${imported} spots ` +
      `(hanoi=${perCity.hanoi}, saigon=${perCity.saigon}) at ≥${minReviews} reviews; ` +
      `skipped ${skippedReviews} below review threshold, ${skippedOther} other (unpriced/over-budget/online/drink/no-coord/duplicate).`,
  );
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());