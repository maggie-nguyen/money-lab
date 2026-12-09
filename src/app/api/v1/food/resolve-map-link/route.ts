import { z } from "zod";
import { withApi, parseBody } from "@/server/http";
import { AppError } from "@/server/lib/errors";
import { isAllowedGoogleMapsUrl, parseGoogleMapsUrl } from "@/lib/googleMaps";
import { isInVietnam } from "@/lib/map";

const bodySchema = z.object({
  url: z.string().trim().url().max(2048),
});

const MAX_REDIRECTS = 5;

async function readTextPrefix(res: Response, maxBytes: number): Promise<string> {
  if (!res.body) return "";
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let total = 0;
  let out = "";
  try {
    while (total < maxBytes) {
      const { done, value } = await reader.read();
      if (done || !value) break;
      const slice = value.byteLength > maxBytes - total ? value.subarray(0, maxBytes - total) : value;
      out += decoder.decode(slice, { stream: true });
      total += slice.byteLength;
    }
  } finally {
    await reader.cancel().catch(() => undefined);
  }
  return out;
}

async function expandGoogleMapsUrl(initialUrl: string): Promise<string> {
  let current = initialUrl;
  for (let hop = 0; hop < MAX_REDIRECTS; hop++) {
    if (!isAllowedGoogleMapsUrl(current)) {
      throw new AppError("VALIDATION_ERROR", "Only Google Maps links are supported.");
    }
    if (parseGoogleMapsUrl(current)) return current;

    const res = await fetch(current, {
      method: "GET",
      redirect: "manual",
      headers: { "User-Agent": "MoneyAndMe/1.0 (+https://moneyandme.vercel.app)" },
      signal: AbortSignal.timeout(8000),
    });

    const location = res.headers.get("location");
    if (res.status >= 300 && res.status < 400 && location) {
      await res.body?.cancel().catch(() => undefined);
      current = new URL(location, current).toString();
      continue;
    }

    // Some short links embed the canonical Google Maps URL in the HTML body
    const contentType = res.headers.get("content-type") ?? "";
    if (contentType.includes("text/html")) {
      const html = await readTextPrefix(res, 32_768);
      const match = html.match(/https:\/\/(?:www\.)?google\.com(?:\.vn)?\/maps\/[^"'\s<>]+/);
      if (match?.[0]) {
        const unescaped = match[0].replace(/&amp;/g, "&");
        if (isAllowedGoogleMapsUrl(unescaped)) return unescaped;
      }
    } else {
      await res.body?.cancel().catch(() => undefined);
    }
    break;
  }
  return current;
}

export const POST = withApi({ auth: "required", rateLimit: "write" }, async (ctx) => {
  const { url } = await parseBody(ctx, bodySchema);
  if (!isAllowedGoogleMapsUrl(url)) {
    throw new AppError("VALIDATION_ERROR", "Only Google Maps links are supported.");
  }

  let resolvedUrl = url;
  let parsed = parseGoogleMapsUrl(url);
  if (!parsed) {
    try {
      resolvedUrl = await expandGoogleMapsUrl(url);
      parsed = parseGoogleMapsUrl(resolvedUrl);
    } catch (err) {
      if (err instanceof AppError) throw err;
      throw new AppError("VALIDATION_ERROR", "Could not read coordinates from this Google Maps link.");
    }
  }

  if (!parsed) {
    throw new AppError("VALIDATION_ERROR", "Could not find coordinates in this Google Maps link.");
  }

  return {
    data: {
      lat: parsed.lat,
      lng: parsed.lng,
      name: parsed.name ?? null,
      resolvedUrl,
      inVietnam: isInVietnam(parsed.lat, parsed.lng),
      suggestedCluster: parsed.lat < 16 ? ("saigon" as const) : ("hanoi" as const),
    },
  };
});
