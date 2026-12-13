import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  FULFILLMENT_NEXT,
  GATEWAYS,
  checkoutSchema,
  priceOrder,
  roundMoney,
  MAX_LINE_QUANTITY,
  type Gateway,
  type StoreOrderStatus,
} from "./payments";

async function admin() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin as any;
}

function requestOrigin() {
  return new URL(getRequest().url).origin;
}

function mask(key: string | null) {
  if (!key) return null;
  return key.length <= 8 ? "••••" : `${key.slice(0, 4)}••••${key.slice(-4)}`;
}

async function hasRole(context: { supabase: any; userId: string }, role: string) {
  const { data, error } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: role });
  if (error) throw error;
  return Boolean(data);
}

async function assertSuperAdmin(context: { supabase: any; userId: string }) {
  if (!(await hasRole(context, "super_admin"))) throw new Error("Only a Super Admin can manage payment settings.");
}

// ------------------------------------------------------------------ Public

/** Whether the public store can take online payments right now. Never exposes keys. */
export const getStoreCheckoutStatus = createServerFn({ method: "GET" }).handler(async () => {
  const { loadPaymentSettings, gatewayConfigured } = await import("./payments.server");
  try {
    const s = await loadPaymentSettings();
    return { enabled: s.checkout_enabled && GATEWAYS.some((g) => gatewayConfigured(s, g)) };
  } catch {
    return { enabled: false };
  }
});

export const startStoreCheckout = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => checkoutSchema.parse(input))
  .handler(async ({ data }) => {
    if (data.website) return { ok: false as const, message: "Please try again." };
    const { loadPaymentSettings, gatewayConfigured, newOrderNumber, sendNewOrderStaffCopy, startPayment } = await import("./payments.server");
    const settings = await loadPaymentSettings();
    if (!settings.checkout_enabled || !GATEWAYS.some((g) => gatewayConfigured(settings, g))) {
      return { ok: false as const, message: "Online payment is not available yet. Please send us an enquiry for the product instead." };
    }
    const db = await admin();

    // Resolve prices on the server from published products; the browser only supplies ids and quantities.
    const merged = new Map<string, number>();
    for (const item of data.items) {
      merged.set(item.productId, Math.min((merged.get(item.productId) ?? 0) + item.quantity, MAX_LINE_QUANTITY));
    }
    const { data: products, error: productError } = await db
      .from("store_products")
      .select("id, name, price, currency, product_categories(slug)")
      .in("id", [...merged.keys()])
      .eq("is_published", true);
    if (productError) return { ok: false as const, message: "We could not load your cart. Please try again." };
    const byId = new Map<
      string,
      { id: string; name: string; price: number | string; currency: string; product_categories?: { slug: string } | null }
    >((products ?? []).map((p: { id: string }) => [p.id, p as never]));
    const lines = [...merged.entries()].map(([productId, quantity]) => ({ product: byId.get(productId), quantity }));
    if (lines.some((l) => !l.product || Number(l.product.price) <= 0)) {
      return { ok: false as const, message: "Some items in your cart are no longer available for online payment. Please review your cart." };
    }
    const priced = lines.map((l) => ({
      id: l.product!.id,
      name: l.product!.name,
      currency: l.product!.currency,
      unitPrice: roundMoney(Number(l.product!.price)),
      quantity: l.quantity,
      categorySlug: l.product!.product_categories?.slug ?? null,
    }));
    const currency = priced[0]!.currency;
    if (priced.some((p) => p.currency !== currency)) {
      return { ok: false as const, message: "Your cart mixes currencies. Please pay for them in separate orders." };
    }
    const pricing = priceOrder(priced);
    const { subtotal, discountAmount, discountPercent, total } = pricing;

    const { count, error: limitError } = await db
      .from("store_orders")
      .select("id", { count: "exact", head: true })
      .eq("customer_email", data.email)
      .gte("created_at", new Date(Date.now() - 15 * 60 * 1000).toISOString());
    if (limitError) return { ok: false as const, message: "We could not start your payment. Please try again." };
    if ((count ?? 0) >= 5) return { ok: false as const, message: "Too many attempts. Please wait 15 minutes before trying again." };

    let order: any = null;
    for (let attempt = 0; attempt < 3 && !order; attempt++) {
      const { data: inserted, error } = await db
        .from("store_orders")
        .insert({
          order_number: newOrderNumber(),
          customer_name: data.name,
          company_name: data.companyName,
          customer_email: data.email,
          customer_phone: data.phone,
          delivery_address: data.address,
          notes: data.notes || null,
          currency,
          subtotal,
          discount_amount: discountAmount,
          discount_percent: discountPercent,
          total,
        })
        .select("*")
        .single();
      if (!error) order = inserted;
      else if (error.code !== "23505") break;
    }
    if (!order) return { ok: false as const, message: "We could not create your order. Please try again." };

    const { error: itemsError } = await db.from("store_order_items").insert(
      priced.map((p, index) => ({
        order_id: order.id,
        product_id: p.id,
        name: p.name,
        unit_price: p.unitPrice,
        quantity: p.quantity,
        line_total: pricing.lineDiscounts[index]!.lineTotal,
      })),
    );
    if (itemsError) {
      await db.from("store_orders").update({ status: "failed" }).eq("id", order.id);
      return { ok: false as const, message: "We could not create your order. Please try again." };
    }

    try {
      const started = await startPayment(order, requestOrigin(), settings);
      await db
        .from("store_orders")
        .update({
          gateway: started.gateway,
          gateway_checkout_id: started.checkoutId,
          failed_over_from: started.failedOverFrom,
          payment_error: null,
        })
        .eq("id", order.id);
      try {
        await sendNewOrderStaffCopy({ ...order, gateway: started.gateway });
      } catch (mailError) {
        console.error(`Order ${order.order_number}: staff copy email failed: ${(mailError as Error).message}`);
      }
      return { ok: true as const, url: started.url, orderNumber: order.order_number as string };
    } catch (error) {
      const detail = (error as Error).message.slice(0, 500);
      console.error(`Order ${order.order_number}: ${detail}`);
      await db.from("store_orders").update({ status: "failed", payment_error: detail }).eq("id", order.id);
      return { ok: false as const, message: "Payment is temporarily unavailable. Please try again in a few minutes or contact us." };
    }
  });

