import { ImageResponse } from "next/og";

export const alt = "Money&Me — Kiến thức tài chính cùng Gen Z";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#faf8f3",
          color: "#16211c",
          padding: "64px 72px",
          border: "16px solid #14432f",
          fontFamily: "Georgia, serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
          <div
            style={{
              width: "64px",
              height: "64px",
              borderRadius: "14px",
              backgroundColor: "#14432f",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "8px",
            }}
          >
            <div
              style={{
                width: "100%",
                height: "100%",
                borderRadius: "6px",
                backgroundColor: "#faf8f3",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#14432f",
                fontSize: "34px",
                fontWeight: 700,
              }}
            >
              M
            </div>
          </div>
          <div style={{ fontSize: "34px", fontWeight: 700, color: "#14432f", letterSpacing: "-0.02em" }}>
            Money&amp;Me
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              fontSize: "58px",
              fontWeight: 700,
              lineHeight: 1.15,
              color: "#16211c",
              letterSpacing: "-0.02em",
            }}
          >
            Kiến thức tài chính cùng Gen Z
          </div>
          <div
            style={{
              fontSize: "26px",
              lineHeight: 1.4,
              color: "#435249",
              fontFamily: "sans-serif",
            }}
          >
            Bản đồ quán ăn giá học sinh · Thư viện bài viết · Quản lý chi tiêu thông minh
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "2px solid #d9d3c3",
            paddingTop: "24px",
            fontFamily: "sans-serif",
            fontSize: "22px",
            color: "#14432f",
            fontWeight: 600,
          }}
        >
          <span>moneyandme.vercel.app</span>
          <span style={{ color: "#5c6b62", fontWeight: 400 }}>Money and Me · Vietnam</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
