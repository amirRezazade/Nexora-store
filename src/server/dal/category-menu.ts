import { cacheLife, cacheTag } from "next/cache";
import { buildCategoryImageUrl } from "@/lib/categories/paths";
import { env } from "@/lib/env";
import { discountPercent } from "@/lib/money";
import { getCategoryTreeResult } from "./categories";
import { listMenuProducts, type MenuProduct } from "./products";

const MAX_ROOTS = 8;
const MAX_SUBCATEGORIES = 4;
const MAX_PRODUCTS_PER_SUBCATEGORY = 4;

export interface CategoryMenuSubcategory {
  id: string;
  slug: string;
  name: string;
  nameFa: string | null;
  products: MenuProduct[];
}

export interface CategoryMenuCategory {
  id: string;
  slug: string;
  name: string;
  nameFa: string | null;
  imageUrl: string | null;
  children: CategoryMenuSubcategory[];
}

interface CategoryMenuPayload {
  categories: CategoryMenuCategory[];
  topDeal: MenuProduct | null;
}

export interface CategoryMenuData extends CategoryMenuPayload {
  status: "ok" | "error";
}

/** فقط نتایج موفق کش میشوند؛ خطا بیرون پرتاب میشود تا دوباره تلاش شود. */
async function loadCategoryMenuData(): Promise<CategoryMenuPayload> {
  "use cache";
  cacheTag("categories");
  cacheTag("products");
  cacheLife("storefront");

  const [treeResult, productsResult] = await Promise.all([
    getCategoryTreeResult(),
    listMenuProducts(),
  ]);

  if (treeResult.status === "error" || productsResult.status === "error") {
    throw new Error("Failed to load category menu data");
  }

  const productsByCategory = new Map<string, MenuProduct[]>();
  for (const product of productsResult.products) {
    if (!product.categoryId) continue;
    const list = productsByCategory.get(product.categoryId) ?? [];
    if (list.length < MAX_PRODUCTS_PER_SUBCATEGORY) {
      list.push(product);
      productsByCategory.set(product.categoryId, list);
    }
  }

  const topDeal = productsResult.products.reduce<MenuProduct | null>(
    (best, product) => {
      if (product.compareAtPrice == null) return best;
      if (best?.compareAtPrice == null) return product;
      return discountPercent(product.compareAtPrice, product.price) >
        discountPercent(best.compareAtPrice, best.price)
        ? product
        : best;
    },
    null,
  );

  const categories = treeResult.tree.slice(0, MAX_ROOTS).map((node) => ({
    id: node.id,
    slug: node.slug,
    name: node.name,
    nameFa: node.name_fa,
    imageUrl: buildCategoryImageUrl(env.NEXT_PUBLIC_SUPABASE_URL, node.image_path),
    children: node.children.slice(0, MAX_SUBCATEGORIES).map((child) => ({
      id: child.id,
      slug: child.slug,
      name: child.name,
      nameFa: child.name_fa,
      products: productsByCategory.get(child.id) ?? [],
    })),
  }));

  return { categories, topDeal };
}

export async function getCategoryMenuData(): Promise<CategoryMenuData> {
  try {
    return { ...(await loadCategoryMenuData()), status: "ok" };
  } catch {
    return { categories: [], topDeal: null, status: "error" };
  }
}
