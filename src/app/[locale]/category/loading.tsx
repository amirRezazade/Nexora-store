import { getTranslations } from "next-intl/server";

/**
 * اسکلت بارگذاری صفحهٔ فهرست دسته‌بندی‌ها.
 * ساختار هیرو، جستجو و شبکهٔ کارت‌ها را تکرار می‌کند تا هنگام خواندن داده از
 * سرور، چیدمان نهایی جابه‌جا نشود. متن بارگذاری برای صفحه‌خوان‌ها ترجمه شده است.
 */
export default async function CategoriesLoading() {
  const t = await getTranslations("category.loading");

  return (
    <div aria-busy="true">
      <p role="status" aria-live="polite" className="sr-only">
        {t("title")}
      </p>

      {/* اسکلت هیرو */}
      <section className="relative flex min-h-[22rem] w-full items-center overflow-hidden bg-surface sm:min-h-[24rem] lg:min-h-[27rem]">
        <div className="mx-auto w-full max-w-[90rem] px-5 py-8 xs:px-6 md:px-10 lg:px-14">
          <div className="h-3 w-36 animate-pulse rounded-full bg-surface-secondary" />
          <div className="mt-10 max-w-[34rem]">
            <div className="h-9 w-3/4 animate-pulse rounded-lg bg-surface-secondary sm:h-11" />
            <div className="mt-4 h-4 w-11/12 animate-pulse rounded bg-surface-secondary" />
            <div className="mt-2 h-4 w-2/3 animate-pulse rounded bg-surface-secondary" />
            <div className="mt-5 h-5 w-28 animate-pulse rounded-full bg-surface-secondary" />
          </div>
        </div>
      </section>

      {/* اسکلت جستجو */}
      <section className="bg-background">
        <div className="mx-auto max-w-[90rem] px-3 py-10 xs:px-4 sm:px-6 sm:py-14">
          <div className="mx-auto h-10 w-full max-w-2xl animate-pulse rounded-full bg-surface-secondary shadow-sm sm:h-12" />
        </div>
      </section>

      {/* اسکلت شبکهٔ کارت‌ها */}
      <section className="bg-background">
        <div className="mx-auto max-w-[90rem] px-3 pb-12 xs:px-4 sm:px-6 sm:pb-16">
          <div className="mb-4 sm:mb-5">
            <div className="h-5 w-48 animate-pulse rounded bg-surface-secondary sm:h-6" />
            <div className="mt-2 h-3 w-64 max-w-full animate-pulse rounded bg-surface-secondary" />
          </div>

          <div className="grid grid-cols-1 gap-3 xs:grid-cols-2 sm:gap-4 lg:grid-cols-3">
            {Array.from({ length: 6 }, (_, index) => (
              <div
                key={index}
                className="flex aspect-[3/2] flex-col overflow-hidden rounded-2xl border border-border bg-surface"
              >
                <div className="flex-1 animate-pulse bg-surface-secondary" />
                <div className="flex shrink-0 items-center justify-between gap-3 border-t border-border/70 px-3 py-2.5 sm:px-4 sm:py-3">
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="h-3.5 w-28 animate-pulse rounded bg-surface-secondary" />
                    <div className="h-3 w-20 animate-pulse rounded bg-surface-secondary" />
                  </div>
                  <div className="size-7 shrink-0 animate-pulse rounded-full bg-surface-secondary sm:size-8" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
