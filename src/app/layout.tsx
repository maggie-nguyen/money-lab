import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Be_Vietnam_Pro, Source_Serif_4 } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { env } from "@/server/config";
import { createT } from "@/lib/i18n";
import { intlLocale } from "@/lib/locale";
import { getRequestLocale } from "@/lib/requestLocale";

const serifDisplay = Source_Serif_4({
  subsets: ["latin", "latin-ext", "vietnamese"],
  weight: ["400", "600", "700"],
  variable: "--font-serif-display",
  display: "swap",
});

const bodySans = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-body-sans",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  const t = createT(locale);
  const { APP_ORIGIN, GOOGLE_SITE_VERIFICATION } = env();
  const description = t("landing.metaDescription");
  return {
    // Without this the canonical and Open Graph urls the article pages set stay
    // relative, and a crawler resolves them against whatever host it came in on.
    metadataBase: new URL(APP_ORIGIN),
    title: {
      default: "Money&Me",
      template: "%s · Money&Me",
    },
    description,
    applicationName: "Money&Me",
    keywords: [
      "Money&Me",
      "Money&Me Việt Nam",
      "Money&Me Vietnam",
      "Money&Me VN",
      "Money and Me",
      "tài chính Gen Z",
      "quản lý chi tiêu học sinh",
      "chia ví học sinh",
      "thử thách tiết kiệm",
      "bản đồ quán ăn giá học sinh",
    ],
    openGraph: {
      type: "website",
      siteName: "Money&Me",
      locale: intlLocale(locale).replace("-", "_"),
      title: "Money&Me",
      description,
      url: "/",
    },
    twitter: {
      card: "summary_large_image",
      title: "Money&Me",
      description,
    },
    robots: { index: true, follow: true },
    ...(GOOGLE_SITE_VERIFICATION && !GOOGLE_SITE_VERIFICATION.includes("@")
      ? { verification: { google: GOOGLE_SITE_VERIFICATION } }
      : {}),
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#faf8f3" },
    { media: "(prefers-color-scheme: dark)", color: "#12160f" },
  ],
};

/**
 * Applies the saved theme before first paint so the page never flashes the
 * wrong ground. Kept inline and tiny on purpose.
 */
const THEME_BOOT = `try{var t=localStorage.getItem("ml-theme");if(t==="dark"||t==="light")document.documentElement.dataset.theme=t}catch(e){}`;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await getRequestLocale();
  const t = createT(locale);
  const rawGaId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim() ?? "";
  const gaId = /^G-[A-Z0-9]+$/i.test(rawGaId) ? rawGaId : "";
  return (
    <html lang={locale} className={`${serifDisplay.variable} ${bodySans.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT }} />
      </head>
      <body className="min-h-dvh bg-paper font-sans text-ink antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-moss-600 focus:px-3 focus:py-2 focus:text-paper"
        >
          {t("skipToContent")}
        </a>
        <Providers locale={locale}>{children}</Providers>
        {gaId && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
              strategy="afterInteractive"
            />
            <Script id="ga4-init" strategy="afterInteractive">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${gaId}');`}
            </Script>
          </>
        )}
      </body>
    </html>
  );
}
