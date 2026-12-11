import { createFileRoute } from "@tanstack/react-router";

// Bachs payment notifications. Authenticated with the X-Bachs-Signature-V2 HMAC over the raw body; the amount and
// currency are checked against our own order before it is marked paid.
async function handle(request: Request): Promise<Response> {
  const { loadPaymentSettings, verifyBachsSignature, markOrderPaid } = await import("@/lib/payments.server");
  const settings = await loadPaymentSettings();
  const rawBody = await request.text();
  if (
    !settings.bachs_webhook_secret ||
    !verifyBachsSignature(rawBody, request.headers.get("x-bachs-signature-v2"), settings.bachs_webhook_secret)
  ) {
    return new Response("Invalid signature", { status: 401 });
  }

  let event: {
    id?: string;
    type?: string;
    data?: {
      checkout_id?: string;
      reference?: string | null;
      payment_status?: string;
      status?: string;
      amount?: string | number;
      currency?: string;
    };
  };
  try {
    event = JSON.parse(rawBody);
  } catch {
    return new Response("Bad request", { status: 400 });
  }
  const paidEvent =
    (event.type === "collection.succeeded" && event.data?.status === "SUCCEEDED") ||
    (event.type === "checkout.completed" && event.data?.payment_status === "paid");
  if (!event.id || !event.data) return new Response("Ignored", { status: 200 });

  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const db = supabaseAdmin as any;
  const checkoutId = event.data.checkout_id;
  const reference = event.data.reference;

  let order: any = null;
  if (checkoutId) {
    const { data, error } = await db.from("store_orders").select("*").eq("gateway_checkout_id", checkoutId).maybeSingle();
    if (error) return new Response("Temporary error", { status: 500 });
    order = data;
  }
  if (!order && reference) {
    const { data, error } = await db.from("store_orders").select("*").eq("order_number", reference).maybeSingle();
    if (error) return new Response("Temporary error", { status: 500 });
    order = data;
  }
  if (!order) return new Response("Unknown order", { status: 200 });

  try {
    const amountOk = event.data.amount === undefined || Number(event.data.amount) >= Number(order.total);
    const currencyOk = !event.data.currency || event.data.currency === order.currency;
    const outcome = !paidEvent ? "ignored" : amountOk && currencyOk ? "paid" : "amount_or_currency_mismatch";
    // Marking paid is idempotent, so redelivered events are harmless; the audit row is written afterwards
    // so a failed attempt is retried by Bachs rather than skipped as a duplicate.
    if (outcome === "paid") {
      if (checkoutId && !order.gateway_checkout_id) {
        await db.from("store_orders").update({ gateway_checkout_id: checkoutId }).eq("id", order.id);
      }
      await markOrderPaid(order.id, "bachs", checkoutId ?? null);
    }
    await db
      .from("store_payment_events")
      .upsert(
        { provider: "bachs", event_id: event.id, event_type: event.type ?? null, order_id: order.id, outcome },
        { onConflict: "provider,event_id", ignoreDuplicates: true },
      );
  } catch (e) {
    console.error(`Bachs webhook ${event.id} failed: ${(e as Error).message}`);
    return new Response("Temporary error", { status: 500 });
  }
  return new Response("OK", { status: 200 });
}

export const Route = createFileRoute("/api/public/bachs-webhook")({
  server: { handlers: { POST: async ({ request }) => handle(request) } },
});
