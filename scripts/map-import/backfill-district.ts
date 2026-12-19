/**
 * Backfill food_spot.district from the spot address (with the primary
 * school's district as a fallback), so /food/[city]/[district] guides can
 * group spots without re-parsing addresses on every request.
 *
 * Usage:
 *   pnpm map:backfill-district            # write to the database
 *   pnpm map:backfill-district --dry-run  # report only
 */
import { prisma } from "../../src/server/db";
import {
  districtFromAddress,
  districtSlug,
  type DistrictCity,
} from "../../src/lib/district";

const CITY_BY_CLUSTER: Record<string, DistrictCity> = {
  saigon: "saigon",
  hanoi: "hanoi",
};

async function main() {
  const dryRun = process.argv.includes("--dry-run");

  const clusters = await prisma.foodCluster.findMany({
    select: {
      slug: true,
      spots: {
        select: { id: true, name: true, address: true, district: true },
      },
    },
  });

  let totalUpdated = 0;
  const totalUnmatched: Array<{ cluster: string; name: string; address: string }> = [];

  for (const cluster of clusters) {
    const city = CITY_BY_CLUSTER[cluster.slug];
    if (!city) {
      console.log(`- ${cluster.slug}: no district list, skipped`);
      continue;
    }

    // Fallback source: each spot's primary school district.
    const schoolDistricts = await prisma.foodSpotSchool.findMany({
      where: { spotId: { in: cluster.spots.map((s) => s.id) }, isPrimary: true },
      select: { spotId: true, school: { select: { district: true } } },
    });
    const schoolBySpot = new Map(schoolDistricts.map((l) => [l.spotId, l.school.district]));

    const byDistrict = new Map<string, string[]>(); // district → spot ids
    const unresolved: Array<{ name: string; address: string }> = [];

    for (const spot of cluster.spots) {
      const district =
        districtFromAddress(spot.address, city) ??
        districtFromAddress(schoolBySpot.get(spot.id) ?? "", city);
      if (!district) {
        unresolved.push({ name: spot.name, address: spot.address });
        continue;
      }
      const ids = byDistrict.get(district) ?? [];
      ids.push(spot.id);
      byDistrict.set(district, ids);
    }

    console.log(`\n=== ${cluster.slug}: ${cluster.spots.length} spots ===`);
    const sorted = [...byDistrict.entries()].sort((a, b) => b[1].length - a[1].length);
    for (const [district, ids] of sorted) {
      console.log(`  ${district} (/food/${cluster.slug}/${districtSlug(district)}): ${ids.length}`);
    }

    let updated = 0;
    for (const [district, ids] of byDistrict) {
      const stale = ids.filter((id) => {
        const spot = cluster.spots.find((s) => s.id === id);
        return spot?.district !== district;
      });
      if (stale.length === 0) continue;
      if (!dryRun) {
        await prisma.foodSpot.updateMany({
          where: { id: { in: stale } },
          data: { district },
        });
      }
      updated += stale.length;
    }
    totalUpdated += updated;
    totalUnmatched.push(...unresolved.map((u) => ({ cluster: cluster.slug, ...u })));
    console.log(
      `${dryRun ? "would update" : "updated"} ${updated}; unresolved ${unresolved.length}`,
    );
    for (const u of unresolved.slice(0, 15)) {
      console.log(`  ? ${u.name} | "${u.address}"`);
    }
  }

  console.log(`\n${dryRun ? "DRY RUN — " : ""}total updated: ${totalUpdated}`);
  console.log(`total unresolved: ${totalUnmatched.length}`);
  for (const u of totalUnmatched) {
    console.log(`  ? [${u.cluster}] ${u.name} | "${u.address}"`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());