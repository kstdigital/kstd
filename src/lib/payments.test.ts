import { test } from "node:test";
import { deepStrictEqual, rejects, strictEqual } from "node:assert";
import { createHmac } from "node:crypto";
import { decimalString, orderTotal, otherGateway, priceOrder, provisionVolumeDiscountRate } from "./payments";
import {
  startPayment,
  verifyBachsSignature,
  verifyFlutterwaveHash,
  type OrderRow,
  type PaymentSettings,
} from "./payments.server";

const order: OrderRow = {
  id: "2e3b6615-fb28-4b9a-a388-66a246f02f36",
  order_number: "KST-0123456789",
  status: "pending",
  customer_name: "Test Client",
  customer_email: "client@example.com",
  customer_phone: null,
  currency: "NGN",
  total: 4500,
  gateway: null,
  gateway_checkout_id: null,
};

const settings = (over: Partial<PaymentSettings> = {}): PaymentSettings => ({
  checkout_enabled: true,
  active_gateway: "flutterwave",
  auto_failover: true,
  flutterwave_secret_key: "FLWSECK_TEST-abc",
  flutterwave_secret_hash: "hash",
  bachs_api_key: "sk_sandbox_abc",
  bachs_webhook_secret: "whsec_abc",
  ...over,
});

function mockFetch(handler: (url: string) => Response | Promise<Response>) {
  const original = globalThis.fetch;
  const calls: string[] = [];
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = String(input);
    calls.push(url);
    return handler(url);
  }) as typeof fetch;
  return { calls, restore: () => (globalThis.fetch = original) };
}

test("order totals are computed in whole kobo and formatted for Bachs", () => {
  strictEqual(orderTotal([{ unitPrice: 1500.5, quantity: 3 }, { unitPrice: 0.1, quantity: 3 }]), 4501.8);
  strictEqual(decimalString(1500), "1500.00");
  strictEqual(otherGateway("flutterwave"), "bachs");
  strictEqual(otherGateway("bachs"), "flutterwave");
});

test("provision volume discount tiers and bond/water rules auto-apply", () => {
  strictEqual(provisionVolumeDiscountRate(499.99), 0);
  strictEqual(provisionVolumeDiscountRate(500), 0.1);
  strictEqual(provisionVolumeDiscountRate(1000), 0.2);
  strictEqual(provisionVolumeDiscountRate(5000), 0.25);

  const priced = priceOrder([
    { unitPrice: 400, quantity: 2, categorySlug: "fresh-vegetables" }, // 800 → 10% volume
    { unitPrice: 100, quantity: 1, categorySlug: "cigarettes" }, // bond always 10%
    { unitPrice: 50, quantity: 2, categorySlug: "drinking-water" }, // water capped at 10%
  ]);
  strictEqual(priced.subtotal, 1000);
  strictEqual(priced.volumeRate, 0.2);
  // veggies 800*20%=160, bond 100*10%=10, water 100*10%=10 → 180
  strictEqual(priced.discountAmount, 180);
  strictEqual(priced.total, 820);
});

test("Bachs webhook signatures are verified against the raw body and rejected when stale or wrong", () => {
  const body = JSON.stringify({ id: "evt_1", type: "collection.succeeded" });
  const t = Math.floor(Date.now() / 1000);
  const sign = (secret: string, ts: number) => createHmac("sha256", secret).update(`${ts}.${body}`).digest("hex");
  strictEqual(verifyBachsSignature(body, `t=${t},v1=${sign("whsec_abc", t)}`, "whsec_abc"), true);
  // During secret rotation the header repeats v1= once per valid secret.
  strictEqual(verifyBachsSignature(body, `t=${t},v1=${sign("old", t)},v1=${sign("whsec_abc", t)}`, "whsec_abc"), true);
  strictEqual(verifyBachsSignature(body, `t=${t},v1=${sign("wrong", t)}`, "whsec_abc"), false);
  strictEqual(verifyBachsSignature(`${body} `, `t=${t},v1=${sign("whsec_abc", t)}`, "whsec_abc"), false);
  const old = t - 1000;
  strictEqual(verifyBachsSignature(body, `t=${old},v1=${sign("whsec_abc", old)}`, "whsec_abc"), false);
  strictEqual(verifyBachsSignature(body, null, "whsec_abc"), false);
});

test("Flutterwave webhooks need the exact secret hash", () => {
  strictEqual(verifyFlutterwaveHash("hash", "hash"), true);
  strictEqual(verifyFlutterwaveHash("other", "hash"), false);
  strictEqual(verifyFlutterwaveHash(null, "hash"), false);
});

test("payment starts on the active gateway when it is healthy", async () => {
  const m = mockFetch(() => Response.json({ status: "success", data: { link: "https://flw.test/pay" } }));
  try {
    const started = await startPayment(order, "https://shop.test", settings());
    deepStrictEqual([started.gateway, started.url, started.failedOverFrom], ["flutterwave", "https://flw.test/pay", null]);
    strictEqual(m.calls.length, 1);
  } finally {
    m.restore();
  }
});

test("when Flutterwave is down the payment automatically switches to Bachs", async () => {
  const m = mockFetch((url) =>
    url.includes("flutterwave")
      ? new Response("Service unavailable", { status: 503 })
      : Response.json({ id: "chk_1", checkout_url: "https://checkout.bachs.io/c/abc", status: "open" }, { status: 201 }),
  );
  try {
    const started = await startPayment(order, "https://shop.test", settings());
    deepStrictEqual(
      [started.gateway, started.url, started.checkoutId, started.failedOverFrom],
      ["bachs", "https://checkout.bachs.io/c/abc", "chk_1", "flutterwave"],
    );
  } finally {
    m.restore();
  }
});

test("with failover off, a down gateway is not silently replaced", async () => {
  const m = mockFetch(() => new Response("down", { status: 503 }));
  try {
    await rejects(startPayment(order, "https://shop.test", settings({ auto_failover: false })));
    strictEqual(m.calls.length, 1);
  } finally {
    m.restore();
  }
});

test("an unconfigured fallback gateway is skipped and the failure is reported", async () => {
  const m = mockFetch(() => new Response("down", { status: 503 }));
  try {
    await rejects(startPayment(order, "https://shop.test", settings({ bachs_api_key: null })), /not configured/);
  } finally {
    m.restore();
  }
});

test("Bachs is the active gateway when switched, and Flutterwave takes over if Bachs fails", async () => {
  const m = mockFetch((url) =>
    url.includes("bachs") ? new Response("down", { status: 502 }) : Response.json({ status: "success", data: { link: "https://flw.test/pay" } }),
  );
  try {
    const started = await startPayment(order, "https://shop.test", settings({ active_gateway: "bachs" }));
    deepStrictEqual([started.gateway, started.failedOverFrom], ["flutterwave", "bachs"]);
  } finally {
    m.restore();
  }
});
