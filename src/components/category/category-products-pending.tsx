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
      aria-busy={isPending || undefined}
      className={
        isPending
          ? "pointer-events-none select-none opacity-60 transition-opacity"
          : "transition-opacity"
      }
    >
      {children}
    </div>
  );
}