/** Public order status by (unguessable) order number; re-checks with the gateway if still pending. */
export const getStoreOrderStatus = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => z.object({ orderNumber: z.string().regex(/^KST-[A-F0-9]{10}$/) }).parse(input))
  .handler(async ({ data }) => {
    const db = await admin();
    const { data: order } = await db.from("store_orders").select("*").eq("order_number", data.orderNumber).maybeSingle();
    if (!order) return null;
    if (order.status === "pending" && order.gateway) {
      const { loadPaymentSettings, verifyFlutterwaveOrder, verifyBachsOrder, markOrderPaid } = await import("./payments.server");
      try {
        const settings = await loadPaymentSettings();
        const result =
          order.gateway === "flutterwave" && settings.flutterwave_secret_key
            ? await verifyFlutterwaveOrder(order, settings.flutterwave_secret_key)
            : order.gateway === "bachs" && settings.bachs_api_key
              ? await verifyBachsOrder(order, settings.bachs_api_key)
              : null;
        if (result?.paid) {
          await markOrderPaid(order.id, order.gateway as Gateway, result.transactionId);
          order.status = "paid";
        }
      } catch (error) {
        console.error(`Order ${order.order_number} verification failed: ${(error as Error).message}`);
      }
    }
    return {
      orderNumber: order.order_number as string,
      status: order.status as StoreOrderStatus,
      total: Number(order.total),
      currency: order.currency as string,
    };
  });

// ------------------------------------------------------------------- Staff

export const listStoreOrders = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await (context.supabase as any)
      .from("store_orders")
      .select(
        "id, order_number, status, customer_name, company_name, customer_email, customer_phone, delivery_address, notes, currency, subtotal, discount_amount, discount_percent, total, gateway, failed_over_from, payment_error, paid_at, created_at, store_order_items(id, name, quantity, unit_price, line_total)",
      )
      .order("created_at", { ascending: false })
      .limit(200);
    if (error) throw new Error(error.message);
    return (data ?? []) as {
      id: string;
      order_number: string;
      status: StoreOrderStatus;
      customer_name: string;
      company_name: string;
      customer_email: string;
      customer_phone: string | null;
      delivery_address: string | null;
      notes: string | null;
      currency: string;
      subtotal: number | null;
      discount_amount: number;
      discount_percent: number;
      total: number;
      gateway: Gateway | null;
      failed_over_from: Gateway | null;
      payment_error: string | null;
      paid_at: string | null;
      created_at: string;
      store_order_items: { id: string; name: string; quantity: number; unit_price: number; line_total: number }[];
    }[];
  });

