export interface GoogleMapsTarget {
  name?: string | null;
  address?: string | null;
  lat?: number | null;
  lng?: number | null;
  googlePlaceId?: string | null;
}

export interface ParsedGoogleMapsLink {
  lat: number;
  lng: number;
  name?: string;
}

const ALLOWED_GOOGLE_MAPS_HOSTS = new Set([
  "maps.app.goo.gl",
  "goo.gl",
  "google.com",
  "www.google.com",
  "maps.google.com",
  "google.com.vn",
  "www.google.com.vn",
]);

export function isValidLatLng(lat: number, lng: number): boolean {
  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
}

/** Strict host allowlist for resolving Google Maps short links server-side (SSRF-safe). */
export function isAllowedGoogleMapsUrl(raw: string): boolean {
  try {
    const u = new URL(raw.trim());
    if (u.protocol !== "https:" && u.protocol !== "http:") return false;
    if (!ALLOWED_GOOGLE_MAPS_HOSTS.has(u.hostname.toLowerCase())) return false;
    if (u.hostname.toLowerCase() === "goo.gl" && !u.pathname.startsWith("/maps")) return false;
    return true;
  } catch {
    return false;
  }
}

/**
 * Build a direct Google Maps URL for a spot.
 * Uses `query_place_id` when verified; otherwise drops an exact pin at `lat,lng`.
 */
export function buildGoogleMapsUrl(target: GoogleMapsTarget): string | null {
  const { name, address, lat, lng, googlePlaceId } = target;
  if (googlePlaceId) {
    const label = [name, address].filter(Boolean).join(", ") || (lat != null && lng != null ? `${lat},${lng}` : "");
    const params = new URLSearchParams({
      api: "1",
      query: label || "Google Maps",
      query_place_id: googlePlaceId,
    });
    return `https://www.google.com/maps/search/?${params.toString()}`;
  }
  if (lat != null && lng != null && isValidLatLng(lat, lng)) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${lat},${lng}`)}`;
  }
  const fallback = [name, address].filter(Boolean).join(", ").trim();
  if (fallback) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fallback)}`;
  }
  return null;
}

function extractPlaceNameFromUrl(url: URL): string | undefined {
  const match = url.pathname.match(/\/maps\/place\/([^/]+)/);
  if (!match?.[1]) return undefined;
  try {
    const decoded = decodeURIComponent(match[1].replace(/\+/g, " ")).trim();
    return decoded.length >= 2 ? decoded : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Extract exact `(lat, lng)` and optional place name from a Google Maps URL.
 * Prefers `!3d<lat>!4d<lng>` (exact pin) over `@<lat>,<lng>` (viewport center).
 */
export function parseGoogleMapsUrl(raw: string): ParsedGoogleMapsLink | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    return null;
  }

  const name = extractPlaceNameFromUrl(url);

  // 1. Exact pin marker inside Google Maps data parameter: !3d<lat>!4d<lng>
  const exactPinMatches = [...trimmed.matchAll(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/g)];
  const lastExact = exactPinMatches[exactPinMatches.length - 1];
  if (lastExact?.[1] && lastExact[2]) {
    const lat = Number(lastExact[1]);
    const lng = Number(lastExact[2]);
    if (isValidLatLng(lat, lng)) return { lat, lng, ...(name ? { name } : {}) };
  }

  // 2. Query parameter coordinates: ?q=lat,lng | ?query=lat,lng | ?ll=lat,lng | ?center=lat,lng
  for (const key of ["q", "query", "ll", "center", "destination"]) {
    const val = url.searchParams.get(key);
    if (!val) continue;
    const m = val.trim().match(/^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/);
    if (m?.[1] && m[2]) {
      const lat = Number(m[1]);
      const lng = Number(m[2]);
      if (isValidLatLng(lat, lng)) return { lat, lng, ...(name ? { name } : {}) };
    }
  }

  // 3. Viewport center in path: /@<lat>,<lng>,<zoom>z
  const atMatch = trimmed.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/);
  if (atMatch?.[1] && atMatch[2]) {
    const lat = Number(atMatch[1]);
    const lng = Number(atMatch[2]);
    if (isValidLatLng(lat, lng)) return { lat, lng, ...(name ? { name } : {}) };
  }

  return null;
}
