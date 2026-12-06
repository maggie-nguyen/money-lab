import { prisma } from "../src/server/db";
import { uuidv7 } from "../src/server/lib/ids";

const CHALLENGES = [
  {
    code: "TRACK_DAILY_SPENDING",
    slug: "kiem-soat-chi-tieu",
    durationDays: 30,
    iconKey: "challenge",
    badgeCode: null,
    order: 0,
    title: "Kiểm soát chi tiêu",
    description: "Mỗi ngày cập nhật một lần từng khoản chi tiêu vào Money&Me trong vòng một tháng.",
    savingsHint: "",
    en: { title: "Track Every Expense", description: "Log each of your expenses in Money&Me once a day for a whole month." },
  },
  {
    code: "NO_LATE_NIGHT_DEALS",
    slug: "lam-chu-ban-than-sau-23h",
    durationDays: 30,
    iconKey: "shopping",
    badgeCode: null,
    order: 1,
    title: "Làm chủ bản thân sau 23h",
    description: "30 ngày không săn deal giảm giá lúc nửa đêm.",
    savingsHint: "",
    en: { title: "After-11pm Self-Control", description: "30 days without hunting for midnight deals." },
  },
  {
    code: "SKIP_DOUBLE_DAY_SALES",
    slug: "vuot-bao-sale",
    durationDays: 30,
    iconKey: "shopping",
    badgeCode: null,
    order: 2,
    title: "Vượt bão Sale",
    description: "Không mua đồ vào các dịp sale đôi như 8/8, 9/9…",
    savingsHint: "",
    en: { title: "Weather the Sale Storm", description: "Buy nothing during double-date sales like 8/8 and 9/9." },
  },
  {
    code: "WAIT_BEFORE_BUYING",
    slug: "lam-nguoi",
    durationDays: 15,
    iconKey: "shopping",
    badgeCode: null,
    order: 3,
    title: "Làm nguội",
    description: "15 lần đợi 24 giờ sau khi bỏ một món đồ vào giỏ hàng rồi mới quay lại xem mình có thật sự muốn mua không.",
    savingsHint: "",
    en: { title: "Cool Down", description: "15 times, wait 24 hours after adding something to your cart before deciding whether you really want it." },
  },
  {
    code: "BRING_WATER_FROM_HOME",
    slug: "nuoc-tai-gia",
    durationDays: 30,
    iconKey: "tea",
    badgeCode: null,
    order: 4,
    title: "Nước tại gia",
    description: "30 ngày mang nước ở nhà đi học, không mua nước ở căng tin.",
    savingsHint: "",
    en: { title: "Water From Home", description: "30 days of bringing water from home instead of buying drinks at the school canteen." },
  },
  {
    code: "NO_BUBBLE_TEA_MONTH",
    slug: "tra-sua-say-no",
    durationDays: 30,
    iconKey: "tea",
    badgeCode: null,
    order: 5,
    title: "Trà sữa – Say No",
    description: "Thử thách 30 ngày không uống trà sữa.",
    savingsHint: "",
    en: { title: "Bubble Tea – Say No", description: "A 30-day challenge with no bubble tea." },
  },
  {
    code: "CLEAN_SHOPPING_CART",
    slug: "don-gio-hang",
    durationDays: 28,
    iconKey: "shopping",
    badgeCode: null,
    order: 6,
    title: "Dọn giỏ hàng",
    description: "Mỗi tuần dọn giỏ hàng trên Shopee hoặc TikTok Shop một lần, xóa bớt những thứ không cần thiết và giữ chuỗi trong 4 tuần.",
    savingsHint: "",
    en: { title: "Clean Out Your Cart", description: "Once a week, clear unnecessary items from your Shopee or TikTok Shop cart, and keep the streak for 4 weeks." },
  },
  {
    code: "COMMUTE_BY_BUS",
    slug: "bus-fan",
    durationDays: 30,
    iconKey: "transport",
    badgeCode: null,
    order: 7,
    title: "Bus-fan",
    description: "Đi học hằng ngày bằng xe buýt thay vì thuê xe hoặc dùng xe máy.",
    savingsHint: "",
    en: { title: "Bus Fan", description: "Take the bus to school every day instead of a ride-hailing bike or a motorbike." },
  },
  {
    code: "EAT_HOME_COOKED_MEALS",
    slug: "com-me-nau",
    durationDays: 7,
    iconKey: "rice",
    badgeCode: null,
    order: 8,
    title: "Cơm mẹ nấu",
    description: "7 ngày không đi ăn ngoài.",
    savingsHint: "",
    en: { title: "Home Cooking", description: "7 days without eating out." },
  },
  {
    code: "SAVE_SMALL_NOTES",
    slug: "vua-tien-le",
    durationDays: 30,
    iconKey: "challenge",
    badgeCode: null,
    order: 9,
    title: "Vua tiền lẻ",
    description: "30 ngày bỏ riêng các tờ tiền mệnh giá 1.000đ, 2.000đ và 5.000đ; cuối tháng tổng kết và bỏ vào hũ tiết kiệm.",
    savingsHint: "",
    en: { title: "Small Change King", description: "For 30 days, set aside every 1,000đ, 2,000đ and 5,000đ note; at the end of the month, count it up and add it to your savings jar." },
  },
] as const;

const LEGACY_CHALLENGE_SLUGS = [
  "mot-tuan-khong-tra-sua",
  "an-trua-duoi-30k",
  "mot-tuan-khong-grab",
  "cuoi-tuan-toi-da-100k",
] as const;

/** Vietnamese is the source text; English mirrors it so the EN interface never shows Vietnamese. */
function challengeTranslations(c: (typeof CHALLENGES)[number]) {
  return [
    { locale: "vi" as const, title: c.title, description: c.description, savingsHint: c.savingsHint },
    { locale: "en" as const, title: c.en.title, description: c.en.description, savingsHint: c.savingsHint },
  ];
}

export async function seedChallenges(): Promise<void> {
  for (const c of CHALLENGES) {
    await prisma.savingsChallenge.upsert({
      where: { slug: c.slug },
      create: {
        id: uuidv7(),
        code: c.code,
        slug: c.slug,
        durationDays: c.durationDays,
        iconKey: c.iconKey,
        badgeCode: c.badgeCode,
        order: c.order,
        status: "PUBLISHED",
        translations: {
          create: challengeTranslations(c),
        },
      },
      update: {
        durationDays: c.durationDays,
        iconKey: c.iconKey,
        badgeCode: c.badgeCode,
        order: c.order,
        translations: {
          deleteMany: {},
          create: challengeTranslations(c),
        },
      },
    });
  }
  await prisma.savingsChallenge.updateMany({
    where: { slug: { in: [...LEGACY_CHALLENGE_SLUGS] } },
    data: { status: "DRAFT" },
  });
  console.log(`✔ ${CHALLENGES.length} savings challenges seeded`);
}
