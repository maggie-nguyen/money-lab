import { describe, it, expect } from "vitest";
import {
  buildGoogleMapsUrl,
  isAllowedGoogleMapsUrl,
  parseGoogleMapsUrl,
} from "@/lib/googleMaps";

describe("googleMaps helpers", () => {
  it("builds a place_id URL when googlePlaceId is present", () => {
    const url = buildGoogleMapsUrl({
      name: "Cơm tấm Ba Ghiền",
      address: "84 Đặng Văn Ngữ, Phú Nhuận",
      lat: 10.7931,
      lng: 106.6719,
      googlePlaceId: "ChIJ123456",
    });
    expect(url).toContain("https://www.google.com/maps/search/?");
    expect(url).toContain("query_place_id=ChIJ123456");
  });

  it("opens the real place query when name and address exist without googlePlaceId", () => {
    const url = buildGoogleMapsUrl({
      name: "Cột Điện Quán",
      address: "105C3 phố Nghĩa Tân, Cầu Giấy",
      lat: 21.0442,
      lng: 105.7924,
    });
    expect(url).toBe(
      `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("Cột Điện Quán, 105C3 phố Nghĩa Tân, Cầu Giấy")}`,
    );
  });

  it("falls back to exact lat,lng pin URL when address is absent", () => {
    const url = buildGoogleMapsUrl({
      name: "Bún đậu Nghĩa Tân",
      lat: 21.0442,
      lng: 105.7924,
    });
    expect(url).toBe("https://www.google.com/maps/search/?api=1&query=21.0442%2C105.7924");
  });

  it("prefers exact !3d...!4d... pin coordinates over @lat,lng viewport center", () => {
    const parsed = parseGoogleMapsUrl(
      "https://www.google.com/maps/place/Com+Tam+Ba+Ghien/@10.7900,106.6700,17z/data=!3m1!4b1!4m6!3m5!1s0x317529!8m2!3d10.793123!4d106.671945!16s",
    );
    expect(parsed).toEqual({
      lat: 10.793123,
      lng: 106.671945,
      name: "Com Tam Ba Ghien",
    });
  });

  it("parses @lat,lng and ?q=lat,lng URLs", () => {
    expect(
      parseGoogleMapsUrl("https://www.google.com/maps/@21.0368,105.7821,16z"),
    ).toEqual({ lat: 21.0368, lng: 105.7821 });

    expect(
      parseGoogleMapsUrl("https://www.google.com/maps/search/?api=1&query=10.8015,106.7098"),
    ).toEqual({ lat: 10.8015, lng: 106.7098 });
  });

  it("enforces strict SSRF host allowlist for Google Maps links", () => {
    expect(isAllowedGoogleMapsUrl("https://maps.app.goo.gl/abc123")).toBe(true);
    expect(isAllowedGoogleMapsUrl("https://goo.gl/maps/abc123")).toBe(true);
    expect(isAllowedGoogleMapsUrl("https://www.google.com/maps/place/Test")).toBe(true);
    expect(isAllowedGoogleMapsUrl("https://goo.gl/not-maps")).toBe(false);
    expect(isAllowedGoogleMapsUrl("http://127.0.0.1:5432/")).toBe(false);
    expect(isAllowedGoogleMapsUrl("https://evil.example.com/maps/@10,106")).toBe(false);
  });
});
