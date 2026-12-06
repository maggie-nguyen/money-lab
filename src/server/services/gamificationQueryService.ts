import type { Locale } from "@prisma/client";
import { prisma } from "@/server/db";
import { ACTIVE_BADGE_CODES } from "@/server/lib/badgeCatalog";

// Read-side gamification + shop - doc 03 §6.

/** GET /badges - earned + available (never the criteria internals beyond description). */
export async function listBadges(userId: string, locale: Locale) {
  const [badges, mine] = await Promise.all([
    prisma.badge.findMany({ include: { translations: true }, orderBy: [{ coinReward: "asc" }, { code: "asc" }] }),
    prisma.userBadge.findMany({ where: { userId } }),
  ]);
  const earnedAt = new Map(mine.map((ub) => [ub.badgeId, ub.awardedAt]));
  // Retired badges (removed features) show only to the learners who earned them.
  const visible = badges.filter((b) => ACTIVE_BADGE_CODES.has(b.code) || earnedAt.has(b.id));
  return visible.map((b) => {
    const tr =
      b.translations.find((t) => t.locale === locale) ??
      b.translations.find((t) => t.locale === "vi") ??
      b.translations[0];
    return {
      id: b.id,
      code: b.code,
      kind: b.kind,
      iconKey: b.iconKey,
      coinReward: b.coinReward,
      title: tr?.title ?? b.code,
      description: tr?.description ?? "",
      earnedAt: earnedAt.get(b.id)?.toISOString() ?? null,
    };
  });
}


