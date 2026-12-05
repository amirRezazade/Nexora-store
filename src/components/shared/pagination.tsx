"use client";

import type { MouseEvent } from "react";
import { CaretLeft, CaretRight } from "@phosphor-icons/react/dist/ssr";
import { useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import { formatNumber } from "@/lib/money";
import { cn } from "@/lib/utils";

export interface PaginationLabels {
  /** aria-label نوار صفحه‌بندی */
  navigation: string;
  previous: string;
  next: string;
  /** aria-label هر شماره صفحه */
  pageOf: (page: number, totalPages: number) => string;
}

export interface PaginationProps {
  page: number;
  totalPages: number;
  hrefForPage: (page: number) => string;
  labels: PaginationLabels;
  /** وضعیت انتظار بیرونی (مثل فیلترهای دسته) برای نیمه‌شفاف/غیرفعال کردن */
  isPending?: boolean;
  /** اگر داده شود، هنگام کلیک صفحه به بالای این عنصر اسکرول می‌شود */
  scrollTargetId?: string;
  /**
   * ناوبری سفارشی؛ مثلاً داخل transition مشترک. اگر نباشد لینک‌ها خودشان
   * ناوبری می‌کنند. کلیک‌های Ctrl/Shift/میانی همچنان مرورگر را باز می‌کنند.
   */
  onNavigate?: (href: string, page: number) => void;
  className?: string;
}

const itemClass =
  "inline-flex size-9 items-center justify-center rounded-xl border text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:size-10";

/** شماره‌ها با حذف فاصله‌های بزرگ به «…» تبدیل می‌شوند تا نوار صفحه‌بندی کوتاه بماند. */
function pageItems(page: number, totalPages: number): (number | "ellipsis")[] {
  const pages = [...new Set([1, page - 1, page, page + 1, totalPages])]
    .filter((value) => value >= 1 && value <= totalPages)
    .sort((a, b) => a - b);

  const items: (number | "ellipsis")[] = [];
  let previous = 0;
  for (const value of pages) {
    if (previous && value - previous > 1) items.push("ellipsis");
    items.push(value);
    previous = value;
  }
  return items;
}

/**
 * صفحه‌بندی شماره‌ای مشترک بین فهرست‌ها (دسته، برند و ...).
 * لینک‌های واقعی با صفحه در URL می‌مانند تا خزنده و کار بدون JS سالم باشد.
 * متن‌ها از بیرون می‌آیند؛ ناوبری و وضعیت انتظار اختیاری‌اند.
 */
export function Pagination({ page, totalPages, hrefForPage, labels, isPending = false, scrollTargetId, onNavigate, className }: PaginationProps) {
  const locale = useLocale();

  if (totalPages <= 1) return null;

  const hasPrev = page > 1;
  const hasNext = page < totalPages;

  const handleClick = (event: MouseEvent<HTMLAnchorElement>, target: number) => {
    if (!onNavigate) return;
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (isPending || target === page) return;
    if (scrollTargetId) document.getElementById(scrollTargetId)?.scrollIntoView({ behavior: "smooth", block: "start" });
    onNavigate(hrefForPage(target), target);
  };

  const arrowClass = cn(itemClass, "border-border bg-surface text-foreground hover:border-border-strong");

  return (
    <nav aria-label={labels.navigation} aria-busy={isPending || undefined} className={cn("mt-8 flex items-center justify-center gap-1.5 sm:gap-2", className)}>
      {hasPrev ? (
        <Link href={hrefForPage(page - 1)} onClick={(event) => handleClick(event, page - 1)} rel="prev" aria-label={labels.previous} title={labels.previous} className={cn(arrowClass, isPending && "pointer-events-none opacity-60")}>
          <CaretLeft className="size-4 rtl:rotate-180" aria-hidden />
        </Link>
      ) : (
        <span className={cn(arrowClass, "pointer-events-none opacity-40")} aria-disabled>
          <CaretLeft className="size-4 rtl:rotate-180" aria-hidden />
        </span>
      )}

      {pageItems(page, totalPages).map((item, index) =>
        item === "ellipsis" ? (
          <span key={`ellipsis-${index}`} aria-hidden className="inline-flex size-9 items-center justify-center text-sm text-text-muted sm:size-10">
            …
          </span>
        ) : item === page ? (
          <span key={item} aria-current="page" aria-disabled={isPending || undefined} className={cn(itemClass, "border-primary bg-primary text-white", isPending && "opacity-60")}>
            {formatNumber(item, locale)}
          </span>
        ) : (
          <Link key={item} href={hrefForPage(item)} onClick={(event) => handleClick(event, item)} aria-label={labels.pageOf(item, totalPages)} aria-disabled={isPending || undefined} className={cn(itemClass, "border-border bg-surface text-foreground hover:border-border-strong hover:text-primary-text", isPending && "pointer-events-none opacity-60")}>
            {formatNumber(item, locale)}
          </Link>
        ),
      )}

      {hasNext ? (
        <Link href={hrefForPage(page + 1)} onClick={(event) => handleClick(event, page + 1)} rel="next" aria-label={labels.next} title={labels.next} className={cn(arrowClass, isPending && "pointer-events-none opacity-60")}>
          <CaretRight className="size-4 rtl:rotate-180" aria-hidden />
        </Link>
      ) : (
        <span className={cn(arrowClass, "pointer-events-none opacity-40")} aria-disabled>
          <CaretRight className="size-4 rtl:rotate-180" aria-hidden />
        </span>
      )}
    </nav>
  );
}
