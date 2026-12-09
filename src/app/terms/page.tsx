import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { LedgerLabel, PageBackLink } from "@/components/ui";
import { getRequestLocale } from "@/lib/requestLocale";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  const isEn = locale === "en";
  return {
    title: isEn ? "Terms of Service" : "Điều khoản sử dụng",
    description: isEn
      ? "Terms of Service for Money&Me."
      : "Điều khoản sử dụng nền tảng Money&Me.",
    alternates: { canonical: "/terms" },
  };
}

export default async function TermsPage() {
  const locale = await getRequestLocale();
  const isEn = locale === "en";

  return (
    <div className="min-h-dvh bg-paper">
      <SiteHeader />
      <main id="main" className="mx-auto max-w-3xl px-4 py-12">
        <PageBackLink href="/">{isEn ? "Back to home" : "Về trang chủ"}</PageBackLink>
        <LedgerLabel className="mt-4">{isEn ? "Legal" : "Pháp lý"}</LedgerLabel>
        <h1 className="mt-2 text-3xl">{isEn ? "Terms of Service" : "Điều khoản sử dụng"}</h1>
        <p className="mt-2 text-xs text-ink-faint">
          {isEn ? "Last updated: December 2026" : "Cập nhật lần cuối: Tháng 12, 2026"}
        </p>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-ink-soft">
          {isEn ? (
            <>
              <section className="space-y-2">
                <h2 className="text-base font-semibold text-ink">1. Educational purpose</h2>
                <p>
                  Money&amp;Me provides general financial literacy articles, personal budgeting tools, and a
                  community food-price map for Vietnamese students. Nothing on this platform constitutes
                  licensed financial, investment, tax, or legal advice.
                </p>
              </section>
              <section className="space-y-2">
                <h2 className="text-base font-semibold text-ink">2. Community contributions</h2>
                <p>
                  When you submit food spots or price reviews, you agree to share accurate, respectful
                  information. We may remove spam, abusive content, or misleading entries without prior
                  notice.
                </p>
              </section>
              <section className="space-y-2">
                <h2 className="text-base font-semibold text-ink">3. Your account</h2>
                <p>
                  Keep your password confidential and do not attempt to disrupt or abuse the service. You
                  can export your data or manage your account at any time in Settings.
                </p>
              </section>
            </>
          ) : (
            <>
              <section className="space-y-2">
                <h2 className="text-base font-semibold text-ink">1. Mục đích giáo dục</h2>
                <p>
                  Money&amp;Me cung cấp bài viết kiến thức tài chính cơ bản, công cụ chia ví cá nhân và bản
                  đồ quán ăn giá học sinh mang tính tham khảo. Nội dung trên nền tảng không phải là tư vấn
                  đầu tư, thuế hay pháp lý chuyên nghiệp.
                </p>
              </section>
              <section className="space-y-2">
                <h2 className="text-base font-semibold text-ink">2. Đóng góp từ cộng đồng</h2>
                <p>
                  Khi chia sẻ địa điểm ăn uống hoặc đánh giá giá món, bạn đồng ý cung cấp thông tin trung
                  thực và tôn trọng cộng đồng. Money&amp;Me có quyền gỡ bỏ nội dung spam, sai lệch hoặc
                  không phù hợp.
                </p>
              </section>
              <section className="space-y-2">
                <h2 className="text-base font-semibold text-ink">3. Tài khoản của bạn</h2>
                <p>
                  Vui lòng bảo mật mật khẩu và không sử dụng nền tảng cho mục đích gây gián đoạn hệ thống.
                  Bạn có thể xuất dữ liệu cá nhân bất cứ lúc nào trong phần Cài đặt.
                </p>
              </section>
            </>
          )}
          <p className="pt-2 text-xs text-ink-faint">
            {isEn ? "See also: " : "Xem thêm: "}
            <Link href="/privacy" className="text-moss-700 underline hover:text-moss-600">
              {isEn ? "Privacy Policy" : "Chính sách bảo mật"}
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
