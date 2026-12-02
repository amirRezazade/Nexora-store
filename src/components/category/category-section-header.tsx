/**
 * سربرگ سادهٔ بخش‌های صفحهٔ دسته‌بندی (ویژه و همهٔ دسته‌ها).
 * عنوان و زیرعنوان از ترجمه می‌آیند و شناسهٔ عنوان برای aria-labelledby استفاده می‌شود.
 */
export function CategorySectionHeader({
  id,
  title,
  subtitle,
}: {
  id: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="mb-4 sm:mb-5">
      <h2
        id={id}
        className="relative text-lg font-bold tracking-tight text-foreground before:absolute before:top-1/2 before:-start-2.5 before:block before:h-[15px] before:w-1 before:-translate-y-1/2 before:rounded-sm before:bg-primary xs:before:-start-3 sm:text-xl"
      >
        {title}
      </h2>
      {subtitle && (
        <p className="mt-1 text-xs leading-5 text-text-muted sm:text-sm">
          {subtitle}
        </p>
      )}
    </div>
  );
}
