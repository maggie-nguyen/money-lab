#!/usr/bin/env tsx
/**
 * Import curated food spots collected from blogs, TikTok, Threads or Google Maps lists.
 *
 * Usage:
 *   pnpm food:import-curated prisma/data/curated-spots.sample.json
 *   pnpm food:import-curated path/to/spots.json --dry-run
 *
 * Idempotent: each item is matched to an existing spot by (clusterId, name),
 * falling back to (clusterId, address); re-running updates instead of duplicating.
 * Spots without coordinates (and no resolvable googleMapsUrl) are skipped, because
 * map pins require lat/lng. Short links (maps.app.goo.gl/...) are followed hop by
 * hop, and every redirect target is re-checked against the Google Maps host
 * allowlist (isAllowedGoogleMapsUrl) before being fetched.
 */
import fs from "node:fs";
import path from "node:path";
import { FoodSpotSource } from "@prisma/client";
import { isAllowedGoogleMapsUrl, isValidLatLng, parseGoogleMapsUrl } from "../../src/lib/googleMaps";
import { FoodTag, isInVietnam } from "../../src/lib/map";
import { prisma } from "../../src/server/db";
import { uuidv7 } from "../../src/server/lib/ids";
import { CITY_BBOX, distanceMeters, slugify, walkMinutes } from "./geo";

const MIN_PRICE_VND = 1_000;
const MAX_PRICE_VND = 60_000; // MAX_STUDENT_MEAL_VND
const SCHOOL_LINK_RADIUS_M = 500;
const MAX_REDIRECTS = 8;

const VALID_TAGS = new Set<string>(Object.values(FoodTag));

interface CuratedSpot {
  clusterSlug: string;
  name: string;
  address: string;
  avgPriceVnd: number;
  tags: string[];
  note: string;
  googleMapsUrl?: string;
  googlePlaceId?: string;
  lat?: number;
  lng?: number;
  sourceUrl?: string;
}

function priceTierTag(priceVnd: number): string | null {
  if (priceVnd <= 25_000) return FoodTag.UNDER_25K;
  if (priceVnd <= 35_000) return FoodTag.UNDER_35K;
  if (priceVnd <= 50_000) return FoodTag.UNDER_50K;
  return null;
}

/** Validate + normalize one JSON entry; returns null with a warning when unusable. */
function normalizeItem(raw: unknown, index: number): CuratedSpot | null {
  const item = (raw ?? {}) as Partial<CuratedSpot>;
  const label = `#${index} ${typeof item.name === "string" ? item.name : "(unnamed)"}`;

  const name = typeof item.name === "string" ? item.name.trim() : "";
  const address = typeof item.address === "string" ? item.address.trim() : "";
  const clusterSlug = typeof item.clusterSlug === "string" ? item.clusterSlug.trim() : "";
  const note = typeof item.note === "string" ? item.note.trim() : "";
  const priceVnd = typeof item.avgPriceVnd === "number" ? item.avgPriceVnd : NaN;

  if (!name) {
    console.warn(`skip ${label}: missing name`);
    return null;
  }
  if (!address) {
    console.warn(`skip ${label}: missing address`);
    return null;
  }
  if (!clusterSlug) {
    console.warn(`skip ${label}: missing clusterSlug`);
    return null;
  }
  if (!Number.isFinite(priceVnd) || priceVnd < MIN_PRICE_VND || priceVnd > MAX_PRICE_VND) {
    console.warn(`skip ${label}: avgPriceVnd must be ${MIN_PRICE_VND}..${MAX_PRICE_VND}`);
    return null;
  }
  if (!note) {
    console.warn(`skip ${label}: missing note (editorial intro)`);
    return null;
  }

  const rawTags = Array.isArray(item.tags) ? item.tags : [];
  const tags = [...new Set(rawTags.filter((t): t is string => typeof t === "string" && VALID_TAGS.has(t)))];
  const invalid = rawTags.filter((t) => typeof t !== "string" || !VALID_TAGS.has(t));
  if (invalid.length) console.warn(`  ~ ${label}: ignoring invalid tags: ${invalid.join(", ")}`);
  const tier = priceTierTag(priceVnd);
  if (tier && !tags.includes(tier)) tags.push(tier);

  const hasLat = typeof item.lat === "number";
  const hasLng = typeof item.lng === "number";
  if (hasLat !== hasLng) {
    console.warn(`skip ${label}: lat and lng must be provided together`);
    return null;
  }
  const lat = hasLat ? item.lat : undefined;
  const lng = hasLng ? item.lng : undefined;
  if (lat != null && lng != null && !isValidLatLng(lat, lng)) {
    console.warn(`skip ${label}: lat/lng out of valid range (swapped or sign error?)`);
    return null;
  }

  return {
    clusterSlug,
    name: name.slice(0, 120),
    address: address.slice(0, 200),
    avgPriceVnd: Math.round(priceVnd),
    tags,
    note: note.slice(0, 400),
    googleMapsUrl: typeof item.googleMapsUrl === "string" ? item.googleMapsUrl.trim() : undefined,
    googlePlaceId: typeof item.googlePlaceId === "string" ? item.googlePlaceId.trim() || undefined : undefined,
    lat,
    lng,
    sourceUrl: typeof item.sourceUrl === "string" ? item.sourceUrl.trim() || undefined : undefined,
  };
}

