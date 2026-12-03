import Image from "next/image";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * پردهٔ تیره فقط برای موبایل: در عرض‌های کوچک تصویر زیاد برش می‌خورد و متن سفید
 * روی آن کمتر خوانا است. در LTR از چپ و در RTL از راست شروع می‌شود.
 * از md به بعد پرده‌ای نیست و خود تصویر (که در RTL آینه می‌شود) پشت متن است.
 */
const scrim =
  "bg-[linear-gradient(to_right,rgba(10,9,8,0.88)_0%,rgba(10,9,8,0.66)_34%,rgba(10,9,8,0.24)_66%,rgba(10,9,8,0)_85%)] rtl:bg-[linear-gradient(to_left,rgba(10,9,8,0.88)_0%,rgba(10,9,8,0.66)_34%,rgba(10,9,8,0.24)_66%,rgba(10,9,8,0)_85%)]";

export interface PageHeroProps {
  /** شناسهٔ h1 تا بخش‌های بعدی بتوانند با aria-labelledby به آن ارجاع دهند. */
  titleId: string;
  imageSrc: string;
  /** تصویر پس‌زمینه معمولاً تزئینی است؛ در آن حالت رشتهٔ خالی بدهید. */
  imageAlt?: string;
  title: string;
  subtitle?: string;
  /** اسلات مسیر ناوبری؛ معمولاً یک <Breadcrumb />. */
  breadcrumb?: ReactNode;
  /** محتوای اضافه زیر زیرعنوان، مثل نشان تعداد یا دکمه‌ها. */
  meta?: ReactNode;
  dir?: "rtl" | "ltr";
  /** تصویر LCP است، پس پیش‌فرض priority روشن است. */
  priority?: boolean;
  /** آینه‌کردن تصویر در RTL؛ برای تصاویری که سوژه‌شان جهت دارد. */
  mirrorImage?: boolean;
  /** برای تغییر ارتفاع یا حاشیه‌های خاص صفحه. */
  className?: string;
}

/**
 * هیروی مشترک صفحات: تصویر تمام‌عرض، مسیر ناوبری و عنوان/زیرعنوان روی تصویر.
 * هیچ متن یا ترجمه‌ای داخلش نیست؛ همه‌چیز از بیرون می‌آید تا در هر صفحه با
 * محتوای همان صفحه استفاده شود.
 */
export function PageHero({
  titleId,
  imageSrc,
  imageAlt = "",
  title,
  subtitle,
  breadcrumb,
  meta,
  dir,
  priority = true,
  mirrorImage = true,
  className,
}: PageHeroProps) {
  return (
    <section
      dir={dir}
      aria-labelledby={titleId}
      className={cn(
        "relative isolate flex min-h-[22rem] w-full overflow-hidden bg-surface sm:min-h-[24rem] lg:min-h-[27rem]",
        className,
      )}
    >
      <Image
        src={imageSrc}
        alt={imageAlt}
        fill
        priority={priority}
        sizes="100vw"
        className={cn(
          "object-cover object-center",
          mirrorImage && "rtl:scale-x-[-1]",
        )}
      />
      <div aria-hidden className={cn("absolute inset-0 md:hidden", scrim)} />

      <div className="relative z-10 mx-auto flex w-full max-w-[90rem] flex-1 flex-col px-5 pb-9 pt-6 xs:px-6 md:px-10 md:pb-12 md:pt-8 lg:px-14">
        {breadcrumb}

        <div className="flex flex-1 items-center">
          <div className="max-w-[34rem]">
            <h1
              id={titleId}
              className="text-balance text-[1.75rem] font-black leading-[1.15] tracking-tight text-white xs:text-[2rem] sm:text-4xl md:text-foreground lg:text-[2.75rem]"
            >
              {title}
            </h1>
            {subtitle && (
              <p className="mt-3 max-w-[30rem] text-sm leading-6 text-white/85 sm:mt-4 sm:text-base sm:leading-7 md:text-text-secondary">
                {subtitle}
              </p>
            )}
            {meta}
          </div>
        </div>
      </div>
    </section>
  );
}
