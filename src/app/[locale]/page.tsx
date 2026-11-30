import type { ComponentProps } from "react";
import type { Metadata } from "next";
import { getImageProps } from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { HeroSlider, type HeroSlide } from "@/components/home/hero-slider";
import { CategorySlider, type CategorySlide } from "@/components/home/category-slider";
import { DealsSection } from "@/components/home/deals-section";
import { FeaturedProductsSection } from "@/components/home/featured-products-section";
import { BestSellersSection } from "@/components/home/best-sellers-section";
import { NewArrivalsSection } from "@/components/home/new-arrivals-section";
import { BrandsSection } from "@/components/home/brands-section";
import { ArticlesSection } from "@/components/home/articles-section";
import { NewsletterSection } from "@/components/home/newsletter-section";
import { PromoBanners } from "@/components/home/promo-banners";
import { categoryName } from "@/lib/category-tree";
import { getHeroBanners, getPromoBanners } from "@/server/dal/banners";
import { getCategoryTreeResult, getHomeCategoriesResult } from "@/server/dal/categories";
import { listDealProducts } from "@/server/dal/products";

/** کمترین تعداد پیشنهاد واقعی که پر کردن ریل را توجیه میکند */
const MIN_DEALS_FOR_SECTION = 4;

/**
 * عنوان و توضیح هوم به زبان همان مسیر (نه متن فارسی ثابت لایوت).
 */
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "home.metadata" });

  return {
    title: { absolute: t("title") },
    description: t("description"),
    openGraph: {
      title: t("title"),
      description: t("description"),
      siteName: t("siteName"),
      locale: locale === "fa" ? "fa_IR" : "en_US",
    },
  };
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("home");

  const [heroBanners, promoBannersResult, homeCategoriesResult, dealsResult, navigationResult] = await Promise.all([getHeroBanners(locale), getPromoBanners(locale), getHomeCategoriesResult(), listDealProducts({ limit: 8 }), getCategoryTreeResult()]);

  // دادههای حیاتی صفحه: خطا یعنی هوم اصلاً نشان داده نشود (error.tsx).
  const failedSources = [...(heroBanners.status === "error" ? ["heroBanners"] : []), ...(promoBannersResult.status === "error" ? ["promoBanners"] : []), ...(homeCategoriesResult.status === "error" ? ["homeCategories"] : []), ...(dealsResult.status === "error" ? ["deals"] : []), ...(navigationResult.status === "error" ? ["navigation"] : [])];
  if (failedSources.length > 0) {
    throw new Error(`Failed to load homepage data: ${failedSources.join(", ")}`);
  }

  const { banners } = heroBanners;
  const { banners: promoBanners } = promoBannersResult;
  const homeCategories = homeCategoriesResult.categories;
  const dealProducts = dealsResult.products;

  /**
   * دو تصویر هر بنر (عمودی موبایل / افقی دسکتاپ) با getImageProps به srcSet
   * تبدیل می‌شوند تا داخل <picture> فقط یکی دانلود شود. این کار در سرور انجام
   * می‌شود تا کلاینت به تنظیمات تصویر Next دسترسی نداشته باشد.
   */
  const slides: HeroSlide[] = banners.map((banner) => {
    const mobileImageUrl = banner.imageMobileUrl ?? banner.imageDesktopUrl;
    const common = { alt: banner.imageAlt, fill: true, sizes: "100vw" } as const;
    const { props: desktopProps } = getImageProps({
      ...common,
      src: banner.imageDesktopUrl,
    });
    const { props: mobileProps } = getImageProps({
      ...common,
      src: mobileImageUrl,
    });

    return {
      id: banner.id,
      media: {
        desktopSrcSet: desktopProps.srcSet ?? "",
        mobileSrc: mobileProps.src ?? mobileImageUrl,
        mobileSrcSet: mobileProps.srcSet ?? "",
        alt: banner.imageAlt,
      },
      title: banner.title,
      subtitle: banner.subtitle,
      primary: banner.ctaLabel && banner.ctaHref ? { label: banner.ctaLabel, href: banner.ctaHref } : null,
    };
  });

  const perks = [
    {
      icon: ShieldCheckIcon,
      title: t("perks.authenticity.title"),
      description: t("perks.authenticity.description"),
    },
    {
      icon: FastDeliveryIcon,
      title: t("perks.shipping.title"),
      description: t("perks.shipping.description"),
    },
    {
      icon: ReturnPackageIcon,
      title: t("perks.pricing.title"),
      description: t("perks.pricing.description"),
    },
    {
      icon: SupportHeadsetIcon,
      title: t("perks.support.title"),
      description: t("perks.support.description"),
    },
  ];

  /** فقط دستههایی که تصویر دارند وارد اسلایدر میشوند؛ نامها به زبان جاری است */
  const categorySlides: CategorySlide[] = homeCategories.map((category) => ({
    id: category.id,
    slug: category.slug,
    name: categoryName(category, locale),
    imageUrl: category.imageUrl,
  }));

  return (
    <div>
      <h1 className="sr-only">{t("hero.hiddenTitle")}</h1>

      {slides.length > 0 && <HeroSlider slides={slides} dir={locale === "fa" ? "rtl" : "ltr"} />}

      {/* مزیتها — کانتینر خاکستری با عرض برابر ناوبری (90rem)، گوشه گرد و
         فاصله از بالا/پایین. جداسازها فقط میان آیتمهااند و ارتفاع کوتاهی دارند */}
      <section className="mx-auto max-w-[90rem] px-3 py-6 xs:px-4 sm:px-6 sm:py-8">
        <div className="grid grid-cols-2 xs:grid-cols-4  md:grid-cols-4 rounded-2xl  gap-2 lg:gap-4 ">
          {perks.map(({ icon: Icon, title, description }) => (
            <div key={title} className="relative flex flex-col items-center justify-center gap-0.5  xs:gap-2  bg-surface-secondary xs:px-4  py-2 lg:py-3  sm:px-6 rounded-3xl border border-text-muted/20 shadow1">
              <Icon className="size-7 xs:size-8 sm:size-9 shrink-0  lg:size-12 stroke-foreground dark:stroke-text-muted" aria-hidden />

              <div className="min-w-0 grow md:grow-0 flex flex-col items-center justify-center md:inline-block text-center">
                <p className=" text-[10px] xs:text-xs sm:text-sm font-bold leading-5 text-foreground">{title}</p>
                <p className="hidden sm:inline mt-1 text-xs leading-5 text-text-muted">{description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {categorySlides.length > 0 && <CategorySlider categories={categorySlides} dir={locale === "fa" ? "rtl" : "ltr"} />}

      {/* پیشنهادهای امروز — فقط وقتی دستکم ۴ محصول واقعی وجود دارد؛ اسکلت جایگزین
          نداریم تا پنل خالی یا ناکامل به کاربر نشان داده نشود. */}
      {dealProducts.length >= MIN_DEALS_FOR_SECTION && <DealsSection dir={locale === "fa" ? "rtl" : "ltr"} locale={locale} products={dealProducts} />}

      {/* محصولات منتخب — دسته‌بندی‌های مهم */}
      <FeaturedProductsSection dir={locale === "fa" ? "rtl" : "ltr"} locale={locale} />

      {/* پرفروش‌ترین‌ها */}
      {/* بنرهای تبلیغاتی — دوتا بنر غیرهیرو، کنارهم در دسکتاپ و زیرهم در موبایل */}
      <PromoBanners banners={promoBanners} />

      <BestSellersSection dir={locale === "fa" ? "rtl" : "ltr"} locale={locale} />

      {/* جدیدترین‌ها */}
      <NewArrivalsSection dir={locale === "fa" ? "rtl" : "ltr"} locale={locale} />

      {/* برندها — اسلایدر بدون دکمههای عقب/جلو، همان سرعت اسلایدر محصولات */}
      <BrandsSection dir={locale === "fa" ? "rtl" : "ltr"} locale={locale} />

      {/* مقالات — جدیدترین مقالات منتشرشده از DAL سرور */}
      <ArticlesSection dir={locale === "fa" ? "rtl" : "ltr"} locale={locale} />

      {/* خبرنامه — زیر مقاله‌ها؛ پس‌زمینهٔ تصویری بعداً اضافه می‌شود */}
      <NewsletterSection dir={locale === "fa" ? "rtl" : "ltr"} locale={locale} />
    </div>
  );
}
function ShieldCheckIcon(props: ComponentProps<"svg">) {
  return (
    <svg viewBox="0 0 40 48" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      <path
        d="M20 4
           C15.9 6.9 10.8 8.6 5 9.4
           V22.1
           C5 31.4 10.4 37.5 20 41
           C29.6 37.5 35 31.4 35 22.1
           V9.4
           C29.2 8.6 24.1 6.9 20 4Z"
        stroke="inherit"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <path d="M13.5 23L18.5 28L28 18" stroke="#FF7900" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function FastDeliveryIcon(props: ComponentProps<"svg">) {
  return (
    <svg className="stroke-text-muted" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 65 40" fill="none" stroke="none" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path stroke="#FF7900" strokeWidth="2.5" d="M7.9 9.6H27.3M3.4 16.2H23.6M7.8 22.6H17.7" />
      <path d="M19 3.5H46.4A1.8 1.8 0 0 1 48.2 5.5L45.2 28.3M47.7 9.5H56.5A2.6 2.6 0 0 1 58.7 10.6L63.7 18.3A0.6 0.6 0 0 1 63.8 18.7L63.2 26.7A1.8 1.8 0 0 1 61.4 28.3H58.5M51.6 17.7H63.3M15.9 28.3H21.2M29.9 28.3H49.8" />
      <circle cx="25.5" cy="29.2" r="4.3" />
      <circle cx="54.2" cy="29.2" r="4.3" />
    </svg>
  );
}

function ReturnPackageIcon(props: ComponentProps<"svg">) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={48} height={48} fill="none" {...props}>
      {/* بدنه بیرونی جعبه */}
      <path d="M13 18.3 11 19.4 3.8 15.4V7L11 3l7.2 4v3.6" stroke="inherit" strokeWidth={1} strokeLinecap="round" strokeLinejoin="round" />

      {/* لبه‌های جلویی سطح بالای جعبه */}
      <path d="M3.8 7 11 11l7.2-4" stroke="inherit" strokeWidth={1} strokeLinecap="round" strokeLinejoin="round" />

      {/* خط چسب روی درِ جعبه */}
      <path d="M7.4 5 14.6 9" stroke="inherit" strokeWidth={1} strokeLinecap="round" />

      {/* فلش بازگشت (نارنجی) */}
      <path d="m15.4 12.1-2.2 2.2 2.2 2.2" stroke={"#f97316"} strokeWidth={1} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M13.5 14.3h3.3a2.8 2.8 0 0 1 .8 5.48" stroke={"#f97316"} strokeWidth={1} strokeLinecap="round" />
    </svg>
  );
}
function SupportHeadsetIcon(props: ComponentProps<"svg">) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={48} height={48} fill="none" {...props}>
      {/* پدهای داخلی نارنجی (چپ و راست) */}
      <path d="M7.2 10.8c1.7 0 2.6 1 2.6 2.5s-.9 2.5-2.6 2.5V10.8Z" stroke={"#f97316"} />
      <path d="M16.8 10.8c-1.7 0-2.6 1-2.6 2.5s.9 2.5 2.6 2.5V10.8Z" stroke={"#f97316"} />

      {/* کمان بالای هدست */}
      <path d="M5.8 10.4v-.9a6.2 6.2 0 0 1 12.4 0v.9" stroke={"inherit"} strokeWidth={1} strokeLinecap="round" />

      {/* گوشی‌های بیرونی (چپ و راست) */}
      <rect x="4.4" y="10.4" width="2.8" height="5.8" rx="1.4" stroke={"inherit"} strokeWidth={1} />
      <rect x="16.8" y="10.4" width="2.8" height="5.8" rx="1.4" stroke={"inherit"} strokeWidth={1} />

      {/* پایه و سری میکروفون */}
      <path d="M18 16.2c-.2 3-2.2 4.4-5.2 4.4" stroke={"inherit"} strokeWidth={1} strokeLinecap="round" />
      <rect x="10.5" y="19.4" width="3.2" height="2.4" rx="1.2" fill={"inherit"} />
    </svg>
  );
}
