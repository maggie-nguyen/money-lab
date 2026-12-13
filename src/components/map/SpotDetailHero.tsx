"use client";

import { Button, Chip, Card, CardBody, LedgerLabel, PageBackLink } from "@/components/ui";
import { formatVnd } from "@/lib/format";
import { buildGoogleMapsUrl } from "@/lib/googleMaps";
import { formatFoodTag } from "@/lib/map";
import { useT } from "@/components/Providers";

export function SpotDetailHero({
  name,
  address,
  lat,
  lng,
  googlePlaceId,
  avgPriceVnd,
  avgRating,
  extRating,
  extReviewCount,
  tags,
  note,
}: {
  name: string;
  address: string;
  lat?: number | null;
  lng?: number | null;
  googlePlaceId?: string | null;
  avgPriceVnd: string | null;
  avgRating: number | null;
  extRating?: number | null;
  extReviewCount?: number | null;
  tags: string[];
  note: string;
}) {
  const t = useT();
  const googleMapsUrl = buildGoogleMapsUrl({ name, address, lat, lng, googlePlaceId });

  return (
    <div className="space-y-5">
      <PageBackLink href="/food">{t("map.backToMap")}</PageBackLink>

      <div className="max-w-2xl">
        <LedgerLabel>{t("map.spotLabel")}</LedgerLabel>
        <h1 className="mt-1 text-2xl sm:text-3xl">{name}</h1>
        {address && <p className="mt-1 text-sm text-ink-faint">{address}</p>}
      </div>

      <Card>
        <CardBody className="space-y-4">
          <div className="flex flex-wrap items-end gap-6 border-b border-rule pb-4">
            {avgPriceVnd && (
              <div>
                <p className="text-xs text-ink-faint">{t("map.typicalPrice")}</p>
                <p className="figure mt-0.5 text-2xl font-semibold text-moss-700">{formatVnd(avgPriceVnd)}</p>
              </div>
            )}
            {avgRating != null && (
              <Chip tone="caution" className="text-sm">
                ★ {avgRating} {t("map.ratingLabel")}
              </Chip>
            )}
            {extRating != null && (
              <Chip tone="neutral" className="text-sm">
                {extReviewCount
                  ? t("map.extRatingWithCount", { rating: extRating, count: extReviewCount })
                  : t("map.extRating", { rating: extRating })}
              </Chip>
            )}
          </div>

          {tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {tags.map((tag) => (
                <Chip key={tag}>{formatFoodTag(tag, t)}</Chip>
              ))}
            </div>
          )}

          {note && (
            <p className="text-sm leading-relaxed text-ink-soft">{note}</p>
          )}

          {googleMapsUrl && (
            <div className="pt-1">
              <a
                href={googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="spot-detail-google-link"
              >
                <Button size="sm" variant="secondary">
                  {t("map.openInGoogleMaps")} ↗
                </Button>
              </a>
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  );
}
