import { createFileRoute } from "@tanstack/react-router";
import { queryOptions, useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { ChevronDown, Search } from "lucide-react";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { ProductCard } from "@/components/site/product-card";
import { listPublicStoreCategories, listPublicStoreProducts } from "@/lib/store.functions";
import { getStoreCheckoutStatus } from "@/lib/store-orders.functions";
import { STORE_DELIVERY_NOTE } from "@/lib/store";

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
const PER_CATEGORY = 6;

const SORTS = {
  newest: "Newest",
  "price-asc": "Price: low to high",
  "price-desc": "Price: high to low",
  name: "Name A–Z",
} as const;
type SortKey = keyof typeof SORTS;

type StoreProduct = Awaited<ReturnType<typeof listPublicStoreProducts>>[number];

function sortProducts(list: StoreProduct[], sort: SortKey) {
  const price = (p: StoreProduct) => Number(p.price);
  const byPrice = (dir: 1 | -1) => (a: StoreProduct, b: StoreProduct) => {
    if (!price(a) && !price(b)) return 0;
    if (!price(a)) return 1;
    if (!price(b)) return -1;
    return (price(a) - price(b)) * dir;
  };
  if (sort === "price-asc") return [...list].sort(byPrice(1));
  if (sort === "price-desc") return [...list].sort(byPrice(-1));
  if (sort === "name") return [...list].sort((a, b) => a.name.localeCompare(b.name));
  return list;
}

function StorePage() {
  const { data: categories } = useSuspenseQuery(categoriesQuery);
  const { data: products } = useSuspenseQuery(productsQuery);
  const { data: checkout } = useQuery({ queryKey: ["store", "checkout-status"], queryFn: () => getStoreCheckoutStatus(), staleTime: 60_000 });
  const [category, setCategory] = useState<string>("all");
  const [term, setTerm] = useState("");
  const [sort, setSort] = useState<SortKey>("newest");
  const [visibleInCategory, setVisibleInCategory] = useState(PER_CATEGORY);

  const online = Boolean(checkout?.enabled);
  const q = term.trim().toLowerCase();

  const filtered = useMemo(() => {
    const match = products.filter(
      (p) => !q || p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q),
    );
    return sortProducts(match, sort);
  }, [products, q, sort]);

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of filtered) if (p.category_id) map.set(p.category_id, (map.get(p.category_id) ?? 0) + 1);
    return map;
  }, [filtered]);

  const categoriesWithProducts = useMemo(
    () => categories.filter((c) => (counts.get(c.id) ?? 0) > 0),
    [categories, counts],
  );

  const uncategorized = useMemo(
    () => filtered.filter((p) => !p.category_id),
    [filtered],
  );

  const selectedProducts = useMemo(() => {
    if (category === "all") return [];
    return filtered.filter((p) => p.category_id === category);
  }, [filtered, category]);

  const browsingAll = category === "all";
  const selectedName = categories.find((c) => c.id === category)?.name ?? "Category";

  function onCategoryChange(next: string) {
    setCategory(next);
    setVisibleInCategory(PER_CATEGORY);
  }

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
          <div className="flex flex-col gap-3 border-b border-border pb-6 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
            <label className="relative block w-full sm:max-w-xs">
              <span className="mb-1.5 block text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">Category</span>
              <span className="relative block">
                <select
                  value={category}
                  onChange={(e) => onCategoryChange(e.target.value)}
                  className="h-11 w-full appearance-none border border-border bg-background py-2 pl-3 pr-10 text-sm outline-none focus-visible:border-primary"
                  aria-label="Filter by category"
                >
                  <option value="all">All categories ({filtered.length})</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({counts.get(c.id) ?? 0})
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
              </span>
            </label>

            <div className="flex w-full flex-col gap-3 sm:max-w-xl sm:flex-row sm:items-end">
              <label className="relative block w-full flex-1">
                <span className="mb-1.5 block text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">Search</span>
                <span className="relative block">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
                  <input
                    type="search"
                    value={term}
                    onChange={(e) => setTerm(e.target.value)}
                    placeholder="Search products"
                    className="h-11 w-full border border-border bg-background pl-9 pr-3 text-sm outline-none focus-visible:border-primary"
                  />
                </span>
              </label>
              <label className="block w-full sm:w-48">
                <span className="mb-1.5 block text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">Sort</span>
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value as SortKey)}
                  className="h-11 w-full border border-border bg-background px-3 text-sm outline-none focus-visible:border-primary"
                >
                  {(Object.keys(SORTS) as SortKey[]).map((k) => (
                    <option key={k} value={k}>{SORTS[k]}</option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          {filtered.length === 0 ? (
            <p className="py-20 text-center text-muted-foreground">
              {products.length === 0 ? "Our catalogue is being prepared. Please check back soon." : "No products match your search."}
            </p>
          ) : browsingAll ? (
            <div className="mt-8 space-y-14 pb-12">
              {categoriesWithProducts.map((c) => {
                const inCat = filtered.filter((p) => p.category_id === c.id);
                const preview = inCat.slice(0, PER_CATEGORY);
                const remaining = inCat.length - preview.length;
                return (
                  <section key={c.id} aria-labelledby={`cat-${c.id}`}>
                    <div className="flex flex-wrap items-end justify-between gap-3 border-b border-border pb-3">
                      <div>
                        <h2 id={`cat-${c.id}`} className="font-display text-2xl uppercase tracking-tight md:text-3xl">
                          {c.name}
                        </h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                          Showing {preview.length} of {inCat.length}
                        </p>
                      </div>
                      {remaining > 0 && (
                        <button
                          type="button"
                          onClick={() => onCategoryChange(c.id)}
                          className="text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-primary hover:underline"
                        >
                          View all {inCat.length}
                        </button>
                      )}
                    </div>
                    <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-6">
                      {preview.map((p) => (
                        <li key={p.id}>
                          <ProductCard product={p} canBuy={online} />
                        </li>
                      ))}
                    </ul>
                  </section>
                );
              })}
              {uncategorized.length > 0 && (
                <section aria-labelledby="cat-other">
                  <div className="border-b border-border pb-3">
                    <h2 id="cat-other" className="font-display text-2xl uppercase tracking-tight md:text-3xl">Other</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Showing {Math.min(PER_CATEGORY, uncategorized.length)} of {uncategorized.length}
                    </p>
                  </div>
                  <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-6">
                    {uncategorized.slice(0, PER_CATEGORY).map((p) => (
                      <li key={p.id}>
                        <ProductCard product={p} canBuy={online} />
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>
          ) : (
            <div className="mt-8 pb-12">
              <div className="flex flex-wrap items-end justify-between gap-3 border-b border-border pb-3">
                <div>
                  <button
                    type="button"
                    onClick={() => onCategoryChange("all")}
                    className="text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground hover:text-primary"
                  >
                    ← All categories
                  </button>
                  <h2 className="mt-2 font-display text-2xl uppercase tracking-tight md:text-3xl">{selectedName}</h2>
                  <p className="mt-1 text-sm text-muted-foreground" aria-live="polite">
                    Showing {Math.min(visibleInCategory, selectedProducts.length)} of {selectedProducts.length}
                  </p>
                </div>
              </div>
              {selectedProducts.length === 0 ? (
                <p className="py-20 text-center text-muted-foreground">No products in this category match your search.</p>
              ) : (
                <>
                  <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-6">
                    {selectedProducts.slice(0, visibleInCategory).map((p) => (
                      <li key={p.id}>
                        <ProductCard product={p} canBuy={online} />
                      </li>
                    ))}
                  </ul>
                  {visibleInCategory < selectedProducts.length && (
                    <div className="mt-10 flex justify-center">
                      <button
                        type="button"
                        onClick={() => setVisibleInCategory((n) => n + PER_CATEGORY)}
                        className="border border-foreground/20 px-6 py-3 text-[0.72rem] font-semibold uppercase tracking-[0.14em] hover:border-primary hover:text-primary"
                      >
                        Show {Math.min(PER_CATEGORY, selectedProducts.length - visibleInCategory)} more
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
