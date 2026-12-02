import Image from "next/image";
import { CaretRight } from "@phosphor-icons/react/dist/ssr";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { CategoryNode } from "@/lib/category-tree";

/**
 * پردهٔ تیره فقط برای موبایل: در عرضهای کوچک تصویر زیاد برش میخورد و متن سفید
 * روی آن کمتر خوانا است. در LTR از چپ و در RTL از راست شروع میشود.
 * از md به بعد پردهای نیست و خود تصویر (که در RTL آینه میشود) پشت متن است.
 */
const scrim = "bg-[linear-gradient(to_right,rgba(10,9,8,0.88)_0%,rgba(10,9,8,0.66)_34%,rgba(10,9,8,0.24)_66%,rgba(10,9,8,0)_85%)] rtl:bg-[linear-gradient(to_left,rgba(10,9,8,0.88)_0%,rgba(10,9,8,0.66)_34%,rgba(10,9,8,0.24)_66%,rgba(10,9,8,0)_85%)]";

const focusRing = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background";

/** تعداد کل دستهها، شامل زیردستهها در هر عمق. */
function countCategories(nodes: CategoryNode[]): number {
  return nodes.reduce((total, node) => total + 1 + countCategories(node.children), 0);
}

/**
 * هیروی صفحهٔ فهرست دستهبندیها: تصویر تمامعرض، متن و مسیر ناوبری روی تصویر.
 * متنها همگی از ترجمه میآیند و شمارش دستهها از همان درختی میآید که صفحه یکبار
 * بارگذاری کرده و در اختیار سکشنهای بعدی هم میگذارد.
 */
export async function CategoriesHero({ dir, tree }: { dir: "rtl" | "ltr"; tree: CategoryNode[] }) {
  const t = await getTranslations("category");
  const count = countCategories(tree);

  return (
    <section dir={dir} aria-labelledby="categories-hero-title" className="relative isolate flex min-h-[22rem] w-full overflow-hidden bg-surface sm:min-h-[24rem] lg:min-h-[27rem]">
      <Image src="/heroImages/category-hero.png" alt="" fill priority sizes="100vw" className="object-cover object-center rtl:scale-x-[-1]" />
      <div aria-hidden className={`absolute inset-0 md:hidden ${scrim}`} />

      <div className="relative z-10 mx-auto flex w-full max-w-[90rem] flex-1 flex-col px-5 pb-9 pt-6 xs:px-6 md:px-10 md:pb-12 md:pt-8 lg:px-14">
        <nav aria-label={t("breadcrumb")}>
          <ol className="flex flex-wrap items-start gap-1.5 text-xs text-white sm:text-sm md:text-foreground">
            <li>
              <Link href="/" className={`inline-flex items-center gap-1.5 rounded transition-colors hover:text-primary  ${focusRing}`}>
                {/* <House className="size-4 shrink-0" weight="fill" aria-hidden /> */}
                <svg xmlns="http://www.w3.org/2000/svg" width="1.2em" height="1.2em" viewBox="0 0 1024 1024">
                  <path fill="currentColor" d="M946.5 505L560.1 118.8l-25.9-25.9a31.5 31.5 0 0 0-44.4 0L77.5 505a63.9 63.9 0 0 0-18.8 46c.4 35.2 29.7 63.3 64.9 63.3h42.5V940h691.8V614.3h43.4c17.1 0 33.2-6.7 45.3-18.8a63.6 63.6 0 0 0 18.7-45.3c0-17-6.7-33.1-18.8-45.2M568 868H456V664h112zm217.9-325.7V868H632V640c0-22.1-17.9-40-40-40H432c-22.1 0-40 17.9-40 40v228H238.1V542.3h-96l370-369.7l23.1 23.1L882 542.3z"></path>
                </svg>
                {t("home")}
              </Link>
            </li>
            <li aria-hidden className="self-center">
              <CaretRight className="size-4 shrink-0 rtl:rotate-180" />
            </li>
            <li aria-current="page" className="font-semibold text-white md:text-foreground">
              {t("categories")}
            </li>
          </ol>
        </nav>

        <div className="flex flex-1 items-center">
          <div className="max-w-[34rem]">
            <h1 id="categories-hero-title" className="text-balance text-[1.75rem] font-black leading-[1.15] tracking-tight text-white xs:text-[2rem] sm:text-4xl md:text-foreground lg:text-[2.75rem]">
              {t("hero.title")}
            </h1>
            <p className="mt-3 max-w-[30rem] text-sm leading-6 text-white/85 sm:mt-4 sm:text-base sm:leading-7 md:text-text-secondary">{t("hero.subtitle")}</p>
            <span className="mt-5 inline-flex w-fit items-center gap-2 rounded-full text-xs font-semibold text-white  sm:text-sm  md:text-foreground ">
              {/* <SquaresFour className="size-4 shrink-0  md:text-primary-text" weight="fill" aria-hidden /> */}
              <svg className="text-primary" xmlns="http://www.w3.org/2000/svg" width={24} height={24} viewBox="0 0 24 24">
                <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}>
                  <circle cx={17} cy={7} r={3}></circle>
                  <circle cx={7} cy={17} r={3}></circle>
                  <path d="M14 14h6v5a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1zM4 4h6v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z"></path>
                </g>
              </svg>
              {t("hero.count", { count })}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
