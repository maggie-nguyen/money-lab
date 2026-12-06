"use client";

import Link from "next/link";
import { useT } from "@/components/Providers";
import {
  Card,
  CardBody,
  CardNavFooter,
  LedgerLabel,
  PageBackLink,
  SectionContinueLink,
} from "@/components/ui";

const LIFE_SECTIONS = [
  { href: "/food", key: "food" },
  { href: "/wallet/life/transport", key: "transport" },
  { href: "/wallet/life/fun", key: "fun" },
  { href: "/wallet/life/shopping", key: "shopping" },
  { href: "/wallet/life/study", key: "study" },
] as const;

export default function CuocSongPage() {
  const t = useT();

  return (
    <div className="space-y-6">
      <PageBackLink href="/wallet">{t("wallet.back")}</PageBackLink>

      <header className="space-y-2">
        <LedgerLabel>{t("wallet.life.label")}</LedgerLabel>
        <h1 className="font-display text-2xl font-semibold">{t("wallet.life.title")}</h1>
        <p className="max-w-2xl text-sm leading-relaxed text-ink-soft">{t("wallet.life.intro")}</p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2">
        {LIFE_SECTIONS.map((s) => (
          <Link key={s.key} href={s.href} className="group block h-full">
            <Card className="flex h-full flex-col transition-colors hover:border-moss-200 hover:bg-paper-sunken">
              <CardBody className="flex flex-1 flex-col gap-3">
                <h2 className="text-base font-semibold">{t(`wallet.life.${s.key}.title`)}</h2>
                <p className="flex-1 text-sm leading-relaxed text-ink-soft">
                  {t(`wallet.life.${s.key}.description`)}
                </p>
                <CardNavFooter label={t("wallet.explore")} />
              </CardBody>
            </Card>
          </Link>
        ))}
      </div>

      <SectionContinueLink
        href="/wallet/challenges"
        hint={t("wallet.habits.label")}
        label={t("wallet.life.nextHabits")}
      />
    </div>
  );
}
