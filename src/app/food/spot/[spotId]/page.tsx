import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { getFoodSpot } from "@/server/services/foodMapService";
import { getRequestLocale } from "@/lib/requestLocale";
import { createT } from "@/lib/i18n";
import { formatVnd } from "@/lib/format";
import { buildGoogleMapsUrl } from "@/lib/googleMaps";
import { districtSlug } from "@/lib/district";
import { ROUTES } from "@/lib/routes";
import { env } from "@/server/config";
import { SpotReviewsClient } from "@/components/map/SpotReviewsClient";

const loadSpot = cache(async (spotId: string, locale: "vi" | "en") => {
  return getFoodSpot(spotId, locale);
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ spotId: string }>;
}): Promise<Metadata> {
  const { spotId } = await params;
  const locale = await getRequestLocale();
  const spot = await loadSpot(spotId, locale);
  if (!spot) return { title: locale === "en" ? "Spot not found" : "Không tìm thấy quán" };

  const pricePart = spot.avgPriceVnd ? ` (${formatVnd(spot.avgPriceVnd)})` : "";
  const title = spot.address ? `${spot.name} — ${spot.address}` : spot.name;
  const description = [
    `${spot.name}${pricePart}`,
    spot.address,
    spot.note,
  ]
    .filter(Boolean)
    .join(" · ")
    .slice(0, 160);

  const canonical = `/food/spot/${spot.id}`;
  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      type: "website",
      title: `${spot.name}${pricePart} · Money&Me`,
      description,
      url: canonical,
    },
  };
}

export default async function BanDoSpotPage({
  params,
}: {
  params: Promise<{ spotId: string }>;
}) {
  const { spotId } = await params;
  const locale = await getRequestLocale();
  const t = createT(locale);
  const spot = await loadSpot(spotId, locale);
  if (!spot) notFound();

  const origin = env().APP_ORIGIN;
  const spotUrl = `${origin}/food/spot/${spot.id}`;
  const mapsUrl = buildGoogleMapsUrl(spot);
  const spotJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "FoodEstablishment",
        name: spot.name,
        url: spotUrl,
        ...(spot.note ? { description: spot.note } : {}),
        ...(spot.address
          ? {
              address: {
                "@type": "PostalAddress",
                streetAddress: spot.address,
                addressCountry: "VN",
              },
            }
          : {}),
        ...(spot.lat != null && spot.lng != null
          ? {
              geo: {
                "@type": "GeoCoordinates",
                latitude: spot.lat,
                longitude: spot.lng,
              },
            }
          : {}),
        ...(spot.avgPriceVnd ? { priceRange: formatVnd(spot.avgPriceVnd) } : {}),
        ...(mapsUrl ? { hasMap: mapsUrl } : {}),
        ...(spot.avgRating != null && spot.reviewCount > 0
          ? {
              aggregateRating: {
                "@type": "AggregateRating",
                ratingValue: spot.avgRating,
                reviewCount: spot.reviewCount,
                bestRating: 5,
                worstRating: 1,
              },
            }
          : {}),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Money&Me", item: origin },
          { "@type": "ListItem", position: 2, name: t("nav.map"), item: `${origin}/food` },
          {
            "@type": "ListItem",
            position: 3,
            name: spot.clusterName,
            item: `${origin}/food/${spot.clusterSlug}`,
          },
          { "@type": "ListItem", position: 4, name: spot.name, item: spotUrl },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(spotJsonLd) }}
      />
      <SpotReviewsClient initialSpot={spot} />
      <div className="mt-6 border-t border-rule pt-4 text-sm text-ink-soft">
        <Link
          href={`/food/${spot.clusterSlug}`}
          className="font-medium text-moss-600 hover:underline"
        >
          {locale === "en"
            ? `Browse all affordable student food spots in ${spot.clusterName} →`
            : `Xem toàn bộ quán ăn ngon rẻ cho sinh viên ở ${spot.clusterName} →`}
        </Link>
        {spot.district ? (
          <>
            {" · "}
            <Link
              href={ROUTES.foodDistrict(spot.clusterSlug, districtSlug(spot.district))}
              className="font-medium text-moss-600 hover:underline"
            >
              {locale === "en"
                ? `All spots in ${spot.district} →`
                : `Xem đủ quán ở ${spot.district} →`}
            </Link>
          </>
        ) : null}
      </div>
    </>
  );
}
