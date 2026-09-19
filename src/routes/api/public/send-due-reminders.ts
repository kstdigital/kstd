import { createFileRoute } from "@tanstack/react-router";
import { authenticateCronRequest } from "@/integrations/supabase/cron-auth";

// Scheduled daily: raises reminders for overdue invoices whose client is due
// one (per-client on/off switch and interval), then emails everything due.
export const Route = createFileRoute("/api/public/send-due-reminders")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const denied = await authenticateCronRequest(request);
        if (denied) return denied;

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { runOverdueReminderSweep } = await import("@/lib/overdue-reminders.server");

        try {
          const result = await runOverdueReminderSweep(supabaseAdmin as never);
          return Response.json(result);
        } catch (error) {
          console.error(`Overdue reminder sweep failed: ${(error as Error).message}`);
          return new Response((error as Error).message, { status: 500 });
        }
      },
    },
  },
});
