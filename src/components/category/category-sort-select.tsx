"use client";

import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import {
  CATEGORY_SORTS,
  buildCategoryHref,
  withSort,
  type CategoryListingParams,
  type CategorySort,
} from "@/lib/category-page/params";

const SORT_LABEL_KEYS: Record<CategorySort, string> = {
  newest: "sortNewest",
  price_asc: "sortPriceAsc",
  price_desc: "sortPriceDesc",
  bestsellers: "sortBestsellers",
  rating: "sortRating",
};

/**
 * ترتیب نمایش محصولات دسته.
 * گزینهها همان چیزهاییاند که RPC میپذیرد؛ تغییر مقدار فقط URL را عوض میکند
 * و تمام فیلترهای فعلی را حفظ میکند (صفحه هم به ۱ برمیگردد).
 */
export function CategorySortSelect({
  slug,
  params,
}: {
  slug: string;
  params: CategoryListingParams;
}) {
  const t = useTranslations("category.detail");
  const router = useRouter();

  return (
    <label className="inline-flex items-center gap-2 text-sm text-text-secondary">
      <span>{t("sortLabel")}</span>
      <select
        value={params.sort}
        onChange={(event) => {
          const sort = CATEGORY_SORTS.find((key) => key === event.target.value) ?? "newest";
          router.push(buildCategoryHref(slug, withSort(params, sort)));
        }}
        className="h-10 rounded-xl border border-border bg-surface px-3 text-sm font-medium text-foreground transition-colors hover:border-border-strong focus-visible:border-primary"
      >
        {CATEGORY_SORTS.map((key) => (
          <option key={key} value={key}>
            {t(SORT_LABEL_KEYS[key])}
          </option>
        ))}
      </select>
    </label>
  );
}