/**
 * Resolve (lat, lng) for an item: explicit coordinates win; otherwise follow the
 * Google Maps link (safe redirects, allowlist-checked at every hop) and parse it.
 */
async function resolveCoords(item: CuratedSpot): Promise<{ lat: number; lng: number } | null> {
  if (item.lat != null && item.lng != null) return { lat: item.lat, lng: item.lng };

  const raw = item.googleMapsUrl;
  if (!raw) return null;
  if (!isAllowedGoogleMapsUrl(raw)) {
    console.warn(`  ! ${item.name}: googleMapsUrl host not in Google Maps allowlist`);
    return null;
  }

  let url = raw;
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    const direct = parseGoogleMapsUrl(url);
    if (direct) return { lat: direct.lat, lng: direct.lng };

    let res: Response;
    try {
      res = await fetch(url, {
        redirect: "manual",
        headers: { "User-Agent": "MoneyLab-FoodMap/1.0 (curated import)" },
        signal: AbortSignal.timeout(15_000),
      });
    } catch {
      console.warn(`  ! ${item.name}: failed to fetch ${url}`);
      return null;
    }

    const location = res.headers.get("location");
    await res.body?.cancel().catch(() => undefined);
    if (res.status >= 300 && res.status < 400 && location) {
      let next: string;
      try {
        next = new URL(location, url).toString();
      } catch {
        return null;
      }
      if (!isAllowedGoogleMapsUrl(next)) {
        console.warn(`  ! ${item.name}: redirect target not allowed: ${next}`);
        return null;
      }
      url = next;
      continue;
    }
    return null;
  }
  console.warn(`  ! ${item.name}: too many redirects`);
  return null;
}

/** Coordinates must sit inside the cluster's city box (or at least Vietnam). */
function withinClusterBounds(clusterSlug: string, lat: number, lng: number): boolean {
  const bbox = CITY_BBOX[clusterSlug]?.bbox;
  if (!bbox) return isInVietnam(lat, lng);
  const [south, west, north, east] = bbox;
  return lat >= south && lat <= north && lng >= west && lng <= east;
}

function tokenOverlap(a: string, b: string): number {
  const at = a.split("-").filter((t) => t.length > 1);
  const bt = new Set(b.split("-"));
  if (!at.length) return 0;
  let inter = 0;
  for (const t of at) if (bt.has(t)) inter++;
  return inter / at.length;
}

interface ExistingSpotRow {
  id: string;
  clusterId: string;
  name: string;
  address: string;
  googlePlaceId: string | null;
  sourceRef: string;
}

