import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { queryOptions, useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ArrowLeft, ShoppingCart } from "lucide-react";
import { addToCart } from "@/lib/cart";
import { getStoreCheckoutStatus } from "@/lib/store-orders.functions";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { OilGasEnquiryForm } from "@/components/site/oilgas-enquiry-form";
import { ProductCard } from "@/components/site/product-card";
import { getPublicStoreProduct, listPublicStoreProducts } from "@/lib/store.functions";
import { STORE_DELIVERY_NOTE, formatStorePrice } from "@/lib/store";

const productQuery = (slug: string) =>
  queryOptions({ queryKey: ["store", "product", slug], queryFn: () => getPublicStoreProduct({ data: { slug } }) });

export const Route = createFileRoute("/store/$slug")({
  loader: async ({ context, params }) => {
    const product = await context.queryClient.ensureQueryData(productQuery(params.slug));
    if (!product) throw notFound();
    return product;
  },
  head: ({ loaderData, params }) => {
    if (!loaderData) return { meta: [{ title: "Product unavailable — King Shipping Trading" }, { name: "robots", content: "noindex" }] };
    const desc = loaderData.description.slice(0, 160) || `${loaderData.name} — from King Shipping Trading.`;
    const meta = [
      { title: `${loaderData.name} — King Shipping Trading Store` },
      { name: "description", content: desc },
      { property: "og:title", content: loaderData.name },
      { property: "og:description", content: desc },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ];
    if (loaderData.image_url?.startsWith("https://")) {
      meta.push({ property: "og:image", content: loaderData.image_url }, { name: "twitter:image", content: loaderData.image_url });
    }
    return { meta, links: [{ rel: "canonical", href: `https://kingshippingtradings.com/store/${params.slug}` }] };
  },
  notFoundComponent: () => (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-2xl px-4 py-24 text-center">
        <h1 className="font-display text-3xl uppercase">Product not found</h1>
        <Link to="/store" className="mt-6 inline-block text-primary underline">Back to the store</Link>
      </main>
      <SiteFooter />
    </div>
  ),
  component: ProductPage,
});

function ProductPage() {
  const { slug } = Route.useParams();
  const { data: product } = useSuspenseQuery(productQuery(slug));
  const { data: checkout } = useQuery({ queryKey: ["store", "checkout-status"], queryFn: () => getStoreCheckoutStatus(), staleTime: 60_000 });
  const { data: allProducts = [] } = useQuery({ queryKey: ["store", "products"], queryFn: () => listPublicStoreProducts(), staleTime: 60_000 });
  const [added, setAdded] = useState(false);
  if (!product) return null;
  const related = allProducts.filter((p) => p.id !== product.id && p.category_id && p.category_id === product.category_id).slice(0, 4);
  const canBuy = Boolean(checkout?.enabled) && Number(product.price) > 0;
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main>
        <article className="mx-auto max-w-[1400px] px-4 py-10 md:px-6 md:py-16 lg:px-10">
          <Link to="/store" className="inline-flex items-center gap-2 text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-muted-foreground hover:text-primary">
            <ArrowLeft className="h-4 w-4" aria-hidden /> All products
          </Link>
          <div className="mt-8 grid gap-10 md:grid-cols-2 lg:gap-16">
            <div className="aspect-square overflow-hidden bg-muted">
              {product.image_url ? (
                <img src={product.image_url} alt={product.name} className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full items-center justify-center font-display text-4xl uppercase text-muted-foreground/40">KST</div>
              )}
            </div>
            <div>
              {product.product_categories?.name && (
                <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-primary">{product.product_categories.name}</p>
              )}
              <h1 className="mt-3 break-words font-display text-3xl uppercase leading-[1.05] tracking-tight md:text-5xl">{product.name}</h1>
              <p className="mt-5 text-2xl font-semibold">
                {Number(product.price) > 0 ? formatStorePrice(Number(product.price), product.currency) : "Price on request"}
              </p>
              <p className="mt-2 text-sm font-semibold text-primary">{STORE_DELIVERY_NOTE}</p>
              {product.description && (
                <p className="mt-6 whitespace-pre-line break-words leading-relaxed text-muted-foreground">{product.description}</p>
              )}
              <div className="mt-8 flex flex-wrap items-center gap-3">
                {canBuy && (
                  <button
                    type="button"
                    onClick={() => {
                      addToCart(product.id);
                      setAdded(true);
                    }}
                    className="inline-flex h-11 items-center gap-2 bg-primary px-6 text-[0.75rem] font-semibold uppercase tracking-[0.16em] text-primary-foreground hover:bg-primary/90"
                  >
                    <ShoppingCart className="h-4 w-4" aria-hidden /> Add to cart
                  </button>
                )}
                <a
                  href="#enquiry"
                  className={
                    canBuy
                      ? "inline-flex h-11 items-center border border-foreground/20 px-6 text-[0.75rem] font-semibold uppercase tracking-[0.16em] hover:border-primary hover:text-primary"
                      : "inline-flex h-11 items-center bg-primary px-6 text-[0.75rem] font-semibold uppercase tracking-[0.16em] text-primary-foreground hover:bg-primary/90"
                  }
                >
                  Request this product
                </a>
              </div>
              {added && (
                <p role="status" className="mt-4 text-sm">
                  Added to your cart.{" "}
                  <Link to="/cart" className="font-semibold text-primary underline">
                    View cart &amp; pay
                  </Link>
                </p>
              )}
            </div>
          </div>
        </article>
        {related.length > 0 && (
          <section className="border-t border-border" aria-labelledby="related-heading">
            <div className="mx-auto max-w-[1400px] px-4 py-12 md:px-6 lg:px-10">
              <h2 id="related-heading" className="font-display text-2xl uppercase tracking-tight">More from this category</h2>
              <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
                {related.map((p) => (
                  <li key={p.id}>
                    <ProductCard product={p} canBuy={Boolean(checkout?.enabled)} />
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}
        <OilGasEnquiryForm key={product.id} service="Contact us" productId={product.id} title="Request this product" label={product.name} />
      </main>
      <SiteFooter />
    </div>
  );
}
