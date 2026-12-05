/**
 * ابزارهای پول — خالص (pure) و بدون وابستگی، تا در Vitest بدون دیتابیس تست شوند.
 * قانون: مبالغ هرگز float آزاد نیستند؛ قیمت نهایی همیشه از منبع سرور می‌آید،
 * این توابع فقط برای نمایش و محاسبات نمایشی‌اند.
 */
export const CURRENCY = "USD" as const;

/** حداقل اعشار صفر است تا مبالغ رُند به‌صورت $710 (نه $710.00) دیده شوند. */
const currencyOptions: Intl.NumberFormatOptions = {
  style: "currency",
  currency: CURRENCY,
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
};

const priceFormatters: Record<"fa" | "en", Intl.NumberFormat> = {
  fa: new Intl.NumberFormat("fa-IR", currencyOptions),
  en: new Intl.NumberFormat("en-US", currencyOptions),
};

const numberFormatters: Record<"fa" | "en", Intl.NumberFormat> = {
  fa: new Intl.NumberFormat("fa-IR"),
  en: new Intl.NumberFormat("en-US"),
};

function localeKey(locale?: string): "fa" | "en" {
  return locale === "fa" ? "fa" : "en";
}

/** نمایش قیمت به دلار؛ در فارسی ارقام و جداکننده‌ها هم فارسی می‌شوند. */
export function formatPrice(amount: number, locale?: string): string {
  return priceFormatters[localeKey(locale)].format(amount);
}

/** نمایش اعداد شمارشی (تعداد، صفحه، درصد و …) با ارقام همان زبان. */
export function formatNumber(value: number, locale?: string): string {
  return numberFormatters[localeKey(locale)].format(value);
}

/** امتیاز همیشه یک رقم اعشار دارد؛ جداکنندهٔ اعشار با زبان هماهنگ می‌شود. */
export function formatRating(value: number, locale?: string): string {
  return new Intl.NumberFormat(localeKey(locale) === "fa" ? "fa-IR" : "en-US", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(value);
}

/** قیمت مؤثر: اگر تخفیف وجود دارد همان، وگرنه قیمت پایه */
export function effectivePrice(base: number, discounted: number | null): number {
  return discounted != null && discounted < base ? discounted : base;
}

/** درصد تخفیف (عدد صحیح) — اگر تخفیفی نیست 0 برمی‌گرداند */
export function discountPercent(base: number, discounted: number | null): number {
  if (discounted == null || discounted >= base || base <= 0) return 0;
  return Math.round(((base - discounted) / base) * 100);
}
