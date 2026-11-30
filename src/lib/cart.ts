import { DELIVERY, findSize, products, type Product } from "./products";

export type CartLine = {
  sizeId: string;
  qty: number;
};

export type PricedLine = CartLine & {
  name: string;
  slug: string;
  sizeLabel: string;
  unitPrice: number;
  lineTotal: number;
  accent: string;
  flavor: string;
  available: boolean;
};

export type CartTotals = {
  lines: PricedLine[];
  jars: number;
  subtotal: number;
  /** Cents still to spend for free local delivery. 0 once unlocked. */
  toFreeDelivery: number;
  /** True if any line is a jar Shopify says is sold out. */
  hasSoldOut: boolean;
};

export function formatPrice(cents: number, currency = "USD") {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
  }).format(cents / 100);
}

/**
 * Prices the cart for display, from whichever catalogue it is given — the
 * live Shopify one in the browser. Delivery, discounts and tax are not worked
 * out here: Shopify calculates all three at checkout, so the cart shows a
 * subtotal and says the rest comes next.
 */
export function priceCart(lines: CartLine[], list: Product[] = products): CartTotals {
  const priced: PricedLine[] = [];

  for (const line of lines) {
    const match = findSize(line.sizeId, list);
    if (!match) continue;
    const qty = Math.max(1, Math.min(50, Math.floor(line.qty) || 1));
    priced.push({
      sizeId: line.sizeId,
      qty,
      name: match.product.name,
      slug: match.product.slug,
      sizeLabel: match.size.label,
      unitPrice: match.size.price,
      lineTotal: match.size.price * qty,
      accent: match.product.accent,
      flavor: match.product.flavor,
      available: match.product.available !== false,
    });
  }

  const jars = priced.reduce((n, l) => n + l.qty, 0);
  const subtotal = priced.reduce((n, l) => n + l.lineTotal, 0);

  return {
    lines: priced,
    jars,
    subtotal,
    toFreeDelivery: jars === 0 ? 0 : Math.max(0, DELIVERY.freeOver - subtotal),
    hasSoldOut: priced.some((l) => !l.available),
  };
}

/**
 * Delivery and total for the order request form (checkout mode "request"),
 * which has no Shopify checkout to work these out. Mirrors the Shopify rate.
 */
export function estimateOrder(totals: CartTotals) {
  const delivery =
    totals.jars === 0 || totals.subtotal >= DELIVERY.freeOver ? 0 : DELIVERY.fee;
  return { delivery, total: totals.subtotal + delivery };
}
