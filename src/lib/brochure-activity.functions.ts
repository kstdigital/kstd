import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { brochureActivitySchema } from "./brochure-activity";

export const recordBrochureActivity = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => brochureActivitySchema.parse(input))
  .handler(async ({ data }) => {
    // Public write-only telemetry: validated fixed events, no personal data or arbitrary table writes.
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.rpc("record_brochure_activity", {
      p_offer_id: data.offerId, p_source_page: data.sourcePage, p_event: data.event,
    });
    if (error) throw new Error("Could not record brochure activity.");
    return { ok: true };
  });

export const listBrochureActivity = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ page: z.number().int().min(0).max(100000) }).parse(input))
  .handler(async ({ data, context }) => {
    const [views, downloads, records] = await Promise.all([
      context.supabase.from("brochure_visits").select("id", { count: "exact", head: true }),
      context.supabase.from("brochure_visits").select("id", { count: "exact", head: true }).not("downloaded_at", "is", null),
      context.supabase.from("brochure_visits").select("id, source_page, viewed_at, downloaded_at")
        .not("downloaded_at", "is", null).order("downloaded_at", { ascending: false }).range(data.page * 25, data.page * 25 + 24),
    ]);
    if (views.error || downloads.error || records.error) throw new Error("Could not load brochure activity.");
    return { views: views.count ?? 0, downloads: downloads.count ?? 0, records: records.data ?? [] };
  });