import { applyCatalog } from "./catalog";
import { getCatalog } from "./shopify";

/** Every jar with Shopify's live price, photo and stock — for server components. */
export async function getLiveProducts() {
  return applyCatalog(await getCatalog());
}

export async function getLiveProduct(slug: string) {
  return (await getLiveProducts()).find((p) => p.slug === slug);
}
