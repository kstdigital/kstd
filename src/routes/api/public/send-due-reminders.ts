import { createFileRoute } from "@tanstack/react-router";
import { authenticateCronRequest } from "@/integrations/supabase/cron-auth";

type OverdueInvoice = {
  id: string;
  invoice_number: string;
  customer_id: string;
  amount: number | string;
  currency: string;
  due_date: string | null;
  customers: { company_name: string; contact_name: string | null; email: string | null } | null;
};

function money(amount: number, currency: string) {
  return `${currency} ${amount.toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function overdueBody(invoice: OverdueInvoice, outstanding: number) {
  const name = invoice.customers?.contact_name ?? invoice.customers?.company_name ?? "Valued client";
  const due = invoice.due_date ? new Date(invoice.due_date).toDateString() : "the agreed date";
  return `Dear ${name},

Our records show invoice ${invoice.invoice_number} is past its due date of ${due}. The outstanding amount is ${money(outstanding, invoice.currency)}.

Kindly arrange settlement, or reply to this email if payment is already on the way or you would like to discuss the account.

Thank you for trusting King Shipping Trading & Marine Services.

Accounts Department
King Shipping Trading & Marine Services
27 Calucrick Road, Apapa 102272, Lagos
+234 916 125 1826 · Monday to Saturday, 7:00am – 7:00pm`;
}

// Called on a schedule: raises reminders for overdue invoices, then emails
// every reminder whose scheduled time has arrived.
export const Route = createFileRoute("/api/public/send-due-reminders")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const denied = await authenticateCronRequest(request);
        if (denied) return denied;

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { sendZeptoMail, reminderHtml } = await import("@/lib/zeptomail.server");

        const today = new Date().toISOString().slice(0, 10);
        let raised = 0;

        // 1. Raise one reminder per overdue invoice, at most one per day.
        const { data: overdue, error: overdueError } = await supabaseAdmin
          .from("invoices")
          .select(
            "id, invoice_number, customer_id, amount, currency, due_date, customers(company_name, contact_name, email)",
          )
          .in("status", ["sent", "partially_paid", "overdue"])
          .lt("due_date", today)
          .limit(200);

        if (overdueError) {
          console.error(`Overdue invoice read failed: ${overdueError.message}`);
          return new Response(overdueError.message, { status: 500 });
        }

        const cutoff = new Date(Date.now() - 20 * 60 * 60 * 1000).toISOString();

        for (const row of (overdue ?? []) as unknown as OverdueInvoice[]) {
          const email = row.customers?.email;
          if (!email) continue;

          const [{ data: recent }, { data: paid }] = await Promise.all([
            supabaseAdmin
              .from("payment_reminders")
              .select("id")
              .eq("invoice_id", row.id)
              .gte("created_at", cutoff)
              .limit(1),
            supabaseAdmin.from("payments").select("amount").eq("invoice_id", row.id),
          ]);
          if (recent && recent.length > 0) continue;

          const received = (paid ?? []).reduce((sum, p) => sum + Number(p.amount), 0);
          const outstanding = Number(row.amount) - received;
          if (outstanding <= 0) continue;

          const { error: insertError } = await supabaseAdmin.from("payment_reminders").insert({
            customer_id: row.customer_id,
            invoice_id: row.id,
            to_email: email,
            subject: `Overdue invoice ${row.invoice_number} — ${money(outstanding, row.currency)}`,
            body: overdueBody(row, outstanding),
            status: "scheduled",
            scheduled_for: new Date().toISOString(),
          });
          if (insertError) {
            console.error(`Reminder insert failed for ${row.invoice_number}: ${insertError.message}`);
            continue;
          }
          raised += 1;
        }

        // 2. Send everything that is due.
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

        return Response.json({ raised, processed: (due ?? []).length, sent, failed });
      },
    },
  },
});
