import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Minus, Plus, ShoppingCart, Trash2 } from "lucide-react";
import {
  cartCount,
  closeCartDrawer,
  removeFromCart,
  setCartDrawerOpen,
  setCartQuantity,
  useCart,
  useCartDrawerOpen,
} from "@/lib/cart";
import { formatStorePrice } from "@/lib/store";
import { listPublicStoreProducts } from "@/lib/store.functions";
import { priceOrder } from "@/lib/payments";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";

export function CartDrawer() {
  const open = useCartDrawerOpen();
  const lines = useCart();
  const { data: products = [] } = useQuery({
    queryKey: ["store", "products"],
    queryFn: () => listPublicStoreProducts(),
    staleTime: 60_000,
    enabled: open || lines.length > 0,
  });

  const rows = lines.map((l) => ({ ...l, product: products.find((p) => p.id === l.productId) }));
  const buyable = rows.filter((r) => r.product && Number(r.product.price) > 0);
  const currency = buyable[0]?.product?.currency ?? "USD";
  const pricing = priceOrder(
    buyable.map((r) => ({
      unitPrice: Number(r.product!.price),
      quantity: r.quantity,
      categorySlug: r.product!.product_categories?.slug ?? null,
    })),
  );
  const count = cartCount(lines);

  return (
    <Sheet open={open} onOpenChange={setCartDrawerOpen}>
      <SheetContent side="right" className="flex w-full flex-col gap-0 p-0 sm:max-w-md">
        <SheetHeader className="border-b border-border px-5 py-4 text-left">
          <SheetTitle className="font-display text-xl uppercase tracking-tight">Your cart</SheetTitle>
          <SheetDescription>
            {count === 0 ? "Your cart is empty." : `${count} item${count === 1 ? "" : "s"} in your cart`}
          </SheetDescription>
        </SheetHeader>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-5 py-10 text-center">
            <ShoppingCart className="h-10 w-10 text-muted-foreground/40" aria-hidden />
            <p className="text-muted-foreground">Add products from the store to get started.</p>
            <Link
              to="/store"
              onClick={closeCartDrawer}
              className="inline-flex h-11 items-center bg-primary px-5 text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-primary-foreground hover:bg-primary/90"
            >
              Continue shopping
            </Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 overflow-y-auto px-5 py-2">
              {rows.map((r) => (
                <li key={r.productId} className="flex gap-3 border-b border-border py-4">
                  <div className="h-16 w-16 shrink-0 overflow-hidden bg-muted">
                    {r.product?.image_url ? (
                      <img src={r.product.image_url} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full items-center justify-center font-display text-xs uppercase text-muted-foreground/40">
                        KST
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    {r.product ? (
                      <Link
                        to="/store/$slug"
                        params={{ slug: r.product.slug }}
                        onClick={closeCartDrawer}
                        className="line-clamp-2 text-sm font-semibold hover:text-primary"
                      >
                        {r.product.name}
                      </Link>
                    ) : (
                      <p className="text-sm font-semibold text-muted-foreground">No longer available</p>
                    )}
                    <p className="mt-1 text-xs text-muted-foreground">
                      {r.product && Number(r.product.price) > 0
                        ? formatStorePrice(Number(r.product.price), r.product.currency)
                        : "Price on request"}
                    </p>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <div className="inline-flex items-center border border-border">
                        <button
                          type="button"
                          aria-label="Decrease quantity"
                          className="flex h-7 w-7 items-center justify-center hover:bg-secondary"
                          onClick={() => setCartQuantity(r.productId, r.quantity - 1)}
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-8 text-center text-xs font-semibold" aria-live="polite">
                          {r.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label="Increase quantity"
                          className="flex h-7 w-7 items-center justify-center hover:bg-secondary"
                          onClick={() => setCartQuantity(r.productId, r.quantity + 1)}
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <button
                        type="button"
                        aria-label="Remove from cart"
                        className="text-muted-foreground hover:text-destructive"
                        onClick={() => removeFromCart(r.productId)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  {r.product && Number(r.product.price) > 0 && (
                    <p className="shrink-0 text-sm font-semibold">
                      {formatStorePrice(Number(r.product.price) * r.quantity, r.product.currency)}
                    </p>
                  )}
                </li>
              ))}
            </ul>

            <div className="space-y-3 border-t border-border px-5 py-4">
              {pricing.discountAmount > 0 && (
                <p className="flex justify-between text-sm text-primary">
                  <span>Discount ({pricing.discountPercent}%)</span>
                  <span>−{formatStorePrice(pricing.discountAmount, currency)}</span>
                </p>
              )}
              <p className="flex justify-between text-base font-semibold">
                <span>Total</span>
                <span>{formatStorePrice(pricing.total, currency)}</span>
              </p>
              <Link
                to="/cart"
                onClick={closeCartDrawer}
                className="flex h-11 w-full items-center justify-center bg-primary text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-primary-foreground hover:bg-primary/90"
              >
                Checkout
              </Link>
              <button
                type="button"
                onClick={closeCartDrawer}
                className="flex h-11 w-full items-center justify-center border border-foreground/20 text-[0.72rem] font-semibold uppercase tracking-[0.14em] hover:border-primary hover:text-primary"
              >
                Continue shopping
              </button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
