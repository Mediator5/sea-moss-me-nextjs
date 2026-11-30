"use client";

import Link from "next/link";
import { useState } from "react";
import { SHOPIFY_CART_KEY, useCart } from "./cart-provider";
import { ArrowRight } from "./icons";

/**
 * The last step of the cart.
 *
 * Two modes, set by NEXT_PUBLIC_CHECKOUT_MODE:
 *   "shopify"           — hands the cart to Shopify and sends the customer to
 *                         Shopify's checkout, which takes payment and works out
 *                         delivery, discounts and tax.
 *   "request" (default) — the older order request form at /checkout, which
 *                         emails the order and takes no payment.
 */
const MODE = process.env.NEXT_PUBLIC_CHECKOUT_MODE === "shopify" ? "shopify" : "request";

export function CheckoutButton({
  className = "btn btn-primary w-full",
  label,
}: {
  className?: string;
  label?: string;
}) {
  const { lines, totals, closeCart } = useCart();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const text = label ?? (MODE === "shopify" ? "Secure checkout" : "Continue to checkout");
  const blocked = totals.jars === 0 || totals.hasSoldOut;

  if (MODE === "request") {
    return (
      <Link
        href="/checkout"
        onClick={closeCart}
        aria-disabled={blocked}
        className={`${className} ${blocked ? "pointer-events-none opacity-55" : ""}`}
      >
        {text}
        <ArrowRight className="size-4" />
      </Link>
    );
  }

  async function checkout() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/shopify/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lines }),
      });
      const data = (await res.json()) as { url?: string; cartId?: string; error?: string };
      if (res.ok && data.url) {
        try {
          // Lets the site empty this cart once Shopify confirms the order.
          if (data.cartId) window.localStorage.setItem(SHOPIFY_CART_KEY, data.cartId);
        } catch {
          /* ignore */
        }
        window.location.href = data.url;
        return;
      }
      setError(data.error || "We couldn't start checkout. Please try again.");
    } catch {
      setError("Network error — please check your connection and try again.");
    }
    setLoading(false);
  }

  return (
    <div className="w-full">
      <button type="button" onClick={checkout} disabled={loading || blocked} className={className}>
        {loading ? "Opening checkout…" : text}
        {!loading && <ArrowRight className="size-4" />}
      </button>
      {totals.hasSoldOut && !error && (
        <p className="mt-3 text-center text-xs leading-relaxed text-flame-700">
          A jar in your cart has sold out. Remove it to continue.
        </p>
      )}
      {error && (
        <p className="mt-3 text-center text-xs leading-relaxed text-flame-700">{error}</p>
      )}
    </div>
  );
}
