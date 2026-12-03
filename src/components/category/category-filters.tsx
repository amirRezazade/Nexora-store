"use client";

import { useId, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { buildCategoryHref, withBrand, withPrice, withSpec, withStock, type CategoryListingParams } from "@/lib/category-page/params";
import { formatPrice } from "@/lib/money";
import type { CategoryPageData, CategoryPriceRange } from "@/server/dal/category-page";

export type CategoryFilterData = Pick<CategoryPageData, "filters" | "brands" | "stock" | "priceRange"> & {
  /** بازه‌های آمادهٔ RPC؛ هماهنگ با برند/موجودی/مشخصات انتخاب‌شده. */
  priceRanges: CategoryPriceRange[];
};

export interface CategoryFiltersProps {
  slug: string;
  params: CategoryListingParams;
  data: CategoryFilterData;
  /** موقع بسته شدن پنل موبایل فراخوانی می‌شود. */
  onNavigate?: () => void;
}

/**
 * محتوای فیلترها — بدون لیست ثابت در کد.
 * گزینه‌ها، شمارش‌ها، برندها، بازه‌های قیمت و محدودهٔ مجاز همگی از جواب RPC
 * می‌آیند و هر تغییر وضعیت را در URL می‌نویسد تا سرور همان درخواست را دوباره
 * اجرا کند.
 */
export function CategoryFilters({ slug, params, data, onNavigate }: CategoryFiltersProps) {
  const t = useTranslations("category.detail");
  const router = useRouter();
  const { filters } = params;

  const navigate = (next: CategoryListingParams) => {
    onNavigate?.();
    router.push(buildCategoryHref(slug, next));
  };

  return (
    <div className="flex flex-col gap-6">
      <PriceFilter params={params} data={data} navigate={navigate} />

      <FilterSection title={t("brands")} id="category-filter-brands">
        {data.brands
          .filter((brand) => brand.count > 0)
          .map((brand) => (
            <CheckOption key={brand.slug} label={brand.name} count={brand.count} checked={filters.brands.includes(brand.slug)} onChange={() => navigate(withBrand(params, brand.slug))} />
          ))}
      </FilterSection>

      {data.filters.map((facet) => (
        <FilterSection key={facet.code} title={facet.name} id={`category-filter-${facet.code}`}>
          {facet.options
            .filter((option) => option.count > 0)
            .map((option) => {
              const label = facet.type === "number" && facet.unit ? `${option.value} ${facet.unit}` : option.value;
              return <CheckOption key={option.value} label={label} count={option.count} checked={(filters.specs[facet.code] ?? []).includes(option.value)} onChange={() => navigate(withSpec(params, facet.code, option.value))} />;
            })}
        </FilterSection>
      ))}

      <section aria-labelledby="category-filter-stock">
        <FilterTitle id="category-filter-stock">{t("availability")}</FilterTitle>
        <div className="mt-3 flex flex-col gap-2.5">
          <CheckOption label={t("inStockOnly")} count={data.stock.inStock} checked={filters.inStock} onChange={() => navigate(withStock(params, !filters.inStock))} />
        </div>
      </section>
    </div>
  );
}

function FilterTitle({ id, children }: { id: string; children: ReactNode }) {
  return (
    <h3 id={id} className="text-sm font-bold text-foreground">
      {children}
    </h3>
  );
}

function FilterSection({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id}>
      <FilterTitle id={id}>{title}</FilterTitle>
      <div className="mt-3 flex flex-col gap-2.5">{children}</div>
    </section>
  );
}

function Count({ value }: { value: number }) {
  return (
    <span className="shrink-0 text-xs tabular-nums text-text-muted" dir="ltr">
      ({value})
    </span>
  );
}

function CheckOption({ label, count, checked, onChange }: { label: string; count: number; checked: boolean; onChange: () => void }) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-sm text-foreground">
      <input type="checkbox" className="filter-control" checked={checked} onChange={onChange} />
      <span className="min-w-0 truncate">{label}</span>
      <Count value={count} />
    </label>
  );
}

function PriceFilter({ params, data, navigate }: { params: CategoryListingParams; data: CategoryFilterData; navigate: (next: CategoryListingParams) => void }) {
  const t = useTranslations("category.detail");
  const groupName = useId();
  const selectedMin = params.filters.minPrice;
  const selectedMax = params.filters.maxPrice;
  const hasPriceFilter = selectedMin != null || selectedMax != null;
  const visibleRanges = data.priceRanges.filter((range) => range.count > 0);

  return (
    <section aria-labelledby="category-filter-price">
      <FilterTitle id="category-filter-price">{t("price")}</FilterTitle>

      <div className="mt-3 flex flex-col gap-2.5">
        <RadioOption name={groupName} label={t("allPrices")} checked={!hasPriceFilter} onChange={() => navigate(withPrice(params, null, null))} />
        {visibleRanges.map((range) => (
          <RadioOption key={`${range.min ?? "min"}-${range.max ?? "max"}`} name={groupName} label={priceRangeLabel(range, t)} count={range.count} checked={selectedMin === range.min && selectedMax === range.max} onChange={() => navigate(withPrice(params, range.min, range.max))} />
        ))}
      </div>
    </section>
  );
}

function priceRangeLabel(range: CategoryPriceRange, t: ReturnType<typeof useTranslations>): string {
  if (range.min == null && range.max == null) return t("allPrices");
  if (range.min == null) return t("priceTo", { max: formatPrice((range.max ?? 0) / 100) });
  if (range.max == null) return t("priceFrom", { min: formatPrice(range.min / 100) });
  return t("priceRange", {
    min: formatPrice(range.min / 100),
    max: formatPrice(range.max / 100),
  });
}

function RadioOption({ name, label, count, checked, onChange }: { name: string; label: string; count?: number; checked: boolean; onChange: () => void }) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-sm text-foreground">
      <input type="radio" name={name} className="filter-control filter-control-radio" checked={checked} onChange={onChange} />
      <span className="min-w-0 truncate">{label}</span>
      {count != null && <Count value={count} />}
    </label>
  );
}
