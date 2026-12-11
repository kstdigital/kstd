import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Check, ShoppingCart } from "lucide-react";
import { addToCart } from "@/lib/cart";
import { formatStorePrice } from "@/lib/store";

export type StoreCardProduct = {
  id: string;
  name: string;
  slug: string;
  price: number | string;
  currency: string;
  image_url: string | null;
  product_categories?: { name: string; slug: string } | null;
};

const eyebrow = "text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-primary";

export function ProductCard({ product, canBuy }: { product: StoreCardProduct; canBuy: boolean }) {
  const [added, setAdded] = useState(false);
  const price = Number(product.price);
  const hasPrice = price > 0;

  return (
    <article className="group flex h-full flex-col border border-border bg-card transition-shadow duration-300 hover:shadow-lg">
      <Link to="/store/$slug" params={{ slug: product.slug }} className="relative block aspect-square overflow-hidden bg-muted" aria-label={product.name} tabIndex={-1}>
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center font-display text-2xl uppercase text-muted-foreground/40">KST</div>
        )}
        {!hasPrice && (
          <span className="absolute left-3 top-3 bg-foreground px-2.5 py-1 text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-background">
            Quote only
          </span>
        )}
      </Link>
      <div className="flex flex-1 flex-col p-4">
        {product.product_categories?.name && <p className={eyebrow}>{product.product_categories.name}</p>}
        <h2 className="mt-2 line-clamp-2 min-h-[2.6rem] break-words font-display text-base uppercase leading-tight tracking-tight">
          <Link to="/store/$slug" params={{ slug: product.slug }} className="hover:text-primary">
            {product.name}
          </Link>
        </h2>
        <div className="mt-auto pt-4">
          <p className="text-lg font-bold">{hasPrice ? formatStorePrice(price, product.currency) : "Price on request"}</p>
          {canBuy && hasPrice ? (
            <button
              type="button"
              onClick={() => {
                addToCart(product.id);
                setAdded(true);
                window.setTimeout(() => setAdded(false), 2000);
              }}
              className="mt-3 inline-flex h-10 w-full items-center justify-center gap-2 bg-primary text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-primary-foreground transition-colors hover:bg-primary/90"
            >
              {added ? <Check className="h-4 w-4" aria-hidden /> : <ShoppingCart className="h-4 w-4" aria-hidden />}
              <span aria-live="polite">{added ? "Added" : "Add to cart"}</span>
            </button>
          ) : (
            <Link
              to="/store/$slug"
              params={{ slug: product.slug }}
              className="mt-3 inline-flex h-10 w-full items-center justify-center border border-foreground/20 text-[0.7rem] font-semibold uppercase tracking-[0.16em] transition-colors hover:border-primary hover:text-primary"
            >
              {hasPrice ? "View product" : "Request a quote"}
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
