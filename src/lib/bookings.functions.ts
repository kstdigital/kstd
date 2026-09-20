import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const bookingSchema = z.object({
  contact_name: z.string().trim().min(2, "Please enter your name").max(120),
  contact_email: z.string().trim().email("Please enter a valid email address").max(255),
  contact_phone: z.string().trim().max(40).optional().default(""),
  contact_company: z.string().trim().max(160).optional().default(""),
  origin: z.string().trim().min(2, "Please enter the origin").max(160),
  destination: z.string().trim().min(2, "Please enter the destination").max(160),
  cargo_type: z.string().trim().min(2, "Please describe the cargo").max(160),
  container_count: z.coerce.number().int().min(0).max(5000).default(0),
  preferred_date: z.string().trim().max(20).optional().default(""),
  notes: z.string().trim().max(1000).optional().default(""),
});

export type BookShipmentResult = {
  ok: boolean;
  reference?: string;
  message: string;
};

function newReference() {
  return `KST-${Math.floor(100000 + Math.random() * 900000)}`;
}

/**
 * Public booking from the Track & Trace page. Creates a trackable shipment
 * immediately (status "booking") plus a workspace request for the team.
 */
export const bookShipment = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => bookingSchema.parse(input))
  .handler(async ({ data }): Promise<BookShipmentResult> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    let reference = "";
    let inserted = false;
    for (let attempt = 0; attempt < 5 && !inserted; attempt += 1) {
      reference = newReference();
      const { error } = await supabaseAdmin.from("shipments").insert({
        reference,
        origin: data.origin,
        destination: data.destination,
        cargo_type: data.cargo_type,
        container_count: data.container_count,
        status: "booking",
        progress_percent: 0,
        last_update: "Booking received — awaiting confirmation from our operations desk",
        ...(data.preferred_date ? { eta: new Date(data.preferred_date).toISOString() } : {}),
      });
      if (!error) {
        inserted = true;
      } else if (!error.message.toLowerCase().includes("duplicate")) {
        return {
          ok: false,
          message: "We could not save your booking. Please try again or call us.",
        };
      }
    }

    if (!inserted) {
      return { ok: false, message: "We could not save your booking. Please try again or call us." };
    }

    const details: Record<string, string> = {
      tracking_reference: reference,
      origin: data.origin,
      destination: data.destination,
      cargo_type: data.cargo_type,
      container_count: String(data.container_count),
    };
    if (data.preferred_date) details["preferred_date"] = data.preferred_date;
    if (data.notes) details["notes"] = data.notes;

    await supabaseAdmin.from("service_requests").insert({
      service_type: "freight_forwarding",
      subject: `Shipment booking ${reference} — ${data.origin} → ${data.destination}`,
      description: Object.entries(details)
        .map(([key, value]) => `${key.replace(/_/g, " ")}: ${value}`)
        .join("\n"),
      details,
      contact_name: data.contact_name,
      contact_email: data.contact_email,
      contact_phone: data.contact_phone || null,
      contact_company: data.contact_company || null,
      source: "website",
      priority: "normal",
      status: "open",
    });

    try {
      const { sendZeptoMail } = await import("./zeptomail.server");
      const { bookingConfirmationHtml } = await import("./booking-email.server");
      await sendZeptoMail({
        to: data.contact_email,
        toName: data.contact_name,
        sender: "ops",
        subject: `Your shipment booking — ${reference}`,
        html: bookingConfirmationHtml({
          contactName: data.contact_name,
          reference,
          details,
        }),
      });
    } catch (mailError) {
      console.error("Booking confirmation email failed", mailError);
    }

    return { ok: true, reference, message: "Booking received" };
  });
