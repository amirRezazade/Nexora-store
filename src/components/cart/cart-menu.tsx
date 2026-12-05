"use client";

import { useMemo } from "react";
import Image from "next/image";
import { Minus, Plus, Trash, Warning } from "@phosphor-icons/react/dist/ssr";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { formatNumber, formatPrice } from "@/lib/money";
import { MAX_ITEM_QUANTITY, cartCount } from "@/lib/cart/model";
import { cartActions, useCart } from "@/lib/cart/store";
import { useProductsByIds } from "@/lib/catalog/use-products-by-ids";
import { useNotify } from "@/lib/notifications/use-notify";
import { useExitRemoval } from "@/lib/ui/use-exit-removal";
import { cn } from "@/lib/utils";

/** حداکثر ردیفی که در پیش‌نمایش پنل نشان داده می‌شود؛ بقیه در صفحه‌ی سبد */
const PREVIEW_LIMIT = 4;

/**
 * پنل پیش‌نمایش سبد در هدر (xs و بالاتر).
 * - آیتم‌ها و قیمت‌ها از سرور خوانده می‌شوند؛ store فقط شناسه/تعداد دارد
 * - تعداد با موجودی واقعی و سقف MAX_ITEM_QUANTITY محدود می‌شود
 * - محصول حذف‌شده یا غیرفعال به‌صورت ردیف «ناموجود» با امکان حذف نمایش داده می‌شود
 * - جمع سبد فقط اقلام موجود را حساب می‌کند
 */
