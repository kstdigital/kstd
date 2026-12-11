import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { ArrowRight, Search } from "lucide-react";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { listPublicStoreCategories, listPublicStoreProducts } from "@/lib/store.functions";
import { formatStorePrice } from "@/lib/store";
import { cn } from "@/lib/utils";

const categoriesQuery = queryOptions({ queryKey: ["store", "categories"], queryFn: () => listPublicStoreCategories() });
const productsQuery = queryOptions({ queryKey: ["store", "products"], queryFn: () => listPublicStoreProducts() });

export const Route = createFileRoute("/store/")({
  head: () => ({
    meta: [
      { title: "Store — King Shipping Trading" },
      { name: "description", content: "Browse marine, oil & gas and logistics supplies from King Shipping Trading and send an enquiry for any product." },
      { property: "og:title", content: "Store — King Shipping Trading" },
      { property: "og:description", content: "Browse supplies from King Shipping Trading and request a quote." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://kingshippingtradings.com/store" }],
  }),
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(categoriesQuery),
      context.queryClient.ensureQueryData(productsQuery),
    ]);
  },
  component: StorePage,
});

const eyebrow = "text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-primary";

function StorePage() {
  const { data: categories } = useSuspenseQuery(categoriesQuery);
  const { data: products } = useSuspenseQuery(productsQuery);
  const [category, setCategory] = useState<string>("all");
  const [term, setTerm] = useState("");

  const shown = useMemo(() => {
    const q = term.trim().toLowerCase();
    return products.filter(
      (p) =>
        (category === "all" || p.category_id === category) &&
        (!q || p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)),
    );
  }, [products, category, term]);

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main>
        <section className="border-b border-border">
          <div className="mx-auto max-w-[1400px] px-4 py-14 md:px-6 md:py-20 lg:px-10">
            <p className={eyebrow}>Store</p>
            <h1 className="mt-4 max-w-3xl font-display text-4xl uppercase leading-[0.95] tracking-tight md:text-6xl">
              Supplies from King Shipping
            </h1>
            <p className="mt-5 max-w-2xl text-muted-foreground">
              Browse our catalogue and send an enquiry for any product — our team will confirm availability, delivery and your final quote.
            </p>
            <div className="mt-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className="flex flex-wrap gap-2">
                {[{ id: "all", name: "All" }, ...categories].map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setCategory(c.id)}
                    className={cn(
                      "border px-4 py-2 text-[0.72rem] font-semibold uppercase tracking-[0.14em] transition-colors",
                      category === c.id ? "border-primary bg-primary text-primary-foreground" : "border-border hover:border-primary hover:text-primary",
                    )}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
              <label className="relative block w-full md:w-72">
                <span className="sr-only">Search products</span>
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
                <input
                  type="search"
                  value={term}
                  onChange={(e) => setTerm(e.target.value)}
                  placeholder="Search products"
                  className="h-10 w-full border border-border bg-background pl-9 pr-3 text-sm outline-none focus-visible:border-primary"
                />
              </label>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-[1400px] px-4 py-12 md:px-6 lg:px-10">
          {shown.length === 0 ? (
            <p className="py-16 text-center text-muted-foreground">
              {products.length === 0 ? "Our catalogue is being prepared. Please check back soon." : "No products match your search."}
            </p>
          ) : (
            <ul className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
              {shown.map((p) => (
                <li key={p.id}>
                  <Link to="/store/$slug" params={{ slug: p.slug }} className="group block">
                    <div className="aspect-square overflow-hidden bg-muted">
                      {p.image_url ? (
                        <img src={p.image_url} alt={p.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                      ) : (
                        <div className="flex h-full items-center justify-center font-display text-2xl uppercase text-muted-foreground/40">KST</div>
                      )}
                    </div>
                    {p.product_categories?.name && <p className={cn(eyebrow, "mt-5")}>{p.product_categories.name}</p>}
                    <h2 className="mt-2 font-display text-lg uppercase leading-tight tracking-tight group-hover:text-primary">{p.name}</h2>
                    <p className="mt-2 text-sm font-semibold">{Number(p.price) > 0 ? formatStorePrice(Number(p.price), p.currency) : "Price on request"}</p>
                    <span className="mt-3 inline-flex items-center gap-2 text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-primary">
                      View product <ArrowRight className="h-4 w-4" aria-hidden />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
