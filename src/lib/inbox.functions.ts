import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const messageInput = z.object({
  request_id: z.string().uuid(),
  kind: z.enum(["email", "note", "inbound"]),
  channel: z.enum(["email", "phone", "chat", "note"]).optional(),
  subject: z.string().trim().max(200).optional(),
  body: z.string().trim().min(2).max(6000),
  status: z.string().trim().max(40).optional(),
  follow_up_stage: z.string().trim().max(40).optional(),
});

export type ThreadMessageResult = { ok: boolean; message: string };

/**
 * Adds a message to a request thread.
 * kind "email"   — emails the customer from ops@ and records the sent message.
 * kind "note"    — records an internal team note, nothing is sent.
 * kind "inbound" — records something the customer said by phone or in person.
 */
export const postThreadMessage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => messageInput.parse(data))
  .handler(async ({ data, context }): Promise<ThreadMessageResult> => {
    const { supabase, userId } = context;

    const { data: request, error } = await supabase
      .from("service_requests")
      .select("id, request_number, contact_name, contact_email, follow_up_note")
      .eq("id", data.request_id)
      .maybeSingle();

    if (error || !request) return { ok: false, message: "That request could not be found." };

    const { data: profile } = await supabase
      .from("profiles")
      .select("full_name")
      .eq("id", userId)
      .maybeSingle();
    const authorName = profile?.full_name ?? "Team member";

    let deliveryStatus = "logged";
    let toEmail: string | null = null;

    if (data.kind === "email") {
      if (!request.contact_email) {
        return { ok: false, message: "This request has no email address to reply to." };
      }
      const subject = data.subject?.trim();
      if (!subject || subject.length < 3) {
        return { ok: false, message: "Please add a subject before sending." };
      }

      const { sendZeptoMail } = await import("./zeptomail.server");
      const { quoteReplyHtml } = await import("./service-request-email.server");

      const result = await sendZeptoMail({
        to: request.contact_email,
        toName: request.contact_name ?? request.contact_email,
        sender: "ops",
        subject,
        html: quoteReplyHtml({
          contactName: request.contact_name ?? "Customer",
          requestNumber: request.request_number,
          message: data.body,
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
      deliveryStatus = "sent";
      toEmail = request.contact_email;
    }

    const { error: insertError } = await supabase.from("request_messages").insert({
      request_id: request.id,
      direction: data.kind === "inbound" ? "inbound" : data.kind === "note" ? "note" : "outbound",
      channel: data.channel ?? (data.kind === "email" ? "email" : data.kind === "note" ? "note" : "phone"),
      subject: data.kind === "email" ? (data.subject ?? null) : null,
      body: data.body,
      to_email: toEmail,
      to_name: request.contact_name ?? null,
      author_id: userId,
      author_name: authorName,
      delivery_status: deliveryStatus,
    });

    if (insertError) return { ok: false, message: "The message could not be saved to the thread." };

    const stamp = new Date().toISOString().slice(0, 16).replace("T", " ");
    const label =
      data.kind === "email"
        ? `Replied by email: ${data.subject}`
        : data.kind === "note"
          ? "Internal note added"
          : "Logged a message from the customer";
    const logLine = `[${stamp}] ${label} — ${authorName}`;
    const note = request.follow_up_note ? `${request.follow_up_note}\n${logLine}` : logLine;

    const patch: Record<string, unknown> = {
      follow_up_note: note,
      follow_up_at: new Date().toISOString(),
    };
    if (data.status) patch["status"] = data.status;
    else if (data.kind === "email") patch["status"] = "in_progress";
    if (data.follow_up_stage) patch["follow_up_stage"] = data.follow_up_stage;
    else if (data.kind === "email") patch["follow_up_stage"] = "contacted";

    await supabase.from("service_requests").update(patch).eq("id", request.id);

    return {
      ok: true,
      message:
        data.kind === "email"
          ? `Reply sent to ${request.contact_email}.`
          : "Added to the thread.",
    };
  });
