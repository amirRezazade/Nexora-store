import { z } from "zod";
import { CATEGORY_SORTS, type CategorySort } from "@/lib/category-page/params";

/**
 * وضعیت فیلترهای صفحهٔ برند فقط در URL زندگی می‌کند؛ سرور همان پارامترها را
 * اعتبارسنجی و مستقیم به RPC می‌فرستد. فیلترهای این صفحه فقط دسته، موجودی و
 * قیمت‌اند (بدون برند و مشخصات).
 */

export const BRAND_PAGE_SIZE = 12;
export const BRAND_MAX_PAGE = 500;

export interface BrandFilters {
  categories: string[];
  inStock: boolean;
  /** سنت — مثل قرارداد RPC */
  minPrice: number | null;
  maxPrice: number | null;
}

export interface BrandListingParams {
  filters: BrandFilters;
  sort: CategorySort;
  page: number;
}

export type RawBrandParams = Record<string, string | string[] | undefined>;

const MAX_VALUES_PER_FILTER = 48;

const slugSchema = z
  .string()
  .trim()
  .max(80)
  .regex(/^[a-z0-9-]+$/i);
const pageSchema = z.coerce.number().int().min(1).max(BRAND_MAX_PAGE);
const priceSchema = z.coerce.number().int().min(0).max(1_000_000_000);

const firstValue = (value: string | string[] | undefined): string | undefined => (Array.isArray(value) ? value[0] : value);

function csvValues(value: string | string[] | undefined): string[] {
  const raw = Array.isArray(value) ? value.join(",") : value;
  if (!raw) return [];
  return [...new Set(raw.split(",").map((part) => part.trim()).filter(Boolean))].slice(0, MAX_VALUES_PER_FILTER);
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
  return Math.min(parsed, BRAND_MAX_PAGE);
}

export function emptyBrandFilters(): BrandFilters {
  return { categories: [], inStock: false, minPrice: null, maxPrice: null };
}

export function parseBrandParams(input: RawBrandParams): BrandListingParams {
  const rawSort = firstValue(input.sort);
  const sort = CATEGORY_SORTS.find((key) => key === rawSort) ?? "newest";
  const minPrice = integerOrNull(input.min_price, priceSchema);
  const parsedMaxPrice = integerOrNull(input.max_price, priceSchema);
  const maxPrice = minPrice != null && parsedMaxPrice != null && parsedMaxPrice < minPrice ? minPrice : parsedMaxPrice;

  return {
    filters: {
      categories: validSlugs(csvValues(input.categories)),
      inStock: firstValue(input.in_stock) === "1" || firstValue(input.in_stock) === "true",
      minPrice,
      maxPrice,
    },
    sort,
    page: pageOrDefault(input.page),
  };
}

/** لینک کامل صفحهٔ برند با تمام پارامترهای وضعیت فعلی. */
export function buildBrandHref(slug: string, params: BrandListingParams): string {
  const query = new URLSearchParams();
  const { filters } = params;

  if (filters.categories.length > 0) query.set("categories", filters.categories.join(","));
  if (filters.inStock) query.set("in_stock", "1");
  if (filters.minPrice != null) query.set("min_price", String(filters.minPrice));
  if (filters.maxPrice != null) query.set("max_price", String(filters.maxPrice));
  if (params.sort !== "newest") query.set("sort", params.sort);
  if (params.page > 1) query.set("page", String(params.page));

  const search = query.toString();
  const path = `/brands/${encodeURIComponent(slug)}`;
  return search ? `${path}?${search}` : path;
}

/** هر تغییر فیلتر صفحه را به ۱ برمی‌گرداند. */
function resetPage(params: BrandListingParams): BrandListingParams {
  return { ...params, page: 1 };
}

function toggleValue(values: string[], value: string): string[] {
  return values.includes(value) ? values.filter((item) => item !== value) : [...values, value];
}

export function withCategory(params: BrandListingParams, slug: string): BrandListingParams {
  return resetPage({ ...params, filters: { ...params.filters, categories: toggleValue(params.filters.categories, slug) } });
}

export function withStock(params: BrandListingParams, inStock: boolean): BrandListingParams {
  return resetPage({ ...params, filters: { ...params.filters, inStock } });
}

export function withPrice(params: BrandListingParams, minPrice: number | null, maxPrice: number | null): BrandListingParams {
  return resetPage({ ...params, filters: { ...params.filters, minPrice, maxPrice } });
}

export function withSort(params: BrandListingParams, sort: CategorySort): BrandListingParams {
  return resetPage({ ...params, sort });
}

export function withPage(params: BrandListingParams, page: number): BrandListingParams {
  const parsed = pageSchema.safeParse(page);
  return { ...params, page: parsed.success ? parsed.data : 1 };
}

export function clearBrandFilters(params: BrandListingParams): BrandListingParams {
  return resetPage({ ...params, filters: emptyBrandFilters() });
}

export function activeBrandFilterCount(filters: BrandFilters): number {
  return filters.categories.length + (filters.inStock ? 1 : 0) + (filters.minPrice != null || filters.maxPrice != null ? 1 : 0);
}

export function getBrandTotalPages(total: number, pageSize = BRAND_PAGE_SIZE): number {
  return Math.max(1, Math.ceil(Math.max(0, total) / pageSize));
}
