"use client";

import { useId, useState } from "react";
import Image from "next/image";
import { CaretDown, SquaresFour } from "@phosphor-icons/react/dist/ssr";
import { Link } from "@/i18n/navigation";
import { ArrowRight } from "@phosphor-icons/react";

export interface CategoryDropdownSubcategory {
  id: string;
  name: string;
  href: string;
  imageUrl: string | null;
  productCountLabel: string | null;
}

export interface CategoryDropdownProps {
  name: string;
  /** صفحهٔ همین دستهٔ ریشه؛ کلیک روی تصویر و نام به آنجا می‌رود. */
  href: string;
  imageUrl: string | null;
  productCountLabel: string | null;
  subcategories: CategoryDropdownSubcategory[];
}

/**
 * ردیف یک سر‌دسته به‌صورت بازشو.
 *
 * چیدمان سه‌ستونه: تصویر، نام دسته به‌همراه نام زیردسته‌ها (جدا‌شده با نقطه‌های
 * نارنجی) و فلش پایین که هنگام باز شدن به بالا می‌چرخد. باز/بسته شدن با حالت
 * کلاینت و انیمیشن grid-template-rows انجام می‌شود تا هم باز و هم بسته شدن نرم باشد.
 * زیردسته‌ها فقط لینک‌اند و خودشان بازشو نیستند، ولی ظاهری هم‌خانواده با ردیف
 * اصلی دارند.
 *
 * کلیک روی تصویر و نام دستهٔ ریشه به صفحهٔ همان دسته می‌رود؛ بقیهٔ سطح هدر
 * (نام زیردسته‌ها، فلش و حاشیه) باز/بسته می‌کند. دکمهٔ بازشو پشت محتوا قرار
 * گرفته و محتوا pointer-events-none است تا فقط لینک‌ها کلیک را بگیرند.
 */
export function CategoryDropdown({ name, href, imageUrl, subcategories }: CategoryDropdownProps) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-surface">
      <div className="relative">
        <button type="button" aria-label={name} aria-expanded={open} aria-controls={panelId} onClick={() => setOpen((value) => !value)} className="absolute inset-0 z-0 w-full rounded-t-2xl text-start transition-colors hover:bg-surface-secondary/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary" />

        <div className="pointer-events-none relative z-10 flex w-full items-center gap-3 px-3 py-3 text-start sm:gap-4 sm:px-4">
          <Link href={href} prefetch={false} aria-label={name} className="pointer-events-auto relative size-14 shrink-0 overflow-hidden rounded-xl bg-surface-secondary sm:size-16 bg-[url(/promo/category-cart-bg.webp)] bg-cover">
            {imageUrl ? (
              <Image src={imageUrl} alt="" fill sizes="4rem" className="object-contain p-1.5" />
            ) : (
              <span className="flex h-full items-center justify-center text-border-strong">
                <SquaresFour className="size-6" weight="fill" aria-hidden />
              </span>
            )}
          </Link>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <Link href={href} prefetch={false} className="pointer-events-auto truncate text-sm font-bold text-foreground transition-colors hover:text-primary-text sm:text-base">{name}</Link>
            </div>

            {subcategories.length > 0 && (
              <span className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[11px] text-text-muted sm:text-xs">
                {subcategories.map((subcategory, index) => (
                  <span key={subcategory.id} className="inline-flex min-w-0 items-center gap-1.5">
                    {index > 0 && <span aria-hidden className="size-1 shrink-0 rounded-full bg-primary" />}
                    <span className="truncate">{subcategory.name}</span>
                  </span>
                ))}
              </span>
            )}
          </div>

          <span aria-hidden className={`flex size-8 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary-text transition-transform duration-300 motion-reduce:transition-none ${open ? "rotate-180" : ""}`}>
            <CaretDown className="size-4" weight="bold" />
          </span>
        </div>
      </div>

      <div id={panelId} inert={!open} aria-hidden={!open} className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none ${open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
        <div className="min-h-0 overflow-hidden">
          <ul className="space-y-2 px-3 pb-3 pt-1 sm:px-4 sm:pb-4">
            {subcategories.map((subcategory) => (
              <li key={subcategory.id}>
                <Link href={subcategory.href} prefetch={false} className="group/sub flex items-center gap-3 rounded-xl border border-border/70 bg-background px-3 py-2.5 transition-colors hover:border-primary hover:bg-primary-soft/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                  <span className="relative size-9 shrink-0 overflow-hidden rounded-lg bg-surface-secondary sm:size-10">
                    {subcategory.imageUrl ? (
                      <Image src={subcategory.imageUrl} alt="" fill sizes="2.5rem" className="object-contain p-1" />
                    ) : (
                      <span className="flex h-full items-center justify-center text-border-strong">
                        <SquaresFour className="size-4" weight="fill" aria-hidden />
                      </span>
                    )}
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-foreground">{subcategory.name}</span>
                    {subcategory.productCountLabel && <span className="mt-0.5 block truncate text-[11px] text-text-muted sm:text-xs">{subcategory.productCountLabel}</span>}
                  </span>
                  <span aria-hidden className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary-text transition-transform duration-200 rtl:rotate-45 -rotate-45 sm:size-6">
                    <ArrowRight className="size-2 rtl:-scale-x-100 sm:size-4" weight="bold" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
