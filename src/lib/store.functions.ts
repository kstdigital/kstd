import { createClient } from "@supabase/supabase-js";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { Database } from "@/integrations/supabase/types";

function publicStoreClient() {
  // Publishable (anon) credentials of the KING DIGITAL Supabase project — safe to ship; RLS only exposes published products.
  const url = process.env["SUPABASE_URL"] || "https://gttuhpavpqaxpizffsii.supabase.co";
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]
    || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imd0dHVocGF2cHFheHBpemZmc2lpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODk3NDM5MDEsImV4cCI6MjEwNTMxOTkwMX0.xgwau5akqjGk9ZldF_dts7YcuvMm7IMgP-D2aBOUhAk";

  return createClient<Database>(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) {
          headers.delete("Authorization");
        }
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
}

export const listPublicStoreCategories = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await publicStoreClient()
    .from("product_categories")
    .select("id, name, slug, description, sort_order")
    .eq("is_active", true)
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true })
    .limit(100);
  if (error) throw new Error(error.message);
  return data ?? [];
});

export const listPublicStoreProducts = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await publicStoreClient()
    .from("store_products")
    .select("id, name, slug, description, category_id, price, currency, image_url, product_categories(name, slug)")
    .eq("is_published", true)
    .order("updated_at", { ascending: false })
    .limit(2000);
  if (error) throw new Error(error.message);
  return data ?? [];
});

export const getPublicStoreProduct = createServerFn({ method: "GET" })
  .inputValidator((input: unknown) => z.object({ slug: z.string().min(1).max(100).regex(/^[a-z0-9-]+$/) }).parse(input))
  .handler(async ({ data }) => {
    const { data: product, error } = await publicStoreClient()
      .from("store_products")
      .select("id, name, slug, description, category_id, price, currency, image_url, product_categories(name, slug)")
      .eq("slug", data.slug)
      .eq("is_published", true)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return product;
  });