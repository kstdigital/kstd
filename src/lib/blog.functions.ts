import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { Database } from "@/integrations/supabase/types";

// Publishable (anon) credentials — safe to ship; RLS only exposes published posts.
const URL = "https://gttuhpavpqaxpizffsii.supabase.co";
const KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imd0dHVocGF2cHFheHBpemZmc2lpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODk3NDM5MDEsImV4cCI6MjEwNTMxOTkwMX0.xgwau5akqjGk9ZldF_dts7YcuvMm7IMgP-D2aBOUhAk";

function publicClient() {
  return createClient<Database>(URL, KEY, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
  });
}

export const listPublishedPosts = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await publicClient()
    .from("blog_posts")
    .select("id, title, slug, kind, excerpt, cover_url, published_at, author_name")
    .eq("status", "published")
    .order("published_at", { ascending: false })
    .limit(60);
  if (error) throw new Error(error.message);
  return data ?? [];
});

export const getPublishedPost = createServerFn({ method: "GET" })
  .inputValidator((d: unknown) => z.object({ slug: z.string().min(1).max(100) }).parse(d))
  .handler(async ({ data }) => {
    const { data: post, error } = await publicClient()
      .from("blog_posts")
      .select("id, title, slug, kind, excerpt, cover_url, body_html, published_at, author_name")
      .eq("status", "published")
      .eq("slug", data.slug)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return post;
  });
