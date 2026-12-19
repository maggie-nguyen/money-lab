import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { getFoodDistrictGuide, type FoodDistrictGuide } from "@/server/services/foodMapService";
import { getRequestLocale } from "@/lib/requestLocale";
import { createT } from "@/lib/i18n";
import { formatVnd } from "@/lib/format";
import { buildGoogleMapsUrl } from "@/lib/googleMaps";
import { districtSlug } from "@/lib/district";
import { env } from "@/server/config";
import { ROUTES } from "@/lib/routes";
import { Button, Card, CardBody, Chip, LedgerLabel, PageBackLink } from "@/components/ui";
import type { Locale } from "@/lib/types";

const loadDistrictGuide = cache(
  async (city: string, district: string, locale: Locale) => {
    return getFoodDistrictGuide(city, district, locale);
  },
);

function buildGuideCopy(guide: FoodDistrictGuide, locale: Locale) {
  const { cluster, district, stats } = guide;
  const minText = stats.minPriceVnd ? formatVnd(stats.minPriceVnd) : "15.000đ";
  const maxText = stats.maxPriceVnd ? formatVnd(stats.maxPriceVnd) : "60.000đ";
  const medianText = stats.medianPriceVnd ? formatVnd(stats.medianPriceVnd) : "30.000đ";
  const area = `${district.name}, ${cluster.name}`;

  if (locale === "en") {
    const title = `Cheap student food in ${district.name} (${cluster.name}) — ${stats.spotCount} spots under 60k VND`;
    const description = `Verified student-budget eats in ${district.name}, ${cluster.name}: ${stats.spotCount} spots from ${minText} to ${maxText} (typical meal ${medianText}), with addresses, prices and map links.`;
    const intro = `Every spot below is inside ${district.name}, ${cluster.name}, with a recorded student price under 60,000 VND — ranging from ${minText} to ${maxText}, typical meal around ${medianText}. Compare prices and open Google Maps before you head out.`;
    const faqs = [
      {
        q: `How much is a student meal in ${district.name}?`,
        a: `Across ${stats.spotCount} listed spots in ${district.name}, meals range from ${minText} to ${maxText} with a median of ${medianText}. ${stats.under35kCount} spots cost 35,000 VND or less.`,
      },
      {
        q: `Which other areas in ${cluster.name} have student food guides?`,
        a: `Money&Me covers ${cluster.name} district by district, plus the whole-city guide. Use the district links at the bottom of this page to jump between areas.`,
      },
    ];
    return { title, description, intro, faqs, minText, maxText, medianText, area };
  }

  const title = `Quán ăn ngon rẻ cho sinh viên ở ${district.name}, ${cluster.name} (${stats.spotCount} quán dưới 60k)`;
  const description = `Tổng hợp ${stats.spotCount} quán ăn giá học sinh – sinh viên tại ${district.name}, ${cluster.name} từ ${minText} đến ${maxText} (phổ biến ${medianText}), kèm địa chỉ, giá và link Google Maps.`;
  const intro = `Tổng hợp ${stats.spotCount} quán ăn ngon – bổ – rẻ tại ${district.name}, ${cluster.name} với mức giá từ ${minText} đến ${maxText} (trung bình khoảng ${medianText}/phần). Mỗi quán đều có giá thực tế dưới 60.000đ và liên kết Google Maps để bạn dễ chọn trước khi đi ăn.`;
  const faqs = [
    {
      q: `Ăn một bữa sinh viên ở ${district.name} hết khoảng bao nhiêu tiền?`,
      a: `Theo ${stats.spotCount} quán ăn tại ${district.name} trên Money&Me, giá một phần dao động từ ${minText} đến ${maxText}, phổ biến nhất khoảng ${medianText}. Hiện có ${stats.under35kCount} quán từ 35.000đ trở xuống.`,
    },
    {
      q: `${cluster.name} còn cẩm nang khu vực nào khác?`,
      a: `Money&Me chia ${cluster.name} theo từng quận, cùng một cẩm nang toàn thành phố. Bạn có thể chuyển giữa các khu vực bằng các liên kết ở cuối trang này.`,
    },
  ];
  return { title, description, intro, faqs, minText, maxText, medianText, area };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ city: string; district: string }>;
}): Promise<Metadata> {
  const { city, district } = await params;
  const locale = await getRequestLocale();
  const guide = await loadDistrictGuide(city, district, locale);
  if (!guide) {
    return { title: locale === "en" ? "District not found" : "Không tìm thấy khu vực" };
  }

  const copy = buildGuideCopy(guide, locale);
  const canonical = ROUTES.foodDistrict(city, districtSlug(guide.district.name));

  return {
    title: copy.title,
    description: copy.description,
    alternates: { canonical },
    openGraph: {
      type: "article",
      title: `${copy.title} · Money&Me`,
      description: copy.description,
      url: canonical,
    },
  };
}

