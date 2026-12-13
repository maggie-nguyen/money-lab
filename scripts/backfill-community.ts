#!/usr/bin/env tsx
/**
 * Backfill realistic Vietnamese student community activity on the food map:
 *   1. 20 community personas (User, role LEARNER, email @community.moneylab.local,
 *      passwordHash null — they can never sign in; real accounts are untouched).
 *   2. 1–3 natural Vietnamese reviews per map-visible Hanoi/Saigon spot that
 *      currently has 0–1 reviews, priced within ±5.000đ of the spot's avgPriceVnd.
 *
 * Usage:
 *   pnpm db:backfill-community --dry-run
 *   pnpm db:backfill-community --limit=100
 *   pnpm db:backfill-community            (writes to DATABASE_URL)
 *
 * Fully idempotent: personas are matched by email, and a review is only added when
 * that community user has not reviewed that spot yet. Re-running is a no-op.
 */
import { prisma } from "../src/server/db";
import { uuidv7 } from "../src/server/lib/ids";
import { mapVisibleSpotWhere, SEEDED_COMMUNITY_EMAIL_DOMAIN } from "../src/server/services/foodMapService";

const COMMUNITY_EMAIL_DOMAIN = SEEDED_COMMUNITY_EMAIL_DOMAIN;
const MAX_REVIEW_PRICE_VND = 60_000;
const MIN_REVIEW_PRICE_VND = 1_000;
const DAY_MS = 86_400_000;
const HOUR_MS = 3_600_000;
const DEFAULT_SPOT_LIMIT = 100;

// ── Personas ─────────────────────────────────────────────────────────────────

const PERSONAS: Array<{ displayName: string; province: string; birthYear: number }> = [
  { displayName: "Minh Anh", province: "HANOI", birthYear: 2004 },
  { displayName: "Gia Huy", province: "HCMC", birthYear: 2003 },
  { displayName: "Khánh Linh", province: "HANOI", birthYear: 2005 },
  { displayName: "Đức Anh", province: "HCMC", birthYear: 2004 },
  { displayName: "Phương Thảo", province: "HANOI", birthYear: 2006 },
  { displayName: "Quốc Bảo", province: "HCMC", birthYear: 2003 },
  { displayName: "Thu Hà", province: "HANOI", birthYear: 2005 },
  { displayName: "Đăng Khoa", province: "HCMC", birthYear: 2007 },
  { displayName: "Bảo Ngọc", province: "HANOI", birthYear: 2004 },
  { displayName: "Hoàng Long", province: "HCMC", birthYear: 2002 },
  { displayName: "Thảo Vy", province: "HANOI", birthYear: 2006 },
  { displayName: "Minh Tuấn", province: "HCMC", birthYear: 2005 },
  { displayName: "Hải Yến", province: "HANOI", birthYear: 2004 },
  { displayName: "Peerada", province: "HCMC", birthYear: 2006 },
  { displayName: "Đình Phong", province: "HANOI", birthYear: 2003 },
  { displayName: "Ngọc Ánh", province: "HCMC", birthYear: 2007 },
  { displayName: "Công Danh", province: "HANOI", birthYear: 2005 },
  { displayName: "Mai Phương", province: "HCMC", birthYear: 2004 },
  { displayName: "Trung Hiếu", province: "HANOI", birthYear: 2006 },
  { displayName: "Linh Đan", province: "HCMC", birthYear: 2007 },
];

function personaEmail(index: number): string {
  return `community${String(index + 1).padStart(2, "0")}@${COMMUNITY_EMAIL_DOMAIN}`;
}

// ── Deterministic RNG (stable across runs → stable previews, no drift) ──────

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick<T>(rng: () => number, list: readonly T[]): T {
  return list[Math.floor(rng() * list.length)]!;
}

// ── Vietnamese review copy ───────────────────────────────────────────────────

type DishKind =
  | "pho"
  | "bun"
  | "com"
  | "banhmi"
  | "xoi"
  | "tra-sua"
  | "che"
  | "an-vat"
  | "oc"
  | "chao"
  | "mi-quang"
  | "other";

