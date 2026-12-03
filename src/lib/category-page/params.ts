import { z } from "zod";

/**
 * وضعیت فیلترهای صفحهٔ دسته فقط در URL زندگی میکند.
 * سرور همین پارامترها را اعتبارسنجی و مستقیماً به RPC دیتابیس میفرستد؛
 * در نتیجه لینک قابل اشتراک است و کش صفحه با کلید کامل درخواست کار میکند.
 */

export const CATEGORY_PAGE_SIZE = 12;
export const CATEGORY_MAX_PAGE = 500;
export const CATEGORY_SORTS = [
  "newest",
  "price_asc",
  "price_desc",
  "bestsellers",
  "rating",
] as const;

export type CategorySort = (typeof CATEGORY_SORTS)[number];

export interface CategoryFilters {
  brands: string[];
  inStock: boolean;
  /** سنت — مثل قرارداد RPC */
  minPrice: number | null;
  maxPrice: number | null;
  specs: Record<string, string[]>;
}

export interface CategoryListingParams {
  filters: CategoryFilters;
  sort: CategorySort;
  page: number;
}

export type RawCategoryParams = Record<string, string | string[] | undefined>;

const SPEC_PREFIX = "spec.";
const MAX_VALUES_PER_FILTER = 48;

const slugSchema = z
  .string()
  .trim()
  .max(80)
  .regex(/^[a-z0-9-]+$/i);
const pageSchema = z.coerce.number().int().min(1).max(CATEGORY_MAX_PAGE);
const priceSchema = z.coerce.number().int().min(0).max(1_000_000_000);

const firstValue = (value: string | string[] | undefined): string | undefined =>
  Array.isArray(value) ? value[0] : value;

function csvValues(value: string | string[] | undefined): string[] {
  // URL میتواند یک کلید را چندبار تکرار کند؛ هر دو حالت پشتیبانی میشود.
  const raw = Array.isArray(value) ? value.join(",") : value;
  if (!raw) return [];
  return [...new Set(raw.split(",").map((part) => part.trim()).filter(Boolean))].slice(
    0,
    MAX_VALUES_PER_FILTER,
  );
}

function validSlugs(values: string[]): string[] {
  return values.filter((value) => slugSchema.safeParse(value).success);
}

function integerOrNull(value: string | string[] | undefined, schema: z.ZodType<number>): number | null {
  const raw = firstValue(value);
  if (raw == null || raw.trim() === "") return null;
  const parsed = schema.safeParse(raw);
  return parsed.success ? parsed.data : null;
}

function pageOrDefault(value: string | string[] | undefined): number {
  const raw = firstValue(value);
  if (raw == null || raw.trim() === "") return 1;
  const parsed = Number(raw);
  if (!Number.isInteger(parsed) || parsed < 1) return 1;
  return Math.min(parsed, CATEGORY_MAX_PAGE);
}

export function emptyCategoryFilters(): CategoryFilters {
  return {
    brands: [],
    inStock: false,
    minPrice: null,
    maxPrice: null,
    specs: {},
  };
}

export function parseCategoryParams(input: RawCategoryParams): CategoryListingParams {
  const rawStock = firstValue(input.in_stock);
  const rawSort = firstValue(input.sort);
  const sort = CATEGORY_SORTS.find((key) => key === rawSort) ?? "newest";
  const minPrice = integerOrNull(input.min_price, priceSchema);
  const parsedMaxPrice = integerOrNull(input.max_price, priceSchema);
  const maxPrice =
    minPrice != null && parsedMaxPrice != null && parsedMaxPrice < minPrice ? minPrice : parsedMaxPrice;

  const specs: Record<string, string[]> = {};
  for (const [key, value] of Object.entries(input)) {
    if (!key.startsWith(SPEC_PREFIX)) continue;
    const code = key.slice(SPEC_PREFIX.length);
    if (!code || code.length > 80) continue;
    const values = csvValues(value);
    if (values.length > 0) specs[code] = values;
  }

  return {
    filters: {
      brands: validSlugs(csvValues(input.brands)),
      inStock: rawStock === "1" || rawStock === "true",
      minPrice,
      maxPrice,
      specs,
    },
    sort,
    page: pageOrDefault(input.page),
  };
}

/** لینک کامل صفحهٔ دسته با تمام پارامترهای وضعیت فعلی. */
export function buildCategoryHref(slug: string, params: CategoryListingParams): string {
  const query = new URLSearchParams();
  const { filters } = params;

  if (filters.brands.length > 0) query.set("brands", filters.brands.join(","));
  if (filters.inStock) query.set("in_stock", "1");
  if (filters.minPrice != null) query.set("min_price", String(filters.minPrice));
  if (filters.maxPrice != null) query.set("max_price", String(filters.maxPrice));
  for (const [code, values] of Object.entries(filters.specs)) {
    if (values.length > 0) query.set(`${SPEC_PREFIX}${code}`, values.join(","));
  }
  if (params.sort !== "newest") query.set("sort", params.sort);
  if (params.page > 1) query.set("page", String(params.page));

  const search = query.toString();
  const path = `/category/${encodeURIComponent(slug)}`;
  return search ? `${path}?${search}` : path;
}

/** هر تغییر فیلتر صفحه را به ۱ برمیگرداند؛ مثل قرارداد سند RPC. */
function resetPage(params: CategoryListingParams): CategoryListingParams {
  return { ...params, page: 1 };
}

function toggleValue(values: string[], value: string): string[] {
  return values.includes(value) ? values.filter((item) => item !== value) : [...values, value];
}

export function withBrand(params: CategoryListingParams, slug: string): CategoryListingParams {
  return resetPage({
    ...params,
    filters: { ...params.filters, brands: toggleValue(params.filters.brands, slug) },
  });
}

export function withSpec(
  params: CategoryListingParams,
  code: string,
  value: string,
): CategoryListingParams {
  const specs = { ...params.filters.specs };
  const next = toggleValue(specs[code] ?? [], value);
  if (next.length > 0) specs[code] = next;
  else delete specs[code];
  return resetPage({ ...params, filters: { ...params.filters, specs } });
}

export function withStock(params: CategoryListingParams, inStock: boolean): CategoryListingParams {
  return resetPage({ ...params, filters: { ...params.filters, inStock } });
}

export function withPrice(
  params: CategoryListingParams,
  minPrice: number | null,
  maxPrice: number | null,
): CategoryListingParams {
  return resetPage({ ...params, filters: { ...params.filters, minPrice, maxPrice } });
}

export function withSort(params: CategoryListingParams, sort: CategorySort): CategoryListingParams {
  return resetPage({ ...params, sort });
}

export function withPage(params: CategoryListingParams, page: number): CategoryListingParams {
  const parsed = pageSchema.safeParse(page);
  return { ...params, page: parsed.success ? parsed.data : 1 };
}

export function clearCategoryFilters(params: CategoryListingParams): CategoryListingParams {
  return resetPage({ ...params, filters: emptyCategoryFilters() });
}

export function activeFilterCount(filters: CategoryFilters): number {
  return (
    filters.brands.length +
    Object.values(filters.specs).reduce((total, values) => total + values.length, 0) +
    (filters.inStock ? 1 : 0) +
    (filters.minPrice != null || filters.maxPrice != null ? 1 : 0)
  );
}

export function getCategoryTotalPages(total: number, pageSize = CATEGORY_PAGE_SIZE): number {
  return Math.max(1, Math.ceil(Math.max(0, total) / pageSize));
}
