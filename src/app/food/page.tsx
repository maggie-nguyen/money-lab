import Link from "next/link";
import type { Metadata } from "next";
import { createT } from "@/lib/i18n";
import { getRequestLocale } from "@/lib/requestLocale";
import { ROUTES } from "@/lib/routes";
import { listFoodClusters, type FoodClusterSummary } from "@/server/services/foodMapService";
import { FoodMapView } from "@/components/map/FoodMapView";
import { Card, CardBody, Chip, LedgerLabel } from "@/components/ui";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  const t = createT(locale);
  const title = t("map.metaTitle");
  const description = t("map.metaDescription");
  return {
    title,
    description,
    alternates: { canonical: "/food" },
    openGraph: { title, description, url: "/food" },
  };
}

export default async function FoodPage() {
  const locale = await getRequestLocale();
  const t = createT(locale);
  let clusters: FoodClusterSummary[] = [];
  try {
    clusters = await listFoodClusters(locale);
  } catch {
    // Keep the interactive map working even if the SSR query fails.
  }

  return (
    <div className="space-y-8">
      <FoodMapView mapsApiKey={process.env.GOOGLE_MAPS_API_KEY ?? ""} />

      {clusters.length > 0 ? (
        <section className="space-y-3 border-t border-rule pt-6">
          <div className="space-y-1">
            <LedgerLabel>
              {locale === "en" ? "Editorial city guides" : "Cẩm nang quán ăn theo thành phố"}
            </LedgerLabel>
            <h2 className="font-display text-xl font-semibold text-ink">
              {locale === "en"
                ? "Browse full affordable food lists by city"
                : "Danh sách quán ăn ngon rẻ theo từng thành phố"}
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {clusters.map((cluster) => (
              <Link
                key={cluster.slug}
                href={ROUTES.foodCity(cluster.slug)}
                className="group block"
              >
                <Card className="h-full transition-colors group-hover:border-moss-300">
                  <CardBody className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-base font-semibold text-ink group-hover:text-moss-600">
                        {locale === "en"
                          ? `Affordable student food in ${cluster.name}`
                          : `Quán ăn ngon rẻ cho sinh viên ở ${cluster.name}`}
                      </h3>
                      <Chip tone="positive">
                        {t("map.spotCount", { count: cluster.spotCount })}
                      </Chip>
                    </div>
                    {cluster.description ? (
                      <p className="text-sm text-ink-soft">{cluster.description}</p>
                    ) : null}
                    <div className="pt-1 text-sm font-medium text-moss-600 group-hover:underline">
                      {locale === "en" ? "Read full list →" : "Xem danh sách đầy đủ →"}
                    </div>
                  </CardBody>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
