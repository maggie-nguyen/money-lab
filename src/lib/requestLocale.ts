import { cookies, headers } from "next/headers";
import type { Locale } from "@/lib/locale";
import { DEFAULT_LOCALE, LOCALE_COOKIE, LOCALE_HEADER, parseLocale, resolveGuestLocale } from "@/lib/locale";

/**
 * Resolve locale for Server Components (layout, landing, library, metadata).
 * On library pages the URL names the language (middleware passes it on);
 * elsewhere the cookie, then the browser's language, decide.
 */
export async function getRequestLocale(): Promise<Locale> {
  const cookieStore = await cookies();
  const hdrs = await headers();
  const fromUrl = parseLocale(hdrs.get(LOCALE_HEADER));
  if (fromUrl) return fromUrl;
  return resolveGuestLocale({
    cookie: cookieStore.get(LOCALE_COOKIE)?.value ?? null,
    acceptLanguage: hdrs.get("accept-language"),
  });
}

export function localeFromCookieValue(value: string | undefined): Locale {
  return parseLocale(value) ?? DEFAULT_LOCALE;
}
