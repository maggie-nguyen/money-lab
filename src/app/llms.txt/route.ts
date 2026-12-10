import { env } from "@/server/config";
import { libraryHref, ROUTES } from "@/lib/routes";
import { listArticles, type ArticleSummary } from "@/server/services/libraryService";
import { listFoodClusters, type FoodClusterSummary } from "@/server/services/foodMapService";

export const revalidate = 3600;

export async function GET() {
  const origin = env().APP_ORIGIN;

  let clustersVi: FoodClusterSummary[] = [];
  let clustersEn: FoodClusterSummary[] = [];
  let articlesVi: ArticleSummary[] = [];
  let articlesEn: ArticleSummary[] = [];

  try {
    const [cVi, cEn, aVi, aEn] = await Promise.all([
      listFoodClusters("vi"),
      listFoodClusters("en"),
      listArticles({ limit: 100 }, "vi"),
      listArticles({ limit: 100 }, "en"),
    ]);
    clustersVi = cVi;
    clustersEn = cEn;
    articlesVi = aVi.data;
    articlesEn = aEn.data;
  } catch {
    // Still serve the core site overview if the database is temporarily unavailable.
  }

  const enBySlug = new Map(clustersEn.map((c) => [c.slug, c]));

  const lines: string[] = [
    "# Money&Me",
    "",
    "> Money&Me is a free personal finance learning platform and affordable student food guide for Gen Z and students in Vietnam (Vietnamese & English). It features practical money guides, interactive budgeting tools, and a verified map & city directory of student meals under 60,000 VND in Hanoi and Ho Chi Minh City (Saigon).",
    "",
    "## Core Pages",
    `- [Home](${origin}/): Money&Me Vietnam Gen Z personal finance overview.`,
    `- [Interactive Student Food Map](${origin}${ROUTES.food}): Search affordable student meals under 60,000 VND near schools and universities in Vietnam.`,
    `- [Finance Library (Vietnamese)](${origin}${libraryHref("vi")}): Personal finance explainers, budgeting guides, and student money stories in Vietnamese.`,
    `- [Finance Library (English)](${origin}${libraryHref("en")}): Personal finance explainers, budgeting guides, and student money stories in English.`,
    `- [Sitemap](${origin}/sitemap.xml): Full XML sitemap of all articles, city guides, and food spots.`,
    "",
  ];

  if (clustersVi.length > 0) {
    lines.push("## Affordable Student Food Guides by City");
    for (const c of clustersVi) {
      const en = enBySlug.get(c.slug);
      const url = `${origin}${ROUTES.foodCity(c.slug)}`;
      const desc = en?.description || c.description;
      const label = en && en.name !== c.name ? `${c.name} / ${en.name}` : c.name;
      lines.push(
        `- [Affordable student food spots in ${label}](${url}): ${c.spotCount} verified spots under 60,000 VND.${desc ? ` ${desc}` : ""}`,
      );
    }
    lines.push("");
  }

  if (articlesVi.length > 0) {
    lines.push("## Library Articles (Vietnamese)");
    for (const a of articlesVi) {
      const url = `${origin}${libraryHref("vi", a.slug)}`;
      lines.push(`- [${a.title}](${url}): ${a.summary}`);
    }
    lines.push("");
  }

  if (articlesEn.length > 0) {
    lines.push("## Library Articles (English)");
    for (const a of articlesEn) {
      const url = `${origin}${libraryHref("en", a.slug)}`;
      lines.push(`- [${a.title}](${url}): ${a.summary}`);
    }
    lines.push("");
  }

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
