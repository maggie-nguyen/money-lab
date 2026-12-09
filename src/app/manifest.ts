import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Money&Me — Kiến thức tài chính cùng Gen Z",
    short_name: "Money&Me",
    description:
      "Money&Me chia sẻ kiến thức tài chính gần gũi, bản đồ quán ăn giá học sinh và công cụ quản lý chi tiêu cho Gen Z Việt Nam.",
    start_url: "/",
    display: "standalone",
    background_color: "#faf8f3",
    theme_color: "#14432f",
    lang: "vi",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