export default async function FoodDistrictGuidePage({
  params,
}: {
  params: Promise<{ city: string; district: string }>;
}) {
  const { city, district } = await params;
  const locale = await getRequestLocale();
  const t = createT(locale);
  const guide = await loadDistrictGuide(city, district, locale);
  if (!guide) notFound();

  const { cluster, spots, stats, topSchools, siblingDistricts } = guide;
  const copy = buildGuideCopy(guide, locale);
  const origin = env().APP_ORIGIN;
  const cityUrl = ROUTES.foodCity(cluster.slug);
  const pageUrl = `${origin}${cityUrl}/${guide.district.slug}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        name: copy.title,
        description: copy.description,
        url: pageUrl,
        inLanguage: locale,
        mainEntity: {
          "@type": "ItemList",
          name: copy.title,
          numberOfItems: spots.length,
          itemListElement: spots.slice(0, 50).map((spot, idx) => ({
            "@type": "ListItem",
            position: idx + 1,
            url: `${origin}${ROUTES.foodSpot(spot.id)}`,
            item: {
              "@type": "FoodEstablishment",
              name: spot.name,
              url: `${origin}${ROUTES.foodSpot(spot.id)}`,
              ...(spot.note ? { description: spot.note } : {}),
              ...(spot.avgPriceVnd ? { priceRange: formatVnd(spot.avgPriceVnd) } : {}),
              ...(spot.address
                ? {
                    address: {
                      "@type": "PostalAddress",
                      streetAddress: spot.address,
                      addressLocality: guide.district.name,
                      addressRegion: cluster.name,
                      addressCountry: "VN",
                    },
                  }
                : {}),
            },
          })),
        },
      },
      {
        "@type": "FAQPage",
        mainEntity: copy.faqs.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: { "@type": "Answer", text: item.a },
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Money&Me", item: origin },
          { "@type": "ListItem", position: 2, name: t("nav.map"), item: `${origin}${ROUTES.food}` },
          { "@type": "ListItem", position: 3, name: cluster.name, item: `${origin}${cityUrl}` },
          { "@type": "ListItem", position: 4, name: guide.district.name, item: pageUrl },
        ],
      },
    ],
  };

  return (
    <article className="mx-auto max-w-4xl space-y-8 pb-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <PageBackLink href={cityUrl}>
        {locale === "en" ? `All of ${cluster.name}` : `Toàn bộ ${cluster.name}`}
      </PageBackLink>

      <header className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <LedgerLabel>
            {locale === "en" ? "Student food guide" : "Cẩm nang quán ăn sinh viên"}
          </LedgerLabel>
          <Chip tone="positive">{t("map.spotCount", { count: stats.spotCount })}</Chip>
        </div>

        <h1 className="font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
          {copy.title}
        </h1>

        <p className="text-base leading-relaxed text-ink-soft">{copy.intro}</p>

        <div className="grid grid-cols-2 gap-3 pt-1 sm:grid-cols-4">
          <Card>
            <CardBody className="py-3">
              <div className="text-xs text-ink-faint">
                {locale === "en" ? "Verified spots" : "Tổng số quán"}
              </div>
              <div className="mt-1 font-display text-lg font-semibold text-ink">
                {stats.spotCount}
              </div>
            </CardBody>
          </Card>
          <Card>
            <CardBody className="py-3">
              <div className="text-xs text-ink-faint">
                {locale === "en" ? "Price range" : "Khoảng giá"}
              </div>
              <div className="mt-1 font-display text-lg font-semibold text-ink">
                {copy.minText} – {copy.maxText}
              </div>
            </CardBody>
          </Card>
          <Card>
            <CardBody className="py-3">
              <div className="text-xs text-ink-faint">
                {locale === "en" ? "Typical meal" : "Giá phổ biến"}
              </div>
              <div className="mt-1 font-display text-lg font-semibold text-moss-600">
                {copy.medianText}
              </div>
            </CardBody>
          </Card>
          <Card>
            <CardBody className="py-3">
              <div className="text-xs text-ink-faint">
                {locale === "en" ? "Under 35k VND" : "Quán dưới 35k"}
              </div>
              <div className="mt-1 font-display text-lg font-semibold text-ink">
                {stats.under35kCount}
              </div>
            </CardBody>
          </Card>
        </div>

        <div className="flex flex-wrap gap-2 pt-1">
          <Link href={ROUTES.food}>
            <Button variant="secondary" size="sm">
              {locale === "en" ? "Open interactive map" : "Mở bản đồ tương tác"}
            </Button>
          </Link>
          <Link href={ROUTES.foodAdd}>
            <Button variant="ghost" size="sm">
              {locale === "en" ? "+ Add a spot" : "+ Thêm quán ăn rẻ"}
            </Button>
          </Link>
        </div>
      </header>

      {topSchools.length > 0 ? (
        <section className="space-y-3 border-t border-rule pt-6">
          <LedgerLabel>
            {locale === "en" ? "Schools near these spots" : "Trường học gần các quán"}
          </LedgerLabel>
          <div className="flex flex-wrap gap-2">
            {topSchools.map((school) => (
              <Chip key={school.id} tone="neutral">
                {school.name} ({school.nearbySpotCount})
              </Chip>
            ))}
          </div>
        </section>
      ) : null}

      <section className="space-y-4 border-t border-rule pt-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-xl font-semibold text-ink">
            {locale === "en"
              ? `All ${spots.length} affordable food spots in ${guide.district.name}`
              : `Danh sách ${spots.length} quán ăn ngon rẻ ở ${guide.district.name}`}
          </h2>
          <span className="text-xs text-ink-faint">
            {locale === "en" ? "All under 60,000 VND" : "Tất cả dưới 60.000đ"}
          </span>
        </div>

        <ol className="grid grid-cols-1 gap-4">
          {spots.map((spot, idx) => {
            const mapsUrl = buildGoogleMapsUrl(spot);
            const rank = String(idx + 1).padStart(2, "0");
            return (
              <li key={spot.id} className="min-w-0">
                <Card>
                  <CardBody className="space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline gap-2">
                          <span className="font-mono text-xs font-medium text-ink-faint">
                            #{rank}
                          </span>
                          <h3 className="min-w-0 break-words font-display text-lg font-semibold text-ink">
                            <Link
                              href={ROUTES.foodSpot(spot.id)}
                              className="hover:text-moss-600 hover:underline"
                            >
                              {spot.name}
                            </Link>
                          </h3>
                        </div>
                        {spot.address ? (
                          <p className="mt-1 flex items-start gap-1.5 text-sm text-ink-soft">
                            <svg
                              aria-hidden="true"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              className="mt-0.5 h-4 w-4 shrink-0 text-ink-faint"
                            >
                              <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                              <circle cx="12" cy="10" r="3" />
                            </svg>
                            <span className="min-w-0 break-words">{spot.address}</span>
                          </p>
                        ) : null}
                      </div>

                      <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                        {spot.avgPriceVnd ? (
                          <Chip tone="positive">{formatVnd(spot.avgPriceVnd)}</Chip>
                        ) : null}
                        {spot.avgRating != null && spot.reviewCount > 0 ? (
                          <Chip tone="neutral">
                            ★ {spot.avgRating} ({spot.reviewCount})
                          </Chip>
                        ) : null}
                        {spot.extRating != null ? (
                          <Chip tone="neutral">
                            {spot.extReviewCount
                              ? t("map.extRatingWithCount", { rating: spot.extRating, count: spot.extReviewCount })
                              : t("map.extRating", { rating: spot.extRating })}
                          </Chip>
                        ) : null}
                      </div>
                    </div>

                    {spot.note ? (
                      <p className="text-sm leading-relaxed text-ink-soft">{spot.note}</p>
                    ) : null}

                    {spot.tags.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {spot.tags.map((tag) => {
                          const key = `map.tag.${tag}`;
                          const label = t(key);
                          return (
                            <Chip key={tag} tone="neutral">
                              {label === key ? tag : label}
                            </Chip>
                          );
                        })}
                      </div>
                    ) : null}

                    <div className="flex flex-wrap items-center gap-4 pt-1 text-sm">
                      <Link
                        href={ROUTES.foodSpot(spot.id)}
                        className="font-medium text-moss-600 hover:underline"
                      >
                        {locale === "en" ? "Details & reviews →" : "Xem chi tiết & đánh giá →"}
                      </Link>
                      {mapsUrl ? (
                        <a
                          href={mapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-ink-soft hover:text-ink hover:underline"
                        >
                          <span>{locale === "en" ? "Google Maps" : "Mở Google Maps"}</span>
                          <svg
                            aria-hidden="true"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="h-3.5 w-3.5"
                          >
                            <path d="M15 3h6v6" />
                            <path d="M10 14 21 3" />
                            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                          </svg>
                        </a>
                      ) : null}
                    </div>
                  </CardBody>
                </Card>
              </li>
            );
          })}
        </ol>
      </section>

      <section className="space-y-4 border-t border-rule pt-6">
        <LedgerLabel>{locale === "en" ? "Frequently asked questions" : "Câu hỏi thường gặp"}</LedgerLabel>
        <div className="space-y-3">
          {copy.faqs.map((item) => (
            <Card key={item.q}>
              <CardBody className="space-y-1.5">
                <h3 className="font-display text-base font-semibold text-ink">{item.q}</h3>
                <p className="text-sm leading-relaxed text-ink-soft">{item.a}</p>
              </CardBody>
            </Card>
          ))}
        </div>
      </section>

      {siblingDistricts.length > 0 ? (
        <section className="space-y-3 border-t border-rule pt-6">
          <LedgerLabel>
            {locale === "en" ? `More districts in ${cluster.name}` : `Khu vực khác ở ${cluster.name}`}
          </LedgerLabel>
          <div className="flex flex-wrap gap-2">
            {siblingDistricts.map((d) => (
              <Link key={d.slug} href={ROUTES.foodDistrict(cluster.slug, d.slug)}>
                <Chip tone="neutral">
                  {d.name} ({d.spotCount})
                </Chip>
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </article>
  );
}