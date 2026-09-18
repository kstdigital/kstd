import { createFileRoute } from "@tanstack/react-router";
import { authenticateCronRequest } from "@/integrations/supabase/cron-auth";

// Called on a schedule: emails every reminder whose scheduled time has arrived.
export const Route = createFileRoute("/api/public/send-due-reminders")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const denied = await authenticateCronRequest(request);
        if (denied) return denied;

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { sendZeptoMail, reminderHtml } = await import("@/lib/zeptomail.server");

        const { data: due, error } = await supabaseAdmin
          .from("payment_reminders")
          .select("id, to_email, subject, body")
          .eq("status", "scheduled")
          .lte("scheduled_for", new Date().toISOString())
          .limit(50);

        if (error) {
          console.error(`Reminder dispatch read failed: ${error.message}`);
          return new Response(error.message, { status: 500 });
        }

        let sent = 0;
        let failed = 0;

        for (const reminder of due ?? []) {
          const result = await sendZeptoMail({
            to: reminder.to_email,
            subject: reminder.subject,
            html: reminderHtml(reminder.body),
            sender: "accounts",
          });

          if (result.sent) {
            sent += 1;
            await supabaseAdmin
              .from("payment_reminders")
              .update({
                status: "sent",
                sent_at: new Date().toISOString(),
                provider_message_id: result.messageId,
                error: null,
              })
              .eq("id", reminder.id);
          } else {
            failed += 1;
            await supabaseAdmin
              .from("payment_reminders")
              .update({
                status: result.reason === "missing_token" ? "scheduled" : "failed",
                error: result.error,
              })
              .eq("id", reminder.id);
          }
        }

        return Response.json({ processed: (due ?? []).length, sent, failed });
      },
    },
  },
});