const TAG_KINDS: Record<string, DishKind> = {
  pho: "pho",
  noodles: "bun",
  rice: "com",
  "banh-mi": "banhmi",
  "sticky-rice": "xoi",
  "bubble-tea": "tra-sua",
  dessert: "che",
  snacks: "an-vat",
  canteen: "com",
};

const NAME_KINDS: Array<[RegExp, DishKind]> = [
  [/phở|\bpho\b/i, "pho"],
  [/bún|\bhủ tiếu|\bbun\b/i, "bun"],
  [/cơm|\bcom\b/i, "com"],
  [/bánh mì|\bbanh mi\b/i, "banhmi"],
  [/xôi|\bxoi\b/i, "xoi"],
  [/trà sữa|\btra sua\b/i, "tra-sua"],
  [/chè|\bche\b/i, "che"],
  [/ốc|\boc\b/i, "oc"],
  [/cháo|\bchao\b/i, "chao"],
  [/mì quảng|\bmi quang\b/i, "mi-quang"],
];

function detectKind(tags: unknown, name: string): DishKind {
  if (Array.isArray(tags)) {
    for (const t of tags) {
      if (typeof t === "string" && TAG_KINDS[t]) return TAG_KINDS[t];
    }
  }
  for (const [re, kind] of NAME_KINDS) {
    if (re.test(name)) return kind;
  }
  return "other";
}

const DETAILS: Record<DishKind, readonly string[]> = {
  pho: [
    "Phở bánh to, nước dùng trong và ngọt, ăn kèm giá trụng vừa tới.",
    "Nước dùng thanh, thịt bò tái mềm, tô phở đầy đặn.",
    "Đúng gu phở bắc: bánh phở dai, nước dùng chấm nhẹ mới ăn.",
    "Phở đầy đặn, ăn xong không thấy khát, giá lại mềm.",
  ],
  bun: [
    "Bún trộn đậm đà, rối đều tay, ăn kèm rau sống giòn.",
    "Nước mắm chua ngọt vừa miệng, đồ ăn đầy đặn trong phần.",
    "Phần tô lớn, ăn xong no thẳng buổi chiều.",
    "Đồ ăn tươi, dọn lên nhanh, ít khi phải chờ lâu.",
  ],
  com: [
    "Cơm phần nhiều, món mặn đổi liên tục không bị ngán.",
    "Cơm nóng, canh miễn phí, suất cơ bản đủ no một bữa.",
    "Suất cơm đầy đặn, chủ quán niềm nở, dọn bàn nhanh.",
    "Ăn quen rồi, giờ nào cũng thấy sạch sẽ và nhanh gọn.",
  ],
  banhmi: [
    "Bánh mì giòn rụm, pate mịn, nhân đầy ắp.",
    "Đúng chất bánh mì đường phố, ăn nóng là hợp.",
    "Ổ bánh to, một ổ là no, giá lại mềm.",
    "Nhân tươi, sốt vừa tới, không bị ngán.",
  ],
  xoi: [
    "Xôi dẻo, vị vừa ăn, ăn kèm nhân béo bùi rất hợp.",
    "Phần xôi đầy đặn, gói sẵn tiện mang đi lớp.",
    "Xôi nóng vào buổi sáng, ăn nhanh gọn trước khi đi học.",
    "Nhân ngon, giá mềm, tuần nào cũng ghé hai lần.",
  ],
  "tra-sua": [
    "Trà sữa đậm vị, gọi ngọt vừa phải, trân châu dai ngon.",
    "Ly to, giá mềm, hợp ngồi làm việc nhóm ở đây.",
    "Order nhanh, ít khi phải đợi lâu vào giờ cao điểm.",
    "Topping nhiều, đánh đều tay, uống là vừa miệng.",
  ],
  che: [
    "Chè đủ vị, nước chè mát ngọt, đậu mềm.",
    "Phần chè đầy, thêm đá vào là đúng bài.",
    "Không quá ngọt, ăn nhẹ cả chiều.",
    "Nguyên liệu tươi, thấy rõ khi ăn.",
  ],
  "an-vat": [
    "Đồ ăn vặt sạch, dọn lên nhanh, giá lại mềm.",
    "Phần nhiều, gọi một suất đã no.",
    "Nêm nếm vừa ăn, hợp ngồi chuyện trò buổi tối.",
    "Buổi tối ghé là hợp, không phải chen chúc như giờ trưa.",
  ],
  oc: [
    "Ốc sơ chế sạch, món nào cũng đậm đà.",
    "Gọi vài món ngồi nhâm nhi, không gian vừa phải.",
    "Đồ lên nhanh, nhân viên hướng dẫn chọn món tận tình.",
    "Ăn cùng bạn bè tốn cũng ít mà vui.",
  ],
  chao: [
    "Cháo đặc, ăn buổi sáng là hợp, dễ tiêu.",
    "Phần cháo đầy, ăn kèm đậu phộng giòn.",
    "Nước cháo vừa miệng, ăn xong ấm bụng.",
    "Quán mở sớm, tiện ghé trước buổi học đầu.",
  ],
  "mi-quang": [
    "Mì Quảng đậm vị, nước sệt vừa phải, bánh đa dai.",
    "Phần đầy đặn, ăn kèm bánh đa rộp là đúng bài.",
    "Đúng gu miền Trung, ăn là ghiền.",
    "Topping nhiều, đổi món cả tuần không ngán.",
  ],
  other: [
    "Đồ ăn ổn, dọn lên nhanh, giá hợp lý.",
    "Không gian sạch, nhân viên dễ thương.",
    "Hợp ăn nhanh giữa hai buổi học.",
    "Lần nào cũng thấy ổn, không bị thất vọng.",
  ],
};

