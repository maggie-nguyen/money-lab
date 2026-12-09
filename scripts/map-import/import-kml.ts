#!/usr/bin/env tsx
/**
 * Import exact food-spot pins from a Google My Maps `.kml` export.
 *
 * Usage:
 *   pnpm map:import:kml path/to/ban-do-an.kml --dry-run
 *   pnpm map:import:kml path/to/ban-do-an.kml --price=30000
 *
 * Google My Maps exports each pin as a <Placemark> with exact <coordinates>lng,lat</coordinates>.
 * Re-running the same file is idempotent (deduplicated by sourceRef / proximity).
 */
import fs from "node:fs";
import path from "node:path";
import { FoodSpotSource } from "@prisma/client";
import { prisma } from "../../src/server/db";
import { uuidv7 } from "../../src/server/lib/ids";
import { isInVietnam } from "../../src/lib/map";
import { distanceMeters, slugify } from "./geo";

const MAX_STUDENT_PRICE_VND = 60_000n;

interface KmlSpot {
  name: string;
  description: string;
  lat: number;
  lng: number;
  priceVnd: bigint | null;
  clusterSlug: "hanoi" | "saigon";
}

function stripCdataAndHtml(raw: string): string {
  return raw
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/<br\s*\/?>/gi, " · ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function extractTag(block: string, tag: string): string {
  const m = block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, "i"));
  return m?.[1] ? stripCdataAndHtml(m[1]) : "";
}

/** Extract lowest Vietnamese price mentioned in text (e.g. "25k", "15-30k", "35.000đ"). */
function extractPriceVnd(text: string): bigint | null {
  const kMatches = [...text.matchAll(/\b(\d{1,2})\s*[kK]\b/g)].map((m) => BigInt(m[1]!) * 1000n);
  const fullMatches = [...text.matchAll(/\b(\d{2,3})[.,]000\s*(?:đ|d|vnd|vnđ)?\b/gi)].map(
    (m) => BigInt(m[1]!) * 1000n,
  );
  const valid = [...kMatches, ...fullMatches].filter((v) => v >= 3_000n && v <= MAX_STUDENT_PRICE_VND);
  if (!valid.length) return null;
  return valid.reduce((min, v) => (v < min ? v : min));
}

function parseKml(xml: string, fallbackPriceVnd: bigint | null): KmlSpot[] {
  const placemarks = [...xml.matchAll(/<Placemark\b[^>]*>([\s\S]*?)<\/Placemark>/gi)];
  const spots: KmlSpot[] = [];

  for (const pm of placemarks) {
    const body = pm[1] ?? "";
    const name = extractTag(body, "name");
    const description = extractTag(body, "description");
    const coordsRaw = extractTag(body, "coordinates");
    if (!name || !coordsRaw) continue;

    // KML coordinates are "lng,lat[,altitude]"
    const firstTuple = coordsRaw.split(/\s+/)[0] ?? "";
    const parts = firstTuple.split(",").map(Number);
    const lng = parts[0];
    const lat = parts[1];
    if (lat == null || lng == null || !Number.isFinite(lat) || !Number.isFinite(lng)) continue;
    if (!isInVietnam(lat, lng)) continue;

    const extractedPrice = extractPriceVnd(`${name} ${description}`);
    const priceVnd = extractedPrice ?? fallbackPriceVnd;
    const clusterSlug: "hanoi" | "saigon" = lat < 16 ? "saigon" : "hanoi";

    spots.push({ name, description, lat, lng, priceVnd, clusterSlug });
  }

  return spots;
}

async function main() {
  const args = process.argv.slice(2);
  const fileArg = args.find((a) => !a.startsWith("--"));
  const dryRun = args.includes("--dry-run");
  const priceArg = args.find((a) => a.startsWith("--price="));
  const fallbackPriceVnd = priceArg ? BigInt(priceArg.slice("--price=".length)) : null;

  if (!fileArg) {
    console.error("Usage: pnpm map:import:kml <file.kml> [--price=30000] [--dry-run]");
    process.exit(1);
  }

  const absPath = path.resolve(fileArg);
  const xml = fs.readFileSync(absPath, "utf8");
  const fileSlug = slugify(path.basename(absPath, path.extname(absPath)), 32) || "kml";
  const spots = parseKml(xml, fallbackPriceVnd);

  console.log(`Parsed ${spots.length} Vietnam pins from ${path.basename(absPath)}.`);
  if (dryRun) {
    for (const s of spots.slice(0, 20)) {
      console.log(
        `  [${s.clusterSlug}] ${s.name} (${s.lat.toFixed(5)}, ${s.lng.toFixed(5)}) · price=${s.priceVnd ?? "none"}`,
      );
    }
    if (spots.length > 20) console.log(`  ... and ${spots.length - 20} more.`);
    return;
  }

  const clusters = await prisma.foodCluster.findMany({ select: { id: true, slug: true } });
  const clusterIdBySlug = new Map(clusters.map((c) => [c.slug, c.id]));

  const existing = await prisma.foodSpot.findMany({
    select: { id: true, name: true, lat: true, lng: true, sourceRef: true },
  });
  const existingRefs = new Set(existing.map((e) => e.sourceRef).filter(Boolean));

  let created = 0;
  let skipped = 0;

  for (const s of spots) {
    const clusterId = clusterIdBySlug.get(s.clusterSlug);
    if (!clusterId) {
      skipped++;
      continue;
    }

    const sourceRef = `kml:${fileSlug}:${slugify(s.name, 48)}:${s.lat.toFixed(4)},${s.lng.toFixed(4)}`;
    if (existingRefs.has(sourceRef)) {
      skipped++;
      continue;
    }

    const nearDup = existing.some(
      (e) =>
        e.lat != null &&
        e.lng != null &&
        distanceMeters(e.lat, e.lng, s.lat, s.lng) <= 40 &&
        slugify(e.name, 32) === slugify(s.name, 32),
    );
    if (nearDup) {
      skipped++;
      continue;
    }

    const tags: string[] = [];
    if (s.priceVnd != null && s.priceVnd <= 25_000n) tags.push("under-25k");
    else if (s.priceVnd != null && s.priceVnd <= 35_000n) tags.push("under-35k");

    await prisma.foodSpot.create({
      data: {
        id: uuidv7(),
        clusterId,
        name: s.name.slice(0, 120),
        address: s.description.slice(0, 180),
        lat: s.lat,
        lng: s.lng,
        avgPriceVnd: s.priceVnd,
        tags,
        note: s.description.slice(0, 300),
        source: FoodSpotSource.manual,
        sourceRef,
        verified: true,
      },
    });
    existingRefs.add(sourceRef);
    created++;
  }

  console.log(`Done: created=${created}, skipped=${skipped}. Run 'pnpm map:import:link' to link nearby schools.`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
