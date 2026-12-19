import type { Locale } from "@/lib/locale";

/**
 * The library is the one indexed area with an address per language:
 * /library/... is Vietnamese and /en/library/... is English, so search engines
 * can see and link both editions.
 */
export function libraryHref(locale: Locale, slug?: string): string {
  const base = locale === "en" ? "/en/library" : "/library";
  return slug ? `${base}/${slug}` : base;
}

/** The same library page in another language, or null when the path is not a library page. */
export function libraryPathForLocale(pathname: string, locale: Locale): string | null {
  const m = /^(?:\/en)?\/library(?:\/([^/]+))?\/?$/.exec(pathname);
  if (!m) return null;
  return libraryHref(locale, m[1]);
}

/** Canonical app paths — English slugs only. */
export const ROUTES = {
  home: "/",
  food: "/food",
  foodCity: (slug: string) => `/food/${slug}`,
  foodDistrict: (city: string, district: string) => `/food/${city}/${district}`,
  foodSpot: (id: string) => `/food/spot/${id}`,
  foodAdd: "/food/add",
  library: "/library",
  libraryArticle: (slug: string) => `/library/${slug}`,
  wallet: "/wallet",
  walletMind: "/wallet/mind",
  walletBudget: "/wallet/budget",
  walletLife: "/wallet/life",
  walletChallenges: "/wallet/challenges",
  profile: "/profile",
  settings: "/settings",
  login: "/login",
  signup: "/signup",
} as const;
