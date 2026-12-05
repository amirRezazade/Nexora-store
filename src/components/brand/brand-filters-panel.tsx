"use client";

import { useTranslations } from "next-intl";
import { FiltersPanel } from "@/components/shared/filters-panel";
import { buildBrandHref, clearBrandFilters } from "@/lib/brand-page/params";
import { BrandFilters, type BrandFiltersProps } from "./brand-filters";

/** پنل فیلتر صفحهٔ برند روی پنل مشترک؛ فقط محتوا و لینک پاک‌سازی مخصوص برند است. */
export function BrandFiltersPanel({ slug, params, data, count }: BrandFiltersProps & { count: number }) {
  const t = useTranslations("category.detail");

  return (
    <FiltersPanel
      id="brand-filters-panel"
      title={t("filters")}
      closeLabel={t("closeFilters")}
      clearAllLabel={t("clearAll")}
      clearHref={buildBrandHref(slug, clearBrandFilters(params))}
      count={count}
    >
      {(close) => <BrandFilters slug={slug} params={params} data={data} onNavigate={close} />}
    </FiltersPanel>
  );
}
