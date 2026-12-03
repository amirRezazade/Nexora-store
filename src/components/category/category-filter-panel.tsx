"use client";

import { useCallback, useEffect, useId, useRef } from "react";
import { Funnel, X } from "@phosphor-icons/react/dist/ssr";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { buildCategoryHref, clearCategoryFilters } from "@/lib/category-page/params";
import { cn } from "@/lib/utils";
import { CategoryFilters, type CategoryFiltersProps } from "./category-filters";
import { useCategoryFilterUi } from "./category-filter-ui";

const focusRing = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2";

/**
 * تنها پنل فیلتر صفحهٔ دسته.
 *
 * دسکتاپ همین `aside` را به‌صورت sticky نشان می‌دهد و موبایل همان عنصر را از
 * کناره باز می‌کند؛ بنابراین محتوای فیلترها فقط یک‌بار رندر می‌شود. باز/بسته
 * بودن از context مشترک با دکمهٔ نوار ابزار می‌آید.
 */
export function CategoryFiltersPanel({ slug, params, data, count }: CategoryFiltersProps & { count: number }) {
  const t = useTranslations("category.detail");
  const { open, setOpen } = useCategoryFilterUi();
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();

  const close = useCallback(() => setOpen(false), [setOpen]);

  // اگر کاربر هنگام باز بودن پنل عرض را به دسکتاپ تغییر دهد، پنل موبایل بسته
  // می‌شود تا قفل اسکرول بدن و همان aside ثابت دسکتاپ دیده شود.
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    const onChange = () => {
      if (desktop.matches) setOpen(false);
    };
    desktop.addEventListener("change", onChange);
    return () => desktop.removeEventListener("change", onChange);
  }, [setOpen]);

  useEffect(() => {
    if (!open) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        return;
      }
      if (event.key !== "Tab" || !panelRef.current) return;

      const focusable = Array.from(panelRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')).filter((element) => element.offsetParent !== null);

      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      previouslyFocused?.focus();
    };
  }, [open, setOpen]);

  return (
    <>
      {open && <button type="button" aria-label={t("closeFilters")} onClick={close} className="menu-backdrop fixed inset-0 z-40 h-full w-full cursor-default bg-black/50 lg:hidden" />}

      <aside id="category-filters-panel" ref={panelRef} role={open ? "dialog" : undefined} aria-modal={open ? true : undefined} aria-labelledby={titleId} className={cn("lg:sticky lg:top-24 lg:block", open ? "menu-panel fixed inset-y-0 start-0 z-50 flex w-[min(22rem,88vw)] lg:inset-auto lg:w-auto" : "hidden")}>
        <div className={cn("flex h-full min-h-0 flex-col bg-surface", open && "shadow-xl", "lg:h-auto lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto lg:rounded-2xl lg:border lg:border-border lg:p-4 lg:shadow-none")}>
          <div className={cn("flex items-center justify-between gap-3", open ? "border-b border-border px-4 py-3 lg:border-b-0 lg:px-0 lg:py-0" : "mb-5", open && "lg:mb-5")}>
            <h2 id={titleId} className="flex min-w-0 items-center gap-2 text-base font-bold text-foreground">
              <Funnel className="size-5 shrink-0 text-primary-text" aria-hidden />
              <span className="truncate">{t("filters")}</span>
            </h2>

            <div className="flex shrink-0 items-center gap-1">
              <Link href={buildCategoryHref(slug, clearCategoryFilters(params))} onClick={close} className={cn("hidden lg:inline-block rounded-md px-1.5 py-1 text-xs font-semibold  transition-colors text-primary-hover", focusRing, count === 0 && "pointer-events-none opacity-50")} aria-disabled={count === 0} tabIndex={count === 0 ? -1 : undefined}>
                {t("clearAll")}
              </Link>
              <button ref={closeRef} type="button" onClick={close} aria-label={t("closeFilters")} className={cn("inline-flex size-9 items-center justify-center rounded-lg text-text-secondary transition-colors hover:bg-surface-secondary hover:text-foreground lg:hidden", focusRing)}>
                <X className="size-5" aria-hidden />
              </button>
            </div>
          </div>

          <div className={cn(open && "min-h-0 flex-1 overflow-y-auto px-4 py-5 lg:overflow-visible lg:px-0 lg:py-0")}>
            <CategoryFilters slug={slug} params={params} data={data} onNavigate={close} />
          </div>
        </div>
      </aside>
    </>
  );
}
