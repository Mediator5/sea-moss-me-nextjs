import { NextResponse } from "next/server";
import { cartStillOpen, shopifyConfigured } from "@/lib/shopify";

export const runtime = "nodejs";

/** Whether a Shopify cart is still open, i.e. its order has not been placed. */
export async function POST(req: Request) {
  if (!shopifyConfigured()) return NextResponse.json({ open: true });

  let id: unknown;
  try {
    ({ id } = await req.json());
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  if (typeof id !== "string" || !id.startsWith("gid://shopify/Cart/")) {
    return NextResponse.json({ error: "Invalid cart id." }, { status: 400 });
  }

  try {
    return NextResponse.json({ open: await cartStillOpen(id) });
  } catch (err) {
    console.error("[shopify cart-status]", err);
    // Unknown is not the same as "ordered" — never empty a cart on an error.
    return NextResponse.json({ open: true });
  }
}
