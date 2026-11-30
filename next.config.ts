import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

// مسیر صریح فایل پیکربندی i18n — next-intl از اینجا messages و locale را می‌خواند
const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const DAY = 24 * 60 * 60;

/**
 * دامنهٔ Storage سوپابیس برای بهینه‌سازی تصاویر.
 *
 * بدون remotePatterns، Next اجازهٔ عبور تصاویر ریموت از /_next/image را نمی‌دهد و
 * همهٔ تصاویر محصولات مجبور بودند با unoptimized (فایل خام و بدون srcset) سرو شوند.
 * فقط مسیر عمومی باکت مجاز است تا از بهینه‌سازی آدرس‌های دلخواه جلوگیری شود.
 */
let supabaseImageHost: string | null = null;
try {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  supabaseImageHost = supabaseUrl ? new URL(supabaseUrl).hostname : null;
} catch {
  supabaseImageHost = null;
}

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  cacheLife: {
    /**
     * محتوای نسبتاً پایدار فروشگاه (کاتالوگ، دستهها، برندها، بنرها، مقالات):
     * کلاینت تا ۳ روز از کش استفاده میکند، سرور هر ۵ روز بهصورت پسزمینه تازه
     * میشود و بعد از ۷ روز منقضی میشود. پروژهٔ دمو است، نیازی به تازهسازی دقیقهای نیست.
     */
    storefront: {
      stale: 3 * DAY,
      revalidate: 5 * DAY,
      expire: 7 * DAY,
    },
  },
  images: {
    // quality={95} در کارت‌ها فقط وقتی مجاز است که در این لیست باشد؛
    // در غیر این صورت Next به سکوت کیفیت پیشفرض ۷۵ برمیگردد.
    qualities: [75, 95],
    remotePatterns: supabaseImageHost
      ? [
          {
            protocol: "https",
            hostname: supabaseImageHost,
            pathname: "/storage/v1/object/public/**",
          },
        ]
      : [],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default withNextIntl(nextConfig);
