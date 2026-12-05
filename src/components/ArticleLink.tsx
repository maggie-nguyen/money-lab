"use client";

import Link, { useLinkStatus } from "next/link";
import { useLocale, useT } from "@/components/Providers";
import { libraryHref } from "@/lib/routes";
import { Spinner } from "@/components/ui";

function ArticleLinkStatus() {
  const { pending } = useLinkStatus();
  const t = useT();

  return pending ? (
    <span
      role="status"
      className="pointer-events-none absolute right-2 top-2 flex rounded-full bg-paper-raised p-1.5 text-ink ring-1 ring-rule"
    >
      <Spinner />
      <span className="sr-only">{t("common.loading")}</span>
    </span>
  ) : null;
}

export function ArticleLink({ slug, children }: { slug: string; children: React.ReactNode }) {
  const { locale } = useLocale();
  return (
    <Link href={libraryHref(locale, slug)} className="group relative block">
      {children}
      <ArticleLinkStatus />
    </Link>
  );
}