async function assertStoreStaff(context: { supabase: any; userId: string }) {
  const ok =
    (await hasRole(context, "super_admin")) ||
    (await hasRole(context, "finance")) ||
    (await hasRole(context, "content_manager"));
  if (!ok) throw new Error("You do not have access to update store orders.");
}

/** Advance a paid order through in progress → sent out → delivered, emailing customer + ops each time. */
export const updateStoreOrderFulfillment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z
      .object({
        orderId: z.string().uuid(),
        status: z.enum(["in_progress", "sent_out", "delivered"]),
      })
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    await assertStoreStaff(context);
    const db = await admin();
    const { data: order, error: loadError } = await db
      .from("store_orders")
      .select("*")
      .eq("id", data.orderId)
      .maybeSingle();
    if (loadError) throw new Error(loadError.message);
    if (!order) return { ok: false as const, error: "Order not found." };

    const current = order.status as StoreOrderStatus;
    const expected = FULFILLMENT_NEXT[current];
    if (expected !== data.status) {
      return {
        ok: false as const,
        error:
          expected
            ? `This order is ${current.replace(/_/g, " ")}. Next step is ${expected.replace(/_/g, " ")}.`
            : `Order ${order.order_number} cannot move to ${data.status.replace(/_/g, " ")} from ${current.replace(/_/g, " ")}.`,
      };
    }

    const { data: updated, error } = await db
      .from("store_orders")
      .update({ status: data.status })
      .eq("id", data.orderId)
      .eq("status", current)
      .select("*")
      .maybeSingle();
    if (error) return { ok: false as const, error: error.message };
    if (!updated) return { ok: false as const, error: "Order status changed. Refresh and try again." };

    try {
      const { sendOrderStageEmails } = await import("./payments.server");
      await sendOrderStageEmails(updated, data.status);
    } catch (e) {
      console.error(`Order ${updated.order_number} status ${data.status} but emails failed: ${(e as Error).message}`);
    }
    return { ok: true as const, status: data.status as StoreOrderStatus };
  });

/** Delete a failed (or cancelled) unpaid order and its line items. */
export const deleteStoreOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ orderId: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    await assertStoreStaff(context);
    const db = await admin();
    const { data: order, error: loadError } = await db
      .from("store_orders")
      .select("id, order_number, status")
      .eq("id", data.orderId)
      .maybeSingle();
    if (loadError) throw new Error(loadError.message);
    if (!order) return { ok: false as const, error: "Order not found." };
    if (order.status !== "failed" && order.status !== "cancelled") {
      return {
        ok: false as const,
        error: `Only failed or cancelled orders can be deleted. This one is ${String(order.status).replace(/_/g, " ")}.`,
      };
    }
    const { error } = await db.from("store_orders").delete().eq("id", data.orderId).in("status", ["failed", "cancelled"]);
    if (error) return { ok: false as const, error: error.message };
    return { ok: true as const, orderNumber: order.order_number as string };
  });

/**
 * Restart payment for a pending or failed order and email the customer a fresh payment link (invoice).
 * Paid / fulfillment orders are left alone.
 */
