import { z } from "zod";

export const GATEWAYS = ["flutterwave", "bachs"] as const;
export type Gateway = (typeof GATEWAYS)[number];
export const GATEWAY_LABELS: Record<Gateway, string> = { flutterwave: "Flutterwave", bachs: "Bachs" };

export function otherGateway(gateway: Gateway): Gateway {
  return gateway === "flutterwave" ? "bachs" : "flutterwave";
}

export const MAX_CART_LINES = 20;
export const MAX_LINE_QUANTITY = 99;

export const checkoutSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().uuid(),
        quantity: z.number().int().min(1).max(MAX_LINE_QUANTITY),
      }),
    )
    .min(1, "Your cart is empty.")
    .max(MAX_CART_LINES),
  name: z.string().trim().min(2, "Please enter your name.").max(120),
  companyName: z.string().trim().min(2, "Please enter your company name.").max(160),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address.")
    .max(255)
    .transform((v) => v.toLowerCase()),
  phone: z.string().trim().min(7, "Please enter your phone number.").max(40),
  address: z.string().trim().min(8, "Please enter your delivery address.").max(500),
  notes: z.string().trim().max(1000).default(""),
  website: z.string().max(200).default(""),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;

export function roundMoney(value: number) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function orderTotal(lines: { unitPrice: number; quantity: number }[]) {
  return roundMoney(lines.reduce((sum, line) => sum + roundMoney(line.unitPrice * line.quantity), 0));
}

/** Bond price-list categories always receive the bond sheet's flat 10% discount. */
export const BOND_CATEGORY_SLUGS = new Set(["cigarettes", "soft-drinks", "beer", "spirits", "water"]);

/** Drinking water is capped at 10% even when the provision volume tier is higher. */
export const WATER_CATEGORY_SLUGS = new Set(["drinking-water", "water"]);

/** Provision volume tiers from the King Shipping provision price list (USD order subtotal). */
export function provisionVolumeDiscountRate(subtotal: number) {
  if (subtotal >= 5000) return 0.25;
  if (subtotal >= 1000) return 0.2;
  if (subtotal >= 500) return 0.1;
  return 0;
}

export function lineDiscountRate(categorySlug: string | null | undefined, volumeRate: number) {
  const slug = categorySlug ?? "";
  if (BOND_CATEGORY_SLUGS.has(slug)) return 0.1;
  if (WATER_CATEGORY_SLUGS.has(slug)) return Math.min(volumeRate, 0.1);
  return volumeRate;
}

export type DiscountableLine = {
  unitPrice: number;
  quantity: number;
  categorySlug?: string | null;
};

export type OrderPricing = {
  subtotal: number;
  discountAmount: number;
  discountPercent: number;
  total: number;
  volumeRate: number;
  lineDiscounts: { rate: number; discount: number; lineTotal: number }[];
};

/** Server and cart share this so the customer sees the same discount charged at payment. */
export function priceOrder(lines: DiscountableLine[]): OrderPricing {
  const grossLines = lines.map((line) => ({
    ...line,
    gross: roundMoney(line.unitPrice * line.quantity),
  }));
  const subtotal = roundMoney(grossLines.reduce((sum, line) => sum + line.gross, 0));
  const volumeRate = provisionVolumeDiscountRate(subtotal);
  const lineDiscounts = grossLines.map((line) => {
    const rate = lineDiscountRate(line.categorySlug, volumeRate);
    const discount = roundMoney(line.gross * rate);
    return { rate, discount, lineTotal: roundMoney(line.gross - discount) };
  });
  const discountAmount = roundMoney(lineDiscounts.reduce((sum, line) => sum + line.discount, 0));
  const total = roundMoney(subtotal - discountAmount);
  const discountPercent = subtotal > 0 ? roundMoney((discountAmount / subtotal) * 100) : 0;
  return { subtotal, discountAmount, discountPercent, total, volumeRate, lineDiscounts };
}

/** Amount in a Bachs-style decimal string, e.g. 1500 -> "1500.00". */
export function decimalString(value: number) {
  return roundMoney(value).toFixed(2);
}
