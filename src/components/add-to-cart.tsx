"use client";

import { useState } from "react";
import { useCart } from "./cart-provider";
import { Bag, Check, Minus, Plus } from "./icons";
import { useLiveProduct } from "./catalog-provider";
import { formatPrice } from "@/lib/cart";
import { isAvailable } from "@/lib/catalog";
import { DELIVERY, type Product } from "@/lib/products";

function SoldOutButton({ className = "" }: { className?: string }) {
  return (
    <button type="button" disabled className={`btn btn-primary cursor-not-allowed opacity-55 ${className}`}>
      Sold out
    </button>
  );
}

export function QuickAdd({ product: base, className = "" }: { product: Product; className?: string }) {
  const product = useLiveProduct(base);
  const { add } = useCart();
  const [added, setAdded] = useState(false);
  const defaultSize = product.sizes[product.sizes.length - 1];

  if (!isAvailable(product)) return <SoldOutButton className={className} />;

  return (
    <button
      type="button"
      onClick={() => {
        add(defaultSize.id, 1);
        setAdded(true);
        setTimeout(() => setAdded(false), 1600);
      }}
      className={`btn btn-primary ${className}`}
    >
      {added ? (
        <>
          <Check className="size-4" /> Added
        </>
      ) : (
        <>
          <Bag className="size-4" /> Add {defaultSize.label}
        </>
      )}
    </button>
  );
}

export function ProductPurchasePanel({ product: base }: { product: Product }) {
  const product = useLiveProduct(base);
  const available = isAvailable(product);
  const { add } = useCart();
  const [sizeId, setSizeId] = useState(product.sizes[product.sizes.length - 1].id);
  const [qty, setQty] = useState(1);
  const size = product.sizes.find((s) => s.id === sizeId) ?? product.sizes[0];

  return (
    <div className="card p-6 sm:p-7">
      {product.sizes.length === 1 ? (
        <div className="flex items-end justify-between gap-4 border-b border-flame-100 pb-5">
          <div>
            <p className="eyebrow text-abyss-800/60">One size, made fresh</p>
            <p className="mt-2 text-sm font-semibold">{size.label}</p>
            <p className="mt-0.5 text-xs text-abyss-800/60">{size.servings}</p>
          </div>
          <p className="font-display text-4xl leading-none">{formatPrice(size.price)}</p>
        </div>
      ) : (
      <fieldset>
        <legend className="eyebrow text-abyss-800/60">Choose your size</legend>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {product.sizes.map((s) => {
            const active = s.id === sizeId;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setSizeId(s.id)}
                aria-pressed={active}
                className={`rounded-md border p-4 text-left transition ${
                  active
                    ? "border-reef-500 bg-reef-100/60 shadow-sm"
                    : "border-flame-100 bg-white hover:border-flame-400/50"
                }`}
              >
                <span className="block text-sm font-semibold">{s.label}</span>
                <span className="mt-1 block text-xs text-abyss-800/60">{s.servings}</span>
                <span className="mt-2 flex items-baseline gap-2">
                  <span className="font-display text-xl">{formatPrice(s.price)}</span>
                  {s.compareAt && s.compareAt > s.price && (
                    <span className="text-xs text-abyss-800/40 line-through">
                      {formatPrice(s.compareAt)}
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </fieldset>
      )}

      <div className="mt-6 flex items-center gap-4">
        <div className="flex items-center gap-2 rounded-full border border-flame-100 bg-white px-2 py-1.5">
          <button
            type="button"
            aria-label="Decrease quantity"
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            className="grid size-8 place-items-center rounded-full transition hover:bg-flame-100"
          >
            <Minus className="size-4" />
          </button>
          <span className="w-6 text-center text-sm font-semibold tabular-nums">{qty}</span>
          <button
            type="button"
            aria-label="Increase quantity"
            onClick={() => setQty((q) => Math.min(20, q + 1))}
            className="grid size-8 place-items-center rounded-full transition hover:bg-flame-100"
          >
            <Plus className="size-4" />
          </button>
        </div>

        {available ? (
          <button type="button" onClick={() => add(size.id, qty)} className="btn btn-primary flex-1">
            <Bag className="size-4" />
            Add to cart · {formatPrice(size.price * qty)}
          </button>
        ) : (
          <SoldOutButton className="flex-1" />
        )}
      </div>

      <p className="mt-4 text-center text-xs text-abyss-800/55">
        {available
          ? `Free local delivery on orders over ${formatPrice(DELIVERY.freeOver)} · Blended fresh, delivered chilled`
          : "This flavour is sold out for now — the next small batch is on its way."}
      </p>
    </div>
  );
}
