import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Package, Warning } from "@phosphor-icons/react/dist/ssr";
import { Link } from "@/i18n/navigation";
import { BrandDetailHero } from "@/components/brand/brand-detail-hero";
import { BrandFiltersPanel } from "@/components/brand/brand-filters-panel";
import type { BrandFilterData } from "@/components/brand/brand-filters";
import { BrandPagination } from "@/components/brand/brand-pagination";
import { BrandToolbar } from "@/components/brand/brand-toolbar";
import { CategoryProductsPending } from "@/components/category/category-products-pending";
import { ProductCard } from "@/components/products/product-card";
import { FilterUiProvider } from "@/components/shared/filter-ui";
import { StateCard, stateLinkClass } from "@/components/shared/state-card";
import { BRAND_PAGE_SIZE, activeBrandFilterCount, buildBrandHref, clearBrandFilters, getBrandTotalPages, parseBrandParams, type BrandListingParams, type RawBrandParams } from "@/lib/brand-page/params";
import { getBrandHero, getBrandPageListing } from "@/server/dal/brand-page";
import { getCategoryProductIds, mapCategoryProductCard, type CategoryProductCardData } from "@/server/dal/category-page";

/**
 * مسیر پارامتر داینامیک دارد و هدر (لِی‌اوت) در چند Client Component از
 * usePathname استفاده می‌کند؛ پس pathname در زمان prerender معلوم نیست.
 */
export const instant = false;

const SLUG_PATTERN = /^[a-z0-9-]+$/i;
const DEFAULT_PARAMS: BrandListingParams = parseBrandParams({});

function isValidSlug(slug: string): boolean {
  return SLUG_PATTERN.test(slug) && slug.length <= 120;
}

/** SEO از seo_title/seo_description برند؛ fallback نام و توضیح. */
export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isValidSlug(slug)) return {};

  const hero = await getBrandHero(slug, locale);
  if (!hero.data) return {};

  const { brand } = hero.data;
  const title = brand.seo_title?.trim() || brand.name;
  const description = brand.seo_description?.trim() || brand.description?.trim() || undefined;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      locale: locale === "fa" ? "fa_IR" : "en_US",
    },
  };
}

/**
 * صفحهٔ برند (Server Component) — همان الگوی صفحهٔ زیردسته:
 * هدر برند + فیلتر/مرتب‌سازی/صفحه‌بندی که تمامشان در دیتابیس انجام می‌شود.
 * برند پیدانشده → ۴۰۴؛ خطای RPC → پیام عمومی با دکمهٔ تلاش دوباره.
 */
export default async function BrandPage({ params, searchParams }: { params: Promise<{ locale: string; slug: string }>; searchParams: Promise<RawBrandParams> }) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  if (!isValidSlug(slug)) notFound();

  const heroResult = await getBrandHero(slug, locale);
  if (heroResult.status === "error") {
    return <BrandErrorPage retryHref={buildBrandHref(slug, DEFAULT_PARAMS)} />;
  }
  if (!heroResult.data) notFound();

  const dir = locale === "fa" ? "rtl" : "ltr";
  return (
    <main>
      <BrandDetailHero brand={heroResult.data.brand} total={heroResult.data.productCount} dir={dir} />
      {/* provider بیرون از Suspense می‌ماند تا وضعیت پنل فیلتر با لود داده بعدی ریست نشود */}
      <FilterUiProvider>
        <Suspense fallback={<BrandBodySkeleton />}>
          <BrandListingSection slug={slug} locale={locale} searchParams={searchParams} />
        </Suspense>
      </FilterUiProvider>
    </main>
  );
}

