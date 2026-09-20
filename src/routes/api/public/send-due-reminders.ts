import { createFileRoute } from "@tanstack/react-router";
import { authenticateCronRequest } from "@/integrations/supabase/cron-auth";

// Scheduled daily: raises reminders for overdue invoices whose client is due
// one (per-client on/off switch and interval), then emails everything due.
async function handleSweep(request: Request): Promise<Response> {
  const denied = await authenticateCronRequest(request);
  if (denied) return denied;

  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { runOverdueReminderSweep } = await import("@/lib/overdue-reminders.server");

  // Admins control the schedule from the workspace: on/off plus the hour of day.
  const url = new URL(request.url);
  const force = url.searchParams.get("force") === "1";
  if (!force) {
    const { data: setting } = await supabaseAdmin
      .from("app_settings")
      .select("value")
      .eq("key", "overdue_reminders")
      .maybeSingle();
    const value = (setting?.value ?? {}) as { enabled?: boolean; hour_utc?: number };
    if (value.enabled === false) {
      return Response.json({ skippedRun: "disabled_by_admin" });
    }
    const hour = Number(value.hour_utc ?? 8);
    if (Number.isFinite(hour) && new Date().getUTCHours() !== hour) {
      return Response.json({ skippedRun: "outside_scheduled_hour", scheduledHourUtc: hour });
    }
  }

  try {
    const result = await runOverdueReminderSweep(supabaseAdmin as never);
    return Response.json(result);
  } catch (error) {
    console.error(`Overdue reminder sweep failed: ${(error as Error).message}`);
    return new Response((error as Error).message, { status: 500 });
  }
}

export const Route = createFileRoute("/api/public/send-due-reminders")({
  server: {
    handlers: {
      POST: async ({ request }) => handleSweep(request),
      // Vercel Cron invokes scheduled jobs with GET.
      GET: async ({ request }) => handleSweep(request),
    },
  },
});
