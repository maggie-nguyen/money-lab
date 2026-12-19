import type { MetadataRoute } from "next";
import { env } from "@/server/config";
import { libraryHref, ROUTES } from "@/lib/routes";
import { publishedArticleSitemapEntries } from "@/server/services/libraryService";
import {
  listFoodClusterSitemapEntries,
  listFoodDistrictSitemapEntries,
  listFoodSpotSitemapEntries,
} from "@/server/services/foodMapService";

/** Regenerated hourly; the library pages themselves render per request. */
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = env().APP_ORIGIN;

  const libraryAlternates = {
    languages: {
      vi: `${origin}${libraryHref("vi")}`,
      en: `${origin}${libraryHref("en")}`,
      "x-default": `${origin}${libraryHref("vi")}`,
    },
  };

  const staticEntries: MetadataRoute.Sitemap = [
    { url: `${origin}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${origin}${ROUTES.food}`, changeFrequency: "daily", priority: 0.9 },
    {
      url: `${origin}${ROUTES.library}`,
      changeFrequency: "daily",
      priority: 0.8,
      alternates: libraryAlternates,
    },
    {
      url: `${origin}${libraryHref("en")}`,
      changeFrequency: "daily",
      priority: 0.8,
      alternates: libraryAlternates,
    },
    { url: `${origin}/terms`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${origin}/privacy`, changeFrequency: "yearly", priority: 0.2 },
  ];

  let articles: MetadataRoute.Sitemap = [];
  try {
    const rows = await publishedArticleSitemapEntries();
    // One entry per language edition, each listing all editions as alternates.
    articles = rows.flatMap((a) => {
      const locales = a.translations.map((tr) => tr.locale);
      const languages: Record<string, string> = Object.fromEntries(
        locales.map((l) => [l, `${origin}${libraryHref(l, a.slug)}`]),
      );
      if (locales.includes("vi")) {
        languages["x-default"] = `${origin}${libraryHref("vi", a.slug)}`;
      }
      return locales.map((l) => ({
        url: `${origin}${libraryHref(l, a.slug)}`,
        lastModified: a.updatedAt,
        changeFrequency: "monthly" as const,
        priority: 0.7,
        alternates: { languages },
      }));
    });
  } catch {
    // A build or a request with no reachable database still serves the static
    // half rather than a 500, and the next revalidation picks the articles up.
  }

  let cityGuides: MetadataRoute.Sitemap = [];
  let districtGuides: MetadataRoute.Sitemap = [];
  try {
    const [clusterRows, districtRows] = await Promise.all([
      listFoodClusterSitemapEntries(),
      listFoodDistrictSitemapEntries(),
    ]);
    cityGuides = clusterRows.map((c) => ({
      url: `${origin}${ROUTES.foodCity(c.slug)}`,
      lastModified: c.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.85,
    }));
    districtGuides = districtRows.map((d) => ({
      url: `${origin}${ROUTES.foodDistrict(d.citySlug, d.slug)}`,
      lastModified: d.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    }));
  } catch {
    // Same fallback if the database is unreachable during build.
  }

  let spots: MetadataRoute.Sitemap = [];
  try {
    const spotRows = await listFoodSpotSitemapEntries();
    spots = spotRows.map((s) => ({
      url: `${origin}/food/spot/${s.id}`,
      lastModified: s.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    }));
  } catch {
    // Same fallback if the database is unreachable during build.
  }

  return [...staticEntries, ...articles, ...cityGuides, ...districtGuides, ...spots];
}
