"use client";

import { useTranslations } from "next-intl";
import { Carousel } from "@/components/shared/carousel";
import {
  CAROUSEL_IMAGE_SIZES,
  CAROUSEL_SLIDE_CLASS,
} from "@/components/shared/carousel-tokens";
import type { ProductSummary } from "@/server/dal/products";
import { ProductCard } from "@/components/products/product-card";
import { SectionHeader } from "./section-header";

/** جدیدترینها: همان اسلایدر مشترک با بج «جدید» روی تمام کاردها. */
export function NewArrivals({ products, dir, locale }: { products: ProductSummary[]; dir: "rtl" | "ltr"; locale: string }) {
  const t = useTranslations("home.newArrivals");
  if (products.length === 0) return null;

  return (
    <div dir={dir} className="min-w-0">
      <SectionHeader
        title={t("title")}
        subtitle={t("subtitle")}
        viewAll={{ href: "/shop", label: t("viewAll") }}
      />
      <Carousel
        dir={dir}
        label={t("carouselLabel")}
        previousLabel={t("previous")}
        nextLabel={t("next")}
        slideClassName={CAROUSEL_SLIDE_CLASS.product}
        slides={products.map((product, index) => ({
          key: product.id,
          label: t("slideLabel", { index: index + 1, total: products.length }),
          content: (
            <ProductCard product={product} locale={locale} sizes={CAROUSEL_IMAGE_SIZES.product} forceNewBadge />
          ),
        }))}
      />
    </div>
  );
}
