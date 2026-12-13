import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { EmptyState, Panel, StatCard, StatusBadge } from "@/components/dashboard/ui";
import {
  FULFILLMENT_ACTION_LABELS,
  FULFILLMENT_NEXT,
  GATEWAY_LABELS,
  ORDER_STATUS_FILTERS,
  isRevenueOrderStatus,
  type OrderStatusFilter,
  type StoreOrderStatus,
} from "@/lib/payments";
import {
  deleteStoreOrder,
  listStoreOrders,
  resendStorePaymentInvoice,
  updateStoreOrderFulfillment,
} from "@/lib/store-orders.functions";
import { STORE_CURRENCY, formatStorePrice } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function StoreOrders() {
  const queryClient = useQueryClient();
  const { data: orders = [], isLoading, error } = useQuery({
    queryKey: ["store-admin", "orders"],
    queryFn: () => listStoreOrders(),
    refetchInterval: 30_000,
  });
  const [openId, setOpenId] = useState<string | null>(null);
  const [filter, setFilter] = useState<OrderStatusFilter>("all");
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionOk, setActionOk] = useState<string | null>(null);

  const paidOrders = orders.filter((o) => isRevenueOrderStatus(o.status));
  const revenue = paidOrders.reduce((sum, o) => sum + Number(o.total), 0);
  const inProgress = orders.filter((o) => o.status === "in_progress").length;
  const sentOut = orders.filter((o) => o.status === "sent_out").length;
  const delivered = orders.filter((o) => o.status === "delivered").length;

  const filtered = useMemo(
    () => (filter === "all" ? orders : orders.filter((o) => o.status === filter)),
    [orders, filter],
  );

  const refresh = () => void queryClient.invalidateQueries({ queryKey: ["store-admin", "orders"] });

  const advance = useMutation({
    mutationFn: (input: { orderId: string; status: "in_progress" | "sent_out" | "delivered" }) =>
      updateStoreOrderFulfillment({ data: input }),
    onSuccess: (result) => {
      if (!result.ok) {
        setActionOk(null);
        setActionError(result.error);
        return;
      }
      setActionError(null);
      setActionOk("Order stage updated. Customer and ops were emailed.");
      refresh();
    },
    onError: (e: Error) => {
      setActionOk(null);
      setActionError(e.message);
    },
  });

  const resendInvoice = useMutation({
    mutationFn: (orderId: string) => resendStorePaymentInvoice({ data: { orderId } }),
    onSuccess: (result) => {
      if (!result.ok) {
        setActionOk(null);
        setActionError(result.error);
        refresh();
        return;
      }
      setActionError(null);
      setActionOk(`Payment invoice emailed for ${result.orderNumber}.`);
      refresh();
    },
    onError: (e: Error) => {
      setActionOk(null);
      setActionError(e.message);
    },
  });

  const removeOrder = useMutation({
    mutationFn: (orderId: string) => deleteStoreOrder({ data: { orderId } }),
    onSuccess: (result) => {
      if (!result.ok) {
        setActionOk(null);
        setActionError(result.error);
        return;
      }
      setActionError(null);
      setActionOk(`Deleted order ${result.orderNumber}.`);
      setOpenId(null);
      refresh();
    },
    onError: (e: Error) => {
      setActionOk(null);
      setActionError(e.message);
    },
  });

  const busy = advance.isPending || resendInvoice.isPending || removeOrder.isPending;

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard label="Orders" value={String(orders.length)} />
        <StatCard label="Paid" value={String(paidOrders.length)} />
        <StatCard label="Paid total" value={formatStorePrice(revenue, STORE_CURRENCY)} />
        <StatCard label="In progress" value={String(inProgress)} />
        <StatCard label="Sent out" value={String(sentOut)} />
        <StatCard label="Delivered" value={String(delivered)} />
      </div>

      <Panel
        title="Orders"
        description="After payment, move each order through In progress → Sent out → Delivered. Failed or unpaid orders can be deleted or sent a fresh payment invoice."
      >
        <div className="mb-4 flex flex-wrap gap-2">
          {ORDER_STATUS_FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={cn(
                "rounded border px-2.5 py-1 text-xs font-semibold uppercase tracking-wide",
                filter === f.id
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-muted-foreground hover:text-foreground",
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
        {actionError && (
          <p className="mb-3 rounded border border-destructive/30 bg-destructive/5 px-2 py-1.5 text-xs text-destructive">
            {actionError}
          </p>
        )}
        {actionOk && (
          <p className="mb-3 rounded border border-border bg-muted/40 px-2 py-1.5 text-xs text-muted-foreground">
            {actionOk}
          </p>
        )}
        {isLoading ? (
          <EmptyState message="Loading orders…" />
        ) : error ? (
          <EmptyState message="You do not have access to store orders." />
        ) : filtered.length === 0 ? (
          <EmptyState message={filter === "all" ? "No orders yet." : "No orders in this stage."} />
        ) : (
          <ul className="divide-y divide-border">
            {filtered.map((o) => {
              const next = FULFILLMENT_NEXT[o.status as StoreOrderStatus];
              const nextLabel = next ? FULFILLMENT_ACTION_LABELS[next] : null;
              const canResend = o.status === "pending" || o.status === "failed";
              const canDelete = o.status === "failed" || o.status === "cancelled";
              return (
                <li key={o.id} className="py-3">
                  <button
                    type="button"
                    className="flex w-full items-center justify-between gap-3 text-left"
                    aria-expanded={openId === o.id}
                    onClick={() => setOpenId(openId === o.id ? null : o.id)}
                  >
                    <div className="min-w-0">
                      <p className="truncate font-bold">
                        {o.order_number} · {o.customer_name}
                      </p>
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
                            <span>
                              {i.quantity} × {i.name}
                            </span>
                            <span>{formatStorePrice(Number(i.line_total), o.currency)}</span>
                          </li>
                        ))}
                      </ul>
                      {(Number(o.discount_amount) > 0 || o.subtotal != null) && (
                        <p className="text-xs text-muted-foreground">
                          Subtotal {formatStorePrice(Number(o.subtotal ?? o.total), o.currency)}
                          {Number(o.discount_amount) > 0 && (
                            <>
                              {" "}
                              · Discount {Number(o.discount_percent)}% (−
                              {formatStorePrice(Number(o.discount_amount), o.currency)})
                            </>
                          )}
                          {" · "}Total {formatStorePrice(Number(o.total), o.currency)}
                        </p>
                      )}
                      <p>
                        <strong>{o.customer_name}</strong>
                        {o.company_name && <> · {o.company_name}</>}
                        {" · "}
                        <a className="text-primary underline" href={`mailto:${o.customer_email}`}>
                          {o.customer_email}
                        </a>
                        {o.customer_phone && <> · {o.customer_phone}</>}
                      </p>
                      {o.delivery_address && (
                        <p className="whitespace-pre-line text-muted-foreground">Deliver to: {o.delivery_address}</p>
                      )}
                      {o.notes && <p className="whitespace-pre-line text-muted-foreground">Notes: {o.notes}</p>}
                      {o.payment_error && (
                        <p className="rounded border border-destructive/30 bg-destructive/5 px-2 py-1.5 text-xs text-destructive">
                          Payment start failed: {o.payment_error}
                        </p>
                      )}
                      {o.paid_at && (
                        <p className="text-xs text-muted-foreground">Paid {new Date(o.paid_at).toLocaleString()}</p>
                      )}
                      {(next || canResend || canDelete) && (
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          {next && nextLabel && (
                            <Button
                              type="button"
                              size="sm"
                              disabled={busy}
                              onClick={(e) => {
                                e.stopPropagation();
                                advance.mutate({
                                  orderId: o.id,
                                  status: next as "in_progress" | "sent_out" | "delivered",
                                });
                              }}
                            >
                              {advance.isPending ? "Updating…" : nextLabel}
                            </Button>
                          )}
                          {canResend && (
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              disabled={busy}
                              onClick={(e) => {
                                e.stopPropagation();
                                resendInvoice.mutate(o.id);
                              }}
                            >
                              {resendInvoice.isPending ? "Sending…" : "Resend payment invoice"}
                            </Button>
                          )}
                          {canDelete && (
                            <Button
                              type="button"
                              size="sm"
                              variant="destructive"
                              disabled={busy}
                              onClick={(e) => {
                                e.stopPropagation();
                                if (
                                  !window.confirm(
                                    `Delete order ${o.order_number}? This cannot be undone.`,
                                  )
                                ) {
                                  return;
                                }
                                removeOrder.mutate(o.id);
                              }}
                            >
                              {removeOrder.isPending ? "Deleting…" : "Delete order"}
                            </Button>
                          )}
                        </div>
                      )}
                      {(next || canResend) && (
                        <p className="text-xs text-muted-foreground">
                          {next
                            ? "Stage updates email the customer, staff, and ops."
                            : "Resend creates a fresh payment link and emails it to the customer (copy to staff and ops)."}
                        </p>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </Panel>
    </div>
  );
}
