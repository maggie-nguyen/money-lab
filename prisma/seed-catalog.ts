/**
 * Production-safe catalog sync, run on every Vercel build.
 *
 * Unlike the full seed, this only upserts editorial catalog rows (articles,
 * challenge badges, savings challenges and map area names) and never touches users, reviews,
 * map data, progress or other user-owned records.
 */
import { prisma } from "../src/server/db";
import { seedArticlesFromJson, seedV2Badges } from "./seed-v2";
import { seedChallenges } from "./seed-challenges";
import { seedFoodClusters } from "./seed-food";

async function main(): Promise<void> {
  await seedArticlesFromJson();
  await seedV2Badges();
  await seedChallenges();
  await seedFoodClusters();
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
