import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { CheckCircle2, Clock, XCircle } from "lucide-react";
import { z } from "zod";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { getStoreOrderStatus } from "@/lib/store-orders.functions";
import { isRevenueOrderStatus } from "@/lib/payments";
import { formatStorePrice } from "@/lib/store";
import { clearCart } from "@/lib/cart";

export const Route = createFileRoute("/checkout/complete")({
  validateSearch: (search: Record<string, unknown>) =>
    z.object({ order: z.string().regex(/^KST-[A-F0-9]{10}$/).optional().catch(undefined) }).parse(search),
  head: () => ({ meta: [{ title: "Order status — King Shipping Trading" }, { name: "robots", content: "noindex" }] }),
  component: CheckoutComplete,
});

function CheckoutComplete() {
  const { order: orderNumber } = Route.useSearch();
  const { data: order, isLoading } = useQuery({
    queryKey: ["store", "order", orderNumber],
    enabled: Boolean(orderNumber),
    queryFn: () => getStoreOrderStatus({ data: { orderNumber: orderNumber! } }),
    // The gateway's confirmation can arrive a few seconds after the redirect, so keep checking while pending.
    refetchInterval: (query) => (query.state.data?.status === "pending" ? 4000 : false),
  });

  useEffect(() => {
    if (order && isRevenueOrderStatus(order.status)) clearCart();
  }, [order?.status]);

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-xl px-4 py-20 text-center">
        {!orderNumber || (!isLoading && !order) ? (
          <>
            <XCircle className="mx-auto h-12 w-12 text-muted-foreground" aria-hidden />
            <h1 className="mt-6 font-display text-3xl uppercase">Order not found</h1>
            <Link to="/store" className="mt-6 inline-block text-primary underline">Back to the store</Link>
          </>
        ) : isLoading || !order ? (
          <p className="text-muted-foreground">Checking your payment…</p>
        ) : isRevenueOrderStatus(order.status) ? (
          <>
            <CheckCircle2 className="mx-auto h-12 w-12 text-primary" aria-hidden />
            <h1 className="mt-6 font-display text-3xl uppercase">Payment received</h1>
            <p className="mt-4 text-muted-foreground">
              Thank you. Your order <strong className="text-foreground">{order.orderNumber}</strong> ({formatStorePrice(order.total, order.currency)}) is confirmed and a receipt is on its way to your email. Our team will contact you about delivery.
            </p>
            <Link to="/store" className="mt-8 inline-block text-primary underline">Continue shopping</Link>
          </>
        ) : order.status === "pending" ? (
          <>
            <Clock className="mx-auto h-12 w-12 text-muted-foreground" aria-hidden />
            <h1 className="mt-6 font-display text-3xl uppercase">Waiting for confirmation</h1>
            <p className="mt-4 text-muted-foreground">
              We have not received confirmation for order <strong className="text-foreground">{order.orderNumber}</strong> yet. This page updates automatically. If you cancelled the payment, you can return to your cart and try again.
            </p>
            <Link to="/cart" className="mt-8 inline-block text-primary underline">Back to cart</Link>
          </>
        ) : (
          <>
            <XCircle className="mx-auto h-12 w-12 text-destructive" aria-hidden />
            <h1 className="mt-6 font-display text-3xl uppercase">Payment not completed</h1>
            <p className="mt-4 text-muted-foreground">Order {order.orderNumber} was not paid. You have not been charged. Your cart is still saved.</p>
            <Link to="/cart" className="mt-8 inline-block text-primary underline">Back to cart</Link>
          </>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
