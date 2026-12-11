import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ExternalLink, ImagePlus, Loader2, Pencil, Plus, Trash2, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useRoles, useSession } from "@/hooks/use-session";
import { DashboardTabs, EmptyState, Panel, StatCard, StatusBadge } from "@/components/dashboard/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { StoreOrders } from "@/components/dashboard/store-orders";
import { StorePayments } from "@/components/dashboard/store-payments";
import { STORE_CURRENCY, formatStorePrice, slugifyStoreItem } from "@/lib/store";

const STORE_TABS = ["products", "edit", "categories", "preview", "orders", "payments"] as const;
type StoreTab = (typeof STORE_TABS)[number];

export const Route = createFileRoute("/_authenticated/store-admin")({
  validateSearch: (search: Record<string, unknown>): { tab?: StoreTab | undefined } => ({
    tab: STORE_TABS.find((t) => t === search["tab"]),
  }),
  head: () => ({ meta: [{ title: "Store — KST Workspace" }, { name: "robots", content: "noindex" }] }),
  component: StorePage,
});

const BUCKET = "store-products";
const NO_CATEGORY = "none";

type ProductDraft = {
  id: string | null;
  name: string;
  slug: string;
  slugTouched: boolean;
  description: string;
  category_id: string;
  price: string;
  currency: string;
  image_url: string;
  image_path: string;
  is_published: boolean;
};

const EMPTY_PRODUCT: ProductDraft = {
  id: null, name: "", slug: "", slugTouched: false, description: "", category_id: NO_CATEGORY,
  price: "", currency: STORE_CURRENCY, image_url: "", image_path: "", is_published: false,
};

type CategoryDraft = {
  id: string | null;
  name: string;
  slug: string;
  description: string;
  sort_order: string;
  is_active: boolean;
};

const EMPTY_CATEGORY: CategoryDraft = { id: null, name: "", slug: "", description: "", sort_order: "0", is_active: true };

