import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const reminderInput = z.object({
  customer_id: z.string().uuid(),
  invoice_id: z.string().uuid().nullish(),
  to_email: z.string().email(),
  subject: z.string().trim().min(3).max(200),
  body: z.string().trim().min(3).max(5000),
  to_name: z.string().trim().max(120).nullish(),
  scheduled_for: z.string().trim().min(1).nullish(),
});

export type ReminderOutcome = {
  status: "sent" | "scheduled" | "pending" | "failed";
  message: string;
};

export const sendPaymentReminder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => reminderInput.parse(data))
  .handler(async ({ data, context }): Promise<ReminderOutcome> => {
    const scheduledFor = data.scheduled_for ? new Date(data.scheduled_for) : null;
    if (scheduledFor && Number.isNaN(scheduledFor.getTime())) {
      throw new Error("The scheduled date is not valid.");
    }
    const isScheduled = Boolean(scheduledFor && scheduledFor.getTime() > Date.now());

    const { data: row, error } = await context.supabase
      .from("payment_reminders")
      .insert({
        customer_id: data.customer_id,
        invoice_id: data.invoice_id ?? null,
        to_email: data.to_email,
        subject: data.subject,
        body: data.body,
        status: isScheduled ? "scheduled" : "pending",
        scheduled_for: scheduledFor ? scheduledFor.toISOString() : null,
        created_by: context.userId,
      })
      .select("id")
      .single();

    if (error) throw new Error(error.message);

    if (isScheduled) {
      return {
        status: "scheduled",
        message: `Reminder scheduled for ${scheduledFor!.toLocaleString()}.`,
      };
    }

    const { sendZeptoMail, reminderHtml } = await import("./zeptomail.server");
    const result = await sendZeptoMail({
      to: data.to_email,
      toName: data.to_name ?? undefined,
      subject: data.subject,
      html: reminderHtml(data.body),
      sender: "accounts",
    });

    if (result.sent) {
      await context.supabase
        .from("payment_reminders")
        .update({
          status: "sent",
          sent_at: new Date().toISOString(),
          provider_message_id: result.messageId,
          error: null,
        })
        .eq("id", row.id);
      return { status: "sent", message: `Reminder emailed to ${data.to_email}.` };
    }

    await context.supabase
      .from("payment_reminders")
      .update({
        status: result.reason === "missing_token" ? "pending" : "failed",
        error: result.error,
      })
      .eq("id", row.id);

    return {
      status: result.reason === "missing_token" ? "pending" : "failed",
      message:
        result.reason === "missing_token"
          ? "Reminder saved. It will be emailed once the Zoho sending key is added."
          : `Zoho rejected the email: ${result.error}`,
    };
  });
