export type Locale = "vi" | "en";

export const LOCALE_COOKIE = "ml_locale";
/** Set by middleware on library requests: the language the URL itself names. */
export const LOCALE_HEADER = "x-ml-locale";
export const DEFAULT_LOCALE: Locale = "vi";
export const LOCALES: readonly Locale[] = ["vi", "en"] as const;

/** Module-level locale the API client appends as ?locale=. LocaleProvider keeps this in sync. */
let clientLocale: Locale = DEFAULT_LOCALE;

export function parseLocale(value: string | null | undefined): Locale | null {
  if (value === "vi" || value === "en") return value;
  return null;
}

export function getClientLocale(): Locale {
  return clientLocale;
}

export function setClientLocale(locale: Locale): void {
  clientLocale = locale;
}

export function readLocaleCookie(): Locale | null {
  if (typeof document === "undefined") return null;
  const raw = document.cookie
    .split("; ")
    .find((c) => c.startsWith(`${LOCALE_COOKIE}=`))
    ?.slice(LOCALE_COOKIE.length + 1);
  return parseLocale(raw);
}

export function writeLocaleCookie(locale: Locale): void {
  if (typeof document === "undefined") return;
  document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=31536000; SameSite=Lax`;
}

/**
 * Prefer the cookie, then the browser's first Accept-Language tag, else Vietnamese.
 * Only the first tag counts: Vietnamese browsers usually list en as a fallback.
 */
export function resolveGuestLocale(opts?: {
  cookie?: string | null;
  acceptLanguage?: string | null;
}): Locale {
  const fromCookie = parseLocale(opts?.cookie ?? null);
  if (fromCookie) return fromCookie;
  const first = opts?.acceptLanguage?.split(",")[0]?.trim().toLowerCase() ?? "";
  if (first.startsWith("en")) return "en";
  return DEFAULT_LOCALE;
}

export function intlLocale(locale: Locale = clientLocale): string {
  return locale === "en" ? "en-US" : "vi-VN";
}
