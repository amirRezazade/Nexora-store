"use client";

import { useId, useMemo, useRef, useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { MagnifyingGlass, X } from "@phosphor-icons/react/dist/ssr";
import { categoryHref, categoryName, type CategorySearchEntry } from "@/lib/category-tree";
import { SEARCH_TERM_MAX_LENGTH, normalizeSearchTerm } from "@/lib/search/normalize";
import { CategoryCard } from "./category-card";

/** برای مقایسه، نیم‌فاصله مثل فاصلهٔ معمولی دیده می‌شود. */
function normalizeForMatch(value: string): string {
  return normalizeSearchTerm(value).replace(/\u200c/g, " ");
}

export type CategorySearchItem = CategorySearchEntry & { imageUrl: string | null };

/**
 * جستجوی سمت کلاینت بین دسته‌بندی‌ها. چون فهرست دسته‌ها کوچک است و از قبل روی
 * سرور بارگذاری شده، فیلتر کردن محلی است و هیچ درخواست شبکه‌ای فرستاده نمی‌شود.
 * جستجو فقط روی زیردسته‌ها و هم روی نام انگلیسی و هم نام فارسی (و نام والد) کار می‌کند.
 * نتایج با همان کارت‌های بخش «Browse All Categories» نمایش داده می‌شوند.
 */
export function CategorySearch({ categories, counts, dir, locale }: { categories: CategorySearchItem[]; counts: Record<string, number> | null; dir: "rtl" | "ltr"; locale: string }) {
  const t = useTranslations("category.search");
  const cardsT = useTranslations("category.cards");
  const inputRef = useRef<HTMLInputElement>(null);
  const baseId = useId();
  const titleId = `${baseId}-title`;
  const inputId = `${baseId}-input`;
  const resultsId = `${baseId}-results`;
  const statusId = `${baseId}-status`;

  const [query, setQuery] = useState("");
  const normalizedQuery = normalizeSearchTerm(query);
  // جستجو فقط با حداقل ۳ حرف انجام می‌شود؛ با یک/دو حرف فهرست کامل نتایج بی‌معنا می‌شد.
  const hasQuery = normalizedQuery.length >= 3;

  const results = useMemo(() => {
    if (!hasQuery) return [];

    const needle = normalizeForMatch(normalizedQuery).toLocaleLowerCase();
    return categories.filter((category) => {
      // فقط زیردسته‌ها نتیجه می‌دهند؛ ریشه‌ها از این جستجو حذف شده‌اند.
      if (category.parent === null) return false;

      const values = [category.name, category.name_fa, category.parent.name, category.parent.name_fa];

      return values.some((value) => value !== null && value !== undefined && normalizeForMatch(value).toLocaleLowerCase().includes(needle));
    });
  }, [categories, hasQuery, normalizedQuery]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    // نتایج هم‌زمان با تایپ فیلتر می‌شوند؛ نیازی به ارسال فرم نیست.
    event.preventDefault();
  }

  function clearQuery() {
    setQuery("");
    inputRef.current?.focus();
  }

  return (
    <section dir={dir} aria-labelledby={titleId} className="bg-background">
      <div className="mx-auto max-w-[90rem] px-3 py-10 xs:px-4 sm:px-6 sm:py-14">
        <h2 id={titleId} className="sr-only">
          {t("title")}
        </h2>

        <div className="mx-auto w-full max-w-2xl">
          <form role="search" onSubmit={handleSubmit} className="relative flex h-10 w-full items-stretch rounded-full overflow-hidden border border-border bg-surface shadow-sm transition-[border-color,box-shadow] focus-within:border-primary focus-within:shadow-[0_0_0_3px_var(--primary-soft)] sm:h-12">
            <label htmlFor={inputId} className="sr-only">
              {t("label")}
            </label>
            <button type="button" onClick={clearQuery} aria-label={t("clear")} className="w-10 flex justify-center items-center text-text-muted transition-colors  hover:text-foreground">
              {hasQuery && <X className="size-4" aria-hidden />}
            </button>
            <input
              ref={inputRef}
              id={inputId}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t("placeholder")}
              maxLength={SEARCH_TERM_MAX_LENGTH}
              autoComplete="off"
              enterKeyHint="search"
              aria-controls={hasQuery ? resultsId : undefined}
              aria-describedby={statusId}
              className="reset-input h-full w-full min-w-0 rounded-full bg-transparent ps-2 pe-8 text-sm text-foreground outline-none placeholder:text-text-muted focus-visible:outline-none [&::-webkit-search-cancel-button]:hidden sm:ps-3  sm:text-base"
            />

            <button className="bg-primary px-4 ">
              <MagnifyingGlass className="pointer-events-none  size-5 shrink-0 text-white" aria-hidden />
            </button>
          </form>

          <div id={statusId} role="status" aria-live="polite" className="sr-only">
            {hasQuery ? (results.length > 0 ? t("resultCount", { count: results.length, query: normalizedQuery }) : t("noResultsTitle")) : ""}
          </div>
        </div>

        {hasQuery && (
          <div id={resultsId} className="mt-5">
            {results.length > 0 ? (
              <>
                <p className="mb-4 text-center text-xs font-medium text-text-muted sm:text-sm">{t("resultCount", { count: results.length, query: normalizedQuery })}</p>
                <ul className="grid grid-cols-1 items-start justify-center gap-3 xs:grid-cols-2 sm:gap-4 lg:grid-cols-5">
                  {results.map((category) => {
                    const count = counts?.[category.id];

                    return (
                      <li key={category.id}>
                        <CategoryCard name={categoryName(category, locale)} href={categoryHref(category.slug)} imageUrl={category.imageUrl} productCountLabel={count == null ? null : cardsT("productCount", { count })} />
                      </li>
                    );
                  })}
                </ul>
              </>
            ) : (
              <div className="mx-auto max-w-2xl rounded-xl border border-border bg-surface px-4 py-8 text-center">
                <p className="text-sm font-semibold text-foreground">{t("noResultsTitle")}</p>
                <p className="mt-1 text-xs leading-5 text-text-muted">{t("noResultsHint", { query: normalizedQuery })}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
