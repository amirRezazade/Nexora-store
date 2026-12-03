import { getTranslations } from "next-intl/server";
import type { CategoryNode } from "@/lib/category-tree";
import { Breadcrumb } from "@/components/shared/breadcrumb";
import { CategoryGlyph } from "@/components/shared/category-glyph";
import { HomeGlyph } from "@/components/shared/home-glyph";
import { PageHero } from "@/components/shared/page-hero";

/** تعداد کل دستهها، شامل زیردستهها در هر عمق. */
function countCategories(nodes: CategoryNode[]): number {
  return nodes.reduce((total, node) => total + 1 + countCategories(node.children), 0);
}

/**
 * هیروی صفحهٔ فهرست دستهبندیها: فقط محتوای همین صفحه را به هیروی مشترک
 * میدهد. ساختار، تصویر، پردهٔ موبایل و اسلاتها در PageHero/Breadcrumb است تا
 * صفحات دیگر هم بتوانند همان ظاهر را بدون تکرار استفاده کنند.
 */
export async function CategoriesHero({
  dir,
  tree,
}: {
  dir: "rtl" | "ltr";
  tree: CategoryNode[];
}) {
  const t = await getTranslations("category");
  const count = countCategories(tree);

  return (
    <PageHero
      dir={dir}
      titleId="categories-hero-title"
      imageSrc="/heroImages/category-hero.png"
      title={t("hero.title")}
      subtitle={t("hero.subtitle")}
      breadcrumb={
        <Breadcrumb
          label={t("breadcrumb")}
          tone="onImage"
          size="xs"
          items={[
            { label: t("home"), href: "/", icon: <HomeGlyph />, iconOnly: true },
            { label: t("categories") },
          ]}
        />
      }
      meta={
        <span className="mt-5 inline-flex w-fit items-center gap-2 rounded-full text-xs font-semibold text-white sm:text-sm md:text-foreground">
          <CategoryGlyph />
          {t("hero.count", { count })}
        </span>
      }
    />
  );
}
