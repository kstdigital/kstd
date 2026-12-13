// Payment gateways for the store: Flutterwave and Bachs, with manual switching and automatic failover. Server-only.
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { decimalString, otherGateway, type Gateway, type StoreOrderStatus } from "./payments";
import { reminderHtml, sendZeptoMail } from "./zeptomail.server";

export type PaymentSettings = {
  checkout_enabled: boolean;
  active_gateway: Gateway;
  auto_failover: boolean;
  flutterwave_secret_key: string | null;
  flutterwave_secret_hash: string | null;
  bachs_api_key: string | null;
  bachs_webhook_secret: string | null;
};

export type OrderRow = {
  id: string;
  order_number: string;
  status: StoreOrderStatus;
  customer_name: string;
  company_name?: string | null;
  customer_email: string;
  customer_phone: string | null;
  delivery_address?: string | null;
  notes?: string | null;
  currency: string;
  total: number | string;
  gateway: Gateway | null;
  gateway_checkout_id: string | null;
};

/** Staff inbox that receives a copy of every store order. */
export const STORE_ORDER_STAFF_EMAIL = "bobchukwuma@kingshippingtradings.com";
export const STORE_ORDER_OPS_EMAIL = "ops@kingshippingtradings.com";

const STAGE_COPY: Record<
  "paid" | "in_progress" | "sent_out" | "delivered",
  { label: string; staffSubject: string; customerSubject: string; customerBody: (name: string, orderNumber: string, summary: string) => string }
> = {
  paid: {
    label: "paid",
    staffSubject: "Paid store order",
    customerSubject: "Payment received",
    customerBody: (name, orderNumber, summary) =>
      `Hello ${name},\n\nThank you for your order. We have received your payment.\n\n${summary}\n\nOur team will prepare your order next. Please quote ${orderNumber} in any correspondence.`,
  },
  in_progress: {
    label: "in progress",
    staffSubject: "Order in progress",
    customerSubject: "Order in progress",
    customerBody: (name, orderNumber, summary) =>
      `Hello ${name},\n\nYour order is now in progress. Our team is preparing your items.\n\n${summary}\n\nPlease quote ${orderNumber} in any correspondence.`,
  },
  sent_out: {
    label: "sent out",
    staffSubject: "Order sent out",
    customerSubject: "Order sent out",
    customerBody: (name, orderNumber, summary) =>
      `Hello ${name},\n\nYour order has been sent out for delivery.\n\n${summary}\n\nPlease quote ${orderNumber} in any correspondence.`,
  },
  delivered: {
    label: "delivered",
    staffSubject: "Order delivered",
    customerSubject: "Order delivered",
    customerBody: (name, orderNumber, summary) =>
      `Hello ${name},\n\nYour order has been marked completed / delivered. Thank you for shopping with King Shipping Trading.\n\n${summary}\n\nPlease quote ${orderNumber} if you need anything further.`,
  },
};

const FLW_API = "https://api.flutterwave.com/v3";
const TIMEOUT_MS = 15000;

// Loosely typed admin client: the payment tables are newer than the generated types.
async function admin() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin as any;
}

export async function loadPaymentSettings(): Promise<PaymentSettings> {
  const db = await admin();
  const { data, error } = await db.from("payment_settings").select("*").eq("id", "current").maybeSingle();
  if (error) throw new Error(error.message);
  return {
    checkout_enabled: Boolean(data?.checkout_enabled),
    active_gateway: (data?.active_gateway as Gateway) ?? "flutterwave",
    auto_failover: data?.auto_failover !== false,
    flutterwave_secret_key: data?.flutterwave_secret_key ?? null,
    flutterwave_secret_hash: data?.flutterwave_secret_hash ?? null,
    bachs_api_key: data?.bachs_api_key ?? null,
    bachs_webhook_secret: data?.bachs_webhook_secret ?? null,
  };
}

export function gatewayConfigured(settings: PaymentSettings, gateway: Gateway) {
  return gateway === "flutterwave" ? Boolean(settings.flutterwave_secret_key) : Boolean(settings.bachs_api_key);
}

export function newOrderNumber() {
  // Unguessable enough that the public order-status lookup cannot be enumerated.
  return `KST-${randomBytes(5).toString("hex").toUpperCase()}`;
}

