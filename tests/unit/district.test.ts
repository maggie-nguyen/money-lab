import { describe, expect, it } from "vitest";
import {
  districtFromAddress,
  districtSlug,
  HCMC_DISTRICTS,
  HANOI_DISTRICTS,
  normalizeDistrictName,
} from "@/lib/district";

describe("normalizeDistrictName", () => {
  it("folds diacritics, case and punctuation", () => {
    expect(normalizeDistrictName("Bình Thạnh")).toBe("binh thanh");
    expect(normalizeDistrictName("Quận 10")).toBe("quan 10");
    expect(normalizeDistrictName("Đ. Đa")).toBe("d da");
  });
});

describe("districtSlug", () => {
  it("slugifies display names", () => {
    expect(districtSlug("Bình Thạnh")).toBe("binh-thanh");
    expect(districtSlug("Quận 1")).toBe("quan-1");
    expect(districtSlug("Thủ Đức")).toBe("thu-duc");
    expect(districtSlug("Hai Bà Trưng")).toBe("hai-ba-trung");
  });

  it("produces unique slugs across all known districts", () => {
    const slugs = new Set<string>();
    for (const name of [...HCMC_DISTRICTS, ...HANOI_DISTRICTS]) {
      const slug = districtSlug(name);
      expect(slug).not.toBe("");
      expect(slugs.has(slug)).toBe(false);
      slugs.add(slug);
    }
  });
});

describe("districtFromAddress (saigon)", () => {
  it("matches full district names anywhere in the address", () => {
    expect(districtFromAddress("52 Phạm Ngũ Lão, Quận 1, TP.HCM", "saigon")).toBe("Quận 1");
    expect(districtFromAddress("Quán Bún chả gần trường, Bình Thạnh", "saigon")).toBe("Bình Thạnh");
  });

  it("matches Q.X abbreviations", () => {
    expect(districtFromAddress("93 Lý Thường Kiệt, P.7, Q.11", "saigon")).toBe("Quận 11");
    expect(districtFromAddress("7/25 Thành Thái, P.12, Q.10", "saigon")).toBe("Quận 10");
    expect(districtFromAddress("333 Nguyễn Hữu Thọ, Q.7", "saigon")).toBe("Quận 7");
  });

  it("prefers the longest match so Quận 1 does not swallow Quận 10", () => {
    expect(districtFromAddress("Quận 10, TP.HCM", "saigon")).toBe("Quận 10");
    expect(districtFromAddress("Quận 1, TP.HCM", "saigon")).toBe("Quận 1");
  });

  it("rolls the retired Quận 2 up into Thủ Đức", () => {
    expect(districtFromAddress("314 Nguyễn Thị Định, Quận 2", "saigon")).toBe("Thủ Đức");
  });

  it("returns null when no district is named", () => {
    expect(districtFromAddress("123.some.street", "saigon")).toBeNull();
  });
});

describe("districtFromAddress (hanoi)", () => {
  it("matches Hanoi districts", () => {
    expect(districtFromAddress("14 Hàng Gà, Hoàn Kiếm, Hà Nội", "hanoi")).toBe("Hoàn Kiếm");
    expect(districtFromAddress("Ngõ 135 Phương Mai, Đống Đa", "hanoi")).toBe("Đống Đa");
    expect(districtFromAddress("66 Mễ Trì Thượng, Quận Nam Từ Liêm", "hanoi")).toBe("Nam Từ Liêm");
  });

  it("does not bleed across cities", () => {
    // "Cầu Giấy" is a Hanoi district; a Saigon address must not match it.
    expect(districtFromAddress("something Cầu Giấy", "saigon")).toBeNull();
  });
});