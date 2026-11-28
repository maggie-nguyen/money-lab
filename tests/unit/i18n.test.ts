import { describe, expect, it } from "vitest";
import { createT } from "@/lib/i18n";
import { parseLocale, resolveGuestLocale } from "@/lib/locale";
import { formatRelative, formatVndApprox, formatMinutes } from "@/lib/format";

describe("createT", () => {
  it("returns Vietnamese strings", () => {
    expect(createT("vi")("nav.settings")).toBe("Cài đặt");
  });

  it("interpolates variables", () => {
    expect(createT("vi")("stats.level", { level: 3 })).toBe("Cấp 3");
  });

  it("echoes unknown keys", () => {
    expect(createT("vi")("does.not.exist")).toBe("does.not.exist");
  });

  it("has localized API error codes and rule codes", () => {
    expect(createT("vi")("error.rule.INSUFFICIENT_COINS")).toBe("Bạn không đủ xu.");
    expect(createT("vi")("error.code.UNAUTHENTICATED")).toBe("Bạn cần đăng nhập để tiếp tục.");
  });
});

describe("locale helpers", () => {
  it("parses only supported locales", () => {
    expect(parseLocale("en")).toBe("en");
    expect(parseLocale("vi")).toBe("vi");
    expect(parseLocale("fr")).toBeNull();
  });

  it("prefers the cookie, then the first Accept-Language tag", () => {
    expect(resolveGuestLocale({ cookie: "vi", acceptLanguage: "en-US,en;q=0.9" })).toBe("vi");
    expect(resolveGuestLocale({ cookie: null, acceptLanguage: "en-US,en;q=0.9" })).toBe("en");
    expect(resolveGuestLocale({ cookie: null, acceptLanguage: "vi-VN,vi;q=0.9,en-US;q=0.8" })).toBe("vi");
    expect(resolveGuestLocale({ cookie: null, acceptLanguage: null })).toBe("vi");
  });
});

describe("English catalog", () => {
  it("covers every Vietnamese key with matching placeholders", async () => {
    const vi = (await import("@/messages/vi.json")).default as Record<string, string>;
    const en = (await import("@/messages/en.json")).default as Record<string, string>;
    const vars = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join();
    for (const key of Object.keys(vi)) {
      expect(en[key], key).toBeTypeOf("string");
      expect(vars(en[key]!), key).toBe(vars(vi[key]!));
    }
  });

  it("returns English strings", () => {
    expect(createT("en")("nav.map")).toBe("Map");
  });
});

describe("format locale variants", () => {
  it("glosses approx money in Vietnamese", () => {
    expect(formatVndApprox("100133641")).toBe("khoảng 100,1 triệu");
    expect(formatVndApprox("70000000")).toBe("70 triệu");
  });

  it("formats relative time in Vietnamese", () => {
    const now = new Date("2026-08-16T12:00:00.000Z");
    const then = new Date("2026-08-16T11:30:00.000Z").toISOString();
    expect(formatRelative(then, now)).toBe("30 phút trước");
  });

  it("formats minutes in Vietnamese", () => {
    expect(formatMinutes(90)).toBe("1 giờ 30 phút");
  });
});
