"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandLink } from "@/components/BrandLink";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { PublicNavAuth } from "@/components/PublicNavAuth";
import { useT } from "@/components/Providers";
import { cx } from "@/components/ui";
import { isMainNavActive, mainNavItems } from "@/lib/mainNav";

/**
 * Shared header for public surfaces: landing, library, and article pages.
 */
export function SiteHeader() {
  const pathname = usePathname();
  const t = useT();
  const links = mainNavItems(t);

  return (
    <header className="border-b border-rule">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-4 py-4 sm:gap-4">
        <div className="flex min-w-0 items-center gap-6">
          <BrandLink
            href="/"
            wordmarkClassName="font-display text-xl font-semibold tracking-tight max-sm:sr-only"
          />
          <nav className="hidden items-center gap-1 md:flex" aria-label={t("nav.main")}>
            {links.map((item) => {
              const active = isMainNavActive(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cx(
                    "rounded-[var(--radius-control)] px-3 py-1.5 text-sm",
                    active
                      ? "bg-moss-50 font-medium text-moss-600"
                      : "text-ink-soft hover:bg-paper-sunken hover:text-ink",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
        <nav className="flex shrink-0 items-center gap-2 text-sm sm:gap-4">
          <LanguageSwitcher />
          <PublicNavAuth />
        </nav>
      </div>

      <nav
        className="grid grid-cols-4 border-t border-rule md:hidden"
        aria-label={t("nav.main")}
      >
        {links.map((item) => {
          const active = isMainNavActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cx(
                "flex min-h-11 min-w-0 items-center justify-center px-1 py-2 text-center text-xs leading-tight",
                active ? "font-medium text-moss-600" : "text-ink-soft",
              )}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
