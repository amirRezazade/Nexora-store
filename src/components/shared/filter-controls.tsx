"use client";

import type { ReactNode } from "react";
import { useLocale, type useTranslations } from "next-intl";
import { formatNumber, formatPrice } from "@/lib/money";
import { cn } from "@/lib/utils";
import type { CategoryPriceRange } from "@/server/dal/category-page";

/** اجزای کوچک مشترک بخش فیلترها بین صفحهٔ دسته و برند. */

export function FilterTitle({ id, children }: { id: string; children: ReactNode }) {
  return (
    <h3 id={id} className="text-sm font-bold text-foreground">
      {children}
    </h3>
  );
}

export function FilterSection({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id}>
      <FilterTitle id={id}>{title}</FilterTitle>
      <div className="mt-3 flex flex-col gap-2.5">{children}</div>
    </section>
  );
}

export function Count({ value }: { value: number }) {
  const locale = useLocale();
  return (
    <span className="shrink-0 text-xs tabular-nums text-text-muted" dir="ltr">
      ({formatNumber(value, locale)})
    </span>
  );
}

export function CheckOption({ label, count, checked, onChange, disabled }: { label: string; count: number; checked: boolean; onChange: () => void; disabled?: boolean }) {
  return (
    <label className={cn("flex items-center gap-2 text-sm text-foreground", disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer")}>
      <input type="checkbox" className="filter-control" checked={checked} onChange={onChange} disabled={disabled} />
      <span className="min-w-0 truncate">{label}</span>
      <Count value={count} />
    </label>
  );
}

export function RadioOption({ name, label, count, checked, onChange, disabled }: { name: string; label: string; count?: number; checked: boolean; onChange: () => void; disabled?: boolean }) {
  return (
    <label className={cn("flex items-center gap-2 text-sm text-foreground", disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer")}>
      <input type="radio" name={name} className="filter-control filter-control-radio" checked={checked} onChange={onChange} disabled={disabled} />
      <span className="min-w-0 truncate">{label}</span>
      {count != null && <Count value={count} />}
    </label>
  );
}

export function priceRangeLabel(range: CategoryPriceRange, t: ReturnType<typeof useTranslations>, locale: string): string {
  if (range.min == null && range.max == null) return t("allPrices");
  // بازهٔ بدون کران پایین از صفر نمایش داده می‌شود؛ آخرین بازه هم فقط «قیمت +» است.
  if (range.min == null) return t("priceRange", { min: formatPrice(0, locale), max: formatPrice((range.max ?? 0) / 100, locale) });
  if (range.max == null) return t("priceFromPlus", { min: formatPrice(range.min / 100, locale) });
  return t("priceRange", {
    min: formatPrice(range.min / 100, locale),
    max: formatPrice(range.max / 100, locale),
  });
}