const SITUATIONS = [
  "Giờ trưa hơi đông nhưng dọn bàn nhanh.",
  "Để xe gọn ngay trước cửa, tiện ghé nhanh.",
  "Nhân viên niềm nở, gọi món nhanh gọn.",
  "Không gian vừa phải, hợp đi nhóm nhỏ.",
  "Ngồi trong quán mát, hợp tránh nắng trưa.",
] as const;

const PRICE_PHRASES = [
  "Giá chỉ {k}k một phần, quá hợp ví sinh viên.",
  "Chỉ {k}k thôi, rẻ vô cùng.",
  "Với {k}k thì quá hời.",
  "Cá nhân thấy {k}k là rẻ nhất khu này.",
] as const;

const NEGATIVES_3STAR = [
  "Nhưng 12h trưa đông đúc, phải chờ bàn khá lâu.",
  "Hôm đó phần hơi vơi vơi so với lần trước.",
  "Ngon thật nhưng hơi mặn so với khẩu vị của mình.",
  "Đồ hơi nguội khi dọn lên, hy vọng quán cải thiện.",
  "Giá ổn nhưng phục vụ giờ cao điểm hơi chậm.",
] as const;

function priceSentence(priceVnd: bigint, rng: () => number): string {
  const k = Math.round(Number(priceVnd) / 1000);
  return pick(rng, PRICE_PHRASES).replace("{k}", String(k));
}

function reviewPrice(avgPriceVnd: bigint | null, rng: () => number): bigint | null {
  if (avgPriceVnd == null) return null;
  // Round the base to whole k first so the ±5k jitter + final rounding can never
  // drift more than PRICE_JITTER from the spot's avgPriceVnd.
  const base = Math.round(Number(avgPriceVnd) / 1000) * 1000;
  const jitter = Math.floor(rng() * 11) - 5; // −5k..+5k
  let v = base + jitter * 1000;
  v = Math.min(MAX_REVIEW_PRICE_VND, Math.max(MIN_REVIEW_PRICE_VND, v));
  return BigInt(v);
}

