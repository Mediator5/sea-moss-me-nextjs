"use client";

import { useEffect, useId, useState } from "react";
import { formatPrice } from "@/lib/cart";
import { checkZip, LOCAL_FEE, LOCAL_FREE_OVER, ZIP_STORAGE_KEY, type DeliveryResult } from "@/lib/delivery";
import { Truck } from "./icons";

function readZip(): string {
  try {
    return window.localStorage.getItem(ZIP_STORAGE_KEY) ?? "";
  } catch {
    return "";
  }
}

function saveZip(zip: string) {
  try {
    window.localStorage.setItem(ZIP_STORAGE_KEY, zip);
  } catch {
    /* storage can be unavailable (private mode); the checker still works */
  }
}

/** "Do you deliver to me?" — ZIP code in, local delivery or shipping out. */
export function DeliveryChecker({ className = "" }: { className?: string }) {
  const id = useId();
  const [value, setValue] = useState("");
  const [result, setResult] = useState<DeliveryResult | null>(null);

  // A returning visitor sees their answer again without retyping.
  useEffect(() => {
    const saved = readZip();
    if (saved) {
      setValue(saved);
      setResult(checkZip(saved));
    }
  }, []);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const r = checkZip(value);
    setResult(r);
    if (r.kind !== "invalid") saveZip(r.zip);
  }

  return (
    <section
      aria-labelledby={`${id}-title`}
      className={`rounded-2xl border border-sand-300 bg-white/85 p-5 text-abyss-900 ${className}`}
    >
      <h2 id={`${id}-title`} className="flex items-center gap-2 font-display text-lg">
        <Truck className="size-5 text-flame-600" />
        Check delivery to your ZIP code
      </h2>

      <form onSubmit={onSubmit} className="mt-3 flex gap-2" noValidate>
        <label htmlFor={`${id}-zip`} className="sr-only">
          ZIP code
        </label>
        <input
          id={`${id}-zip`}
          name="zip"
          inputMode="numeric"
          autoComplete="postal-code"
          maxLength={10}
          placeholder="e.g. 33324"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          aria-describedby={`${id}-result`}
          className="min-w-0 flex-1 rounded-full border border-sand-300 bg-white px-5 py-3 text-base text-abyss-900 placeholder:text-abyss-900/40 focus:border-flame-500 focus:ring-2 focus:ring-flame-500/30 focus:outline-none"
        />
        <button
          type="submit"
          className="rounded-full bg-flame-550 px-6 py-3 text-sm font-semibold text-white transition hover:bg-flame-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-flame-500"
        >
          Check
        </button>
      </form>

      <div id={`${id}-result`} aria-live="polite" className="text-sm leading-relaxed empty:hidden">
        {result?.kind === "invalid" && (
          <p className="mt-3 font-medium text-flame-600">Please enter a 5-digit US ZIP code.</p>
        )}

        {result?.kind === "local" && (
          <div className="mt-3 rounded-xl bg-reef-500/10 px-4 py-3">
            <p className="font-semibold text-reef-700">
              Good news: we deliver locally to {result.area} ({result.zip}).
            </p>
            <p className="mt-1 text-abyss-900/75">
              Local delivery is {formatPrice(LOCAL_FEE)}, free on orders of {formatPrice(LOCAL_FREE_OVER)} or more.
              Choose “Local delivery” at checkout.
            </p>
          </div>
        )}

        {result?.kind === "ship" && (
          <div className="mt-3 rounded-xl bg-gold-200/50 px-4 py-3">
            <p className="font-semibold">We ship to {result.zip}.</p>
            <p className="mt-1 text-abyss-900/75">
              Your ZIP code is outside our local delivery area, so your order goes by standard shipping. The
              exact rate shows at checkout.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
