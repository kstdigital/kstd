import { createFileRoute } from "@tanstack/react-router";
import { queryOptions, useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { ProductCard } from "@/components/site/product-card";
import { listPublicStoreCategories, listPublicStoreProducts } from "@/lib/store.functions";
import { getStoreCheckoutStatus } from "@/lib/store-orders.functions";
import { STORE_DELIVERY_NOTE } from "@/lib/store";
import { cn } from "@/lib/utils";

const categoriesQuery = queryOptions({ queryKey: ["store", "categories"], queryFn: () => listPublicStoreCategories() });
const productsQuery = queryOptions({ queryKey: ["store", "products"], queryFn: () => listPublicStoreProducts() });

export const Route = createFileRoute("/store/")({
  head: () => ({
    meta: [
      { title: "Store — King Shipping Trading" },
      { name: "description", content: "Browse marine, oil & gas and logistics supplies from King Shipping Trading. Buy online or request a quote." },
      { property: "og:title", content: "Store — King Shipping Trading" },
      { property: "og:description", content: "Browse supplies from King Shipping Trading. Buy online or request a quote." },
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

const SORTS = {
  newest: "Newest",
  "price-asc": "Price: low to high",
  "price-desc": "Price: high to low",
  name: "Name A–Z",
} as const;
type SortKey = keyof typeof SORTS;

function StorePage() {
  const { data: categories } = useSuspenseQuery(categoriesQuery);
  const { data: products } = useSuspenseQuery(productsQuery);
  const { data: checkout } = useQuery({ queryKey: ["store", "checkout-status"], queryFn: () => getStoreCheckoutStatus(), staleTime: 60_000 });
  const [category, setCategory] = useState<string>("all");
  const [term, setTerm] = useState("");
  const [sort, setSort] = useState<SortKey>("newest");

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of products) if (p.category_id) map.set(p.category_id, (map.get(p.category_id) ?? 0) + 1);
    return map;
  }, [products]);

  const shown = useMemo(() => {
    const q = term.trim().toLowerCase();
    const filtered = products.filter(
      (p) =>
        (category === "all" || p.category_id === category) &&
        (!q || p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)),
    );
    const price = (p: (typeof products)[number]) => Number(p.price);
    // Quote-only products (no price) always sort after priced ones when ordering by price.
    const byPrice = (dir: 1 | -1) => (a: (typeof products)[number], b: (typeof products)[number]) => {
      if (!price(a) && !price(b)) return 0;
      if (!price(a)) return 1;
      if (!price(b)) return -1;
      return (price(a) - price(b)) * dir;
    };
    if (sort === "price-asc") return [...filtered].sort(byPrice(1));
    if (sort === "price-desc") return [...filtered].sort(byPrice(-1));
    if (sort === "name") return [...filtered].sort((a, b) => a.name.localeCompare(b.name));
    return filtered;
  }, [products, category, term, sort]);

  const online = Boolean(checkout?.enabled);

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main>
        <section className="border-b border-border bg-secondary/40">
          <div className="mx-auto max-w-[1400px] px-4 py-12 md:px-6 md:py-16 lg:px-10">
            <p className={eyebrow}>Store</p>
            <h1 className="mt-4 max-w-3xl font-display text-4xl uppercase leading-[0.95] tracking-tight md:text-6xl">
              Supplies from King Shipping
            </h1>
            <p className="mt-5 max-w-2xl text-muted-foreground">
              {online
                ? "Buy marine, oil & gas and logistics supplies online, or request a quote for bulk and made-to-order items."
                : "Browse our catalogue and send an enquiry for any product — our team will confirm availability, delivery and your final quote."}
            </p>
            <p className="mt-5 inline-block border border-primary/30 bg-primary/10 px-4 py-2 text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-primary">
              {STORE_DELIVERY_NOTE}
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-[1400px] px-4 py-8 md:px-6 lg:px-10">
          <div className="flex flex-col gap-4 border-b border-border pb-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
              {[{ id: "all", name: "All", count: products.length }, ...categories.map((c) => ({ id: c.id, name: c.name, count: counts.get(c.id) ?? 0 }))].map((c) => (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={category === c.id}
                  onClick={() => setCategory(c.id)}
                  className={cn(
                    "border px-4 py-2 text-[0.72rem] font-semibold uppercase tracking-[0.14em] transition-colors",
                    category === c.id ? "border-primary bg-primary text-primary-foreground" : "border-border hover:border-primary hover:text-primary",
                  )}
                >
                  {c.name} <span className="opacity-60">({c.count})</span>
                </button>
              ))}
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <label className="relative block w-full sm:w-64">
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
              <label className="flex items-center gap-2 text-sm">
                <span className="sr-only sm:not-sr-only text-muted-foreground">Sort</span>
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value as SortKey)}
                  className="h-10 w-full border border-border bg-background px-3 text-sm outline-none focus-visible:border-primary sm:w-auto"
                >
                  {(Object.keys(SORTS) as SortKey[]).map((k) => (
                    <option key={k} value={k}>{SORTS[k]}</option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          <p className="mt-5 text-sm text-muted-foreground" aria-live="polite">
            {shown.length} product{shown.length === 1 ? "" : "s"}
          </p>

          {shown.length === 0 ? (
            <p className="py-20 text-center text-muted-foreground">
              {products.length === 0 ? "Our catalogue is being prepared. Please check back soon." : "No products match your search."}
            </p>
          ) : (
            <ul className="mt-6 grid grid-cols-2 gap-3 pb-12 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
              {shown.map((p) => (
                <li key={p.id}>
                  <ProductCard product={p} canBuy={online} />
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