async function BrandListingSection({ slug, locale, searchParams }: { slug: string; locale: string; searchParams: Promise<RawBrandParams> }) {
  const t = await getTranslations("brand.page");
  const parsed = parseBrandParams(await searchParams);

  const listingResult = await getBrandPageListing({ slug, locale, params: parsed, pageSize: BRAND_PAGE_SIZE });

  if (listingResult.status === "error") {
    return <BrandErrorBody retryHref={buildBrandHref(slug, parsed)} />;
  }
  if (!listingResult.data) notFound();

  const data = listingResult.data;
  const idsResult = await getCategoryProductIds(data.products.map((product) => product.slug));
  if (idsResult.status === "error") {
    return <BrandErrorBody retryHref={buildBrandHref(slug, parsed)} />;
  }

  const cards: CategoryProductCardData[] = [];
  for (const item of data.products) {
    const id = idsResult.ids[item.slug];
    // بدون id، دکمه‌های سبد/علاقه‌مندی محصول دیگری را هدف می‌گیرند.
    if (!id) return <BrandErrorBody retryHref={buildBrandHref(slug, parsed)} />;
    cards.push(mapCategoryProductCard(item, id));
  }

  const filterData: BrandFilterData = {
    categories: data.categories,
    stock: data.stock,
    priceRange: data.priceRange,
    priceRanges: data.priceRanges,
  };

  return (
    <div className="mx-auto max-w-[90rem] px-3 py-8 xs:px-4 sm:px-6 sm:py-10">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,15rem)_minmax(0,1fr)] 2xl:grid-cols-[minmax(0,17rem)_minmax(0,1fr)] lg:gap-10">
        <BrandFiltersPanel slug={slug} params={parsed} data={filterData} count={activeBrandFilterCount(parsed.filters)} />

        <section aria-labelledby="brand-detail-hero-title" className="flex min-w-0 flex-col">
          <BrandToolbar slug={slug} params={parsed} data={filterData} total={data.total} />

          <CategoryProductsPending id="brand-products">
            {cards.length === 0 ? (
              <StateCard
                icon={<Package className="size-8" aria-hidden />}
                title={t("noResultsTitle")}
                hint={t("noResultsHint")}
                action={
                  <Link href={buildBrandHref(slug, clearBrandFilters(parsed))} scroll={false} className={stateLinkClass}>
                    {t("clearFilters")}
                  </Link>
                }
              />
            ) : (
              <>
                <ul className="grid gap-3 grid-cols-2 xs:grid-cols-[repeat(auto-fit,minmax(min(100%,180px),1fr))] justify-center sm:gap-4 md:grid-cols-[repeat(auto-fill,minmax(min(100%,190px),1fr))] xl:grid-cols-4">
                  {cards.map(({ product, rating, reviewCount }) => (
                    <li key={product.id} className="max-w-[250px]">
                      <ProductCard product={product} locale={locale} sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, (max-width: 1280px) 25vw, 20vw" rating={rating} reviewCount={reviewCount} />
                    </li>
                  ))}
                </ul>
                <BrandPagination slug={slug} params={parsed} totalPages={getBrandTotalPages(data.total, data.pageSize)} />
              </>
            )}
          </CategoryProductsPending>
        </section>
      </div>
    </div>
  );
}

async function BrandErrorPage({ retryHref }: { retryHref: string }) {
  return (
    <main>
      <BrandErrorBody retryHref={retryHref} />
    </main>
  );
}

async function BrandErrorBody({ retryHref }: { retryHref: string }) {
  const t = await getTranslations("brand.page");
  return (
    <div className="mx-auto max-w-[90rem] px-3 py-8 xs:px-4 sm:px-6 sm:py-10">
      <StateCard
        icon={<Warning className="size-8" aria-hidden />}
        title={t("errorTitle")}
        hint={t("errorHint")}
        action={
          <Link href={retryHref} className={stateLinkClass}>
            {t("retry")}
          </Link>
        }
      />
    </div>
  );
}

/** اسکلت ساده و بدون متن ترجمه‌نشده برای بدنه‌ی فهرست برند. */
function BrandBodySkeleton() {
  return (
    <div aria-hidden className="mx-auto max-w-[90rem] animate-pulse px-3 py-10 xs:px-4 sm:px-6">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,15rem)_minmax(0,1fr)] 2xl:grid-cols-[minmax(0,17rem)_minmax(0,1fr)] lg:gap-10">
        <div className="hidden h-96 rounded-2xl bg-surface-secondary lg:block" />
        <div>
          <div className="h-6 w-32 rounded-lg bg-surface-secondary" />
          <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }, (_, index) => (
              <div key={index} className="aspect-[4/3] rounded-2xl bg-surface-secondary" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
