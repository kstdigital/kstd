import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { SERVICE_IDS, missingRequiredFields, serviceTitle } from "./service-request-fields";

const detailsSchema = z.record(z.string(), z.string().max(2000));

const submitSchema = z.object({
  service_type: z.string().refine((v) => SERVICE_IDS.includes(v), "Unknown service"),
  contact_name: z.string().trim().min(2, "Please enter your name").max(120),
  contact_email: z.string().trim().email("Please enter a valid email address").max(255),
  contact_phone: z.string().trim().max(40).optional().default(""),
  contact_company: z.string().trim().max(160).optional().default(""),
  details: detailsSchema,
});

export type SubmitServiceRequestResult = {
  ok: boolean;
  request_number?: string;
  message: string;
};

/**
 * Public website submission. Validated here, then written with the service role
 * so the table needs no anonymous insert policy.
 */
export const submitServiceRequest = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => submitSchema.parse(input))
  .handler(async ({ data }): Promise<SubmitServiceRequestResult> => {
    const details: Record<string, string> = {};
    for (const [key, value] of Object.entries(data.details)) {
      const trimmed = value.trim();
      if (trimmed) details[key] = trimmed.slice(0, 2000);
    }

    const missing = missingRequiredFields(data.service_type, details);
    if (missing.length) {
      return { ok: false, message: `Please complete: ${missing.join(", ")}.` };
    }

    const subjectDetail =
      details["subject"] ??
      details["vessel_name"] ??
      details["cargo_type"] ??
      details["cargo_description"] ??
      details["goods"] ??
      "";
    const subject = `${serviceTitle(data.service_type)}${
      subjectDetail ? ` — ${subjectDetail.slice(0, 90)}` : ""
    }`;

    const descriptionLines = Object.entries(details).map(
      ([key, value]) => `${key.replace(/_/g, " ")}: ${value}`,
    );

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: inserted, error } = await supabaseAdmin
      .from("service_requests")
      .insert({
        service_type: data.service_type,
        subject,
        description: descriptionLines.join("\n"),
        details,
        contact_name: data.contact_name,
        contact_email: data.contact_email,
        contact_phone: data.contact_phone || null,
        contact_company: data.contact_company || null,
        source: "website",
        priority: "normal",
        status: "open",
      })
      .select("request_number")
      .single();

    if (error) {
      return { ok: false, message: "We could not save your request. Please try again or call us." };
    }

    // Confirmation email from ops@ — never block the saved request on delivery.
    try {
      const { sendZeptoMail } = await import("./zeptomail.server");
      const { quoteConfirmationHtml } = await import("./service-request-email.server");
      await sendZeptoMail({
        to: data.contact_email,
        toName: data.contact_name,
        sender: "ops",
        subject: `We received your request — ${inserted.request_number}`,
        html: quoteConfirmationHtml({
          contactName: data.contact_name,
          requestNumber: inserted.request_number,
          serviceTitle: serviceTitle(data.service_type),
          details,
        }),
      });
    } catch (mailError) {
      console.error("Quote confirmation email failed", mailError);
    }

    return {
      ok: true,
      request_number: inserted.request_number,
      message: "Request received",
    };
  });
