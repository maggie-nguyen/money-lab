"use client";

import { notFound, useParams } from "next/navigation";
import { useLocale, useT } from "@/components/Providers";
import { Card, CardBody, LedgerLabel, PageBackLink, SectionContinueLink } from "@/components/ui";
import { LIFE_GUIDE_KEYS, getLifeGuide, isLifeGuideKey } from "@/lib/lifeGuides";

export default function LifeGuidePage() {
  const t = useT();
  const { locale } = useLocale();
  const { topic } = useParams<{ topic: string }>();
  if (!isLifeGuideKey(topic)) notFound();

  const guide = getLifeGuide(topic, locale);
  const next = LIFE_GUIDE_KEYS[(LIFE_GUIDE_KEYS.indexOf(topic) + 1) % LIFE_GUIDE_KEYS.length]!;

  return (
    <div className="space-y-6">
      <PageBackLink href="/wallet/life">{t("wallet.life.back")}</PageBackLink>

      <header className="space-y-2">
        <LedgerLabel>{t("wallet.life.label")}</LedgerLabel>
        <h1 className="font-display text-2xl font-semibold">{t(`wallet.life.${topic}.title`)}</h1>
        <p className="max-w-2xl text-sm leading-relaxed text-ink-soft">{guide.intro}</p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2">
        {guide.sections.map((s) => (
          <Card key={s.heading}>
            <CardBody className="space-y-3">
              <h2 className="text-base font-semibold">{s.heading}</h2>
              <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-ink-soft">
                {s.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </CardBody>
          </Card>
        ))}
      </div>

      <Card tone="flat">
        <CardBody className="space-y-3">
          <LedgerLabel>{t("wallet.life.exampleLabel")}</LedgerLabel>
          <h2 className="text-base font-semibold">{guide.example.title}</h2>
          <ul className="space-y-1.5 text-sm tabular-nums text-ink-soft">
            {guide.example.lines.map((l) => (
              <li key={l}>· {l}</li>
            ))}
          </ul>
          <p className="border-t border-rule pt-3 text-sm font-medium text-moss-700">{guide.example.takeaway}</p>
        </CardBody>
      </Card>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">{t("wallet.life.checklistTitle")}</h2>
        <ul className="space-y-2">
          {guide.checklist.map((item) => (
            <li key={item} className="flex gap-3 text-sm">
              <span aria-hidden className="mt-0.5 h-4 w-4 shrink-0 rounded border border-moss-300" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </section>

      <SectionContinueLink
        href={`/wallet/life/${next}`}
        hint={t("wallet.life.nextGuide")}
        label={t(`wallet.life.${next}.title`)}
      />
    </div>
  );
}