/**
 * Idempotent match: slug-normalized name first (case/diacritics/spacing insensitive),
 * then address — but only when the names look like the same shop, so a curated spot
 * never overwrites an unrelated stall that merely shares a building address.
 */
function findExistingRow(
  item: CuratedSpot,
  clusterId: string,
  rows: ExistingSpotRow[],
): ExistingSpotRow | undefined {
  const inCluster = rows.filter((r) => r.clusterId === clusterId);
  const itemSlug = slugify(item.name, 64);
  const nameMatch = inCluster.find((r) => slugify(r.name, 64) === itemSlug);
  if (nameMatch) return nameMatch;

  const addrMatch = inCluster.find((r) => r.address === item.address);
  if (addrMatch) {
    if (tokenOverlap(itemSlug, slugify(addrMatch.name, 64)) >= 0.5) return addrMatch;
    console.warn(
      `  ! "${item.name}": address matches existing "${addrMatch.name}" but the name differs — importing as a new spot`,
    );
  }
  return undefined;
}

/** Link a spot to its nearest school within 500 m (same rule as createCommunityFoodSpot). */
async function linkNearestSchool(
  spotId: string,
  clusterId: string,
  lat: number,
  lng: number,
): Promise<boolean> {
  const schools = await prisma.school.findMany({
    where: { clusterId, lat: { not: null }, lng: { not: null } },
    select: { id: true, lat: true, lng: true },
  });
  const best = schools
    .filter((s) => s.lat != null && s.lng != null)
    .map((s) => ({ schoolId: s.id, d: distanceMeters(lat, lng, s.lat!, s.lng!) }))
    .filter((x) => x.d <= SCHOOL_LINK_RADIUS_M)
    .sort((a, b) => a.d - b.d)[0];
  if (!best) return false;

  const existing = await prisma.foodSpotSchool.findUnique({
    where: { spotId_schoolId: { spotId, schoolId: best.schoolId } },
    select: { spotId: true },
  });
  await prisma.foodSpotSchool.upsert({
    where: { spotId_schoolId: { spotId, schoolId: best.schoolId } },
    create: {
      spotId,
      schoolId: best.schoolId,
      isPrimary: true,
      distanceMeters: Math.round(best.d),
      walkMinutes: walkMinutes(best.d),
      note: "Gần trường — danh sách tuyển chọn",
    },
    update: {
      isPrimary: true,
      distanceMeters: Math.round(best.d),
      walkMinutes: walkMinutes(best.d),
    },
  });
  // Exactly one primary school per spot, even if an earlier run linked another.
  await prisma.foodSpotSchool.updateMany({
    where: { spotId, NOT: { schoolId: best.schoolId } },
    data: { isPrimary: false },
  });
  return existing == null;
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const fileArg = args.find((a) => !a.startsWith("--"));
  const dryRun = args.includes("--dry-run");

  if (!fileArg) {
    console.error(
      "Usage: pnpm food:import-curated <spots.json> [--dry-run]\n" +
        "Example: pnpm food:import-curated prisma/data/curated-spots.sample.json --dry-run",
    );
    process.exit(1);
  }

  const absPath = path.resolve(fileArg);
  const parsed: unknown = JSON.parse(fs.readFileSync(absPath, "utf8"));
  if (!Array.isArray(parsed)) {
    console.error(`${path.basename(absPath)}: expected a JSON array of curated spots.`);
    process.exit(1);
  }

  const items = parsed
    .map((raw, i) => normalizeItem(raw, i + 1))
    .filter((x): x is CuratedSpot => x != null);
  console.log(`${path.basename(absPath)}: ${items.length}/${parsed.length} items valid${dryRun ? " (dry run)" : ""}.`);
  if (!items.length) return;

  const clusters = await prisma.foodCluster.findMany({ select: { id: true, slug: true } });
  const clusterIdBySlug = new Map(clusters.map((c) => [c.slug, c.id]));

  // Snapshot existing spots once; the in-memory list is kept in sync so duplicate
  // items inside the same JSON file also match each other instead of double-inserting.
  const existingRows: ExistingSpotRow[] = await prisma.foodSpot.findMany({
    select: { id: true, clusterId: true, name: true, address: true, googlePlaceId: true, sourceRef: true },
    orderBy: { createdAt: "asc" },
  });
  const seenInFile = new Set<string>();

  let inserted = 0;
  let updated = 0;
  let skipped = 0;
  let schoolsLinked = 0;

  for (const item of items) {
    const clusterId = clusterIdBySlug.get(item.clusterSlug);
    if (!clusterId) {
      console.warn(`skip "${item.name}": unknown clusterSlug "${item.clusterSlug}"`);
      skipped++;
      continue;
    }

    const fileKey = `${clusterId}:${slugify(item.name, 64)}`;
    if (seenInFile.has(fileKey)) {
      console.warn(`skip "${item.name}": duplicate name later in the same file`);
      skipped++;
      continue;
    }
    seenInFile.add(fileKey);

    const coords = await resolveCoords(item);
    if (!coords) {
      console.warn(`skip "${item.name}": no lat/lng and no resolvable Google Maps link`);
      skipped++;
      continue;
    }
    if (!withinClusterBounds(item.clusterSlug, coords.lat, coords.lng)) {
      console.warn(
        `skip "${item.name}": coordinates ${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)} outside "${item.clusterSlug}" city bounds`,
      );
      skipped++;
      continue;
    }

    const sourceRef = item.sourceUrl ?? item.googleMapsUrl ?? "";
    const existing = findExistingRow(item, clusterId, existingRows);

    if (dryRun) {
      console.log(
        `  [${item.clusterSlug}] ${existing ? "update" : "insert"} "${item.name}" @ ${coords.lat.toFixed(5)}, ${coords.lng.toFixed(5)} · ${item.avgPriceVnd}đ · tags=[${item.tags.join(", ")}]`,
      );
      if (existing) updated++;
      else inserted++;
      continue;
    }

    const spotId = existing?.id ?? uuidv7();

    if (existing) {
      await prisma.foodSpot.update({
        where: { id: existing.id },
        data: {
          address: item.address,
          lat: coords.lat,
          lng: coords.lng,
          avgPriceVnd: BigInt(item.avgPriceVnd),
          tags: item.tags,
          note: item.note,
          // Keep the original source (OSM/Foody/… provenance); curation only verifies.
          verified: true,
          googlePlaceId: item.googlePlaceId ?? existing.googlePlaceId,
          sourceRef: sourceRef || existing.sourceRef,
        },
      });
      existing.name = item.name;
      existing.address = item.address;
      existing.googlePlaceId = item.googlePlaceId ?? existing.googlePlaceId;
      existing.sourceRef = sourceRef || existing.sourceRef;
      updated++;
      console.log(`~ [${item.clusterSlug}] ${item.name}`);
    } else {
      await prisma.foodSpot.create({
        data: {
          id: spotId,
          clusterId,
          name: item.name,
          address: item.address,
          lat: coords.lat,
          lng: coords.lng,
          avgPriceVnd: BigInt(item.avgPriceVnd),
          tags: item.tags,
          note: item.note,
          source: FoodSpotSource.manual,
          sourceRef,
          googlePlaceId: item.googlePlaceId ?? null,
          verified: true,
        },
      });
      existingRows.push({
        id: spotId,
        clusterId,
        name: item.name,
        address: item.address,
        googlePlaceId: item.googlePlaceId ?? null,
        sourceRef,
      });
      inserted++;
      console.log(`+ [${item.clusterSlug}] ${item.name} (${coords.lat.toFixed(5)}, ${coords.lng.toFixed(5)})`);
    }

    if (await linkNearestSchool(spotId, clusterId, coords.lat, coords.lng)) schoolsLinked++;
  }

  console.log(
    `Done${dryRun ? " (dry run — nothing written)" : ""}: inserted=${inserted}, updated=${updated}, skipped=${skipped}, schools linked=${schoolsLinked}.`,
  );
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());