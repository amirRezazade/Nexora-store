"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { CaretDown, Check } from "@phosphor-icons/react/dist/ssr";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { useFilterUi } from "@/components/shared/filter-ui";
import { cn } from "@/lib/utils";
import { CATEGORY_SORTS, type CategorySort } from "@/lib/category-page/params";

const SORT_LABEL_KEYS: Record<CategorySort, string> = {
  newest: "sortNewest",
  price_asc: "sortPriceAsc",
  price_desc: "sortPriceDesc",
  bestsellers: "sortBestsellers",
  rating: "sortRating",
};

/**
 * دراپ‌داون ترتیب نمایش محصولات فهرست.
 * گزینه‌ها همان چیزهایی‌اند که RPC می‌پذیرد؛ تغییر مقدار فقط URL را عوض می‌کند
 * (صفحه هم به ۱ برمی‌گردد). لینک‌ها به‌صورت داده از بیرون می‌آیند تا این
 * کامپوننت بین صفحهٔ دسته و برند مشترک بماند (تابع به Client Component نمی‌رسد).
 * ناوبری داخل transition مشترک است تا محصولات کم‌رنگ شوند و صفحه نپرد.
 */
export function CategorySortSelect({ params, sortHrefs }: { params: { sort: CategorySort }; sortHrefs: Record<CategorySort, string> }) {
  const t = useTranslations("category.detail");
  const router = useRouter();
  const { isPending, runTransition } = useFilterUi();

  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const menuId = useId();

  const menuVisible = open && !isPending;

  // کلیک بیرون یا Escape منو را می‌بندد (منو با فوکوس داخل خودش هم بسته می‌شود).
  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus({ preventScroll: true });
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  // هنگام باز شدن، گزینهٔ فعلی فوکوس می‌گیرد تا با کیبورد ادامه‌پذیر باشد.
  useEffect(() => {
    if (!open) return;
    const selected = Math.max(0, CATEGORY_SORTS.indexOf(params.sort));
    optionRefs.current[selected]?.focus({ preventScroll: true });
  }, [open, params.sort]);

  const select = (sort: CategorySort) => {
    setOpen(false);
    if (sort === params.sort) return;
    runTransition(() => router.replace(sortHrefs[sort], { scroll: false }));
  };

  const focusOption = (index: number) => {
    const items = optionRefs.current.filter(Boolean);
    if (items.length === 0) return;
    const next = (index + items.length) % items.length;
    items[next]?.focus({ preventScroll: true });
  };

  const onMenuKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const currentIndex = optionRefs.current.findIndex((element) => element === document.activeElement);

    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        focusOption(currentIndex + 1);
        break;
      case "ArrowUp":
        event.preventDefault();
        focusOption(currentIndex - 1);
        break;
      case "Home":
        event.preventDefault();
        focusOption(0);
        break;
      case "End":
        event.preventDefault();
        focusOption(optionRefs.current.length - 1);
        break;
      case "Escape":
        event.preventDefault();
        setOpen(false);
        buttonRef.current?.focus({ preventScroll: true });
        break;
      case "Tab":
        setOpen(false);
        break;
      default:
        break;
    }
  };

  return (
    <div ref={containerRef} className="relative inline-flex">
      <button
        ref={buttonRef}
        type="button"
        disabled={isPending}
        aria-haspopup="menu"
        aria-expanded={menuVisible}
        aria-controls={menuVisible ? menuId : undefined}
        onClick={() => setOpen((value) => !value)}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            setOpen(true);
          }
        }}
        className="inline-flex h-10 items-center gap-2 rounded-xl border border-border bg-surface px-3 text-sm text-text-secondary transition-colors hover:border-border-strong focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <span className="shrink-0 hidden xs:inline-block">{t("sortLabel")}</span>
        <span className="font-semibold text-foreground">{t(SORT_LABEL_KEYS[params.sort])}</span>
        <CaretDown className={cn("size-4 shrink-0 text-text-muted transition-transform", menuVisible && "rotate-180")} aria-hidden />
      </button>

      {menuVisible && (
        <div id={menuId} role="menu" aria-label={t("sortLabel")} onKeyDown={onMenuKeyDown} className="absolute end-0 top-full z-30 mt-2 w-max min-w-full max-w-[min(20rem,85vw)] rounded-xl border border-border bg-surface p-1 shadow-lg">
          {CATEGORY_SORTS.map((key, index) => {
            const active = key === params.sort;
            return (
              <button
                key={key}
                ref={(node) => {
                  optionRefs.current[index] = node;
                }}
                type="button"
                role="menuitemradio"
                aria-checked={active}
                tabIndex={-1}
                onClick={() => select(key)}
                className={cn("flex w-full items-center justify-between gap-4 rounded-lg px-3 py-2 text-start text-sm transition-colors hover:bg-surface-secondary focus-visible:bg-surface-secondary focus-visible:outline-none", active ? "font-semibold text-primary-text" : "text-foreground")}
              >
                <span className="whitespace-nowrap">{t(SORT_LABEL_KEYS[key])}</span>
                {active && <Check className="size-4 shrink-0" aria-hidden />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
