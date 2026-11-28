"use client";

import Link, { useLinkStatus } from "next/link";
import { useT } from "@/components/Providers";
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
  return (
    <Link href={`/library/${slug}`} className="group relative block">
      {children}
      <ArticleLinkStatus />
    </Link>
  );
}
