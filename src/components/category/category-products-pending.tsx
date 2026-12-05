"use client";

import type { ReactNode } from "react";
import { useCategoryFilterUi } from "./category-filter-ui";

/**
 * ناحیهٔ محصولات در حالت انتظار: فقط کم‌رنگ می‌شود و کلیک‌ها را می‌بندد.
 * نشانگر جدا لازم نیست؛ دکمه‌های فیلتر/مرتب‌سازی هم در همین حالت disabled می‌شوند.
 */
export function CategoryProductsPending({ children }: { children: ReactNode }) {
  const { isPending } = useCategoryFilterUi();

  return (
    <div
      id="category-products"
      aria-busy={isPending || undefined}
      className={
        isPending
          ? "flex flex-1 scroll-mt-32 flex-col pointer-events-none select-none opacity-60 transition-opacity"
          : "flex flex-1 scroll-mt-32 flex-col transition-opacity"
      }
    >
      {children}
    </div>
  );
}
