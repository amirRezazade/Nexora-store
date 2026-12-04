"use client";

import { X } from "@phosphor-icons/react/dist/ssr";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { useCategoryFilterUi } from "./category-filter-ui";

export interface ActiveFilterChip {
  key: string;
  label: string;
  href: string;
}

/**
 * چیپ‌های فیلترهای فعال و «حذف همه».
 * برخلاف Link معمولی، ناوبری داخل همان transition فیلترها انجام می‌شود تا
 * وضعیت انتظار (کم‌رنگ‌شدن محصولات و disabled شدن کنترل‌ها) فعال شود و کاربر
 * جای صفحه نپرد. تا رسیدن پاسخ سرور، دکمه‌ها غیرفعال می‌مانند.
 */
export function CategoryActiveFilters({
  chips,
  clearHref,
}: {
  chips: ActiveFilterChip[];
  clearHref: string;
}) {
  const t = useTranslations("category.detail");
  const router = useRouter();
  const { isPending, runTransition } = useCategoryFilterUi();

  if (chips.length === 0) return null;

  const go = (href: string) => {
    runTransition(() => router.replace(href, { scroll: false }));
  };

  const chipClass =
    "inline-flex min-h-8 items-center gap-1.5 rounded-full border border-border bg-surface px-3 text-xs font-medium text-text-secondary transition-colors hover:border-primary hover:text-primary-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:border-border disabled:hover:text-text-secondary";

  return (
    <div
      aria-busy={isPending || undefined}
      className={cn(
        "mt-4 flex flex-wrap items-center justify-between gap-y-1 gap-x-2 transition-opacity",
        isPending && "opacity-60",
      )}
    >
      <span className="text-xs font-semibold text-text-muted">{t("activeFilters")}</span>
      <button
        type="button"
        disabled={isPending}
        onClick={() => go(clearHref)}
        className="flex items-center gap-1 rounded-full border border-primary px-2 py-1 text-xs font-semibold text-primary-hover underline-offset-4 transition-colors hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50 sm:order-3"
      >
        <X className="size-3.5 shrink-0" aria-hidden />
        {t("clearAll")}
      </button>
      <div className="hide-scrollbar flex w-full grow items-center gap-1.5 overflow-auto text-nowrap sm:w-auto">
        {chips.map((chip) => (
          <button
            key={chip.key}
            type="button"
            disabled={isPending}
            onClick={() => go(chip.href)}
            className={chipClass}
          >
            {chip.label}
            <X className="size-3.5 shrink-0" aria-hidden />
            <span className="sr-only">{t("removeFilter")}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
