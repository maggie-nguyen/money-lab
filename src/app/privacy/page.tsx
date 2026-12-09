import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { LedgerLabel, PageBackLink } from "@/components/ui";
import { getRequestLocale } from "@/lib/requestLocale";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  const isEn = locale === "en";
  return {
    title: isEn ? "Privacy Policy" : "Chính sách bảo mật",
    description: isEn
      ? "Privacy Policy for Money&Me."
      : "Chính sách bảo mật của Money&Me.",
    alternates: { canonical: "/privacy" },
  };
}

export default async function PrivacyPage() {
  const locale = await getRequestLocale();
  const isEn = locale === "en";

  return (
    <div className="min-h-dvh bg-paper">
      <SiteHeader />
      <main id="main" className="mx-auto max-w-3xl px-4 py-12">
        <PageBackLink href="/">{isEn ? "Back to home" : "Về trang chủ"}</PageBackLink>
        <LedgerLabel className="mt-4">{isEn ? "Legal" : "Pháp lý"}</LedgerLabel>
        <h1 className="mt-2 text-3xl">{isEn ? "Privacy Policy" : "Chính sách bảo mật"}</h1>
        <p className="mt-2 text-xs text-ink-faint">
          {isEn ? "Last updated: December 2026" : "Cập nhật lần cuối: Tháng 12, 2026"}
        </p>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-ink-soft">
          {isEn ? (
            <>
              <section className="space-y-2">
                <h2 className="text-base font-semibold text-ink">1. Information we collect</h2>
                <p>
                  You can browse the article library and student food map without creating an account. If
                  you sign up, we store your display name, email address, hashed password, optional birth
                  year/province, and the wallet entries, challenges, or food reviews you submit.
                </p>
              </section>
              <section className="space-y-2">
                <h2 className="text-base font-semibold text-ink">2. Cookies &amp; location</h2>
                <p>
                  We use httpOnly session cookies to keep you signed in and a preference cookie for your
                  selected language. Browser geolocation on the food map is requested only when you click
                  “Near me” and is never stored on our servers.
                </p>
              </section>
              <section className="space-y-2">
                <h2 className="text-base font-semibold text-ink">3. Data protection</h2>
                <p>
                  We do not sell your personal information or run third-party ad trackers. Passwords are
                  hashed with Argon2, and you can download a copy of your account data from Settings.
                </p>
              </section>
            </>
          ) : (
            <>
              <section className="space-y-2">
                <h2 className="text-base font-semibold text-ink">1. Thông tin chúng tôi thu thập</h2>
                <p>
                  Bạn có thể đọc thư viện bài viết và xem bản đồ quán ăn mà không cần tài khoản. Khi đăng
                  ký, chúng tôi chỉ lưu tên hiển thị, email, mật khẩu đã mã hoá, năm sinh/tỉnh thành (tuỳ
                  chọn) và dữ liệu ví, thử thách hoặc đánh giá quán ăn do bạn tự nhập.
                </p>
              </section>
              <section className="space-y-2">
                <h2 className="text-base font-semibold text-ink">2. Cookie và vị trí</h2>
                <p>
                  Chúng tôi sử dụng cookie phiên bảo mật (httpOnly) để duy trì đăng nhập và cookie ngôn ngữ
                  để ghi nhớ lựa chọn Tiếng Việt/English. Vị trí trình duyệt chỉ được hỏi khi bạn bấm “Gần
                  tôi” trên bản đồ và không được lưu lại trên máy chủ.
                </p>
              </section>
              <section className="space-y-2">
                <h2 className="text-base font-semibold text-ink">3. Bảo vệ dữ liệu</h2>
                <p>
                  Money&amp;Me không bán dữ liệu cá nhân và không gắn trình theo dõi quảng cáo của bên thứ
                  ba. Mật khẩu được băm bằng Argon2 và bạn có thể tải toàn bộ dữ liệu cá nhân trong phần
                  Cài đặt.
                </p>
              </section>
            </>
          )}
          <p className="pt-2 text-xs text-ink-faint">
            {isEn ? "See also: " : "Xem thêm: "}
            <Link href="/terms" className="text-moss-700 underline hover:text-moss-600">
              {isEn ? "Terms of Service" : "Điều khoản sử dụng"}
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
