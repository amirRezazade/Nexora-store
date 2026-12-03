import Image from "next/image";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { Link } from "@/i18n/navigation";
import { formatArticleDate } from "@/lib/articles/date";
import { cn } from "@/lib/utils";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2";

export interface ArticleCardProps {
  slug: string;
  title: string;
  coverUrl: string;
  authorName?: string | null;
  publishedAt?: string | null;
  locale: string;
  /** متن «بیشتر بخوانید» از ترجمهٔ صفحهٔ جاری. */
  readMoreLabel: string;
  imageSizes?: string;
}

/**
 * همان کارت مقالهای که صفحهٔ اصلی استفاده میکند.
 * فقط محتوای داخل اسلاید است؛ اندازهٔ اسلاید و عنوان_section توسط اسلایدر
 * و صفحه تعیین میشوند تا در صفحهٔ دستهها هم دقیقاً همان کارت دیده شود.
 */
export function ArticleCard({
  slug,
  title,
  coverUrl,
  authorName,
  publishedAt,
  locale,
  readMoreLabel,
  imageSizes =
    "(max-width: 480px) 62vw, (max-width: 640px) 38vw, (max-width: 768px) 34vw, (max-width: 1024px) 25vw, (max-width: 1280px) 20vw, 17vw",
}: ArticleCardProps) {
  const href = `/articles/${encodeURIComponent(slug)}`;
  const date = publishedAt ? formatArticleDate(locale, publishedAt) : "";
  const meta = [authorName, date].filter(Boolean).join(" • ");

  return (
    <article className="group flex h-full overflow-hidden rounded-xl select-none ring-1 ring-border shadow1">
      <Link
        href={href}
        prefetch={false}
        className={cn(
          "relative block aspect-[1/1] md:aspect-2/1 max-w-2/5 shrink-0 overflow-hidden",
          focusRing,
        )}
      >
        <Image
          src={coverUrl}
          alt={title}
          fill
          sizes={imageSizes}
          className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </Link>
      <div className="flex flex-1 flex-col gap-1 xs:gap-2 p-3">
        <h3 className="line-clamp-2 text-xs sm:text-sm font-bold text-foreground">
          <Link
            href={href}
            prefetch={false}
            className={cn("transition-colors hover:text-primary-text", focusRing)}
          >
            {title}
          </Link>
        </h3>
        {meta && <p className="mt-auto text-[11px] text-text-muted">{meta}</p>}
        <Link
          href={href}
          prefetch={false}
          className={cn(
            "inline-flex w-fit items-center gap-1 text-xs font-semibold text-primary-text transition-colors hover:text-primary-hover",
            focusRing,
          )}
        >
          {readMoreLabel}
          <ArrowRight className="size-4 shrink-0 rtl:rotate-180" weight="bold" aria-hidden />
        </Link>
      </div>
    </article>
  );
}
