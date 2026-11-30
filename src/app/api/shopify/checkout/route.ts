import { NextResponse } from "next/server";
import type { CartLine } from "@/lib/cart";
import { applyCatalog } from "@/lib/catalog";
import { findSize } from "@/lib/products";
import { createCheckout, getCatalog, shopifyConfigured } from "@/lib/shopify";

export const runtime = "nodejs";

/**
 * Turns the site's cart into a Shopify checkout.
 *
 * The browser sends only *what* is in the cart (sizeId + quantity). Variant
 * ids are looked up here from a fresh read of Shopify, never taken from the
 * browser, and Shopify prices the order itself — so nothing the browser sends
 * can change what anyone is charged.
 */
export async function POST(req: Request) {
  if (!shopifyConfigured()) {
    return NextResponse.json(
      { error: "Checkout isn't available right now. Please contact us to order." },
      { status: 503 },
    );
  }

  let body: { lines?: CartLine[] };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const requested = Array.isArray(body.lines) ? body.lines : [];
  // Fresh, uncached read: stock may have changed since the page was rendered.
  const live = applyCatalog(await getCatalog({ fresh: true }));

  const lines: { variantId: string; quantity: number }[] = [];
  const soldOut: string[] = [];

  for (const line of requested) {
    if (typeof line?.sizeId !== "string") continue;
    const match = findSize(line.sizeId, live);
    if (!match) continue;
    const quantity = Math.max(1, Math.min(50, Math.floor(Number(line.qty)) || 1));
    if (match.product.available === false) {
      soldOut.push(match.product.name);
      continue;
    }
    if (!match.size.variantId) {
      return NextResponse.json(
        { error: `${match.product.name} isn't set up for checkout yet. Please contact us to order.` },
        { status: 503 },
      );
    }
    lines.push({ variantId: match.size.variantId, quantity });
  }

  if (soldOut.length) {
    return NextResponse.json(
      { error: `Sorry — ${soldOut.join(" and ")} just sold out. Remove it from your cart to continue.` },
      { status: 409 },
    );
  }
  if (lines.length === 0) {
    return NextResponse.json({ error: "Your cart is empty." }, { status: 400 });
  }

  try {
    const cart = await createCheckout(lines);
    return NextResponse.json({ url: cart.checkoutUrl, cartId: cart.id });
  } catch (err) {
    console.error("[shopify checkout]", err);
    return NextResponse.json(
      { error: "We couldn't start checkout. Please try again in a moment." },
      { status: 502 },
    );
  }
}
