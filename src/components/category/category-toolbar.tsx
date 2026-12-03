import { getTranslations } from "next-intl/server";
import { X } from "@phosphor-icons/react/dist/ssr";
import { Link } from "@/i18n/navigation";
import { activeFilterCount, buildCategoryHref, clearCategoryFilters, withBrand, withPrice, withSpec, withStock, type CategoryListingParams } from "@/lib/category-page/params";
import { formatPrice } from "@/lib/money";
import type { CategoryFilterData } from "./category-filters";
import { CategoryFilterTrigger } from "./category-filter-ui";
import { CategorySortSelect } from "./category-sort-select";

interface FilterChip {
  key: string;
  label: string;
  href: string;
}

/**
 * ردیف بالای محصولات: تعداد نتیجه، دکمهٔ فیلتر موبایل، ترتیب نمایش و چیپهای
 * فیلترهای active. هر چیپ لینکی است که همان فیلتر را حذف میکند و بقیه را نگه
 * میدارد؛ پس وضعیت همیشه در URL است و قابل اشتراک میماند.
 */
export async function CategoryToolbar({ slug, params, data, total }: { slug: string; params: CategoryListingParams; data: CategoryFilterData; total: number }) {
  const t = await getTranslations("category.detail");
  const { filters } = params;
  const chips: FilterChip[] = [];

  for (const brandSlug of filters.brands) {
    const brand = data.brands.find((item) => item.slug === brandSlug);
    chips.push({
      key: `brand-${brandSlug}`,
      label: brand?.name ?? brandSlug,
      href: buildCategoryHref(slug, withBrand(params, brandSlug)),
    });
  }

  for (const [code, values] of Object.entries(filters.specs)) {
    const facet = data.filters.find((item) => item.code === code);
    for (const value of values) {
      const optionLabel = facet?.type === "number" && facet.unit ? `${value} ${facet.unit}` : value;
      chips.push({
        key: `spec-${code}-${value}`,
        label: t("specFilter", { name: facet?.name ?? code, value: optionLabel }),
        href: buildCategoryHref(slug, withSpec(params, code, value)),
      });
    }
  }

  if (filters.inStock) {
    chips.push({
      key: "stock",
      label: t("inStockOnly"),
      href: buildCategoryHref(slug, withStock(params, false)),
    });
  }

  if (filters.minPrice != null || filters.maxPrice != null) {
    const min = filters.minPrice ?? data.priceRange.minCents;
    const max = filters.maxPrice ?? data.priceRange.maxCents;
    chips.push({
      key: "price",
      label: t("priceFilter", { min: formatPrice(min / 100), max: formatPrice(max / 100) }),
      href: buildCategoryHref(slug, withPrice(params, null, null)),
    });
  }

  const chipClass = "inline-flex min-h-8 items-center gap-1.5 rounded-full border border-border bg-surface px-3 text-xs font-medium text-text-secondary transition-colors hover:border-primary hover:text-primary-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background";

  return (
    <div className="mb-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p role="status" className="text-sm text-text-secondary">
          {t("resultCount", { count: total })}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <CategoryFilterTrigger count={activeFilterCount(filters)} />
          <CategorySortSelect slug={slug} params={params} />
        </div>
      </div>

      {chips.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-y-1 gap-x-2">
          <span className="text-xs font-semibold text-text-muted">{t("activeFilters")}</span>
          <Link href={buildCategoryHref(slug, clearCategoryFilters(params))} className="sm:order-3 py-1 px-2 border border-primary rounded-full flex items-center gap-1 text-xs font-semibold text-primary-hover underline-offset-4  focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
            <X className="size-3.5 shrink-0" aria-hidden />
            {t("clearAll")}
          </Link>
          <div className=" grow w-full sm:w-auto text-nowrap overflow-auto hide-scrollbar flex items-center gap-1.5">
            {chips.map((chip) => (
              <Link key={chip.key} href={chip.href} className={chipClass}>
                {chip.label}
                <X className="size-3.5 shrink-0" aria-hidden />
                <span className="sr-only">{t("removeFilter")}</span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
