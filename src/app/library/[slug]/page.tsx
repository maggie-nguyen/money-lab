import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { cache, Suspense } from "react";
import { ArticleLink } from "@/components/ArticleLink";
import { LessonBlocks } from "@/components/lesson/Blocks";
import { Button, Card, CardBody, Chip, LedgerLabel, PageBackLink } from "@/components/ui";
import { coverStyle } from "@/lib/cover";
import { CoverArt } from "@/components/art/CoverArt";
import type { Block, Locale } from "@/lib/types";
import { getArticleContent, getRelatedArticles, type ArticleSummary } from "@/server/services/libraryService";
import { AppError } from "@/server/lib/errors";
import { createT } from "@/lib/i18n";
import { getRequestLocale } from "@/lib/requestLocale";
import { intlLocale } from "@/lib/locale";
import { libraryHref } from "@/lib/routes";
import { env } from "@/server/config";

// Metadata and the page share this lookup for the current request.
const load = cache(async (slug: string, locale: Locale) => {
  try {
    return await getArticleContent(slug, locale);
  } catch (err) {
    if (err instanceof AppError && err.code === "NOT_FOUND") return null;
    throw err;
  }
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const locale = await getRequestLocale();
  const t = createT(locale);
  const article = await load(slug, locale);
  if (!article) return { title: t("article.notFound") };
  // Canonical names the language actually shown: an /en address for an article
  // with no English text falls back to Vietnamese and points at the Vietnamese page.
  const languages: Record<string, string> = {};
  for (const l of article.locales) languages[l] = libraryHref(l, article.slug);
  if (article.locales.includes("vi")) languages["x-default"] = libraryHref("vi", article.slug);
  return {
    title: article.seoTitle,
    description: article.seoDescription,
    alternates: { canonical: libraryHref(article.resolvedLocale, article.slug), languages },
    openGraph: {
      type: "article",
      locale: intlLocale(article.resolvedLocale).replace("-", "_"),
      url: libraryHref(article.resolvedLocale, article.slug),
      title: article.seoTitle,
      description: article.seoDescription,
      publishedTime: article.publishedAt ?? undefined,
      ...(article.coverImageUrl ? { images: [article.coverImageUrl] } : {}),
    },
  };
}

function formatDate(iso: string | null, locale: Locale): string {
  if (!iso) return "";
  return new Intl.DateTimeFormat(intlLocale(locale), {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date(iso));
}

async function RelatedArticles({
  article,
  locale,
}: {
  article: Pick<ArticleSummary, "id" | "category">;
  locale: Locale;
}) {
  const related = await getRelatedArticles(article, locale);
  if (related.length === 0) return null;
  const t = createT(locale);

  return (
    <div className="mt-14 border-t border-rule pt-8">
      <LedgerLabel>{t("library.label")}</LedgerLabel>
      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {related.map((r) => (
          <ArticleLink key={r.id} slug={r.slug}>
            <Card className="h-full">
              <CardBody>
                <span className="text-xs text-ink-faint">
                  {t(`library.category.${r.category}`)} · {t("common.minutes", { count: r.readMinutes })}
                </span>
                <h3 className="mt-1.5 text-base group-hover:underline">{r.title}</h3>
              </CardBody>
            </Card>
          </ArticleLink>
        ))}
      </div>
    </div>
  );
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const locale = await getRequestLocale();
  const t = createT(locale);
  const article = await load(slug, locale);
  if (!article) notFound();

  const origin = env().APP_ORIGIN;
  const canonicalUrl = `${origin}${libraryHref(article.resolvedLocale, article.slug)}`;
  const libraryUrl = `${origin}${libraryHref(article.resolvedLocale)}`;
  const articleJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: article.seoTitle,
        description: article.seoDescription,
        inLanguage: article.resolvedLocale,
        url: canonicalUrl,
        mainEntityOfPage: canonicalUrl,
        ...(article.publishedAt ? { datePublished: article.publishedAt } : {}),
        ...(article.coverImageUrl ? { image: article.coverImageUrl } : {}),
        author: { "@type": "Person", name: article.authorName },
        publisher: {
          "@type": "Organization",
          name: "Money&Me",
          url: origin,
          logo: { "@type": "ImageObject", url: `${origin}/icon.svg` },
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Money&Me", item: origin },
          { "@type": "ListItem", position: 2, name: t("nav.library"), item: libraryUrl },
          { "@type": "ListItem", position: 3, name: article.title, item: canonicalUrl },
        ],
      },
    ],
  };

  return (
    <article className="mx-auto max-w-3xl px-4 py-12">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
        />
        <PageBackLink href={libraryHref(locale)}>{t("nav.library")}</PageBackLink>

        <div className="flex flex-wrap items-center gap-2 text-xs text-ink-faint">
          <Chip>{t(`library.category.${article.category}`)}</Chip>
          <span>{t("common.readMinutes", { count: article.readMinutes })}</span>
          {article.publishedAt && <span>· {formatDate(article.publishedAt, locale)}</span>}
          <span>· {article.authorName}</span>
        </div>

        <h1 className="mt-4 text-4xl">{article.title}</h1>
        {article.summary && <p className="mt-4 text-lg text-ink-soft">{article.summary}</p>}

        <div
          className="mt-8 h-64 w-full overflow-hidden rounded-[var(--radius-card)]"
          style={article.coverImageUrl ? undefined : coverStyle(article.slug)}
        >
          {article.coverImageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={article.coverImageUrl} alt="" className="h-full w-full object-cover" />
          ) : (
            <CoverArt slug={article.slug} className="h-full w-full" />
          )}
        </div>

        <div className="mt-10">
          <LessonBlocks blocks={article.blocks as Block[]} t={t} />
        </div>

        <Suspense fallback={null}>
          <RelatedArticles article={article} locale={locale} />
        </Suspense>

        <div className="mt-14 rounded-[var(--radius-card)] border border-rule px-6 py-8 text-center">
          <h2 className="text-2xl">{t("landing.ctaTitle")}</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-ink-soft">{t("landing.ctaBody")}</p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <Link href="/food">
              <Button size="lg" variant="secondary">
                {t("landing.exploreMap")}
              </Button>
            </Link>
            <Link href="/signup">
              <Button size="lg">{t("landing.startFree")}</Button>
            </Link>
          </div>
        </div>
      </article>
  );
}
