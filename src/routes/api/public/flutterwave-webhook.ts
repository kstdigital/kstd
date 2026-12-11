import { createFileRoute } from "@tanstack/react-router";

// Flutterwave payment notifications. The request is authenticated by the secret-hash header, and the
// payment is then re-verified with Flutterwave's API before any order is marked paid.
async function handle(request: Request): Promise<Response> {
  const { loadPaymentSettings, verifyFlutterwaveHash, verifyFlutterwaveOrder, markOrderPaid } = await import("@/lib/payments.server");
  const settings = await loadPaymentSettings();
  if (!settings.flutterwave_secret_hash || !verifyFlutterwaveHash(request.headers.get("verif-hash"), settings.flutterwave_secret_hash)) {
    return new Response("Invalid signature", { status: 401 });
  }
  if (!settings.flutterwave_secret_key) return new Response("Not configured", { status: 200 });

  let payload: { event?: string; data?: { id?: number | string; tx_ref?: string; status?: string } };
  try {
    payload = await request.json();
  } catch {
    return new Response("Bad request", { status: 400 });
  }
  const txRef = payload.data?.tx_ref;
  if (!txRef || typeof txRef !== "string") return new Response("Ignored", { status: 200 });

  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const db = supabaseAdmin as any;
  const { data: order, error } = await db.from("store_orders").select("*").eq("order_number", txRef).maybeSingle();
  if (error) return new Response("Temporary error", { status: 500 });
  if (!order) return new Response("Unknown order", { status: 200 });

  try {
    const result = await verifyFlutterwaveOrder(order, settings.flutterwave_secret_key);
    const eventId = `${payload.data?.id ?? txRef}:${payload.data?.status ?? payload.event ?? "event"}`;
    await db
      .from("store_payment_events")
      .upsert(
        { provider: "flutterwave", event_id: eventId, event_type: payload.event ?? null, order_id: order.id, outcome: result.paid ? "paid" : "not_paid" },
        { onConflict: "provider,event_id", ignoreDuplicates: true },
      );
    if (result.paid) await markOrderPaid(order.id, "flutterwave", result.transactionId);
    else if (payload.data?.status === "failed" && order.status === "pending") {
      await db.from("store_orders").update({ status: "failed" }).eq("id", order.id).eq("status", "pending");
    }
  } catch (e) {
    console.error(`Flutterwave webhook for ${txRef} failed: ${(e as Error).message}`);
    return new Response("Temporary error", { status: 500 });
  }
  return new Response("OK", { status: 200 });
}

export const Route = createFileRoute("/api/public/flutterwave-webhook")({
  server: { handlers: { POST: async ({ request }) => handle(request) } },
});
