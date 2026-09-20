import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const replyInput = z.object({
  request_id: z.string().uuid(),
  subject: z.string().trim().min(3).max(200),
  message: z.string().trim().min(10).max(6000),
  follow_up_stage: z.string().trim().max(40).optional(),
});

export type QuoteReplyResult = { ok: boolean; message: string };

/** Emails the client a reply to their website quote request, from ops@, and logs it on the request. */
export const replyToQuoteRequest = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => replyInput.parse(data))
  .handler(async ({ data, context }): Promise<QuoteReplyResult> => {
    const { data: request, error } = await context.supabase
      .from("service_requests")
      .select("id, request_number, contact_name, contact_email, follow_up_note")
      .eq("id", data.request_id)
      .maybeSingle();

    if (error || !request) return { ok: false, message: "That request could not be found." };
    if (!request.contact_email) {
      return { ok: false, message: "This request has no email address to reply to." };
    }

    const { sendZeptoMail } = await import("./zeptomail.server");
    const { quoteReplyHtml } = await import("./service-request-email.server");

    const result = await sendZeptoMail({
      to: request.contact_email,
      toName: request.contact_name ?? request.contact_email,
      sender: "ops",
      subject: data.subject,
      html: quoteReplyHtml({
        contactName: request.contact_name ?? "Customer",
        requestNumber: request.request_number,
        message: data.message,
      }),
    });

    if (!result.sent) {
      return {
        ok: false,
        message:
          result.reason === "missing_token"
            ? "Email is not connected yet, so the reply was not sent."
            : "The email provider rejected the message. Please try again.",
      };
    }

    const stamp = new Date().toISOString().slice(0, 16).replace("T", " ");
    const logLine = `[${stamp}] Replied by email: ${data.subject}`;
    const note = request.follow_up_note ? `${request.follow_up_note}\n${logLine}` : logLine;

    await context.supabase
      .from("service_requests")
      .update({
        follow_up_note: note,
        follow_up_stage: data.follow_up_stage ?? "quote_sent",
        follow_up_at: new Date().toISOString(),
        status: "in_progress",
      })
      .eq("id", data.request_id);

    return { ok: true, message: `Reply sent to ${request.contact_email}.` };
  });
