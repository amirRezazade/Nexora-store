import { notFound } from "next/navigation";

/**
 * مقصد بازنویسی (rewrite) پروکسی برای دسته‌های نامعتبر/ریشه.
 *
 * چرا این مسیر وجود دارد؟
 * صفحه‌ی /category/[slug] با Cache Components به‌صورت پوسته‌ی استاتیک (PPR)
 * سرو می‌شود؛ در چنین حالتی اگر notFound() بعد از شروع استریم اجرا شود،
 * پاسخ ۲۰۰ می‌ماند و فقط UI خطا نمایش داده می‌شود. این مسیر کاملاً استاتیک
 * است و در زمان ساخت به notFound() می‌رسد، بنابراین واقعاً پاسخ 404 می‌دهد.
 * پروکسی فقط برای درخواست‌های سند (نه RSC/prefetch) این مسیر را جایگزین می‌کند.
 */
export const instant = false;

export default function CategoryNotFoundRoute() {
  notFound();
}