export const resendStorePaymentInvoice = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ orderId: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    await assertStoreStaff(context);
    const db = await admin();
    const { data: order, error: loadError } = await db.from("store_orders").select("*").eq("id", data.orderId).maybeSingle();
    if (loadError) throw new Error(loadError.message);
    if (!order) return { ok: false as const, error: "Order not found." };
    if (order.status !== "pending" && order.status !== "failed") {
      return {
        ok: false as const,
        error: `Payment invoices can only be resent for pending or failed orders. This one is ${String(order.status).replace(/_/g, " ")}.`,
      };
    }

    const { loadPaymentSettings, gatewayConfigured, startPayment, sendPaymentInvoiceEmail } = await import("./payments.server");
    const settings = await loadPaymentSettings();
    if (!settings.checkout_enabled || !GATEWAYS.some((g) => gatewayConfigured(settings, g))) {
      return { ok: false as const, error: "Online payment is not available. Check Store → Payments settings." };
    }

    try {
      const started = await startPayment(order, requestOrigin(), settings);
      const { data: updated, error } = await db
        .from("store_orders")
        .update({
          status: "pending",
          gateway: started.gateway,
          gateway_checkout_id: started.checkoutId,
          failed_over_from: started.failedOverFrom,
          payment_error: null,
        })
        .eq("id", order.id)
        .in("status", ["pending", "failed"])
        .select("*")
        .maybeSingle();
      if (error) return { ok: false as const, error: error.message };
      if (!updated) return { ok: false as const, error: "Order status changed. Refresh and try again." };

      try {
        await sendPaymentInvoiceEmail(updated, started.url);
      } catch (mailError) {
        console.error(`Order ${updated.order_number}: invoice email failed: ${(mailError as Error).message}`);
        return {
          ok: false as const,
          error: `Payment link was created but the email failed: ${(mailError as Error).message}. Try again or share the link manually.`,
        };
      }
      return { ok: true as const, orderNumber: updated.order_number as string };
    } catch (error) {
      const detail = (error as Error).message.slice(0, 500);
      console.error(`Order ${order.order_number} resend invoice: ${detail}`);
      await db.from("store_orders").update({ status: "failed", payment_error: detail }).eq("id", order.id);
      return { ok: false as const, error: "Could not start a new payment link. Try again or check payment settings." };
    }
  });

export const getPaymentAdminSettings = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertSuperAdmin(context);
    const { loadPaymentSettings, bachsBaseUrl } = await import("./payments.server");
    const s = await loadPaymentSettings();
    const origin = requestOrigin();
    return {
      checkoutEnabled: s.checkout_enabled,
      activeGateway: s.active_gateway,
      autoFailover: s.auto_failover,
      flutterwave: {
        configured: Boolean(s.flutterwave_secret_key),
        keyHint: mask(s.flutterwave_secret_key),
        hashSet: Boolean(s.flutterwave_secret_hash),
      },
      bachs: {
        configured: Boolean(s.bachs_api_key),
        keyHint: mask(s.bachs_api_key),
        webhookSecretSet: Boolean(s.bachs_webhook_secret),
        mode: s.bachs_api_key ? (bachsBaseUrl(s.bachs_api_key).includes("sandbox") ? ("sandbox" as const) : ("live" as const)) : null,
      },
      webhookUrls: {
        flutterwave: `${origin}/api/public/flutterwave-webhook`,
        bachs: `${origin}/api/public/bachs-webhook`,
      },
    };
  });

const saveSchema = z.object({
  checkoutEnabled: z.boolean(),
  activeGateway: z.enum(GATEWAYS),
  autoFailover: z.boolean(),
  // Blank/undefined keeps the stored value.
  flutterwaveSecretKey: z.string().trim().max(300).optional(),
  flutterwaveSecretHash: z.string().trim().max(300).optional(),
  bachsApiKey: z.string().trim().max(300).optional(),
  bachsWebhookSecret: z.string().trim().max(300).optional(),
  clear: z.array(z.enum(GATEWAYS)).default([]),
});

