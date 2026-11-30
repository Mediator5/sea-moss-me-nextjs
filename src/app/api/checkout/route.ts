import { NextResponse } from "next/server";

/**
 * Retired. Card payments now go through Shopify checkout — see
 * src/app/api/shopify/checkout/route.ts and src/lib/shopify.ts.
 *
 * This used to create a Stripe Checkout session with the site's own bundle
 * discount and delivery fee. Those rules now live in Shopify, so the route is
 * kept only to answer anything still calling it, rather than charging with
 * out-of-date prices.
 */
export async function POST() {
  return NextResponse.json(
    { error: "Checkout has moved. Please refresh the page and try again." },
    { status: 410 },
  );
}
