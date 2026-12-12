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

/** Shown on the store and product pages (bond + provision price lists). */
export const STORE_DELIVERY_NOTE =
  "Bond: 10% discount & free delivery — Cotonou, Lomé. Provisions (Tema, Lomé & Cotonou): $500–999 → 10%, $1,000–4,999 → 20%, $5,000+ → 25%; free delivery on board for alongside berth (anchorage boat charges extra). Drinking water: 10% discount only.";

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