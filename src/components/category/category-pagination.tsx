import { getTranslations } from "next-intl/server";
import { CaretLeft, CaretRight } from "@phosphor-icons/react/dist/ssr";
import { Link } from "@/i18n/navigation";
import {
  buildCategoryHref,
  withPage,
  type CategoryListingParams,
} from "@/lib/category-page/params";
import { cn } from "@/lib/utils";

/**
 * صفحهبندی محصولات دسته — لینک واقعی با پارامتر page در URL.
 * تمام فیلترها و ترتیب فعلی در لینک حفظ میشوند و بدون JS کار میکند.
 */
export async function CategoryPagination({
  slug,
  params,
  totalPages,
}: {
  slug: string;
  params: CategoryListingParams;
  totalPages: number;
}) {
  if (totalPages <= 1) return null;

  const t = await getTranslations("category.detail");
  const { page } = params;
  const hasPrev = page > 1;
  const hasNext = page < totalPages;

  const linkClass =
    "inline-flex h-11 items-center gap-1 rounded-xl border border-border bg-surface px-4 text-sm font-semibold text-foreground transition-colors hover:border-border-strong hover:text-primary-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background";

  return (
    <nav aria-label={t("pagination")} className="mt-8 flex items-center justify-center gap-3">
      {hasPrev ? (
        <Link
          href={buildCategoryHref(slug, withPage(params, page - 1))}
          rel="prev"
          className={linkClass}
        >
          <CaretLeft className="size-4 rtl:rotate-180" aria-hidden />
          {t("previous")}
        </Link>
      ) : (
        <span className={cn(linkClass, "pointer-events-none opacity-60")} aria-disabled>
          <CaretLeft className="size-4 rtl:rotate-180" aria-hidden />
          {t("previous")}
        </span>
      )}

      <span className="text-sm tabular-nums text-text-muted">
        {t("pageOf", { page, total: totalPages })}
      </span>

      {hasNext ? (
        <Link
          href={buildCategoryHref(slug, withPage(params, page + 1))}
          rel="next"
          className={linkClass}
        >
          {t("next")}
          <CaretRight className="size-4 rtl:rotate-180" aria-hidden />
        </Link>
      ) : (
        <span className={cn(linkClass, "pointer-events-none opacity-60")} aria-disabled>
          {t("next")}
          <CaretRight className="size-4 rtl:rotate-180" aria-hidden />
        </span>
      )}
    </nav>
  );
}
