// Shared overdue-reminder logic: used by the daily scheduled run and the
// manual "send now" trigger in the workspace. Server-only.
import { CONTACT } from "./kst-knowledge";

type AdminClient = {
  from: (table: string) => any;
};

export type SweepResult = { raised: number; processed: number; sent: number; failed: number; skipped: number };

type OverdueInvoice = {
  id: string;
  invoice_number: string;
  customer_id: string;
  amount: number | string;
  currency: string;
  due_date: string | null;
  customers: {
    company_name: string;
    contact_name: string | null;
    email: string | null;
    reminder_emails_enabled: boolean;
    reminder_interval_days: number;
  } | null;
};

function money(amount: number, currency: string) {
  return `${currency} ${amount.toLocaleString("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function reminderBody(invoice: OverdueInvoice, outstanding: number) {
  const name = invoice.customers?.contact_name ?? invoice.customers?.company_name ?? "Valued client";
  const due = invoice.due_date ? new Date(invoice.due_date).toDateString() : "the agreed date";
  return `Dear ${name},

Our records show invoice ${invoice.invoice_number} is past its due date of ${due}. The outstanding amount is ${money(outstanding, invoice.currency)}.

Kindly arrange settlement, or reply to this email if payment is already on the way or you would like to discuss the account.

Thank you for trusting King Shipping Trading & Marine Services.

Accounts Department
King Shipping Trading & Marine Services
${CONTACT.hq}
${CONTACT.phone} · ${CONTACT.hours}`;
}

/** Raise a reminder for every overdue invoice whose client is due one, then send everything scheduled. */
export async function runOverdueReminderSweep(
  supabaseAdmin: AdminClient,
  options: { force?: boolean; customerId?: string | null } = {},
): Promise<SweepResult> {
  const { sendZeptoMail, reminderHtml } = await import("./zeptomail.server");
  const today = new Date().toISOString().slice(0, 10);

  let query = supabaseAdmin
    .from("invoices")
    .select(
      "id, invoice_number, customer_id, amount, currency, due_date, customers(company_name, contact_name, email, reminder_emails_enabled, reminder_interval_days)",
    )
    .in("status", ["sent", "partially_paid", "overdue"])
    .lt("due_date", today)
    .limit(200);
  if (options.customerId) query = query.eq("customer_id", options.customerId);

  const { data: overdue, error: overdueError } = await query;
  if (overdueError) throw new Error(overdueError.message);

  let raised = 0;
  let skipped = 0;

  for (const row of (overdue ?? []) as OverdueInvoice[]) {
    const client = row.customers;
    const email = client?.email;
    if (!email) {
      skipped += 1;
      continue;
    }
    if (!options.force && client && client.reminder_emails_enabled === false) {
      skipped += 1;
      continue;
    }

    const intervalDays = Math.max(1, Number(client?.reminder_interval_days ?? 7));
    const cutoff = options.force
      ? new Date(Date.now() - 60 * 60 * 1000).toISOString()
      : new Date(Date.now() - (intervalDays * 24 - 2) * 60 * 60 * 1000).toISOString();

    const [{ data: recent }, { data: paid }] = await Promise.all([
      supabaseAdmin
        .from("payment_reminders")
        .select("id")
        .eq("invoice_id", row.id)
        .gte("created_at", cutoff)
        .limit(1),
      supabaseAdmin.from("payments").select("amount").eq("invoice_id", row.id),
    ]);
    if (recent && recent.length > 0) {
      skipped += 1;
      continue;
    }

    const received = ((paid ?? []) as { amount: number | string }[]).reduce(
      (sum, p) => sum + Number(p.amount),
      0,
    );
    const outstanding = Number(row.amount) - received;
    if (outstanding <= 0) {
      skipped += 1;
      continue;
    }

    const { error: insertError } = await supabaseAdmin.from("payment_reminders").insert({
      customer_id: row.customer_id,
      invoice_id: row.id,
      to_email: email,
      subject: `Overdue invoice ${row.invoice_number} — ${money(outstanding, row.currency)}`,
      body: reminderBody(row, outstanding),
      status: "scheduled",
      scheduled_for: new Date().toISOString(),
    });
    if (insertError) {
      console.error(`Reminder insert failed for ${row.invoice_number}: ${insertError.message}`);
      continue;
    }
    raised += 1;
  }

  // Send everything whose scheduled time has arrived.
  let dispatch = supabaseAdmin
    .from("payment_reminders")
    .select("id, to_email, subject, body")
    .eq("status", "scheduled")
    .lte("scheduled_for", new Date().toISOString())
    .limit(50);
  if (options.customerId) dispatch = dispatch.eq("customer_id", options.customerId);

  const { data: due, error } = await dispatch;
  if (error) throw new Error(error.message);

  let sent = 0;
  let failed = 0;

  for (const reminder of (due ?? []) as { id: string; to_email: string; subject: string; body: string }[]) {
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

  return { raised, processed: (due ?? []).length, sent, failed, skipped };
}
