"use client";

import { useId, useState, type ReactNode } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { useCategoryFilterUi } from "./category-filter-ui";
import { buildCategoryHref, withBrand, withPrice, withSpec, withStock, type CategoryListingParams } from "@/lib/category-page/params";
import { formatNumber, formatPrice } from "@/lib/money";
import { cn } from "@/lib/utils";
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
  const locale = useLocale();
  const router = useRouter();
  const { isPending, runTransition } = useCategoryFilterUi();
  const { filters: serverFilters } = params;

  /**
   * وضعیت نمایشی فیلترها؛ بلافاصله پس از کلیک عوض می‌شود تا تیک منتظر RPC نماند.
   * وقتی پاسخ سرور برسد، propها عوض می‌شوند و از دادهٔ واقعی همگام می‌شود.
   */
  const [filters, setFilters] = useState(serverFilters);
  const [prevServerFilters, setPrevServerFilters] = useState(serverFilters);
  if (prevServerFilters !== serverFilters) {
    // الگوی رسمی React برای همگام‌کردن state با prop جدید (بدون effect).
    setPrevServerFilters(serverFilters);
    setFilters(serverFilters);
  }

  const current: CategoryListingParams = { ...params, filters };

  const navigate = (next: CategoryListingParams) => {
    setFilters(next.filters);
    onNavigate?.();
    // replace: هر چک‌باکس یک ورودی history نسازد؛
    // scroll: false: کاربر همان‌جا بماند و صفحه نپرد.
    runTransition(() => router.replace(buildCategoryHref(slug, next), { scroll: false }));
  };

  return (
    <div className="flex flex-col gap-6">
      <PriceFilter params={current} data={data} navigate={navigate} disabled={isPending} />

      <FilterSection title={t("brands")} id="category-filter-brands">
        {data.brands.map((brand) => (
          <CheckOption disabled={isPending} key={brand.slug} label={brand.name} count={brand.count} checked={filters.brands.includes(brand.slug)} onChange={() => navigate(withBrand(current, brand.slug))} />
        ))}
      </FilterSection>

      {data.filters.map((facet) => (
        <FilterSection key={facet.code} title={facet.name} id={`category-filter-${facet.code}`}>
          {facet.options.map((option) => {
            const numeric = Number(option.value);
            const label = facet.type === "number" && facet.unit ? `${Number.isFinite(numeric) ? formatNumber(numeric, locale) : option.value} ${facet.unit}` : option.value;
            return <CheckOption disabled={isPending} key={option.value} label={label} count={option.count} checked={(filters.specs[facet.code] ?? []).includes(option.value)} onChange={() => navigate(withSpec(current, facet.code, option.value))} />;
          })}
        </FilterSection>
      ))}

      <section aria-labelledby="category-filter-stock">
        <FilterTitle id="category-filter-stock">{t("availability")}</FilterTitle>
        <div className="mt-3 flex flex-col gap-2.5">
          <CheckOption disabled={isPending} label={t("inStockOnly")} count={data.stock.inStock} checked={filters.inStock} onChange={() => navigate(withStock(current, !filters.inStock))} />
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
  const locale = useLocale();
  return (
    <span className="shrink-0 text-xs tabular-nums text-text-muted" dir="ltr">
      ({formatNumber(value, locale)})
    </span>
  );
}

function CheckOption({ label, count, checked, onChange, disabled }: { label: string; count: number; checked: boolean; onChange: () => void; disabled?: boolean }) {
  return (
    <label className={cn("flex items-center gap-2 text-sm text-foreground", disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer")}>
      <input type="checkbox" className="filter-control" checked={checked} onChange={onChange} disabled={disabled} />
      <span className="min-w-0 truncate">{label}</span>
      <Count value={count} />
    </label>
  );
}

function PriceFilter({ params, data, navigate, disabled }: { params: CategoryListingParams; data: CategoryFilterData; navigate: (next: CategoryListingParams) => void; disabled?: boolean }) {
  const t = useTranslations("category.detail");
  const locale = useLocale();
  const groupName = useId();
  const selectedMin = params.filters.minPrice;
  const selectedMax = params.filters.maxPrice;
  const hasPriceFilter = selectedMin != null || selectedMax != null;

  return (
    <section aria-labelledby="category-filter-price">
      <FilterTitle id="category-filter-price">{t("price")}</FilterTitle>

      <div className="mt-3 flex flex-col gap-2.5">
        <RadioOption disabled={disabled} name={groupName} label={t("allPrices")} checked={!hasPriceFilter} onChange={() => navigate(withPrice(params, null, null))} />
        {data.priceRanges.map((range) => (
          <RadioOption disabled={disabled} key={`${range.min ?? "min"}-${range.max ?? "max"}`} name={groupName} label={priceRangeLabel(range, t, locale)} count={range.count} checked={selectedMin === range.min && selectedMax === range.max} onChange={() => navigate(withPrice(params, range.min, range.max))} />
        ))}
      </div>
    </section>
  );
}

function priceRangeLabel(range: CategoryPriceRange, t: ReturnType<typeof useTranslations>, locale: string): string {
  if (range.min == null && range.max == null) return t("allPrices");
  // بازهٔ بدون کران پایین از صفر نمایش داده می‌شود؛ آخرین بازه هم فقط «قیمت +» است.
  if (range.min == null) return t("priceRange", { min: formatPrice(0, locale), max: formatPrice((range.max ?? 0) / 100, locale) });
  if (range.max == null) return t("priceFromPlus", { min: formatPrice(range.min / 100, locale) });
  return t("priceRange", {
    min: formatPrice(range.min / 100, locale),
    max: formatPrice(range.max / 100, locale),
  });
}

function RadioOption({ name, label, count, checked, onChange, disabled }: { name: string; label: string; count?: number; checked: boolean; onChange: () => void; disabled?: boolean }) {
  return (
    <label className={cn("flex items-center gap-2 text-sm text-foreground", disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer")}>
      <input type="radio" name={name} className="filter-control filter-control-radio" checked={checked} onChange={onChange} disabled={disabled} />
      <span className="min-w-0 truncate">{label}</span>
      {count != null && <Count value={count} />}
    </label>
  );
}
