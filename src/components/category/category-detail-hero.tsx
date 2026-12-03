import { getTranslations } from "next-intl/server";
import { Package } from "@phosphor-icons/react/dist/ssr";
import type { CategoryHero } from "@/server/dal/category-page";
import { buildCategoryPageImageUrl } from "@/server/dal/category-page";
import { Breadcrumb } from "@/components/shared/breadcrumb";
import { HomeGlyph } from "@/components/shared/home-glyph";
import { PageHero } from "@/components/shared/page-hero";

/**
 * هدر صفحهٔ هر زیردسته: همان هیروی مشترک صفحات با تصویر مخصوص دسته.
 * اطلاعات از RPC میآیند (نام، شعار، تصویر، والد و تعداد محصول).
 */
export async function CategoryDetailHero({
  category,
  total,
  dir,
}: {
  category: CategoryHero;
  total: number;
  dir: "rtl" | "ltr";
}) {
  const t = await getTranslations("category");
  // RPC نام و شعار را با همان locale درخواستشده برمیگرداند.
  const name = category.name;
  const imageUrl = buildCategoryPageImageUrl("categories", category.hero_image_path);
  const parentName =
    category.parent_name && category.parent_name !== name ? category.parent_name : null;

  return (
    <PageHero
      dir={dir}
      titleId="category-detail-hero-title"
      imageSrc={imageUrl ?? "/heroImages/category-hero.png"}
      title={name}
      subtitle={category.tagline ?? undefined}
      breadcrumb={
        <Breadcrumb
          label={t("breadcrumb")}
          tone="onImage"
          size="xs"
          items={[
            { label: t("home"), href: "/", icon: <HomeGlyph />, iconOnly: true },
            { label: t("categories"), href: "/category" },
            ...(parentName && category.parent_slug
              ? [{ label: parentName, href: `/category/${encodeURIComponent(category.parent_slug)}` }]
              : []),
            { label: name },
          ]}
        />
      }
      meta={
        <span className="mt-5 inline-flex w-fit items-center gap-2 rounded-full text-xs font-semibold text-white sm:text-sm md:text-foreground">
          <Package className="size-5 shrink-0" weight="light" aria-hidden />
          {t("detail.productCount", { count: total })}
        </span>
      }
    />
  );
}
