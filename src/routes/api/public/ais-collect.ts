import { createFileRoute } from "@tanstack/react-router";
import { authenticateCronRequest } from "@/integrations/supabase/cron-auth";

/**
 * Scheduled AIS collector. Opens one short-lived server-side AISStream window,
 * stores current vessel state and sampled history. Single-flighted via a lease
 * on the ais_status row so two overlapping schedules never run together.
 */
async function handleCollect(request: Request): Promise<Response> {
  const denied = await authenticateCronRequest(request);
  if (denied) return denied;

  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { runCollection } = await import("@/lib/ais/collector.server");

  const { data: status } = await supabaseAdmin
    .from("ais_status")
    .select("connection_state, updated_at")
    .eq("id", "current")
    .maybeSingle();

  if (status?.connection_state === "connecting" && status.updated_at) {
    const age = Date.now() - new Date(status.updated_at).getTime();
    if (age < 90000) return Response.json({ skipped: "already_collecting" });
  }

  try {
    const result = await runCollection();
    return Response.json(result);
  } catch (error) {
    const message = (error as Error).message;
    console.error(`AIS collection failed: ${message}`);
    await supabaseAdmin
      .from("ais_status")
      .update({ connection_state: "lost", last_error: message, updated_at: new Date().toISOString() })
      .eq("id", "current");
    return new Response(message, { status: 500 });
  }
}

export const Route = createFileRoute("/api/public/ais-collect")({
  server: {
    handlers: {
      GET: async ({ request }) => handleCollect(request),
      POST: async ({ request }) => handleCollect(request),
    },
  },
});