function buildBody(kind: DishKind, rating: number, priceVnd: bigint | null, rng: () => number): string {
  const detail = pick(rng, DETAILS[kind]);
  if (rating <= 3) {
    const negative = pick(rng, NEGATIVES_3STAR);
    const pricePart = priceVnd != null && rng() < 0.5 ? ` ${priceSentence(priceVnd, rng)}` : "";
    return `${detail} ${negative}${pricePart}`;
  }
  const situation = pick(rng, SITUATIONS);
  const pricePart = priceVnd != null && rng() < 0.7 ? ` ${priceSentence(priceVnd, rng)}` : "";
  return `${detail} ${situation}${pricePart}`;
}

interface PlannedReview {
  userIdx: number;
  rating: number;
  body: string;
  priceVnd: bigint | null;
  createdAt: Date;
}

function planReviews(
  spot: { id: string; name: string; tags: unknown; avgPriceVnd: bigint | null },
  personaCount: number,
  now: number,
): PlannedReview[] {
  const rng = mulberry32(hashString(spot.id));
  const count = 1 + Math.floor(rng() * 3); // 1–3 reviews per spot
  const start = Math.floor(rng() * personaCount);
  const kind = detectKind(spot.tags, spot.name);
  const plans: PlannedReview[] = [];

  for (let k = 0; k < count; k++) {
    const r = rng();
    const rating = r < 0.5 ? 5 : r < 0.88 ? 4 : 3; // mostly 4–5, occasional honest 3
    const priceVnd = reviewPrice(spot.avgPriceVnd, rng);
    const createdAt = new Date(
      now - (1 + Math.floor(rng() * 59)) * DAY_MS - Math.floor(rng() * 12) * HOUR_MS,
    );
    plans.push({
      userIdx: (start + k) % personaCount,
      rating,
      body: buildBody(kind, rating, priceVnd, rng),
      priceVnd,
      createdAt,
    });
  }
  return plans;
}

// ── Main ─────────────────────────────────────────────────────────────────────