export function CartMenu({ close }: { close: () => void }) {
  const t = useTranslations("cart");
  const common = useTranslations("common");
  const notify = useNotify();
  const locale = useLocale();
  const cart = useCart();

  const ids = useMemo(() => cart.items.map((item) => item.productId), [cart.items]);
  const { products, status, retry } = useProductsByIds(ids);
  const { isExiting, removeWithExit } = useExitRemoval(cartActions.remove);
  const byId = useMemo(() => new Map(products.map((product) => [product.id, product])), [products]);

  const handleRemove = (id: string, name: string) => {
    if (isExiting(id)) return;
    removeWithExit(id);
    notify.cartRemoved(name);
  };

  const preview = cart.items.slice(0, PREVIEW_LIMIT);
  const remaining = cart.items.length - preview.length;
  const loading = status === "loading" || status === "idle";

  const subtotal = cart.items.reduce((total, item) => {
    const product = byId.get(item.productId);
    if (!product || product.stock <= 0) return total;
    return total + product.price * Math.min(item.quantity, product.stock);
  }, 0);

  const unavailableCount =
    status === "ready"
      ? cart.items.filter((item) => {
          const product = byId.get(item.productId);
          return !product || product.stock <= 0;
        }).length
      : 0;

  return (
    <div className="flex flex-col">
      <header className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
        <div className="flex items-center gap-4  ">
          {/* آیکون تزئینی است؛ فقط دکمه‌های قابل کلیک هاور پسزمینه میگیرند */}
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-7 shrink-0 text-primary " aria-hidden>
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 0 0-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 0 0-16.536-1.84M7.5 14.25 5.106 5.272M6 20.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm12.75 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z" />
          </svg>
          <span className="border-l border-border-strong h-7.5 min-w-0.5"></span>
          <div>
            <p className="text-sm font-bold text-foreground">{t("panelTitle")}</p>
            <p className="text-xs text-text-muted">{cart.items.length > 0 ? t("itemsCount", { count: cart.items.length }) : t("empty")}</p>
          </div>
        </div>
        <button type="button" onClick={close} aria-label={common("close")} title={common("close")} className="inline-flex h-8 w-8 items-center justify-center rounded-full text-foreground/70 transition-colors bg-icon-surface hover:text-foreground">
          <span aria-hidden className="text-lg leading-none">
            ×
          </span>
        </button>
      </header>

      {cart.items.length === 0 ? (
        <div className="flex flex-col items-center gap-2 px-6 py-8 text-center">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-8 shrink-0 text-primary" aria-hidden>
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 0 0-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 0 0-16.536-1.84M7.5 14.25 5.106 5.272M6 20.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm12.75 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z" />
          </svg>
          <p className="text-sm font-semibold text-foreground">{t("empty")}</p>
          <p className="text-xs leading-6 text-text-muted">{t("emptyHint")}</p>
          <Link href="/shop" onClick={close} className="mt-1 inline-flex h-9 items-center justify-center rounded-full border border-border px-4 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:text-primary-text">
            {t("browse")}
          </Link>
        </div>
      ) : (
        <>
          <div className="max-h-[19rem] overflow-y-auto">
            {loading ? (
              <ul aria-hidden className="divide-y divide-border">
                {preview.map((item) => (
                  <li key={item.productId} className="flex gap-3 px-4 py-3">
                    <div className="h-14 w-14 shrink-0 animate-pulse rounded-xl bg-surface-secondary" />
                    <div className="flex-1 space-y-2 py-1">
                      <div className="h-3 w-3/4 animate-pulse rounded bg-surface-secondary" />
                      <div className="h-3 w-1/3 animate-pulse rounded bg-surface-secondary" />
                    </div>
                  </li>
                ))}
              </ul>
            ) : status === "error" ? (
              <div className="flex flex-col items-center gap-2 px-6 py-8 text-center" role="alert">
                <Warning className="h-6 w-6 text-error-text" aria-hidden />
                <p className="text-sm font-semibold text-foreground">{t("error")}</p>
                <button type="button" onClick={retry} className="mt-1 inline-flex h-9 items-center justify-center rounded-full border border-border px-4 text-xs font-semibold text-foreground transition-colors hover:border-border-strong hover:text-primary-text">
                  {t("retry")}
                </button>
              </div>
            ) : (
              <ul className="divide-y divide-border">
                {preview.map((item) => {
                  const product = byId.get(item.productId);
                  const exiting = isExiting(item.productId);

                  if (!product || product.stock <= 0) {
                    const unavailableName = product ? (locale === "fa" ? product.nameFa ?? product.name : product.name) : null;

                    return (
                      <li key={item.productId} className={cn("flex items-center gap-3 px-4 py-3", exiting && "menu-item-exit")}>
                        {product?.image ? (
                          <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-surface-secondary">
                            <Image src={product.image.url} alt={unavailableName ?? ""} fill sizes="56px" quality={95} className="object-cover opacity-60" />
                          </div>
                        ) : (
                          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-error-bg text-error-text">
                            <Warning className="h-5 w-5" aria-hidden />
                          </span>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-semibold leading-5 text-foreground">{unavailableName ?? t("unavailableItem")}</p>
                          <p className="mt-0.5 text-[11px] leading-5 text-text-muted">{t("unavailableHint")}</p>
                        </div>
                        <button type="button" onClick={() => handleRemove(item.productId, unavailableName ?? t("unavailableItem"))} aria-label={t("removeUnavailable")} title={t("removeUnavailable")} className="ms-1.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-error-text transition-colors hover:bg-error-bg">
                          <Trash className="h-[18px] w-[18px]" aria-hidden />
                        </button>
                      </li>
                    );
                  }

                  const name = locale === "fa" ? product.nameFa ?? product.name : product.name;
                  const max = Math.min(product.stock, MAX_ITEM_QUANTITY);
                  const atMax = item.quantity >= max;

                  return (
                    <li key={item.productId} className={cn("flex items-center gap-2.5 px-4 py-3", exiting && "menu-item-exit")}>
                      {/* ۱) تصویر — لینک به صفحهٔ محصول */}
                      <Link href={`/product/${encodeURIComponent(product.slug ?? "")}`} onClick={close} className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-surface-secondary">
                        {product.image && <Image src={product.image.url} alt={product.image.alt ?? name} fill sizes="64px" quality={95} className="object-cover" />}
                      </Link>

                      {/* ۲) نام محصول (لینک) و قیمت */}
                      <div className="min-w-0 flex-1">
                        <Link href={`/product/${encodeURIComponent(product.slug ?? "")}`} onClick={close} className="block text-xs font-semibold leading-5 text-foreground transition-colors hover:text-primary-text">
                          {name}
                        </Link>
                        <p className="mt-0.5 text-xs font-bold text-primary-text">
                          <bdi dir="ltr">{formatPrice(product.price, locale)}</bdi>
                        </p>
                        {item.quantity > max && <p className="mt-1 text-[11px] leading-4 text-warning-text">{t("stockChanged", { count: max })}</p>}
                      </div>

                      {/* ۳) کنترل تعداد */}
                      <div className="flex shrink-0 items-center gap-0.5">
                        <button
                          type="button"
                          onClick={() => {
                            cartActions.setQuantity(item.productId, item.quantity - 1);
                            notify.cartQuantityChanged();
                          }}
                          disabled={item.quantity <= 1}
                          aria-label={t("decrease")}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-border text-text-secondary transition-colors hover:bg-icon-surface hover:text-primary-text hover:border-primary-text/40 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <Minus className="h-3.5 w-3.5" aria-hidden />
                        </button>
                        <span className="min-w-5 text-center text-xs font-bold text-foreground" aria-live="polite">
                          {formatNumber(item.quantity, locale)}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            cartActions.setQuantity(item.productId, item.quantity + 1);
                            notify.cartQuantityChanged();
                          }}
                          disabled={atMax}
                          aria-label={atMax ? t("maxReached") : t("increase")}
                          title={atMax ? t("maxReached") : t("increase")}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-border text-text-secondary transition-colors hover:bg-icon-surface hover:text-primary-text hover:border-primary-text/40 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden />
                        </button>
                      </div>

                      {/* ۴) حذف */}
                      <button type="button" onClick={() => handleRemove(item.productId, name)} aria-label={t("remove", { name })} title={t("remove", { name })} className="ms-1.5 inline-flex h-8 w-8 border border-border shrink-0 items-center justify-center rounded-lg text-error-text transition-colors hover:bg-error-bg hover:border-error-text/15">
                        <Trash className="h-[18px] w-[18px]" aria-hidden />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {remaining > 0 && status !== "error" && <p className="border-t border-border px-4 py-2 text-center text-[11px] text-text-muted">{t("moreItems", { count: remaining })}</p>}

          <footer className="border-t border-border px-4 py-3">
            {unavailableCount > 0 && <p className="mb-2 text-[11px] leading-5 text-text-muted">{t("partial")}</p>}
            <div className="flex items-center justify-between gap-2 text-sm">
              <span className="text-text-secondary">{t("subtotalWithCount", { count: cartCount(cart) })}</span>
              <span className="font-extrabold text-primary-text">{loading ? <span aria-hidden>…</span> : <bdi dir="ltr">{formatPrice(subtotal, locale)}</bdi>}</span>
            </div>
            <Link href="/cart" onClick={close} className="gradient-brand mt-3 flex h-11 items-center justify-center rounded-xl text-sm font-bold shadow-sm transition-all duration-150 hover:brightness-110 active:scale-[0.99]">
              {t("viewAndCheckout")}
            </Link>
          </footer>
        </>
      )}
    </div>
  );
}
