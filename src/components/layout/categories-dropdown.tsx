"use client";

import { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { ArrowRight, CaretDown, Shapes } from "@phosphor-icons/react/dist/ssr";
import { Link, usePathname } from "@/i18n/navigation";
import { categoryHref } from "@/lib/category-tree";
import { discountPercent, formatPrice } from "@/lib/money";
import { productHref } from "@/lib/search/suggestions";
import type { CategoryMenuData } from "@/server/dal/category-menu";
import { cn } from "@/lib/utils";
import { CaretRight, Fire } from "@phosphor-icons/react";

const focusRing = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface";

function menuProductName(product: { name: string; nameFa: string | null }, locale: string): string {
  return locale === "fa" ? product.nameFa ?? product.name : product.name;
}

function menuCategoryName(category: { name: string; nameFa: string | null }, locale: string): string {
  return locale === "fa" ? category.nameFa ?? category.name : category.name;
}

/**
 * مگا منوی دستهبندیها (دسکتاپ/تبلت) — سه ستون:
 *   ۱) «All categories» + لینک All، سپس حداکثر ۸ دستهٔ ریشه با عکس، نام و فلش
 *   ۲) نام دستهٔ اکتیو و شبکهٔ 2×2 زیردستهها؛ هر زیردسته تا ۴ محصول
 *   ۳) بنر محصول بیشترین تخفیف با عکس بکگراند و تصویر محصول
 *
 * داده از سرور میآید و اینجا فقط نمایش داده میشود. هاور/فوکوس روی دستهٔ ریشه
 * ستون وسط را عوض میکند؛ بستن با کلیک لینک، کلیک بیرون یا Escape است.
 */
export function CategoriesDropdown({ data }: { data: CategoryMenuData }) {
  const t = useTranslations("nav");
  const locale = useLocale();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  const onCategoryPage = pathname.startsWith("/category/");

  const onRootBlur = (event: React.FocusEvent<HTMLDivElement>) => {
    const next = event.relatedTarget as Node | null;
    if (next && !rootRef.current?.contains(next)) setOpen(false);
  };

  const active = data.categories.find((node) => node.id === activeId) ?? data.categories[0] ?? null;

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      triggerRef.current?.focus();
    };

    window.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} onBlur={onRootBlur} className="relative shrink-0">
      <button ref={triggerRef} type="button" onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-controls={open ? panelId : undefined} className={cn(focusRing, "flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md py-1.5 text-sm font-semibold transition-colors hover:text-primary-text", open || onCategoryPage ? "text-primary-text" : "text-foreground")}>
        {t("categories")}
        <CaretDown className={cn("h-3 w-3 transition-transform font-bold", open && "rotate-180")} aria-hidden />
      </button>

      {open && (
        <div id={panelId} role="dialog" aria-label={t("categoriesMenuLabel")} className="menu-pop absolute start-0 top-full z-50 mt-4 w-[min(68rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-border bg-surface shadow-xl">
          <div className="grid md:grid-cols-[15rem_minmax(0,1fr)] lg:grid-cols-[15rem_minmax(0,1fr)_16rem]">
            {/* ── ستون ۱: فهرست دستههای ریشه ─────────────────── */}
            <div className="flex min-w-0 flex-col border-e border-border p-2">
              <div className="flex items-center justify-between gap-2 px-2 pb-1.5 pt-1">
                <p className="text-[11px] font-semibold text-text-muted">{t("categoriesHeading")}</p>
                <Link href="/category" onClick={() => setOpen(false)} className={cn(focusRing, "inline-flex items-center gap-1 rounded text-[11px] font-semibold text-text-muted transition-colors hover:text-primary-text")}>
                  {t("viewAllShort")}
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 rtl:rotate-180" aria-hidden />
                </Link>
              </div>

              {data.categories.length > 0 ? (
                <ul className="flex flex-col gap-1">
                  {data.categories.map((node) => {
                    const selected = active?.id === node.id;
                    return (
                      <li key={node.id}>
                        <Link href={categoryHref(node.slug)} onMouseEnter={() => setActiveId(node.id)} onFocus={() => setActiveId(node.id)} onClick={() => setOpen(false)} aria-current={selected ? "true" : undefined} className={cn(focusRing, "group flex items-center gap-1.5 rounded-lg px-2 py-1 text-sm transition-colors", selected ? "bg-primary-soft/70 font-semibold text-primary-text" : "font-medium text-text-secondary hover:bg-icon-surface hover:text-primary-text")}>
                          <span className={cn("relative flex size-8.5 shrink-0 items-center justify-center overflow-hidden rounded-lg ", selected ? "text-primary-text" : "text-text-muted")}>{node.imageUrl ? <Image src={node.imageUrl} alt="" fill sizes="36px" className="object-cover" /> : <Shapes data-icon="category-fallback" className="h-5 w-5" aria-hidden />}</span>
                          <span className="min-w-0 flex-1 truncate">{menuCategoryName(node, locale)}</span>
                          <CaretRight className={cn("h-3.5 w-3.5 shrink-0 rtl:rotate-180", selected ? "text-primary-text" : "text-text-muted group-hover:text-primary-text")} aria-hidden />
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="px-2 py-3 text-xs leading-6 text-text-muted">{t("categoriesUnavailable")}</p>
              )}
            </div>

            {/* ── ستون ۲: زیردستهها و محصولاتشان ─────────────── */}
            <div className="hidden min-w-0 flex-col p-5 md:flex">
              {active ? (
                <>
                  <div className="flex min-w-0 items-center gap-2">
                    {active.imageUrl ? (
                      <Image src={active.imageUrl} alt="" width={50} height={50} data-active-category-image sizes="50px" className="size-12.5 shrink-0 rounded-lg object-cover" />
                    ) : (
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-surface-secondary text-primary-text">
                        <Shapes data-icon="active-category-fallback" className="h-5 w-5" aria-hidden />
                      </span>
                    )}
                    <h3 className="truncate text-base font-bold text-foreground">{menuCategoryName(active, locale)}</h3>
                  </div>

                  <div className="mt-3  grow">
                    {active.children.length > 0 ? (
                      <ul className="grid grid-cols-2 grid-rows-2 gap-x-5 xl:gap-x-8 gap-y-2 justify-between h-full">
                        {active.children.map((child) => (
                          <li key={child.id} className="min-w-0 flex flex-col ">
                            <Link href={categoryHref(child.slug)} onClick={() => setOpen(false)} className={cn(focusRing, "group flex items-center justify-between truncate border-b border-border pb-1.5 text-sm font-bold text-foreground/80 transition-colors hover:text-primary-text")}>
                              <span>{menuCategoryName(child, locale)}</span>
                              <span>
                                <CaretRight className="h-3.5 w-3.5 shrink-0 rtl:rotate-180 text-text-muted group-hover:text-primary-text" aria-hidden />
                              </span>
                            </Link>
                            {child.products.length > 0 && (
                              <ul className="mt-1.5 grow flex flex-col gap-2">
                                {child.products.map((product) => (
                                  <li key={product.id} className="min-w-0">
                                    <Link href={productHref(product.slug)} onClick={() => setOpen(false)} className={cn(focusRing, "block truncate text-[13px] px-1.5 py-0.5 leading-5 text-foreground/85  transition-colors hover:text-primary-text")}>
                                      {menuProductName(product, locale)}
                                    </Link>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="px-1 py-1 text-xs leading-5 text-text-muted">{t("noSubcategories")}</p>
                    )}
                  </div>
                </>
              ) : (
                <p className="text-xs leading-6 text-text-muted">{t("categoriesUnavailable")}</p>
              )}
            </div>

            {/* ── ستون ۳: محصول بیشترین تخفیف ─────────────────── */}
            <div className="relative hidden overflow-hidden border-s border-border lg:block">
              <Image src="/promo/navbar-category-product-bg.webp" alt="" fill data-category-promo-bg sizes="256px" className="object-cover object-bottom-right " />
              <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-transparent  to-surface/50" />
              {data.topDeal && (
                <div className="relative flex h-full flex-col p-4">
                  <div className="flex justify-end">
                    <span className="inline-flex items-center gap-1 rounded-full bg-primary px-2 py-1 text-[10px] font-bold text-white shadow-sm">
                      <Fire className="h-3.5 w-3.5 shrink-0" weight="fill" aria-hidden />
                      {t("hotDeal")}
                    </span>
                  </div>

                  <div className="flex min-h-0 flex-1 items-center justify-center py-2">{data.topDeal.imageUrl ? <Image src={data.topDeal.imageUrl} alt="" width={200} height={200} data-promo-product sizes="120px" className="size-full object-contain drop-shadow-md" /> : <Shapes data-icon="deal-fallback" className="h-16 w-16 text-primary-text/70" aria-hidden />}</div>

                  <div className="flex flex-col gap-1.5">
                    <Link href={productHref(data.topDeal.slug)} onClick={() => setOpen(false)} className={cn(focusRing, "truncate text-base font-extrabold leading-5 text-foreground transition-colors hover:text-primary-text")}>
                      {menuProductName(data.topDeal, locale)}
                    </Link>
                    <p className="text-sm font-bold text-primary-text">
                      <bdi dir="ltr">{formatPrice(data.topDeal.price, locale)}</bdi>
                    </p>
                    <span className="w-fit rounded-full bg-primary px-2 py-0.5 text-[11px] font-bold text-white">
                      {t("dealDiscount", {
                        percent: discountPercent(data.topDeal.compareAtPrice ?? data.topDeal.price, data.topDeal.price),
                      })}
                    </span>
                    <Link href={productHref(data.topDeal.slug)} onClick={() => setOpen(false)} className={cn(focusRing, "mt-1 inline-flex w-fit items-center justify-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-primary-hover focus-visible:ring-offset-transparent")}>
                      {t("viewProduct")}
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 rtl:rotate-180" aria-hidden />
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
