import { describe, expect, it } from "vitest";
import {
  CATEGORY_MAX_PAGE,
  activeFilterCount,
  buildCategoryHref,
  clearCategoryFilters,
  getCategoryTotalPages,
  parseCategoryParams,
  withBrand,
  withPage,
  withPrice,
  withSort,
  withSpec,
  withStock,
} from "./params";

describe("parseCategoryParams", () => {
  it("پارامترهای نامعتبر را به پیشفرض امن تبدیل میکند", () => {
    expect(
      parseCategoryParams({
        page: ["999999"],
        sort: ["bogus"],
        min_price: ["abc"],
        min_rating: ["9"],
        brands: ["bad brand!", "dell"],
      }),
    ).toEqual({
      page: CATEGORY_MAX_PAGE,
      sort: "newest",
      filters: {
        brands: ["dell"],
        inStock: false,
        minPrice: null,
        maxPrice: null,
        specs: {},
      },
    });
  });

  it("فیلترها و مشخصات را از URL میخواند", () => {
    const parsed = parseCategoryParams({
      brands: "dell,hp",
      in_stock: "1",
      min_price: "50000",
      max_price: "150000",
      min_rating: "4",
      "spec.ram": "16,32",
      "spec.storage": "512",
      page: "3",
      sort: "price_asc",
    });
    expect(parsed.filters).toEqual({
      brands: ["dell", "hp"],
      inStock: true,
      minPrice: 50000,
      maxPrice: 150000,
      specs: { ram: ["16", "32"], storage: ["512"] },
    });
    expect(parsed.sort).toBe("price_asc");
    expect(parsed.page).toBe(3);
  });

  it("حداقل قیمت را از حداکثر بزرگتر نمیشپرد", () => {
    const parsed = parseCategoryParams({ min_price: "900", max_price: "100" });
    expect(parsed.filters.maxPrice).toBe(900);
  });
});

describe("buildCategoryHref", () => {
  it("برای وضعیت پیشفرض فقط مسیر دسته را برمیگرداند", () => {
    const params = parseCategoryParams({});
    expect(buildCategoryHref("laptops", params)).toBe("/category/laptops");
  });

  it("تمام فیلترها و صفحه را در لینک نگه میدارد", () => {
    let params = parseCategoryParams({});
    params = withBrand(params, "dell");
    params = withSpec(params, "ram", "16");
    params = withStock(params, true);
    params = withPrice(params, 50000, null);
    params = withSort(params, "price_desc");
    params = withPage(params, 2);

    const href = buildCategoryHref("laptops", params);
    expect(href).toContain("/category/laptops?");
    for (const part of [
      "brands=dell",
      "in_stock=1",
      "min_price=50000",
      "spec.ram=16",
      "sort=price_desc",
      "page=2",
    ]) {
      expect(href).toContain(part);
    }
    expect(parseCategoryParams(Object.fromEntries(new URLSearchParams(href.split("?")[1])))).toEqual(params);
  });
});

describe("تغییر فیلترها", () => {
  it("انتخاب دوباره یک گزینه آنرا حذف میکند", () => {
    const params = parseCategoryParams({});
    expect(withBrand(params, "dell").filters.brands).toEqual(["dell"]);
    expect(withBrand(withBrand(params, "dell"), "dell").filters.brands).toEqual([]);
    expect(withSpec(withSpec(params, "ram", "16"), "ram", "16").filters.specs).toEqual({});
  });

  it("با هر تغییری صفحه به ۱ برمیگردد", () => {
    const params = withPage(parseCategoryParams({}), 4);
    expect(withBrand(params, "dell").page).toBe(1);
    expect(withSort(params, "rating").page).toBe(1);
    expect(withPrice(params, null, null).page).toBe(1);
    expect(withStock(params, true).page).toBe(1);
  });

  it("پاک کردن فیلترها فقط مرتبسازی و صفحه را نگه میدارد", () => {
    const params = withSort(withBrand(parseCategoryParams({}), "dell"), "rating");
    const cleared = clearCategoryFilters(params);
    expect(activeFilterCount(cleared.filters)).toBe(0);
    expect(cleared.sort).toBe("rating");
  });

  it("تعداد صفحات را حساب میکند", () => {
    expect(getCategoryTotalPages(0)).toBe(1);
    expect(getCategoryTotalPages(24)).toBe(2);
    expect(getCategoryTotalPages(25, 12)).toBe(3);
  });
});
