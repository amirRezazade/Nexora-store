import { getTranslations } from "next-intl/server";
import { Package } from "@phosphor-icons/react/dist/ssr";
import type { RootCategory } from "@/server/dal/category-page";
import { buildCategoryPageImageUrl } from "@/server/dal/category-page";
import { Breadcrumb } from "@/components/shared/breadcrumb";
import { HomeGlyph } from "@/components/shared/home-glyph";
import { PageHero } from "@/components/shared/page-hero";

/**
 * هدر صفحهٔ سر‌دسته.
 *
 * برخلاف زیردسته، سر‌دسته والد ندارد و تصویر alt واقعی از دیتابیس
 * (`image_alt`) می‌گیرد. اگر شعار ثبت نشده باشد، از توضیح دسته استفاده می‌شود
 * تا هدر خالی نماند؛ هر دو خالی → زیرعنوان رندر نمی‌شود.
 */
export async function RootCategoryHero({
  category,
  productCount,
  dir,
}: {
  category: RootCategory;
  productCount: number;
  dir: "rtl" | "ltr";
}) {
  const t = await getTranslations("category");
  const imageUrl = buildCategoryPageImageUrl("categories", category.hero_image_path);
  const subtitle = category.tagline?.trim() || category.description?.trim() || undefined;

  return (
    <PageHero
      dir={dir}
      titleId="category-detail-hero-title"
      imageSrc={imageUrl ?? "/heroImages/category-hero.png"}
      imageAlt={category.image_alt ?? ""}
      title={category.name}
      subtitle={subtitle}
      breadcrumb={
        <Breadcrumb
          label={t("breadcrumb")}
          tone="onImage"
          size="xs"
          items={[
            { label: t("home"), href: "/", icon: <HomeGlyph />, iconOnly: true },
            { label: t("categories"), href: "/category" },
            { label: category.name },
          ]}
        />
      }
      meta={
        <span className="mt-5 inline-flex w-fit items-center gap-2 rounded-full text-xs font-semibold text-white sm:text-sm md:text-foreground">
          <Package className="size-5 shrink-0" weight="light" aria-hidden />
          {t("detail.productCount", { count: productCount })}
        </span>
      }
    />
  );
}
