export const STORE_CURRENCY = "NGN";

export function slugifyStoreItem(value: string) {
  return value
    .normalize("NFKD")
    .toLowerCase()
    .trim()
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100)
    .replace(/-+$/g, "");
}

/** Shown on the store and product pages for bond price-list items. */
export const STORE_DELIVERY_NOTE = "10% discount & free delivery — Cotonou, Lomé";

export function formatStorePrice(amount: number, currency = STORE_CURRENCY) {
  try {
    return new Intl.NumberFormat(currency === "NGN" ? "en-NG" : "en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toLocaleString("en-NG", { maximumFractionDigits: 2 })}`;
  }
}