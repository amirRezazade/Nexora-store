"use client";

import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { Pagination } from "@/components/shared/pagination";
import { useFilterUi } from "@/components/shared/filter-ui";
import { buildCategoryHref, withPage, type CategoryListingParams } from "@/lib/category-page/params";

/**
 * آداپتر صفحه‌بندی فهرست دسته: پارامترهای فعلی فیلتر/ترتیب را در لینک حفظ
 * می‌کند، ناوبری را داخل transition مشترک فیلترها می‌برد (لیست نیمه‌شفاف و
 * غیرفعال می‌شود) و صفحه را به بالای لیست محصولات اسکرول می‌کند.
 */
export function CategoryPagination({ slug, params, totalPages }: { slug: string; params: CategoryListingParams; totalPages: number }) {
  const t = useTranslations("category.detail");
  const router = useRouter();
  const { isPending, runTransition } = useFilterUi();

  return (
    <Pagination
      page={params.page}
      totalPages={totalPages}
      hrefForPage={(page) => buildCategoryHref(slug, withPage(params, page))}
      labels={{
        navigation: t("pagination"),
        previous: t("previous"),
        next: t("next"),
        pageOf: (page, total) => t("pageOf", { page, total }),
      }}
      isPending={isPending}
      scrollTargetId="category-products"
      onNavigate={(href) => runTransition(() => router.replace(href, { scroll: false }))}
      className="mt-auto pt-8"
    />
  );
}