async function timedFetch(url: string, init: RequestInit = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function readJson(res: Response): Promise<any> {
  const text = await res.text();
  try {
    return JSON.parse(text);
  } catch {
    return { raw: text.slice(0, 300) };
  }
}

export function bachsBaseUrl(apiKey: string) {
  return apiKey.startsWith("sk_sandbox_") ? "https://sandbox-api.bachs.io" : "https://api.bachs.io";
}

function safeEqual(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

// ---------------------------------------------------------------- Flutterwave

async function createFlutterwavePayment(order: OrderRow, origin: string, secret: string) {
  const res = await timedFetch(`${FLW_API}/payments`, {
    method: "POST",
    headers: { Authorization: `Bearer ${secret}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      tx_ref: order.order_number,
      amount: Number(order.total),
      currency: order.currency,
      redirect_url: `${origin}/checkout/complete?order=${encodeURIComponent(order.order_number)}`,
      customer: {
        email: order.customer_email,
        name: order.customer_name,
        ...(order.customer_phone ? { phonenumber: order.customer_phone } : {}),
      },
      customizations: { title: "King Shipping Trading Store" },
      meta: { order_id: order.id },
    }),
  });
  const body = await readJson(res);
  const link = body?.data?.link;
  if (!res.ok || body?.status !== "success" || typeof link !== "string") {
    throw new Error(`Flutterwave refused the payment (${res.status}): ${String(body?.message ?? body?.raw ?? "").slice(0, 200)}`);
  }
  return { url: link, checkoutId: null as string | null };
}

export async function verifyFlutterwaveOrder(order: OrderRow, secret: string) {
  const res = await timedFetch(
    `${FLW_API}/transactions/verify_by_reference?tx_ref=${encodeURIComponent(order.order_number)}`,
    { headers: { Authorization: `Bearer ${secret}` } },
  );
  const body = await readJson(res);
  const tx = body?.data;
  if (!res.ok || body?.status !== "success" || !tx) return { paid: false as const, transactionId: null };
  const paid =
    tx.status === "successful" &&
    tx.tx_ref === order.order_number &&
    tx.currency === order.currency &&
    Number(tx.amount) >= Number(order.total);
  return { paid, transactionId: tx.id != null ? String(tx.id) : null };
}

// ---------------------------------------------------------------------- Bachs

async function createBachsCheckout(order: OrderRow, origin: string, apiKey: string) {
  const phone = order.customer_phone?.replace(/[\s()-]/g, "") ?? "";
  const res = await timedFetch(`${bachsBaseUrl(apiKey)}/v1/checkout-sessions`, {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      pricing: { currency: order.currency, amount: decimalString(Number(order.total)) },
      customer: {
        email: order.customer_email,
        name: order.customer_name,
        ...(/^\+\d{8,15}$/.test(phone) ? { phone_number: phone } : {}),
      },
      success_url: `${origin}/checkout/complete?order=${encodeURIComponent(order.order_number)}`,
      cancel_url: `${origin}/cart`,
      reference: order.order_number,
      metadata: { order_id: order.id, order_number: order.order_number },
    }),
  });
  const raw = await readJson(res);
  const body = raw?.data && typeof raw.data === "object" ? raw.data : raw;
  const url = body?.checkout_url;
  if (!res.ok || typeof url !== "string") {
    throw new Error(`Bachs refused the checkout (${res.status}): ${String(raw?.message ?? raw?.error?.message ?? raw?.raw ?? "").slice(0, 200)}`);
  }
  const id = body?.id ?? body?.checkout_id;
  return { url, checkoutId: typeof id === "string" ? id : null };
}

export async function verifyBachsOrder(order: OrderRow, apiKey: string) {
  if (!order.gateway_checkout_id) return { paid: false as const, transactionId: null };
  const res = await timedFetch(`${bachsBaseUrl(apiKey)}/v1/checkout-sessions/${encodeURIComponent(order.gateway_checkout_id)}`, {
    headers: { Authorization: `Bearer ${apiKey}` },
  });
  const raw = await readJson(res);
  const d = raw?.data && typeof raw.data === "object" ? raw.data : raw;
  if (!res.ok || !d) return { paid: false as const, transactionId: null };
  const paid =
    d.status === "completed" &&
    d.payment_status === "paid" &&
    d.currency === order.currency &&
    Number(d.amount) >= Number(order.total);
  return { paid, transactionId: order.gateway_checkout_id };
}

export function verifyBachsSignature(rawBody: string, headerV2: string | null, secret: string, toleranceSeconds = 300) {
  if (!headerV2) return false;
  const parts = headerV2.split(",").map((p) => p.trim().split("=") as [string, string]);
  const timestamp = Number(parts.find(([k]) => k === "t")?.[1]);
  if (!Number.isFinite(timestamp) || Math.abs(Date.now() / 1000 - timestamp) > toleranceSeconds) return false;
  const expected = createHmac("sha256", secret).update(`${timestamp}.${rawBody}`).digest("hex");
  return parts.some(([k, v]) => k === "v1" && v && safeEqual(v, expected));
}

export function verifyFlutterwaveHash(header: string | null, secretHash: string) {
  return Boolean(header) && safeEqual(header as string, secretHash);
}

// ------------------------------------------------------------- Start payment

export type StartedPayment = { gateway: Gateway; url: string; checkoutId: string | null; failedOverFrom: Gateway | null };

/** Tries the active gateway first; if it errors or times out and failover is on, tries the other one. */
export async function startPayment(order: OrderRow, origin: string, settings: PaymentSettings): Promise<StartedPayment> {
  const first = settings.active_gateway;
  const sequence: Gateway[] = [first];
  if (settings.auto_failover) sequence.push(otherGateway(first));
  const errors: string[] = [];
  for (const gateway of sequence) {
    if (!gatewayConfigured(settings, gateway)) {
      errors.push(`${gateway}: not configured`);
      continue;
    }
    try {
      const started =
        gateway === "flutterwave"
          ? await createFlutterwavePayment(order, origin, settings.flutterwave_secret_key as string)
          : await createBachsCheckout(order, origin, settings.bachs_api_key as string);
      return { gateway, url: started.url, checkoutId: started.checkoutId, failedOverFrom: gateway === first ? null : first };
    } catch (error) {
      const message = (error as Error).name === "AbortError" ? "timed out" : (error as Error).message;
      console.error(`Store payment start failed on ${gateway}: ${message}`);
      errors.push(`${gateway}: ${message}`);
    }
  }
  throw new Error(`No payment gateway could start this payment (${errors.join("; ")})`);
}

// ----------------------------------------------------------------- Mark paid

/** Idempotent: only the first confirmation flips the order and sends emails. */
export async function markOrderPaid(orderId: string, gateway: Gateway, transactionId: string | null) {
  const db = await admin();
  const { data: updated, error } = await db
    .from("store_orders")
    .update({
      status: "paid",
      paid_at: new Date().toISOString(),
      gateway,
      ...(transactionId ? { gateway_transaction_id: transactionId } : {}),
    })
    .eq("id", orderId)
    .eq("status", "pending")
    .select("*")
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!updated) return { newlyPaid: false };
  try {
    await sendOrderStageEmails(updated as OrderRow, "paid");
  } catch (e) {
    console.error(`Order ${updated.order_number} paid but emails failed: ${(e as Error).message}`);
  }
  return { newlyPaid: true };
}

function orderMoney(order: OrderRow, n: number) {
  const locale = order.currency === "NGN" ? "en-NG" : "en-US";
  return `${order.currency} ${Number(n).toLocaleString(locale, { minimumFractionDigits: 2 })}`;
}

function formatOrderItemLines(order: OrderRow, items: { name: string; quantity: number; unit_price: number; line_total: number }[]) {
  return items.map((i) => `${i.quantity} × ${i.name} — ${orderMoney(order, i.line_total)}`).join("\n");
}

function staffOrderBody(order: OrderRow & { subtotal?: number | string | null; discount_amount?: number | string | null; discount_percent?: number | string | null }, lines: string, statusLabel: string) {
  const discount = Number(order.discount_amount ?? 0);
  return [
    `Order ${order.order_number} (${statusLabel})`,
    lines,
    order.subtotal != null ? `Subtotal: ${orderMoney(order, Number(order.subtotal))}` : null,
    discount > 0 ? `Discount: ${Number(order.discount_percent ?? 0)}% (−${orderMoney(order, discount)})` : null,
    `Total: ${orderMoney(order, Number(order.total))}`,
    "",
    `Customer: ${order.customer_name}`,
    `Company: ${order.company_name?.trim() || "Not provided"}`,
    `Email: ${order.customer_email}`,
    `Phone: ${order.customer_phone?.trim() || "Not provided"}`,
    `Delivery address: ${order.delivery_address?.trim() || "Not provided"}`,
    order.notes?.trim() ? `Notes: ${order.notes.trim()}` : null,
    order.gateway ? `Gateway: ${order.gateway}` : null,
    "",
    "Open Store → Orders in the staff workspace for the full record.",
  ]
    .filter(Boolean)
    .join("\n");
}

/** Emails staff + ops as soon as checkout creates the order and a payment link is ready. */
export async function sendNewOrderStaffCopy(order: OrderRow) {
  const db = await admin();
  const { data: items } = await db.from("store_order_items").select("name, quantity, unit_price, line_total").eq("order_id", order.id);
  const lines = formatOrderItemLines(order, (items ?? []) as { name: string; quantity: number; unit_price: number; line_total: number }[]);
  const html = reminderHtml(staffOrderBody(order, lines, "awaiting payment"));
  const subject = `New store order — ${order.order_number}`;
  await sendZeptoMail({ to: STORE_ORDER_STAFF_EMAIL, sender: "ops", subject, html });
  await sendZeptoMail({ to: STORE_ORDER_OPS_EMAIL, sender: "ops", subject, html });
}

/** Payment link invoice so the customer can complete an unpaid / failed order. */
export async function sendPaymentInvoiceEmail(order: OrderRow, paymentUrl: string) {
  const db = await admin();
  const { data: items } = await db.from("store_order_items").select("name, quantity, unit_price, line_total").eq("order_id", order.id);
  const typedItems = (items ?? []) as { name: string; quantity: number; unit_price: number; line_total: number }[];
  const lines = formatOrderItemLines(order, typedItems);
  const summary = `Order ${order.order_number}\n${lines}\nTotal due: ${orderMoney(order, Number(order.total))}`;
  await sendZeptoMail({
    to: order.customer_email,
    toName: order.customer_name,
    sender: "ops",
    subject: `Complete your payment — order ${order.order_number}`,
    html: reminderHtml(
      `Hello ${order.customer_name},\n\nPlease complete payment for your King Shipping Trading store order.\n\n${summary}\n\nPay securely here:\n${paymentUrl}\n\nIf you already paid, you can ignore this email. Quote ${order.order_number} in any correspondence.`,
    ),
  });
  const staffHtml = reminderHtml(
    `${staffOrderBody(order, lines, "payment invoice resent")}\n\nPayment link sent to the customer:\n${paymentUrl}`,
  );
  const staffSubject = `Payment invoice resent — ${order.order_number}`;
  await sendZeptoMail({ to: STORE_ORDER_STAFF_EMAIL, sender: "ops", subject: staffSubject, html: staffHtml });
  await sendZeptoMail({ to: STORE_ORDER_OPS_EMAIL, sender: "ops", subject: staffSubject, html: staffHtml });
}

/** Customer + staff + ops emails for payment and each fulfillment stage. */
export async function sendOrderStageEmails(order: OrderRow, stage: keyof typeof STAGE_COPY) {
  const copy = STAGE_COPY[stage];
  const db = await admin();
  const { data: items } = await db.from("store_order_items").select("name, quantity, unit_price, line_total").eq("order_id", order.id);
  const typedItems = (items ?? []) as { name: string; quantity: number; unit_price: number; line_total: number }[];
  const lines = formatOrderItemLines(order, typedItems);
  const summary = `Order ${order.order_number}\n${lines}\nTotal: ${orderMoney(order, Number(order.total))}`;
  await sendZeptoMail({
    to: order.customer_email,
    toName: order.customer_name,
    sender: "ops",
    subject: `${copy.customerSubject} — order ${order.order_number}`,
    html: reminderHtml(copy.customerBody(order.customer_name, order.order_number, summary)),
  });
  const staffHtml = reminderHtml(staffOrderBody(order, lines, copy.label));
  const staffSubject = `${copy.staffSubject} — ${order.order_number}`;
  await sendZeptoMail({
    to: STORE_ORDER_STAFF_EMAIL,
    sender: "ops",
    subject: staffSubject,
    html: staffHtml,
  });
  await sendZeptoMail({
    to: STORE_ORDER_OPS_EMAIL,
    sender: "ops",
    subject: staffSubject,
    html: staffHtml,
  });
}
