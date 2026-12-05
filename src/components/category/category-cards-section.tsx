import { getTranslations } from "next-intl/server";
import { env } from "@/lib/env";
import { buildCategoryImageUrl } from "@/lib/categories/paths";
import { categoryHref, categoryName, type CategoryNode } from "@/lib/category-tree";
import { CategoryDropdown } from "./category-dropdown";
import { CategorySectionHeader } from "./category-section-header";

/**
 * بخش «Browse All Categories»: هر سر‌دسته یک دراپ‌داون است و زیردسته‌هایش
 * به‌همراه تعداد محصول داخل آن باز می‌شوند. تعدادها از قبل با زیردسته‌ها
 * جمع شده‌اند (در صفحه) تا کارت ریشه عدد واقعی نشان دهد.
 */
export async function CategoryCardsSection({ tree, counts, dir, locale }: { tree: CategoryNode[]; counts: Record<string, number> | null; dir: "rtl" | "ltr"; locale: string }) {
  const t = await getTranslations("category.cards");
  if (tree.length === 0) return null;
  const firstColumn = tree.filter((_, index) => index % 2 === 0);
  const secondColumn = tree.filter((_, index) => index % 2 !== 0);
  return (
    <section dir={dir} aria-labelledby="category-cards-title" className="bg-background">
      <div className="mx-auto max-w-[90rem] px-3 pb-12 xs:px-4 sm:px-6 sm:pb-16">
        <CategorySectionHeader id="category-cards-title" title={t("title")} subtitle={t("subtitle")} />

        <div className="flex items-start flex-col md:flex-row gap-3 sm:gap-4 ">
          <ul className="grow w-full md:max-w-1/2 flex flex-col gap-2">
            {firstColumn.map((category) => {
              const count = counts?.[category.id];
              return dropDownItem(category, count);
            })}
          </ul>
          <ul className="grow w-full md:max-w-1/2 flex flex-col gap-2">
            {secondColumn.map((category) => {
              const count = counts?.[category.id];
              return dropDownItem(category, count);
            })}
          </ul>
        </div>
      </div>
    </section>
  );

  function dropDownItem(category: CategoryNode, count: number | undefined) {
    return (
      <li key={category.id}>
        <CategoryDropdown
          name={categoryName(category, locale)}
          href={categoryHref(category.slug)}
          imageUrl={buildCategoryImageUrl(env.NEXT_PUBLIC_SUPABASE_URL, category.image_path)}
          productCountLabel={count == null ? null : t("productCount", { count })}
          subcategories={category.children.map((child) => {
            const childCount = counts?.[child.id];

            return {
              id: child.id,
              name: categoryName(child, locale),
              href: categoryHref(child.slug),
              imageUrl: buildCategoryImageUrl(env.NEXT_PUBLIC_SUPABASE_URL, child.image_path),
              productCountLabel: childCount == null ? null : t("productCount", { count: childCount }),
            };
          })}
        />
      </li>
    );
  }
}
