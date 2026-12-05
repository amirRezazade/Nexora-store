"use client";

import type { ReactNode } from "react";
import { useFilterUi } from "@/components/shared/filter-ui";

/**
 * ناحیهٔ محصولات در حالت انتظار: فقط کم‌رنگ می‌شود و کلیک‌ها را می‌بندد.
 * نشانگر جدا لازم نیست؛ دکمه‌های فیلتر/مرتب‌سازی هم در همین حالت disabled می‌شوند.
 * id قابل‌تغییر است تا هر صفحهٔ فهرست هدف اسکرول صفحه‌بندی خودش را داشته باشد.
 */
export function CategoryProductsPending({ children, id = "category-products" }: { children: ReactNode; id?: string }) {
  const { isPending } = useFilterUi();

  return (
    <div
      id={id}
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
