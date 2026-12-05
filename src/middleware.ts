import { NextResponse, type NextRequest } from "next/server";
import { LOCALE_COOKIE, LOCALE_HEADER, parseLocale } from "@/lib/locale";

/**
 * Library URLs carry their language: /library/... is Vietnamese and
 * /en/library/... is English. Both render the same pages; the URL decides the
 * language, so a crawler (which sends no cookie) sees each edition at its own
 * address.
 *
 * Only an explicit choice (the locale cookie) redirects a reader from the
 * Vietnamese address to the English one. Accept-Language alone never
 * redirects, so crawlers are never bounced away from either edition.
 */
export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (pathname === "/en/library" || pathname.startsWith("/en/library/")) {
    const url = req.nextUrl.clone();
    url.pathname = pathname.slice("/en".length);
    return NextResponse.rewrite(url, { request: { headers: withLocale(req, "en") } });
  }

  if (parseLocale(req.cookies.get(LOCALE_COOKIE)?.value) === "en") {
    const url = req.nextUrl.clone();
    url.pathname = `/en${pathname}`;
    return NextResponse.redirect(url, 307);
  }

  return NextResponse.next({ request: { headers: withLocale(req, "vi") } });
}

function withLocale(req: NextRequest, locale: "vi" | "en"): Headers {
  const headers = new Headers(req.headers);
  headers.set(LOCALE_HEADER, locale);
  return headers;
}

export const config = {
  matcher: ["/library", "/library/:path*", "/en/library", "/en/library/:path*"],
};
