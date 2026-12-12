import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { useId, useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, Minus, Plus, ShoppingCart, Trash2 } from "lucide-react";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { listPublicStoreProducts } from "@/lib/store.functions";
import { getStoreCheckoutStatus, startStoreCheckout } from "@/lib/store-orders.functions";
import { formatStorePrice } from "@/lib/store";
import { checkoutSchema, priceOrder } from "@/lib/payments";
import { removeFromCart, setCartQuantity, useCart } from "@/lib/cart";

const productsQuery = queryOptions({ queryKey: ["store", "products"], queryFn: () => listPublicStoreProducts() });

export const Route = createFileRoute("/cart")({
  head: () => ({
    meta: [{ title: "Your cart — King Shipping Trading Store" }, { name: "robots", content: "noindex" }],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(productsQuery),
  component: CartPage,
});

function CartPage() {
  const id = useId();
  const lines = useCart();
  const { data: products } = useSuspenseQuery(productsQuery);
  const { data: checkout } = useQuery({ queryKey: ["store", "checkout-status"], queryFn: () => getStoreCheckoutStatus(), staleTime: 60_000 });
  const start = useServerFn(startStoreCheckout);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const rows = lines.map((l) => ({ ...l, product: products.find((p) => p.id === l.productId) }));
  const buyable = rows.filter((r) => r.product && Number(r.product.price) > 0);
  const unavailable = rows.filter((r) => !r.product || Number(r.product.price) <= 0);
  const currency = buyable[0]?.product?.currency ?? "NGN";
  const pricing = priceOrder(
    buyable.map((r) => ({
      unitPrice: Number(r.product!.price),
      quantity: r.quantity,
      categorySlug: r.product!.product_categories?.slug ?? null,
    })),
  );
  const { subtotal, discountAmount, discountPercent, total } = pricing;

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    setError(null);
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    const parsed = checkoutSchema.safeParse({
      ...fields,
      items: buyable.map((r) => ({ productId: r.productId, quantity: r.quantity })),
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Please check your details.");
      return;
    }
    setPending(true);
    try {
      const result = await start({ data: parsed.data });
      if (result.ok) {
        window.location.assign(result.url);
        return;
      }
      setError(result.message);
    } catch {
      setError("We could not start your payment. Please try again.");
    }
    setPending(false);
  }

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-[1400px] px-4 py-12 md:px-6 md:py-16 lg:px-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h1 className="font-display text-4xl uppercase leading-[0.95] tracking-tight md:text-5xl">Your cart</h1>
          {lines.length > 0 && (
            <Link
              to="/store"
              className="text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-primary hover:underline"
            >
              Continue shopping
            </Link>
          )}
        </div>

        {lines.length === 0 ? (
          <div className="py-16 text-center">
            <ShoppingCart className="mx-auto h-10 w-10 text-muted-foreground/50" aria-hidden />
            <p className="mt-4 text-muted-foreground">Your cart is empty.</p>
            <Link to="/store" className="mt-6 inline-block text-primary underline">Continue shopping</Link>
          </div>
        ) : (
          <div className="mt-10 grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:gap-16">
            <div>
              <ul className="divide-y divide-border border-y border-border">
                {rows.map((r) => (
                  <li key={r.productId} className="flex items-center gap-4 py-4">
                    <div className="h-20 w-20 shrink-0 overflow-hidden bg-muted">
                      {r.product?.image_url && <img src={r.product.image_url} alt="" className="h-full w-full object-cover" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      {r.product ? (
                        <Link to="/store/$slug" params={{ slug: r.product.slug }} className="font-semibold hover:text-primary">{r.product.name}</Link>
                      ) : (
                        <p className="font-semibold text-muted-foreground">No longer available</p>
                      )}
                      <p className="mt-1 text-sm text-muted-foreground">
                        {r.product && Number(r.product.price) > 0 ? formatStorePrice(Number(r.product.price), r.product.currency) : "Price on request — send an enquiry instead"}
                      </p>
                      <div className="mt-2 inline-flex items-center border border-border">
                        <button type="button" aria-label="Decrease quantity" className="flex h-8 w-8 items-center justify-center hover:bg-secondary" onClick={() => setCartQuantity(r.productId, r.quantity - 1)}>
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-9 text-center text-sm font-semibold" aria-live="polite">{r.quantity}</span>
                        <button type="button" aria-label="Increase quantity" className="flex h-8 w-8 items-center justify-center hover:bg-secondary" onClick={() => setCartQuantity(r.productId, r.quantity + 1)}>
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      {r.product && Number(r.product.price) > 0 && (
                        <p className="font-semibold">{formatStorePrice(Number(r.product.price) * r.quantity, r.product.currency)}</p>
                      )}
                      <button type="button" aria-label="Remove from cart" className="text-muted-foreground hover:text-destructive" onClick={() => removeFromCart(r.productId)}>
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
              {unavailable.length > 0 && (
                <p className="mt-4 text-sm text-muted-foreground">
                  Items without an online price are left out of the payment. Remove them, or request them through their product page.
                </p>
              )}
              <div className="mt-6 space-y-2 text-sm">
                <p className="flex items-center justify-between text-muted-foreground">
                  <span>Subtotal</span>
                  <span>{formatStorePrice(subtotal, currency)}</span>
                </p>
                {discountAmount > 0 ? (
                  <p className="flex items-center justify-between text-primary">
                    <span>Discount ({discountPercent}%)</span>
                    <span>−{formatStorePrice(discountAmount, currency)}</span>
                  </p>
                ) : (
                  <p className="text-muted-foreground">
                    Add items to reach $500 for 10% off, $1,000 for 20%, or $5,000 for 25%. Bond items already include 10% off. Drinking water is capped at 10%.
                  </p>
                )}
                <p className="flex items-center justify-between text-lg font-semibold text-foreground">
                  <span>Total</span>
                  <span>{formatStorePrice(total, currency)}</span>
                </p>
              </div>
            </div>

            <div>
              <h2 className="font-display text-2xl uppercase">Your details</h2>
              {checkout && !checkout.enabled ? (
                <p className="mt-4 text-muted-foreground">
                  Online payment is not available yet. Please <Link to="/contact" className="text-primary underline">contact us</Link> to order these items.
                </p>
              ) : (
                <form onSubmit={onSubmit} className="mt-6 space-y-4" aria-label="Checkout">
                  <fieldset disabled={pending} className="space-y-4">
                    <div className="space-y-2"><Label htmlFor={`${id}-name`}>Name *</Label><Input id={`${id}-name`} name="name" autoComplete="name" required minLength={2} maxLength={120} /></div>
                    <div className="space-y-2"><Label htmlFor={`${id}-company`}>Company name *</Label><Input id={`${id}-company`} name="companyName" autoComplete="organization" required minLength={2} maxLength={160} /></div>
                    <div className="space-y-2"><Label htmlFor={`${id}-email`}>Email address *</Label><Input id={`${id}-email`} name="email" type="email" autoComplete="email" required maxLength={255} /></div>
                    <div className="space-y-2"><Label htmlFor={`${id}-phone`}>Phone number *</Label><Input id={`${id}-phone`} name="phone" type="tel" autoComplete="tel" required minLength={7} maxLength={40} /></div>
                    <div className="space-y-2"><Label htmlFor={`${id}-address`}>Delivery address *</Label><Textarea id={`${id}-address`} name="address" rows={3} required minLength={8} maxLength={500} autoComplete="street-address" /></div>
                    <div className="space-y-2"><Label htmlFor={`${id}-notes`}>Notes</Label><Textarea id={`${id}-notes`} name="notes" rows={2} maxLength={1000} /></div>
                    <div hidden aria-hidden="true"><label htmlFor={`${id}-website`}>Website</label><input id={`${id}-website`} name="website" tabIndex={-1} autoComplete="off" /></div>
                  </fieldset>
                  {error && <p role="alert" className="text-destructive">{error}</p>}
                  <Button type="submit" size="lg" className="w-full" disabled={pending || buyable.length === 0}>
                    {pending ? <><Loader2 className="animate-spin" aria-hidden /> Preparing secure payment…</> : `Pay ${formatStorePrice(total, currency)}`}
                  </Button>
                  <p className="text-xs text-muted-foreground">You will be taken to our secure payment partner to complete payment.</p>
                </form>
              )}
            </div>
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