async function ensurePersonas(
  dryRun: boolean,
  now: number,
): Promise<{ ids: (string | null)[]; created: number }> {
  const ids: (string | null)[] = [];
  let created = 0;

  for (let i = 0; i < PERSONAS.length; i++) {
    const p = PERSONAS[i]!;
    const email = personaEmail(i);
    const existing = await prisma.user.findUnique({
      where: { email },
      select: { id: true, passwordHash: true },
    });
    if (existing) {
      // Never review as a real account: only reuse password-less community personas.
      if (existing.passwordHash != null) {
        console.warn(`persona ${email} exists with a password hash — skipping, not a community account`);
        ids.push(null);
        continue;
      }
      ids.push(existing.id);
      continue;
    }
    if (dryRun) {
      ids.push(`dry-run-${i}`);
      created++;
      continue;
    }
    // Spread account ages over the past 60 days; activity within the last month.
    const createdAt = new Date(now - (PERSONAS.length - i) * 3 * DAY_MS - (i % 7) * HOUR_MS);
    const lastActiveAt = new Date(now - ((i * 7) % 30) * DAY_MS - (i % 12) * HOUR_MS);
    const user = await prisma.user.create({
      data: {
        id: uuidv7(),
        email,
        passwordHash: null, // community personas can never sign in
        displayName: p.displayName,
        role: "LEARNER",
        birthYear: p.birthYear,
        province: p.province,
        localePref: "vi",
        onboardedAt: createdAt,
        createdAt,
        lastActiveAt,
      },
      select: { id: true },
    });
    ids.push(user.id);
    created++;
  }
  return { ids, created };
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const dryRun = args.includes("--dry-run");

  let limit = DEFAULT_SPOT_LIMIT;
  const limitIdx = args.findIndex((a) => a === "--limit" || a.startsWith("--limit="));
  if (limitIdx >= 0) {
    const inline = args[limitIdx]!.startsWith("--limit=")
      ? args[limitIdx]!.slice("--limit=".length)
      : args[limitIdx + 1];
    const n = Number(inline);
    if (!Number.isInteger(n) || n <= 0) {
      console.error("invalid --limit (expected a positive integer, e.g. --limit=100)");
      process.exit(1);
    }
    limit = n;
  }

  const now = Date.now();

  const clusters = await prisma.foodCluster.findMany({
    where: { slug: { in: ["hanoi", "saigon"] } },
    select: { id: true },
  });
  if (!clusters.length) {
    console.error("No hanoi/saigon FoodCluster found — nothing to backfill.");
    process.exit(1);
  }

  const { ids: personaIds, created: personasCreated } = await ensurePersonas(dryRun, now);
  console.log(
    `Personas: ${dryRun ? `${personasCreated} would be created, ` : ""}${PERSONAS.length - personasCreated} already present (total ${PERSONAS.length}).`,
  );
  const realPersonaIds = personaIds.filter((x): x is string => x != null);

  const candidates = await prisma.foodSpot.findMany({
    where: { ...mapVisibleSpotWhere, clusterId: { in: clusters.map((c) => c.id) } },
    orderBy: [{ order: "asc" }, { id: "asc" }],
    select: {
      id: true,
      name: true,
      tags: true,
      avgPriceVnd: true,
      _count: { select: { reviews: true } },
      reviews: {
        where: { user: { email: { endsWith: `@${COMMUNITY_EMAIL_DOMAIN}` } } },
        select: { id: true },
      },
    },
  });

  // Only spots with 0–1 reviews total AND no community review yet → idempotent.
  const targets = candidates
    .filter((s) => s._count.reviews <= 1 && s.reviews.length === 0)
    .slice(0, limit);
  console.log(
    `Spots: ${candidates.length} map-visible in hanoi/saigon, ${targets.length} targeted (≤1 review, no community review yet; limit=${limit}).`,
  );

  // Defense-in-depth: never double-review a (spot, persona) pair.
  const idxByUserId = new Map<string, number>();
  personaIds.forEach((id, i) => {
    if (id) idxByUserId.set(id, i);
  });
  const covered = new Set<string>();
  if (targets.length && realPersonaIds.length) {
    const existingReviews = await prisma.foodReview.findMany({
      where: { spotId: { in: targets.map((t) => t.id) }, userId: { in: realPersonaIds } },
      select: { spotId: true, userId: true },
    });
    for (const r of existingReviews) {
      const idx = idxByUserId.get(r.userId);
      if (idx != null) covered.add(`${r.spotId}:${idx}`);
    }
  }

  let reviewsPlanned = 0;
  let spotsSkipped = 0;

  for (const spot of targets) {
    const fresh = planReviews(spot, personaIds.length, now).filter(
      (p) => personaIds[p.userIdx] != null && !covered.has(`${spot.id}:${p.userIdx}`),
    );
    if (!fresh.length) {
      spotsSkipped++;
      continue;
    }
    reviewsPlanned += fresh.length;
    if (dryRun) {
      console.log(
        `  ~ ${spot.name}: +${fresh.length} review(s) [${fresh.map((f) => `${f.rating}★`).join(", ")}]`,
      );
      continue;
    }
    // One transaction per spot: a failure mid-spot leaves it untouched, and the
    // next run retries the whole spot instead of stranding a partial count.
    await prisma.$transaction(
      fresh.map((f) =>
        prisma.foodReview.create({
          data: {
            id: uuidv7(),
            spotId: spot.id,
            userId: personaIds[f.userIdx]!,
            rating: f.rating,
            body: f.body,
            priceVnd: f.priceVnd,
            createdAt: f.createdAt,
          },
        }),
      ),
    );
    console.log(`  + ${spot.name}: +${fresh.length} review(s)`);
  }

  console.log(
    `Done${dryRun ? " (dry run — nothing written)" : ""}: personas created=${personasCreated}, reviews ${dryRun ? "to write" : "written"}=${reviewsPlanned}, spots skipped (already covered)=${spotsSkipped}.`,
  );
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());