import { cookies, headers } from "next/headers";
import type { Locale } from "@/lib/locale";
import { DEFAULT_LOCALE, LOCALE_COOKIE, parseLocale, resolveGuestLocale } from "@/lib/locale";

/** Resolve locale for Server Components (layout, landing, library, metadata). */
export async function getRequestLocale(): Promise<Locale> {
  const cookieStore = await cookies();
  const hdrs = await headers();
  return resolveGuestLocale({
    cookie: cookieStore.get(LOCALE_COOKIE)?.value ?? null,
    acceptLanguage: hdrs.get("accept-language"),
  });
}

export function localeFromCookieValue(value: string | undefined): Locale {
  return parseLocale(value) ?? DEFAULT_LOCALE;
}
