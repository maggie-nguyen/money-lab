#!/usr/bin/env tsx
/**
 * Submit all public URLs from the live sitemap.xml to IndexNow
 * (pushes directly to Bing, ChatGPT Search, Yandex, Naver, Seznam).
 *
 * Usage: pnpm seo:ping
 */
const ORIGIN = (process.env.APP_ORIGIN ?? "https://moneyandme.vercel.app").replace(/\/+$/, "");
const INDEXNOW_KEY = "8f4b2c9e1a7d6035b8e2f4a9c1d3e7b6";

async function main() {
  const host = new URL(ORIGIN).hostname;
  const sitemapRes = await fetch(`${ORIGIN}/sitemap.xml`);
  if (!sitemapRes.ok) {
    throw new Error(`Failed to fetch ${ORIGIN}/sitemap.xml (${sitemapRes.status})`);
  }
  const xml = await sitemapRes.text();
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]!.trim());
  if (!urls.length) throw new Error("No URLs found in sitemap.xml");

  const payload = {
    host,
    key: INDEXNOW_KEY,
    keyLocation: `${ORIGIN}/${INDEXNOW_KEY}.txt`,
    urlList: urls,
  };

  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(payload),
  });

  console.log(`IndexNow response: HTTP ${res.status} (${urls.length} URLs submitted for ${host})`);
  if (!res.ok) {
    console.error(await res.text());
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
