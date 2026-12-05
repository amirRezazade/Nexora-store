"use client";

import { useId, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { CheckOption, FilterSection, FilterTitle, RadioOption, priceRangeLabel } from "@/components/shared/filter-controls";
import { useFilterUi } from "@/components/shared/filter-ui";
import { buildBrandHref, withCategory, withPrice, withStock, type BrandListingParams } from "@/lib/brand-page/params";
import type { BrandCategoryFacet, BrandPageData } from "@/server/dal/brand-page";
import type { CategoryPriceRange } from "@/server/dal/category-page";

export type BrandFilterData = Pick<BrandPageData, "stock" | "priceRange"> & {
  categories: BrandCategoryFacet[];
  /** از پاسخ RPC؛ محدوده‌ها ساختهٔ کلاینت نیستند. */
  priceRanges: CategoryPriceRange[];
};

export interface BrandFiltersProps {
  slug: string;
  params: BrandListingParams;
  data: BrandFilterData;
  /** موقع بسته شدن پنل موبایل فراخوانی می‌شود. */
  onNavigate?: () => void;
}

/**
 * محتوای فیلترهای صفحهٔ برند: دسته‌ها، موجودی و قیمت.
 * فیلتر برند/مشخصات در این صفحه وجود ندارد. هر تغییر وضعیت را در URL
 * می‌نویسد (صفحه به ۱ برمی‌گردد) تا سرور همان درخواست را دوباره اجرا کند.
 * گزینه‌ها حتی با نتیجهٔ خالی حذف/غیرفعال نمی‌شوند.
 */
export function BrandFilters({ slug, params, data, onNavigate }: BrandFiltersProps) {
  const t = useTranslations("category.detail");
  const tBrand = useTranslations("brand.page");
  const router = useRouter();
  const { isPending, runTransition } = useFilterUi();
  const { filters: serverFilters } = params;

  /**
   * وضعیت نمایشی فیلترها؛ بلافاصله پس از کلیک عوض می‌شود تا تیک منتظر RPC نماند.
   * وقتی پاسخ سرور برسد، propها عوض می‌شوند و از دادهٔ واقعی همگام می‌شود.
   */
  const [filters, setFilters] = useState(serverFilters);
  const [prevServerFilters, setPrevServerFilters] = useState(serverFilters);
  if (prevServerFilters !== serverFilters) {
    setPrevServerFilters(serverFilters);
    setFilters(serverFilters);
  }

  const current: BrandListingParams = { ...params, filters };

  const navigate = (next: BrandListingParams) => {
    setFilters(next.filters);
    onNavigate?.();
    runTransition(() => router.replace(buildBrandHref(slug, next), { scroll: false }));
  };

  return (
    <div className="flex flex-col gap-6">
      <FilterSection title={tBrand("categories")} id="brand-filter-categories">
        {data.categories.map((category) => (
          <CheckOption disabled={isPending} key={category.slug} label={category.name} count={category.count} checked={filters.categories.includes(category.slug)} onChange={() => navigate(withCategory(current, category.slug))} />
        ))}
      </FilterSection>

      <BrandPriceFilter params={current} data={data} navigate={navigate} disabled={isPending} />

      <section aria-labelledby="brand-filter-stock">
        <FilterTitle id="brand-filter-stock">{t("availability")}</FilterTitle>
        <div className="mt-3 flex flex-col gap-2.5">
          <CheckOption disabled={isPending} label={t("inStockOnly")} count={data.stock.inStock} checked={filters.inStock} onChange={() => navigate(withStock(current, !filters.inStock))} />
        </div>
      </section>
    </div>
  );
}

function BrandPriceFilter({ params, data, navigate, disabled }: { params: BrandListingParams; data: BrandFilterData; navigate: (next: BrandListingParams) => void; disabled?: boolean }) {
  const t = useTranslations("category.detail");
  const locale = useLocale();
  const groupName = useId();
  const selectedMin = params.filters.minPrice;
  const selectedMax = params.filters.maxPrice;
  const hasPriceFilter = selectedMin != null || selectedMax != null;

  return (
    <section aria-labelledby="brand-filter-price">
      <FilterTitle id="brand-filter-price">{t("price")}</FilterTitle>

      <div className="mt-3 flex flex-col gap-2.5">
        <RadioOption disabled={disabled} name={groupName} label={t("allPrices")} checked={!hasPriceFilter} onChange={() => navigate(withPrice(params, null, null))} />
        {data.priceRanges.map((range) => (
          <RadioOption disabled={disabled} key={`${range.min ?? "min"}-${range.max ?? "max"}`} name={groupName} label={priceRangeLabel(range, t, locale)} count={range.count} checked={selectedMin === range.min && selectedMax === range.max} onChange={() => navigate(withPrice(params, range.min, range.max))} />
        ))}
      </div>
    </section>
  );
}
