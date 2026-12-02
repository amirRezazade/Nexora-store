/**
 * ساخت درخت دسته‌بندی از ردیف‌های تخت دیتابیس — تابع خالص و تست‌پذیر.
 * ردیف‌ها از PostgREST می‌آیند: { id, slug, name, name_fa, parent_id, description, description_fa }
 */

export interface CategoryRow {
  id: string;
  slug: string;
  name: string;
  name_fa: string | null;
  parent_id: string | null;
  description: string | null;
  description_fa: string | null;
  /** مسیر تصویر داخل باکت Storage؛ اختیاری چون برخی خوانندهها فقط نام میخواهند */
  image_path?: string | null;
}

export interface CategoryNode extends CategoryRow {
  children: CategoryNode[];
}

/**
 * ریشه‌ها را برمی‌گرداند و فرزندان را به‌صورت تودرتو قرار می‌دهد.
 * - ردیف‌های بی‌والد (parent_id خالی) ریشه‌اند
 * - ردیفی که والدش در لیست نیست (یتیم) به‌عنوان ریشه در نظر گرفته می‌شود تا از لیست نیفتد
 * - ترتیب ورودی حفظ می‌شود (مرتب‌سازی بر عهده‌ی کوئری دیتابیس است)
 */
export function buildCategoryTree(rows: CategoryRow[]): CategoryNode[] {
  const nodes = new Map<string, CategoryNode>();
  for (const row of rows) {
    nodes.set(row.id, { ...row, children: [] });
  }

  const roots: CategoryNode[] = [];
  for (const node of nodes.values()) {
    const parent = node.parent_id ? nodes.get(node.parent_id) : undefined;
    if (parent) {
      parent.children.push(node);
    } else {
      roots.push(node);
    }
  }
  return roots;
}

/** نام نمایشی بر اساس locale */
export function categoryName(
  row: Pick<CategoryRow, "name" | "name_fa">,
  locale: string,
): string {
  return locale === "fa" ? (row.name_fa ?? row.name) : row.name;
}

/**
 * مسیر نسبی صفحه‌ی دسته‌بندی.
 * locale را Link/Router خودِ next-intl اضافه می‌کند؛ اسلاگ هم برای امنیت encode می‌شود.
 */
export function categoryHref(slug: string): string {
  return `/category/${encodeURIComponent(slug)}`;
}

/** آیتم ساده‌شدهٔ درخت برای جستجوی سمت کلاینت (بدون توضیح و فرزندان). */
export interface CategorySearchEntry {
  id: string;
  slug: string;
  name: string;
  name_fa: string | null;
  image_path: string | null;
  parent: Pick<CategoryRow, "name" | "name_fa"> | null;
}

/**
 * درخت را به فهرست تخت تبدیل میکند تا جستجو نیازی به پیمایش بازگشتی یا
 * ارسال توضیحات/فرزندان به کلاینت نداشتهباشد. ترتیب درخت حفظ میشود و والد
 * فقط بهعنوان متن کمکی نگه داشته میشود.
 */
export function flattenCategoryTree(
  nodes: CategoryNode[],
  parent: CategorySearchEntry["parent"] = null,
): CategorySearchEntry[] {
  return nodes.flatMap((node) => [
    {
      id: node.id,
      slug: node.slug,
      name: node.name,
      name_fa: node.name_fa,
      image_path: node.image_path ?? null,
      parent,
    },
    ...flattenCategoryTree(node.children, {
      name: node.name,
      name_fa: node.name_fa,
    }),
  ]);
}

/**
 * جمع محصولات هر شاخه را از زیردسته‌ها به بالا می‌آورد.
 * دیتابیس هر محصول را فقط به یک دسته وصل می‌کند؛ بدون این جمع‌بندی، کارت
 * دسته‌های ریشه‌ای که محصولی مستقیم ندارند همیشه صفر نشان می‌داد.
 */
export function rollupCategoryProductCounts(
  nodes: CategoryNode[],
  directCounts: Record<string, number>,
): Record<string, number> {
  const totals: Record<string, number> = {};

  function visit(node: CategoryNode): number {
    const total =
      (directCounts[node.id] ?? 0) +
      node.children.reduce((sum, child) => sum + visit(child), 0);
    totals[node.id] = total;
    return total;
  }

  nodes.forEach(visit);
  return totals;
}
