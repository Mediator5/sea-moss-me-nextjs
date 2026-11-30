/**
 * Shopify Storefront API — server side only.
 *
 * Shopify is the source of truth for three things: price, product photo and
 * whether a jar is in stock. Everything else about a product (name, copy,
 * colours, ingredients) stays in src/lib/products.ts, so the site's design and
 * writing never depend on what is typed into the Shopify admin.
 *
 * Products are matched by handle: the Shopify product handle must equal the
 * product slug in products.ts (alkaline-me, beets-and-berry-me, …). Each jar
 * has one size, so the product's first variant is the 8 oz jar.
 *
 * If Shopify is not configured or cannot be reached, getCatalog() returns an
 * empty catalogue and the site falls back to the prices and photos in
 * products.ts — a Shopify outage degrades to "as before", never to a blank
 * shop. Checkout, though, genuinely needs Shopify and says so.
 */

const API_VERSION = "2026-10";

const domain = process.env.SHOPIFY_STORE_DOMAIN?.replace(/^https?:\/\//, "").replace(/\/$/, "");
const token = process.env.SHOPIFY_STOREFRONT_TOKEN;

/** Seconds before a page re-reads prices and stock from Shopify. */
export const CATALOG_REVALIDATE = 60;

export function shopifyConfigured() {
  return Boolean(domain && token);
}

type GraphQLResponse<T> = { data?: T; errors?: { message: string }[] };

async function storefront<T>(
  query: string,
  variables: Record<string, unknown> = {},
  cache: RequestInit & { next?: { revalidate?: number; tags?: string[] } } = { cache: "no-store" },
): Promise<T> {
  if (!shopifyConfigured()) throw new Error("Shopify is not configured.");

  const res = await fetch(`https://${domain}/api/${API_VERSION}/graphql.json`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Shopify-Storefront-Access-Token": token!,
    },
    body: JSON.stringify({ query, variables }),
    ...cache,
  });

  if (!res.ok) throw new Error(`Shopify responded ${res.status}.`);
  const json = (await res.json()) as GraphQLResponse<T>;
  if (json.errors?.length) throw new Error(json.errors.map((e) => e.message).join("; "));
  if (!json.data) throw new Error("Shopify returned no data.");
  return json.data;
}

export type CatalogEntry = {
  /** Shopify variant id of the 8 oz jar — what a checkout line is made of. */
  variantId: string;
  /** Cents. */
  price: number;
  compareAt?: number;
  available: boolean;
  image?: string;
};

/** Keyed by product handle (= slug in products.ts). */
export type Catalog = Record<string, CatalogEntry>;

const toCents = (amount: string) => Math.round(parseFloat(amount) * 100);

const CATALOG_QUERY = /* GraphQL */ `
  query Catalog {
    products(first: 50) {
      nodes {
        handle
        availableForSale
        featuredImage { url }
        variants(first: 1) {
          nodes {
            id
            availableForSale
            price { amount }
            compareAtPrice { amount }
          }
        }
      }
    }
  }
`;

type CatalogData = {
  products: {
    nodes: {
      handle: string;
      availableForSale: boolean;
      featuredImage: { url: string } | null;
      variants: {
        nodes: {
          id: string;
          availableForSale: boolean;
          price: { amount: string };
          compareAtPrice: { amount: string } | null;
        }[];
      };
    }[];
  };
};

/**
 * Prices, photos and stock for every jar. Cached for CATALOG_REVALIDATE
 * seconds so a busy page does not call Shopify on every visit, and so a price
 * or stock change in the admin shows on the site within a minute.
 */
export async function getCatalog(
  options: { fresh?: boolean } = {},
): Promise<Catalog> {
  if (!shopifyConfigured()) return {};
  try {
    const data = await storefront<CatalogData>(
      CATALOG_QUERY,
      {},
      options.fresh
        ? { cache: "no-store" }
        : { next: { revalidate: CATALOG_REVALIDATE, tags: ["shopify-catalog"] } },
    );
    const catalog: Catalog = {};
    for (const p of data.products.nodes) {
      const v = p.variants.nodes[0];
      if (!v) continue;
      catalog[p.handle] = {
        variantId: v.id,
        price: toCents(v.price.amount),
        compareAt: v.compareAtPrice ? toCents(v.compareAtPrice.amount) : undefined,
        available: p.availableForSale && v.availableForSale,
        image: p.featuredImage?.url,
      };
    }
    return catalog;
  } catch (err) {
    console.error("[shopify] catalogue unavailable, using built-in prices:", err);
    return {};
  }
}

const CART_CREATE = /* GraphQL */ `
  mutation CartCreate($lines: [CartLineInput!]!) {
    cartCreate(input: { lines: $lines }) {
      cart { id checkoutUrl }
      userErrors { message }
      warnings { message }
    }
  }
`;

type CartCreateData = {
  cartCreate: {
    cart: { id: string; checkoutUrl: string } | null;
    userErrors: { message: string }[];
    warnings: { message: string }[];
  };
};

/** Creates a Shopify cart and returns the URL of its hosted checkout. */
export async function createCheckout(lines: { variantId: string; quantity: number }[]) {
  const data = await storefront<CartCreateData>(CART_CREATE, {
    lines: lines.map((l) => ({ merchandiseId: l.variantId, quantity: l.quantity })),
  });
  const { cart, userErrors, warnings } = data.cartCreate;
  if (userErrors.length) throw new Error(userErrors.map((e) => e.message).join("; "));
  if (!cart) throw new Error("Shopify did not create a cart.");
  if (warnings.length) console.warn("[shopify] cart warnings:", warnings);
  return cart;
}

const CART_STATUS = /* GraphQL */ `
  query CartStatus($id: ID!) {
    cart(id: $id) { id }
  }
`;

/**
 * Whether a cart still exists. Shopify retires a cart once it has been checked
 * out, so a cart that has disappeared means the customer placed the order.
 */
export async function cartStillOpen(id: string) {
  const data = await storefront<{ cart: { id: string } | null }>(CART_STATUS, { id });
  return data.cart !== null;
}