export const savePaymentAdminSettings = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => saveSchema.parse(input))
  .handler(async ({ data, context }) => {
    await assertSuperAdmin(context);
    const db = await admin();
    const { data: existing } = await db.from("payment_settings").select("*").eq("id", "current").maybeSingle();
    const pick = (next: string | undefined, current: string | null | undefined) => (next ? next : (current ?? null));
    if (data.flutterwaveSecretKey?.toUpperCase().startsWith("FLWPUBK")) {
      return {
        ok: false as const,
        error: "That looks like the Flutterwave public key (FLWPUBK-…). Paste the secret key instead — it starts with FLWSECK- or FLWSECK_TEST-.",
      };
    }
    if (data.flutterwaveSecretHash?.toUpperCase().startsWith("FLWSECK") || data.flutterwaveSecretHash?.toUpperCase().startsWith("FLWPUBK")) {
      return {
        ok: false as const,
        error: "The webhook secret hash is not an API key. In Flutterwave go to Settings → Webhooks, invent your own secret hash, save it there, then paste the same value here.",
      };
    }
    if (data.flutterwaveSecretKey && !/^FLWSECK(_TEST)?-/i.test(data.flutterwaveSecretKey)) {
      return { ok: false as const, error: "Flutterwave secret keys start with FLWSECK- or FLWSECK_TEST-." };
    }
    const row = {
      id: "current",
      checkout_enabled: data.checkoutEnabled,
      active_gateway: data.activeGateway,
      auto_failover: data.autoFailover,
      flutterwave_secret_key: data.clear.includes("flutterwave") ? null : pick(data.flutterwaveSecretKey, existing?.flutterwave_secret_key),
      flutterwave_secret_hash: data.clear.includes("flutterwave") ? null : pick(data.flutterwaveSecretHash, existing?.flutterwave_secret_hash),
      bachs_api_key: data.clear.includes("bachs") ? null : pick(data.bachsApiKey, existing?.bachs_api_key),
      bachs_webhook_secret: data.clear.includes("bachs") ? null : pick(data.bachsWebhookSecret, existing?.bachs_webhook_secret),
      updated_by: context.userId,
      updated_at: new Date().toISOString(),
    };
    const configured = (g: Gateway) => (g === "flutterwave" ? Boolean(row.flutterwave_secret_key) : Boolean(row.bachs_api_key));
    if (row.checkout_enabled && !configured(row.active_gateway)) {
      return { ok: false as const, error: `Add the ${row.active_gateway === "bachs" ? "Bachs" : "Flutterwave"} key before making it the active gateway.` };
    }
    if (row.checkout_enabled && row.flutterwave_secret_key && !row.flutterwave_secret_hash) {
      return { ok: false as const, error: "Add the Flutterwave webhook secret hash so confirmed payments are recorded." };
    }
    if (row.checkout_enabled && row.bachs_api_key && !row.bachs_webhook_secret) {
      return { ok: false as const, error: "Add the Bachs webhook signing secret so confirmed payments are recorded." };
    }
    const { error } = await db.from("payment_settings").upsert(row);
    if (error) return { ok: false as const, error: error.message };
    return { ok: true as const };
  });

export const testPaymentGateway = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ gateway: z.enum(GATEWAYS) }).parse(input))
  .handler(async ({ data, context }) => {
    await assertSuperAdmin(context);
    const { loadPaymentSettings, bachsBaseUrl } = await import("./payments.server");
    const s = await loadPaymentSettings();
    const started = Date.now();
    const done = (ok: boolean, detail: string) => ({ ok, detail, ms: Date.now() - started });
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);
    try {
      if (data.gateway === "flutterwave") {
        if (!s.flutterwave_secret_key) return done(false, "No Flutterwave secret key saved yet.");
        const res = await fetch("https://api.flutterwave.com/v3/transactions/verify_by_reference?tx_ref=kst-connection-test", {
          headers: { Authorization: `Bearer ${s.flutterwave_secret_key}` },
          signal: controller.signal,
        });
        if (res.status === 401 || res.status === 403) return done(false, "Flutterwave is reachable but rejected the secret key.");
        if (res.status >= 500) return done(false, `Flutterwave is having problems (HTTP ${res.status}).`);
        return done(true, "Flutterwave is reachable and accepted the key.");
      }
      if (!s.bachs_api_key) return done(false, "No Bachs API key saved yet.");
      const res = await fetch(`${bachsBaseUrl(s.bachs_api_key)}/v1/checkout-sessions?limit=1`, {
        headers: { Authorization: `Bearer ${s.bachs_api_key}` },
        signal: controller.signal,
      });
      if (res.status === 401 || res.status === 403) return done(false, "Bachs is reachable but rejected the API key.");
      if (res.status >= 500) return done(false, `Bachs is having problems (HTTP ${res.status}).`);
      if (!res.ok) return done(false, `Bachs answered with HTTP ${res.status}.`);
      return done(true, `Bachs is reachable and accepted the key (${bachsBaseUrl(s.bachs_api_key).includes("sandbox") ? "sandbox" : "live"}).`);
    } catch (error) {
      return done(false, (error as Error).name === "AbortError" ? "No answer within 10 seconds — the gateway looks down." : `Could not reach the gateway: ${(error as Error).message}`);
    } finally {
      clearTimeout(timer);
    }
  });
