import { DELIVERY } from "./products";

/**
 * ZIP codes that get local delivery — a copy of the zone set in Shopify
 * (Settings → Shipping and delivery → Local delivery → Shop location,
 * 8300 Cleary Blvd, Plantation, FL 33324). Shopify decides what checkout
 * actually offers, so add or remove a ZIP there first, then here.
 * The fee and free-delivery threshold come from DELIVERY in products.ts.
 */
export const LOCAL_ZIPS: Record<string, string> = {
  "33023": "Hollywood / Miramar",
  "33067": "Coral Springs / Parkland",
  "33076": "Parkland / Coral Springs",
  "33312": "Fort Lauderdale",
  "33313": "Lauderhill",
  "33323": "Sunrise",
  "33324": "Plantation",
  "33326": "Weston",
  "33351": "Sunrise",
};

export type DeliveryResult =
  | { kind: "invalid" }
  | { kind: "local"; zip: string; area: string }
  | { kind: "ship"; zip: string };

export function normalizeZip(input: string): string | null {
  const m = input.trim().match(/^(\d{5})(?:-?\d{4})?$/);
  return m ? m[1] : null;
}

export function checkZip(input: string): DeliveryResult {
  const zip = normalizeZip(input);
  if (!zip || zip === "00000") return { kind: "invalid" };
  const area = LOCAL_ZIPS[zip];
  return area ? { kind: "local", zip, area } : { kind: "ship", zip };
}

export const LOCAL_FEE = DELIVERY.fee;
export const LOCAL_FREE_OVER = DELIVERY.freeOver;

export const ZIP_STORAGE_KEY = "smm-delivery-zip";
