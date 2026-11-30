"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { applyCatalog } from "@/lib/catalog";
import type { Product } from "@/lib/products";
import type { Catalog } from "@/lib/shopify";

/**
 * Hands the Shopify catalogue, fetched once on the server in the root layout,
 * to every client component — the cart, quick-add buttons, the jar explorer.
 */
const CatalogContext = createContext<Product[] | null>(null);

export function CatalogProvider({ catalog, children }: { catalog: Catalog; children: ReactNode }) {
  const live = useMemo(() => applyCatalog(catalog), [catalog]);
  return <CatalogContext.Provider value={live}>{children}</CatalogContext.Provider>;
}

/** Every jar, with Shopify's live price, photo and stock applied. */
export function useLiveProducts(): Product[] {
  const ctx = useContext(CatalogContext);
  if (!ctx) throw new Error("useLiveProducts must be used inside <CatalogProvider>");
  return ctx;
}

/** One jar, live. Falls back to the product passed in if it is not in the catalogue. */
export function useLiveProduct(product: Product): Product {
  return useLiveProducts().find((p) => p.slug === product.slug) ?? product;
}
