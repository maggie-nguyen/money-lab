/**
 * Production v2 seed — map, wallet, habits, psychology library.
 * Safe to re-run (upserts). Does NOT seed LMS courses, sims, shop, or tutor content.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { hash as argonHash } from "@node-rs/argon2";
import { z } from "zod";
import type { Prisma } from "@prisma/client";
import { prisma } from "../src/server/db";
import { env } from "../src/server/config";
import { uuidv7 } from "../src/server/lib/ids";
import { blockSchema, localeSchema, slugSchema } from "../src/server/schemas/content";
import { BADGE_CATALOG } from "../src/server/lib/badgeCatalog";

const articleSeedSchema = z.object({
  slug: slugSchema,
  category: z.enum(["GUIDE", "EXPLAINER", "NEWS", "STORY"]),
  readMinutes: z.number().int().min(1).max(60),
  authorName: z.string().min(1).max(80),
  relatedCourseSlug: slugSchema.optional(),
  /** Editorial publish date (YYYY-MM-DD). The library sorts by it, newest first. */
  publishedAt: z.string().date(),
  i18n: z.record(
    localeSchema,
    z.object({
      title: z.string().min(1).max(200),
      summary: z.string().max(500),
      seoTitle: z.string().max(70),
      seoDescription: z.string().max(160),
      blocks: z.array(blockSchema).min(1).max(60),
    }),
  ),
});

const V2_BADGES = BADGE_CATALOG;

const V2_FLAGS: Array<{ key: string; enabled: boolean }> = [
  { key: "survey_prompt_enabled", enabled: false },
  { key: "map_reviews_enabled", enabled: true },
  { key: "spending_jars_enabled", enabled: true },
  { key: "savings_challenges_enabled", enabled: true },
];

export async function seedUsers(): Promise<{ learnerEmail: string }> {
  const e = env();
  const adminEmail = e.SEED_ADMIN_EMAIL ?? "admin@moneylab.local";
  const adminPassword = e.SEED_ADMIN_PASSWORD ?? "admin12345";
  const learnerEmail = e.SEED_LEARNER_EMAIL ?? "learner@moneylab.local";
  const learnerPassword = e.SEED_LEARNER_PASSWORD ?? "learner12345";

  for (const [email, password, displayName, role] of [
    [adminEmail, adminPassword, "Money&Me Admin", "ADMIN"],
    [learnerEmail, learnerPassword, "Học sinh demo", "LEARNER"],
  ] as const) {
    const existing = await prisma.user.findFirst({
      where: { email: { equals: email, mode: "insensitive" } },
    });
    if (existing) {
      console.log(`✔ user exists: ${email}`);
      continue;
    }
    const user = await prisma.user.create({
      data: {
        id: uuidv7(),
        email,
        emailVerifiedAt: new Date(),
        passwordHash: await argonHash(password, { memoryCost: 19456, timeCost: 2, parallelism: 1 }),
        displayName,
        role,
        localePref: "vi",
      },
    });
    await prisma.userStats.create({ data: { userId: user.id } });
    console.log(`✔ user created: ${email}`);
  }

  return { learnerEmail };
}

async function seedFeatureFlags(): Promise<void> {
  for (const f of V2_FLAGS) {
    await prisma.featureFlag.upsert({
      where: { key: f.key },
      create: { key: f.key, enabled: f.enabled },
      update: { enabled: f.enabled },
    });
  }
  console.log(`✔ ${V2_FLAGS.length} feature flags`);
}

export async function seedV2Badges(): Promise<void> {
  for (const b of V2_BADGES) {
    const badge = await prisma.badge.upsert({
      where: { code: b.code },
      create: {
        id: uuidv7(),
        code: b.code,
        kind: b.kind,
        coinReward: b.coinReward,
        criteria: b.criteria as Prisma.InputJsonValue,
      },
      update: {
        kind: b.kind,
        coinReward: b.coinReward,
        criteria: b.criteria as Prisma.InputJsonValue,
      },
    });
    for (const locale of ["vi", "en"] as const) {
      const tr = b[locale];
      await prisma.badgeTranslation.upsert({
        where: { badgeId_locale: { badgeId: badge.id, locale } },
        create: { badgeId: badge.id, locale, title: tr.title, description: tr.description },
        update: { title: tr.title, description: tr.description },
      });
    }
  }
  console.log(`✔ ${V2_BADGES.length} v2 badges`);
}

export async function seedArticlesFromJson(): Promise<void> {
  const path = join(__dirname, "..", "content", "vi", "articles.json");
  const raw = JSON.parse(readFileSync(path, "utf-8")) as { articles: unknown[]; retiredSlugs?: unknown };
  for (const a of raw.articles) {
    const parsed = articleSeedSchema.safeParse(a);
    if (!parsed.success) {
      console.error(`✘ invalid article seed:`, parsed.error.flatten());
      process.exit(1);
    }
    const article = parsed.data;
    // Noon in Vietnam, so the calendar date reads the same in every timezone we serve.
    const publishedAt = new Date(`${article.publishedAt}T12:00:00+07:00`);
    // publishedAt is part of the update so the JSON stays the single source of the library order.
    const common = {
      publishedAt,
      status: "PUBLISHED" as const,
      category: article.category,
      readMinutes: article.readMinutes,
      authorName: article.authorName,
    };
    const row = await prisma.article.upsert({
      where: { slug: article.slug },
      create: { id: uuidv7(), slug: article.slug, ...common },
      update: common,
    });
    for (const locale of localeSchema.options) {
      const tr = article.i18n[locale];
      if (!tr) continue;
      const fields = {
        title: tr.title,
        summary: tr.summary,
        seoTitle: tr.seoTitle,
        seoDescription: tr.seoDescription,
        blocks: tr.blocks as unknown as Prisma.InputJsonValue,
      };
      await prisma.articleTranslation.upsert({
        where: { articleId_locale: { articleId: row.id, locale } },
        create: { articleId: row.id, locale, ...fields },
        update: fields,
      });
    }
  }
  console.log(`✔ ${raw.articles.length} psychology articles`);

  // Deleting an article from the JSON alone would leave it live, and the seed
  // cannot archive "everything not in the file": editors also publish articles
  // from the admin CMS. So an article is taken down by listing its slug here.
  const retired = z.array(slugSchema).parse(raw.retiredSlugs ?? []);
  const inFile = new Set(raw.articles.map((a) => (a as { slug: string }).slug));
  const clash = retired.filter((slug) => inFile.has(slug));
  if (clash.length > 0) {
    console.error(`✘ slugs both published and retired: ${clash.join(", ")}`);
    process.exit(1);
  }
  if (retired.length > 0) {
    const { count } = await prisma.article.updateMany({
      where: { slug: { in: retired }, status: "PUBLISHED" },
      data: { status: "ARCHIVED" },
    });
    console.log(`✔ ${count} retired articles archived`);
  }
}

/** Full v2 product seed (users must exist or be created first). */
export async function seedV2(): Promise<void> {
  const { learnerEmail } = await seedUsers();
  await seedFeatureFlags();
  await seedV2Badges();
  await seedArticlesFromJson();

  const { seedFoodMap } = await import("./seed-food");
  await seedFoodMap(learnerEmail);

  const { seedChallenges } = await import("./seed-challenges");
  await seedChallenges();

  console.log("✔ v2 seed complete (map · ví · thử thách · library)");
}
