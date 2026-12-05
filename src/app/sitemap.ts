import type { MetadataRoute } from "next";
import { env } from "@/server/config";
import { libraryHref, ROUTES } from "@/lib/routes";
import { publishedArticleSitemapEntries } from "@/server/services/libraryService";

/** Regenerated hourly; the library pages themselves render per request. */
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = env().APP_ORIGIN;

  const staticEntries: MetadataRoute.Sitemap = [
    { url: `${origin}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${origin}${ROUTES.food}`, changeFrequency: "daily", priority: 0.9 },
    {
      url: `${origin}${ROUTES.library}`,
      changeFrequency: "daily",
      priority: 0.8,
      alternates: { languages: { vi: `${origin}${libraryHref("vi")}`, en: `${origin}${libraryHref("en")}` } },
    },
    { url: `${origin}${libraryHref("en")}`, changeFrequency: "daily", priority: 0.8 },
    { url: `${origin}/login`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${origin}/signup`, changeFrequency: "yearly", priority: 0.3 },
  ];

  let articles: MetadataRoute.Sitemap = [];
  try {
    const rows = await publishedArticleSitemapEntries();
    // One entry per language edition, each listing all editions as alternates.
    articles = rows.flatMap((a) => {
      const locales = a.translations.map((tr) => tr.locale);
      const languages = Object.fromEntries(locales.map((l) => [l, `${origin}${libraryHref(l, a.slug)}`]));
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

  return [...staticEntries, ...articles];
}
