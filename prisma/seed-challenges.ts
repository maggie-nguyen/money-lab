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
  },
] as const;

const LEGACY_CHALLENGE_SLUGS = [
  "mot-tuan-khong-tra-sua",
  "an-trua-duoi-30k",
  "mot-tuan-khong-grab",
  "cuoi-tuan-toi-da-100k",
] as const;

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
          create: [{ locale: "vi", title: c.title, description: c.description, savingsHint: c.savingsHint }],
        },
      },
      update: {
        durationDays: c.durationDays,
        iconKey: c.iconKey,
        badgeCode: c.badgeCode,
        order: c.order,
        translations: {
          deleteMany: {},
          create: [{ locale: "vi", title: c.title, description: c.description, savingsHint: c.savingsHint }],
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