function StorePage() {
  const queryClient = useQueryClient();
  const { user } = useSession();
  const { roles } = useRoles(user?.id);
  const isSuperAdmin = roles.includes("super_admin");
  const isEditor = isSuperAdmin || roles.includes("content_manager");
  const navigate = useNavigate({ from: "/store-admin" });
  const tab: StoreTab = Route.useSearch().tab ?? "products";
  const setTab = (next: StoreTab) => void navigate({ search: { tab: next }, replace: true });
  const [draft, setDraft] = useState<ProductDraft>(EMPTY_PRODUCT);
  const [category, setCategory] = useState<CategoryDraft>(EMPTY_CATEGORY);
  const [uploading, setUploading] = useState(false);

  const { data: categories = [] } = useQuery({
    queryKey: ["store-admin", "categories"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("product_categories")
        .select("id, name, slug, description, sort_order, is_active")
        .order("sort_order", { ascending: true })
        .order("name", { ascending: true });
      if (error) throw error;
      return data;
    },
  });

  const { data: products = [], isLoading } = useQuery({
    queryKey: ["store-admin", "products"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("store_products")
        .select("id, name, slug, description, category_id, price, currency, image_url, image_path, is_published, updated_at")
        .order("updated_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: ["store-admin"] });
    void queryClient.invalidateQueries({ queryKey: ["store"] });
  };

  const categoryName = (id: string | null) => categories.find((c) => c.id === id)?.name;
  const published = products.filter((p) => p.is_published).length;

  const removeImageFile = async (path: string | null | undefined) => {
    if (path) await supabase.storage.from(BUCKET).remove([path]);
  };

  const saveProduct = useMutation({
    mutationFn: async (publish: boolean) => {
      const name = draft.name.trim();
      const slug = slugifyStoreItem(draft.slug || name);
      const price = draft.price.trim() === "" ? 0 : Number(draft.price);
      if (name.length < 2) throw new Error("Give the product a name (at least 2 characters).");
      if (!slug) throw new Error("The web address needs at least one letter or number.");
      if (!Number.isFinite(price) || price < 0) throw new Error("Enter a valid price, or leave it empty for “Price on request”.");
      const row = {
        name,
        slug,
        description: draft.description.trim(),
        category_id: draft.category_id === NO_CATEGORY ? null : draft.category_id,
        price,
        currency: draft.currency.trim().toUpperCase() || STORE_CURRENCY,
        image_url: draft.image_url || null,
        image_path: draft.image_path || null,
        is_published: publish,
      };
      if (draft.id) {
        const { data, error } = await supabase.from("store_products").update(row).eq("id", draft.id).select("id");
        if (error) throw error;
        if (!data?.length) throw new Error("You do not have permission to edit products.");
      } else {
        const { error } = await supabase.from("store_products").insert(row);
        if (error) throw error;
      }
      return publish;
    },
    onSuccess: (publish) => {
      toast.success(publish ? "Saved — the product is live in the store" : "Saved as a draft");
      refresh();
      setDraft(EMPTY_PRODUCT);
      setTab("products");
    },
    onError: (e: Error & { code?: string }) =>
      toast.error(e.code === "23505" ? "Another product already uses that web address. Change it and try again." : e.message),
  });

  const togglePublished = useMutation({
    mutationFn: async (p: { id: string; is_published: boolean }) => {
      const { data, error } = await supabase.from("store_products").update({ is_published: p.is_published }).eq("id", p.id).select("id");
      if (error) throw error;
      if (!data?.length) throw new Error("You do not have permission to change products.");
    },
    onSuccess: () => { toast.success("Product updated"); refresh(); },
    onError: (e: Error) => toast.error(e.message),
  });

  const removeProduct = useMutation({
    mutationFn: async (p: { id: string; image_path: string | null }) => {
      const { data, error } = await supabase.from("store_products").delete().eq("id", p.id).select("id");
      if (error) throw error;
      if (!data?.length) throw new Error("You do not have permission to delete products.");
      await removeImageFile(p.image_path);
    },
    onSuccess: () => { toast.success("Product deleted"); refresh(); },
    onError: (e: Error) => toast.error(e.message),
  });

  const saveCategory = useMutation({
    mutationFn: async () => {
      const name = category.name.trim();
      const slug = slugifyStoreItem(category.slug || name);
      const sort = Number.parseInt(category.sort_order || "0", 10);
      if (name.length < 2) throw new Error("Give the category a name (at least 2 characters).");
      if (!slug) throw new Error("The web address needs at least one letter or number.");
      const row = {
        name, slug, description: category.description.trim() || null,
        sort_order: Number.isFinite(sort) ? sort : 0, is_active: category.is_active,
      };
      if (category.id) {
        const { data, error } = await supabase.from("product_categories").update(row).eq("id", category.id).select("id");
        if (error) throw error;
        if (!data?.length) throw new Error("You do not have permission to edit categories.");
      } else {
        const { error } = await supabase.from("product_categories").insert(row);
        if (error) throw error;
      }
    },
    onSuccess: () => { toast.success("Category saved"); refresh(); setCategory(EMPTY_CATEGORY); },
    onError: (e: Error & { code?: string }) =>
      toast.error(e.code === "23505" ? "Another category already uses that web address." : e.message),
  });

  const removeCategory = useMutation({
    mutationFn: async (id: string) => {
      const { data, error } = await supabase.from("product_categories").delete().eq("id", id).select("id");
      if (error) throw error;
      if (!data?.length) throw new Error("You do not have permission to delete categories.");
    },
    onSuccess: () => { toast.success("Category deleted — its products are now uncategorised"); refresh(); },
    onError: (e: Error) => toast.error(e.message),
  });

  const uploadImage = async (file: File) => {
    if (!file.type.startsWith("image/")) { toast.error("Please choose an image file."); return; }
    if (file.size > 5 * 1024 * 1024) { toast.error("Images must be 5 MB or smaller."); return; }
    setUploading(true);
    try {
      const ext = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
      const path = `products/${crypto.randomUUID()}.${ext}`;
      const { error } = await supabase.storage.from(BUCKET).upload(path, file, { contentType: file.type });
      if (error) throw error;
      const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
      const previous = draft.image_path;
      setDraft((d) => ({ ...d, image_url: data.publicUrl, image_path: path }));
      // The old file is only unused once the new one is saved; keep it unless this draft is a brand-new upload.
      if (previous && !draft.id) await removeImageFile(previous);
    } catch (e) {
      toast.error(`Image upload failed: ${(e as Error).message}`);
    } finally {
      setUploading(false);
    }
  };

  const editProduct = (p: (typeof products)[number]) => {
    setDraft({
      id: p.id, name: p.name, slug: p.slug, slugTouched: true, description: p.description,
      category_id: p.category_id ?? NO_CATEGORY, price: Number(p.price) > 0 ? String(p.price) : "",
      currency: p.currency, image_url: p.image_url ?? "", image_path: p.image_path ?? "", is_published: p.is_published,
    });
    setTab("edit");
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-display text-2xl sm:text-3xl">STORE</h1>
        <p className="text-sm text-muted-foreground">
          Add products with images and prices, organise categories, follow orders and set up the payment gateways. Product enquiries land in Requests &amp; quotes.
        </p>
      </div>

      {!isEditor && (
        <p className="rounded border border-border bg-muted/40 p-3 text-sm text-muted-foreground">
          Only Super Admin and Content Manager can change the store. You can view the catalogue here.
        </p>
      )}

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard label="Products" value={String(products.length)} />
        <StatCard label="Live in store" value={String(published)} />
        <StatCard label="Categories" value={String(categories.length)} />
      </div>

      <DashboardTabs
        value={tab}
        onChange={(t) => {
          if (t === "edit" && tab !== "edit") setDraft(EMPTY_PRODUCT);
          setTab(t);
        }}
        tabs={[
          { id: "products" as const, label: "Products", hint: "Catalogue" },
          ...(isEditor ? [{ id: "edit" as const, label: draft.id ? "Edit product" : "Add product", hint: "Details & image" }] : []),
          { id: "categories" as const, label: "Categories", hint: "Group products" },
          { id: "preview" as const, label: "Customer view", hint: "How the store looks" },
          { id: "orders" as const, label: "Orders", hint: "Customer purchases" },
          ...(isSuperAdmin ? [{ id: "payments" as const, label: "Payments", hint: "Flutterwave & Bachs" }] : []),
        ]}
      />

      {tab === "products" && (
        <Panel
          title="Products"
          description="Published products appear on the public Store page."
          action={
            isEditor ? (
              <Button size="sm" onClick={() => { setDraft(EMPTY_PRODUCT); setTab("edit"); }}>
                <Plus className="mr-1.5 h-4 w-4" /> Add product
              </Button>
            ) : undefined
          }
        >
          {isLoading ? (
            <EmptyState message="Loading products…" />
          ) : products.length === 0 ? (
            <EmptyState message="No products yet. Use the Add product tab to create the first one." />
          ) : (
            <ul className="divide-y divide-border">
              {products.map((p) => (
                <li key={p.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="h-14 w-14 shrink-0 overflow-hidden rounded bg-muted">
                      {p.image_url && <img src={p.image_url} alt="" className="h-full w-full object-cover" />}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-bold">{p.name}</p>
                      <p className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        <StatusBadge value={p.is_published ? "published" : "draft"} />
                        {categoryName(p.category_id) ?? "Uncategorised"} ·{" "}
                        {Number(p.price) > 0 ? formatStorePrice(Number(p.price), p.currency) : "Price on request"}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    {p.is_published && (
                      <Button asChild size="icon" variant="ghost" className="h-8 w-8" title="View on website">
                        <Link to="/store/$slug" params={{ slug: p.slug }} target="_blank" aria-label="View on website">
                          <ExternalLink className="h-4 w-4" />
                        </Link>
                      </Button>
                    )}
                    {isEditor && (
                      <>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="hidden sm:inline-flex"
                          disabled={togglePublished.isPending}
                          onClick={() => togglePublished.mutate({ id: p.id, is_published: !p.is_published })}
                        >
                          {p.is_published ? "Unpublish" : "Publish"}
                        </Button>
                        <Button size="icon" variant="ghost" className="h-8 w-8" title="Edit" aria-label={`Edit ${p.name}`} onClick={() => editProduct(p)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          title="Delete"
                          aria-label={`Delete ${p.name}`}
                          className="h-8 w-8 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                          disabled={removeProduct.isPending}
                          onClick={() => window.confirm(`Delete "${p.name}"? This can't be undone.`) && removeProduct.mutate({ id: p.id, image_path: p.image_path })}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      )}

      {tab === "edit" && isEditor && (
        <Panel title={draft.id ? "Edit product" : "Add product"} description="Save as a draft to keep working, or publish to put it in the public store.">
          <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="product-name">Name</Label>
                <Input
                  id="product-name"
                  value={draft.name}
                  maxLength={160}
                  placeholder="e.g. 8-strand polypropylene mooring rope"
                  className="text-base font-semibold"
                  onChange={(e) => {
                    const name = e.target.value;
                    setDraft((d) => ({ ...d, name, slug: d.slugTouched ? d.slug : slugifyStoreItem(name) }));
                  }}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="product-description">Description</Label>
                <Textarea
                  id="product-description"
                  rows={8}
                  maxLength={5000}
                  value={draft.description}
                  placeholder="Specifications, sizes, availability and anything a buyer should know."
                  onChange={(e) => setDraft((d) => ({ ...d, description: e.target.value }))}
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-[1fr_120px]">
                <div className="space-y-1.5">
                  <Label htmlFor="product-price">Price (leave empty for “Price on request”)</Label>
                  <Input
                    id="product-price"
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="0.01"
                    value={draft.price}
                    onChange={(e) => setDraft((d) => ({ ...d, price: e.target.value }))}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="product-currency">Currency</Label>
                  <Input id="product-currency" value={draft.currency} maxLength={3} onChange={(e) => setDraft((d) => ({ ...d, currency: e.target.value.toUpperCase() }))} />
                </div>
              </div>
            </div>

            <aside className="space-y-4">
              <div className="space-y-1.5">
                <Label>Product image</Label>
                {draft.image_url ? (
                  <div className="relative">
                    <img src={draft.image_url} alt="" className="aspect-square w-full rounded object-cover" />
                    <Button
                      type="button"
                      size="icon"
                      variant="secondary"
                      className="absolute right-2 top-2 h-7 w-7"
                      aria-label="Remove image"
                      onClick={() => setDraft((d) => ({ ...d, image_url: "", image_path: "" }))}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ) : (
                  <label className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-2 rounded border border-dashed border-input text-sm text-muted-foreground hover:border-primary hover:text-primary">
                    {uploading ? <Loader2 className="h-5 w-5 animate-spin" /> : <ImagePlus className="h-5 w-5" />}
                    {uploading ? "Uploading…" : "Upload an image (max 5 MB)"}
                    <input type="file" accept="image/*" className="hidden" disabled={uploading} onChange={(e) => e.target.files?.[0] && uploadImage(e.target.files[0])} />
                  </label>
                )}
              </div>
              <div className="space-y-1.5">
                <Label>Category</Label>
                <Select value={draft.category_id} onValueChange={(category_id) => setDraft((d) => ({ ...d, category_id }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value={NO_CATEGORY}>Uncategorised</SelectItem>
                    {categories.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="product-slug">Web address</Label>
                <div className="flex items-center rounded-md border border-input bg-muted/40 pl-2 text-xs text-muted-foreground">
                  /store/
                  <input
                    id="product-slug"
                    value={draft.slug}
                    className="h-9 min-w-0 flex-1 bg-transparent px-1 text-sm text-foreground outline-none"
                    onChange={(e) => setDraft((d) => ({ ...d, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"), slugTouched: true }))}
                  />
                </div>
              </div>
              <div className="flex flex-col gap-2 border-t border-border pt-4">
                <Button disabled={saveProduct.isPending || uploading} onClick={() => saveProduct.mutate(true)}>
                  {draft.is_published ? "Update published product" : "Publish"}
                </Button>
                <Button variant="outline" disabled={saveProduct.isPending || uploading} onClick={() => saveProduct.mutate(false)}>
                  {draft.is_published ? "Unpublish & save as draft" : "Save draft"}
                </Button>
                <Button variant="ghost" onClick={() => { setDraft(EMPTY_PRODUCT); setTab("products"); }}>Cancel</Button>
              </div>
            </aside>
          </div>
          <div className="mt-6 border-t border-border pt-5">
            <p className="mb-3 text-sm font-bold uppercase tracking-wide text-muted-foreground">How customers will see this</p>
            <div className="grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
              <div>
                <p className="mb-2 text-xs text-muted-foreground">Store listing</p>
                <PreviewCard
                  name={draft.name}
                  category={draft.category_id === NO_CATEGORY ? undefined : categoryName(draft.category_id)}
                  price={draft.price}
                  currency={draft.currency}
                  imageUrl={draft.image_url}
                />
              </div>
              <div>
                <p className="mb-2 text-xs text-muted-foreground">Product page</p>
                <PreviewDetail
                  name={draft.name}
                  category={draft.category_id === NO_CATEGORY ? undefined : categoryName(draft.category_id)}
                  description={draft.description}
                  price={draft.price}
                  currency={draft.currency}
                  imageUrl={draft.image_url}
                />
              </div>
            </div>
          </div>
        </Panel>
      )}

      {tab === "preview" && (
        <Panel
          title="Customer view"
          description="The store exactly as visitors see it: only published products in active categories."
          action={
            <Button asChild size="sm" variant="outline">
              <Link to="/store" target="_blank"><ExternalLink className="mr-1.5 h-4 w-4" /> Open live store</Link>
            </Button>
          }
        >
          <CustomerView
            categories={categories.filter((c) => c.is_active)}
            products={products.filter((p) => p.is_published)}
            draftCount={products.length - published}
          />
        </Panel>
      )}

      {tab === "orders" && <StoreOrders />}
      {tab === "payments" && isSuperAdmin && <StorePayments />}

      {tab === "categories" && (
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
          <Panel title="Categories" description="Shown as filters on the public Store page, in the order below.">
            {categories.length === 0 ? (
              <EmptyState message="No categories yet." />
            ) : (
              <ul className="divide-y divide-border">
                {categories.map((c) => (
                  <li key={c.id} className="flex items-center justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <p className="truncate font-bold">{c.name}</p>
                      <p className="flex items-center gap-2 text-xs text-muted-foreground">
                        <StatusBadge value={c.is_active ? "published" : "draft"} /> Order {c.sort_order} ·{" "}
                        {products.filter((p) => p.category_id === c.id).length} products
                      </p>
                    </div>
                    {isEditor && (
                      <div className="flex shrink-0 items-center gap-1">
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-8 w-8"
                          aria-label={`Edit ${c.name}`}
                          onClick={() => setCategory({ id: c.id, name: c.name, slug: c.slug, description: c.description ?? "", sort_order: String(c.sort_order), is_active: c.is_active })}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          aria-label={`Delete ${c.name}`}
                          className="h-8 w-8 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                          disabled={removeCategory.isPending}
                          onClick={() => window.confirm(`Delete "${c.name}"? Its products stay in the store as uncategorised.`) && removeCategory.mutate(c.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          {isEditor && (
            <Panel title={category.id ? "Edit category" : "Add category"}>
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="category-name">Name</Label>
                  <Input
                    id="category-name"
                    value={category.name}
                    maxLength={100}
                    onChange={(e) => {
                      const name = e.target.value;
                      setCategory((c) => ({ ...c, name, slug: c.id ? c.slug : slugifyStoreItem(name) }));
                    }}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="category-description">Description</Label>
                  <Textarea id="category-description" rows={3} maxLength={500} value={category.description} onChange={(e) => setCategory((c) => ({ ...c, description: e.target.value }))} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="category-order">Display order</Label>
                  <Input id="category-order" type="number" step="1" value={category.sort_order} onChange={(e) => setCategory((c) => ({ ...c, sort_order: e.target.value }))} />
                </div>
                <div className="flex items-center justify-between">
                  <Label htmlFor="category-active">Show on website</Label>
                  <Switch id="category-active" checked={category.is_active} onCheckedChange={(is_active) => setCategory((c) => ({ ...c, is_active }))} />
                </div>
                <div className="flex gap-2">
                  <Button disabled={saveCategory.isPending} onClick={() => saveCategory.mutate()}>
                    {category.id ? "Save category" : "Add category"}
                  </Button>
                  {category.id && <Button variant="ghost" onClick={() => setCategory(EMPTY_CATEGORY)}>Cancel</Button>}
                </div>
              </div>
            </Panel>
          )}
        </div>
      )}
    </div>
  );
}

function priceLabel(price: string | number, currency: string) {
  const n = typeof price === "number" ? price : price.trim() === "" ? 0 : Number(price);
  return Number.isFinite(n) && n > 0 ? formatStorePrice(n, currency || STORE_CURRENCY) : "Price on request";
}

const previewEyebrow = "text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-primary";

function PreviewCard({ name, category, price, currency, imageUrl }: {
  name: string; category?: string | undefined; price: string | number; currency: string; imageUrl: string | null;
}) {
  return (
    <div className="flex max-w-[240px] flex-col border border-border bg-card">
      <div className="aspect-square overflow-hidden bg-muted">
        {imageUrl ? (
          <img src={imageUrl} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center font-display text-2xl uppercase text-muted-foreground/40">KST</div>
        )}
      </div>
      <div className="p-4">
        {category && <p className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-primary">{category}</p>}
        <h3 className="mt-2 line-clamp-2 min-h-[2.6rem] break-words font-display text-base uppercase leading-tight tracking-tight">
          {name || "Product name"}
        </h3>
        <p className="mt-4 text-lg font-bold">{priceLabel(price, currency)}</p>
        <span className="mt-3 flex h-10 w-full items-center justify-center bg-primary text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-primary-foreground">
          {Number(price) > 0 ? "Add to cart" : "Request a quote"}
        </span>
      </div>
    </div>
  );
}

function PreviewDetail({ name, category, description, price, currency, imageUrl }: {
  name: string; category?: string | undefined; description: string; price: string | number; currency: string; imageUrl: string | null;
}) {
  return (
    <div className="grid gap-6 rounded border border-border bg-background p-4 sm:grid-cols-2">
      <div className="aspect-square overflow-hidden bg-muted">
        {imageUrl ? (
          <img src={imageUrl} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center font-display text-3xl uppercase text-muted-foreground/40">KST</div>
        )}
      </div>
      <div className="min-w-0">
        {category && <p className={previewEyebrow}>{category}</p>}
        <h3 className="mt-2 break-words font-display text-2xl uppercase leading-[1.05] tracking-tight">{name || "Product name"}</h3>
        <p className="mt-3 text-xl font-semibold">{priceLabel(price, currency)}</p>
        {description && <p className="mt-4 line-clamp-6 whitespace-pre-line break-words text-sm leading-relaxed text-muted-foreground">{description}</p>}
        <span className="mt-5 inline-flex h-10 items-center bg-primary px-5 text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-primary-foreground">
          Request this product
        </span>
      </div>
    </div>
  );
}

function CustomerView({ categories, products, draftCount }: {
  categories: { id: string; name: string }[];
  products: {
    id: string; name: string; category_id: string | null; price: number; currency: string; image_url: string | null;
  }[];
  draftCount: number;
}) {
  const [active, setActive] = useState("all");
  const shown = active === "all" ? products : products.filter((p) => p.category_id === active);
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {[{ id: "all", name: "All" }, ...categories].map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setActive(c.id)}
            className={
              "border px-3 py-1.5 text-[0.7rem] font-semibold uppercase tracking-[0.14em] transition-colors " +
              (active === c.id ? "border-primary bg-primary text-primary-foreground" : "border-border hover:border-primary hover:text-primary")
            }
          >
            {c.name}
          </button>
        ))}
      </div>
      {shown.length === 0 ? (
        <EmptyState message="Nothing published here yet — visitors would see an empty store." />
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {shown.map((p) => (
            <li key={p.id}>
              <PreviewCard
                name={p.name}
                category={categories.find((c) => c.id === p.category_id)?.name}
                price={Number(p.price)}
                currency={p.currency}
                imageUrl={p.image_url}
              />
            </li>
          ))}
        </ul>
      )}
      {draftCount > 0 && (
        <p className="text-xs text-muted-foreground">{draftCount} draft product{draftCount === 1 ? " is" : "s are"} hidden from customers until published.</p>
      )}
    </div>
  );
}
