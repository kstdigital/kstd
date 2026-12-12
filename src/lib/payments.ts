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

/** Amount in a Bachs-style decimal string, e.g. 1500 -> "1500.00". */
export function decimalString(value: number) {
  return roundMoney(value).toFixed(2);
}
