"use client";

import { useTranslations } from "next-intl";
import { FiltersPanel } from "@/components/shared/filters-panel";
import { buildCategoryHref, clearCategoryFilters } from "@/lib/category-page/params";
import { CategoryFilters, type CategoryFiltersProps } from "./category-filters";

/** پنل فیلتر صفحهٔ دسته روی پنل مشترک؛ فقط محتوا و لینک پاک‌سازی مخصوص دسته است. */
export function CategoryFiltersPanel({ slug, params, data, count }: CategoryFiltersProps & { count: number }) {
  const t = useTranslations("category.detail");

  return (
    <FiltersPanel
      id="category-filters-panel"
      title={t("filters")}
      closeLabel={t("closeFilters")}
      clearAllLabel={t("clearAll")}
      clearHref={buildCategoryHref(slug, clearCategoryFilters(params))}
      count={count}
    >
      {(close) => <CategoryFilters slug={slug} params={params} data={data} onNavigate={close} />}
    </FiltersPanel>
  );
}
