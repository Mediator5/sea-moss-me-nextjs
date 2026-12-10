import type { Catalog } from "./shopify";
import { products as baseProducts, type Product } from "./products";

/**
 * Lays Shopify's price, photo and stock over the site's own product data.
 *
 * Pure and dependency-free, so the same merge runs in server components
 * (getLiveProducts) and in the browser (useLiveProducts). A jar missing from
 * the catalogue keeps its built-in price and photo and stays purchasable, so
 * the shop still works if Shopify is not connected yet.
 */
export function applyCatalog(catalog: Catalog, list: Product[] = baseProducts): Product[] {
  return list.map((product) => {
    const entry = catalog[product.slug];
    if (!entry) return product;
    return {
      ...product,
      // Jar photos come from the site (black-lid jars, Dec 2026) until the Shopify
      // product photos are replaced too; switch back to `entry.image ?? product.image` then.
      image: product.image,
      available: entry.available,
      sizes: product.sizes.map((size, i) =>
        i === 0
          ? { ...size, price: entry.price, compareAt: entry.compareAt, variantId: entry.variantId }
          : size,
      ),
    };
  });
}

/** True unless Shopify has said this jar is sold out. */
export const isAvailable = (product: Product) => product.available !== false;
