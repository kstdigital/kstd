import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { EmptyState, Panel, StatCard, StatusBadge } from "@/components/dashboard/ui";
import { GATEWAY_LABELS } from "@/lib/payments";
import { listStoreOrders } from "@/lib/store-orders.functions";
import { formatStorePrice } from "@/lib/store";

export function StoreOrders() {
  const { data: orders = [], isLoading, error } = useQuery({
    queryKey: ["store-admin", "orders"],
    queryFn: () => listStoreOrders(),
    refetchInterval: 30_000,
  });
  const [openId, setOpenId] = useState<string | null>(null);

  const paid = orders.filter((o) => o.status === "paid");
  const revenue = paid.reduce((sum, o) => sum + Number(o.total), 0);

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard label="Orders" value={String(orders.length)} />
        <StatCard label="Paid" value={String(paid.length)} />
        <StatCard label="Paid total" value={formatStorePrice(revenue)} />
      </div>
      <Panel title="Orders" description="Online store orders. A customer's order becomes Paid only after the gateway confirms the payment.">
        {isLoading ? (
          <EmptyState message="Loading orders…" />
        ) : error ? (
          <EmptyState message="You do not have access to store orders." />
        ) : orders.length === 0 ? (
          <EmptyState message="No orders yet." />
        ) : (
          <ul className="divide-y divide-border">
            {orders.map((o) => (
              <li key={o.id} className="py-3">
                <button type="button" className="flex w-full items-center justify-between gap-3 text-left" aria-expanded={openId === o.id} onClick={() => setOpenId(openId === o.id ? null : o.id)}>
                  <div className="min-w-0">
                    <p className="truncate font-bold">{o.order_number} · {o.customer_name}</p>
                    <p className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                      <StatusBadge value={o.status} />
                      {new Date(o.created_at).toLocaleString()}
                      {o.gateway && <> · via {GATEWAY_LABELS[o.gateway]}</>}
                      {o.failed_over_from && <> · switched from {GATEWAY_LABELS[o.failed_over_from]}</>}
                    </p>
                  </div>
                  <p className="shrink-0 font-semibold">{formatStorePrice(Number(o.total), o.currency)}</p>
                </button>
                {openId === o.id && (
                  <div className="mt-3 space-y-3 rounded border border-border bg-muted/30 p-3 text-sm">
                    <ul className="space-y-1">
                      {o.store_order_items.map((i) => (
                        <li key={i.id} className="flex justify-between gap-3">
                          <span>{i.quantity} × {i.name}</span>
                          <span>{formatStorePrice(Number(i.line_total), o.currency)}</span>
                        </li>
                      ))}
                    </ul>
                    {(Number(o.discount_amount) > 0 || o.subtotal != null) && (
                      <p className="text-xs text-muted-foreground">
                        Subtotal {formatStorePrice(Number(o.subtotal ?? o.total), o.currency)}
                        {Number(o.discount_amount) > 0 && (
                          <> · Discount {Number(o.discount_percent)}% (−{formatStorePrice(Number(o.discount_amount), o.currency)})</>
                        )}
                        {" · "}Total {formatStorePrice(Number(o.total), o.currency)}
                      </p>
                    )}
                    <p>
                      <strong>{o.customer_name}</strong>
                      {o.company_name && <> · {o.company_name}</>}
                      {" · "}
                      <a className="text-primary underline" href={`mailto:${o.customer_email}`}>{o.customer_email}</a>
                      {o.customer_phone && <> · {o.customer_phone}</>}
                    </p>
                    {o.delivery_address && <p className="whitespace-pre-line text-muted-foreground">Deliver to: {o.delivery_address}</p>}
                    {o.notes && <p className="whitespace-pre-line text-muted-foreground">Notes: {o.notes}</p>}
                    {o.payment_error && (
                      <p className="rounded border border-destructive/30 bg-destructive/5 px-2 py-1.5 text-xs text-destructive">
                        Payment start failed: {o.payment_error}
                      </p>
                    )}
                    {o.paid_at && <p className="text-xs text-muted-foreground">Paid {new Date(o.paid_at).toLocaleString()}</p>}
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}
