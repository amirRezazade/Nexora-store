import { setRequestLocale } from "next-intl/server";
import { CategoriesHero } from "@/components/category/categories-hero";
import { CategoryCardsSection } from "@/components/category/category-cards-section";
import { CategorySearch } from "@/components/category/category-search";
import { FeaturedCategoriesSection } from "@/components/category/featured-categories-section";
import { buildCategoryImageUrl } from "@/lib/categories/paths";
import { flattenCategoryTree, rollupCategoryProductCounts } from "@/lib/category-tree";
import { env } from "@/lib/env";
import { getCategoryTreeResult } from "@/server/dal/categories";
import { getCategoryProductCounts } from "@/server/dal/products";

/**
 * صفحهٔ فهرست دستهبندیها (ایندکس) — مسیر /category.
 * درخت دستهها یکبار بارگذاری میشود و بین هیرو و جستجو به اشتراک گذاشته میشود.
 */
export const instant = false;

export default async function CategoriesIndexPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const [{ tree, status }, countsResult] = await Promise.all([
    getCategoryTreeResult(),
    getCategoryProductCounts(),
  ]);
  if (status === "error") throw new Error("Failed to load categories");

  const dir = locale === "fa" ? "rtl" : "ltr";
  const directCounts =
    countsResult.status === "ok" ? countsResult.counts : null;
  const categoryCounts = directCounts
    ? rollupCategoryProductCounts(tree, directCounts)
    : null;

  const searchCategories = flattenCategoryTree(tree).map((entry) => ({
    ...entry,
    imageUrl: buildCategoryImageUrl(
      env.NEXT_PUBLIC_SUPABASE_URL,
      entry.image_path,
    ),
  }));

  return (
    <>
      <CategoriesHero dir={dir} tree={tree} />
      <CategorySearch
        categories={searchCategories}
        counts={categoryCounts}
        dir={dir}
        locale={locale}
      />
      <FeaturedCategoriesSection
        tree={tree}
        counts={categoryCounts}
        dir={dir}
        locale={locale}
      />
      <CategoryCardsSection
        tree={tree}
        counts={categoryCounts}
        dir={dir}
        locale={locale}
      />
    </>
  );
}
