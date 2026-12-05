"use client";

import { createContext, useContext, useState, useTransition, type ReactNode } from "react";
import { Funnel } from "@phosphor-icons/react/dist/ssr";
import { useLocale } from "next-intl";
import { formatNumber } from "@/lib/money";

interface FilterUiValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  /** ناوبری فیلتر/مرتب‌سازی در جریان است و دادهٔ تازه هنوز نرسیده. */
  isPending: boolean;
  runTransition: (callback: () => void) => void;
}

const FilterUiContext = createContext<FilterUiValue | null>(null);

/**
 * وضعیت مشترک پنل فیلتر (باز/بسته + انتظار ناوبری) بین دکمهٔ نوار ابزار و
 * خود پنل. برای هر صفحهٔ فهرست (دسته، برند و ...) یک‌بار دور محتوا می‌نشیند.
 */
export function FilterUiProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  return <FilterUiContext.Provider value={{ open, setOpen, isPending, runTransition: startTransition }}>{children}</FilterUiContext.Provider>;
}

export function useFilterUi(): FilterUiValue {
  const value = useContext(FilterUiContext);
  if (!value) throw new Error("useFilterUi must be used inside FilterUiProvider");
  return value;
}

/** دکمهٔ فیلتر موبایل — کنار مرتب‌سازی در نوار ابزار. */
export function FilterTrigger({ count, label, panelId }: { count: number; label: string; panelId: string }) {
  const locale = useLocale();
  const { open, setOpen } = useFilterUi();

  return (
    <button type="button" onClick={() => setOpen(true)} aria-haspopup="dialog" aria-expanded={open} aria-controls={panelId} className="inline-flex h-10 shrink-0 items-center gap-2 rounded-xl border border-border bg-surface px-3 text-sm font-semibold text-foreground transition-colors hover:border-border-strong lg:hidden">
      <Funnel className="size-4 shrink-0" aria-hidden />
      <span>{label}</span>
      {count > 0 && (
        <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[11px] font-bold leading-5 text-white" dir="ltr">
          {formatNumber(count, locale)}
        </span>
      )}
    </button>
  );
}
