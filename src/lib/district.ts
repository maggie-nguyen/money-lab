/**
 * District names for Vietnamese addresses, shared by the map-import backfill
 * script and the district guide pages.
 *
 * Canonical names follow the districts people actually search for. "Quận 2"
 * was merged into TP Thủ Đức in 2021, so addresses still saying Quận 2 roll
 * up under Thủ Đức rather than getting a two-spot guide of their own.
 */

export const HCMC_DISTRICTS = [
  "Quận 1",
  "Quận 3",
  "Quận 4",
  "Quận 5",
  "Quận 6",
  "Quận 7",
  "Quận 8",
  "Quận 9",
  "Quận 10",
  "Quận 11",
  "Quận 12",
  "Tân Bình",
  "Tân Phú",
  "Phú Nhuận",
  "Gò Vấp",
  "Bình Thạnh",
  "Bình Tân",
  "Thủ Đức",
  "Nhà Bè",
  "Củ Chi",
  "Hóc Môn",
  "Bình Chánh",
  "Cần Giờ",
] as const;

export const HANOI_DISTRICTS = [
  "Hoàn Kiếm",
  "Ba Đình",
  "Tây Hồ",
  "Long Biên",
  "Cầu Giấy",
  "Đống Đa",
  "Hai Bà Trưng",
  "Hoàng Mai",
  "Thanh Xuân",
  "Hà Đông",
  "Nam Từ Liêm",
  "Bắc Từ Liêm",
  "Gia Lâm",
  "Đông Anh",
  "Sơn Tây",
  "Hoài Đức",
  "Đan Phượng",
  "Thanh Oai",
  "Thường Tín",
  "Phú Xuyên",
  "Ứng Hòa",
  "Mỹ Đức",
  "Chương Mỹ",
  "Quốc Oai",
  "Thạch Thất",
  "Ba Vì",
  "Phú Thọ",
  "Mê Linh",
] as const;

export type DistrictCity = "saigon" | "hanoi";

/** Fold diacritics, case and punctuation so "Q.10", "Quận 10" and "quận 10" match. */
export function normalizeDistrictName(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/[.,]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** URL-safe slug for a district display name: "Bình Thạnh" → "binh-thanh", "Quận 1" → "quan-1". */
export function districtSlug(name: string): string {
  return normalizeDistrictName(name)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function buildLookup(known: readonly string[]): Map<string, string> {
  const map = new Map<string, string>();
  for (const name of known) {
    map.set(normalizeDistrictName(name), name);
  }
  return map;
}

const LOOKUPS: Record<DistrictCity, Map<string, string>> = {
  saigon: buildLookup(HCMC_DISTRICTS),
  hanoi: buildLookup(HANOI_DISTRICTS),
};

/** Pre-2021 spellings that roll up to a canonical name. */
const DISTRICT_ALIASES: Partial<Record<DistrictCity, Map<string, string>>> = {
  saigon: new Map([["quan 2", "Thủ Đức"]]),
};

/**
 * Find the district named inside a free-text Vietnamese address.
 * Matches the longest known name (or a "Q.X" / "Quận X" abbreviation) anywhere
 * in the address, so a trailing ", Q.10" and a leading "Quận 10 –" both work.
 */
export function districtFromAddress(
  address: string,
  city: DistrictCity,
): string | null {
  const lookup = LOOKUPS[city];
  if (!lookup) return null;
  const norm = normalizeDistrictName(address);
  const aliases = DISTRICT_ALIASES[city];

  // Abbreviated forms: "q 10", "q.10", "quan 10" → the "Quận 10" entry.
  const abbr = /\bq(?:u)?\.?\s*(\d{1,2})\b/.exec(norm);
  if (abbr) {
    const direct = lookup.get(`quan ${abbr[1]}`) ?? aliases?.get(`quan ${abbr[1]}`);
    if (direct) return direct;
  }

  let best: string | null = null;
  for (const [needle, canonical] of lookup) {
    if (needle.length < 2) continue;
    if (!norm.includes(needle)) continue;
    if (!best || needle.length > normalizeDistrictName(best).length) best = canonical;
  }
  if (best) return best;

  if (aliases) {
    for (const [needle, canonical] of aliases) {
      // Word-boundary match so "quan 2" never swallows "quan 20".
      const escaped = needle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      if (new RegExp(`\\b${escaped}\\b`).test(norm)) return canonical;
    }
  }
  return null;
}