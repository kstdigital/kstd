import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const detailsInput = z.object({
  request_id: z.string().uuid(),
  name: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(5).max(40),
  email: z.string().trim().email().max(255),
  note: z.string().trim().max(2000).optional(),
});

export type ChatHandoverResult = { ok: boolean; message: string };

/**
 * Public: the chat visitor submits their contact details after King Assist
 * hands the conversation to the team. Saves them on the existing request and
 * alerts the operations desk by email straight away.
 */
export const submitChatHandoverDetails = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => detailsInput.parse(data))
  .handler(async ({ data }): Promise<ChatHandoverResult> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: request, error: loadError } = await supabaseAdmin
      .from("service_requests")
      .select("id, request_number, description, details, follow_up_note")
      .eq("id", data.request_id)
      .maybeSingle();

    if (loadError || !request) {
      return { ok: false, message: "That conversation could not be found. Please call us instead." };
    }

    const stamp = new Date().toISOString().slice(0, 16).replace("T", " ");
    const logLine = `[${stamp}] Visitor left contact details via chat.`;

    const { error } = await supabaseAdmin
      .from("service_requests")
      .update({
        contact_name: data.name,
        contact_email: data.email,
        contact_phone: data.phone,
        ...(data.note
          ? { description: `${request.description ?? ""}\nVisitor note: ${data.note}`.trim() }
          : {}),
        follow_up_note: request.follow_up_note ? `${request.follow_up_note}\n${logLine}` : logLine,
      })
      .eq("id", data.request_id);

    if (error) {
      console.error("Chat handover details update failed", error);
      return { ok: false, message: "We could not save your details. Please call us instead." };
    }

    const summary =
      typeof (request.details as Record<string, unknown> | null)?.["summary"] === "string"
        ? String((request.details as Record<string, unknown>)["summary"])
        : (request.description ?? "");

    const { sendZeptoMail } = await import("./zeptomail.server");
    const { handoverAlertHtml } = await import("./service-request-email.server");

    const alert = await sendZeptoMail({
      to: "ops@kingshippingtradings.com",
      toName: "King Shipping Operations",
      sender: "ops",
      subject: `Chat handover ${request.request_number} — ${data.name}`,
      html: handoverAlertHtml({
        requestNumber: request.request_number,
        name: data.name,
        phone: data.phone,
        email: data.email,
        summary,
        note: data.note ?? null,
      }),
    });

    if (!alert.sent) console.error("Chat handover alert email failed", alert.error);

    return {
      ok: true,
      message: "Thank you — our team has your details and will contact you shortly.",
    };
  });
