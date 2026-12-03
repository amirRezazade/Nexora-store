"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { Funnel } from "@phosphor-icons/react/dist/ssr";
import { useTranslations } from "next-intl";

interface CategoryFilterUiValue {
  open: boolean;
  setOpen: (open: boolean) => void;
}

const CategoryFilterUiContext = createContext<CategoryFilterUiValue | null>(null);

/**
 * وضعیت باز/بستهٔ پنل فیلتر موبایل بین دکمهٔ نوار ابزار و خود aside مشترک است.
 * فقط یک نسخه از محتوای فیلتر رندر می‌شود؛ دسکتاپ همان aside را ثابت نشان
 * می‌دهد و موبایل از کناره بازش می‌کند.
 */
export function CategoryFilterUiProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <CategoryFilterUiContext.Provider value={{ open, setOpen }}>
      {children}
    </CategoryFilterUiContext.Provider>
  );
}

export function useCategoryFilterUi(): CategoryFilterUiValue {
  const value = useContext(CategoryFilterUiContext);
  if (!value) throw new Error("useCategoryFilterUi must be used inside CategoryFilterUiProvider");
  return value;
}

/** دکمهٔ فیلتر موبایل — کنار مرتب‌سازی در نوار ابزار. */
export function CategoryFilterTrigger({ count }: { count: number }) {
  const t = useTranslations("category.detail");
  const { open, setOpen } = useCategoryFilterUi();

  return (
    <button
      type="button"
      onClick={() => setOpen(true)}
      aria-haspopup="dialog"
      aria-expanded={open}
      aria-controls="category-filters-panel"
      className="inline-flex h-10 shrink-0 items-center gap-2 rounded-xl border border-border bg-surface px-3 text-sm font-semibold text-foreground transition-colors hover:border-border-strong lg:hidden"
    >
      <Funnel className="size-4 shrink-0" aria-hidden />
      <span>{t("filters")}</span>
      {count > 0 && (
        <span
          className="inline-flex min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[11px] font-bold leading-5 text-primary-foreground"
          dir="ltr"
        >
          {count}
        </span>
      )}
    </button>
  );
}
