import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const schema = z.object({
  vessel_name: z.string().trim().min(2, "Please enter the vessel name").max(160),
  imo_number: z.string().trim().max(40).optional().default(""),
  vessel_type: z.string().trim().max(120).optional().default(""),
  port_of_loading: z.string().trim().min(2, "Please enter the port of loading").max(160),
  port_of_discharge: z.string().trim().min(2, "Please enter the port of discharge").max(160),
  eta: z.string().trim().max(20).optional().default(""),
  etd: z.string().trim().max(20).optional().default(""),
  cargo_type: z.string().trim().min(2, "Please describe the cargo").max(160),
  container_count: z.coerce.number().int().min(0).max(5000).default(0),
  services_required: z.string().trim().max(400).optional().default(""),
  contact_name: z.string().trim().min(2, "Please enter your name").max(120),
  contact_email: z.string().trim().email("Please enter a valid email address").max(255),
  contact_phone: z.string().trim().max(40).optional().default(""),
  contact_company: z.string().trim().max(160).optional().default(""),
  notes: z.string().trim().max(1000).optional().default(""),
});

export type MaritimeBookingResult = { ok: boolean; reference?: string; message: string };

function newReference() {
  return `KST-${Math.floor(100000 + Math.random() * 900000)}`;
}

/**
 * Public maritime shipment booking. Creates a trackable shipment immediately
 * (status "booking") plus a ship-agency request for the operations desk.
 */
export const bookMaritimeShipment = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => schema.parse(input))
  .handler(async ({ data }): Promise<MaritimeBookingResult> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    let reference = "";
    let inserted = false;
    for (let attempt = 0; attempt < 5 && !inserted; attempt += 1) {
      reference = newReference();
      const { error } = await supabaseAdmin.from("shipments").insert({
        reference,
        origin: data.port_of_loading,
        destination: data.port_of_discharge,
        cargo_type: data.cargo_type,
        container_count: data.container_count,
        vessel_name: data.vessel_name,
        status: "booking",
        progress_percent: 0,
        last_update: "Booking received — awaiting confirmation from our operations desk",
        ...(data.eta ? { eta: new Date(data.eta).toISOString() } : {}),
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
      vessel_name: data.vessel_name,
      port_of_loading: data.port_of_loading,
      port_of_discharge: data.port_of_discharge,
      cargo_type: data.cargo_type,
      container_count: String(data.container_count),
    };
    if (data.imo_number) details["imo_number"] = data.imo_number;
    if (data.vessel_type) details["vessel_type"] = data.vessel_type;
    if (data.eta) details["eta"] = data.eta;
    if (data.etd) details["etd"] = data.etd;
    if (data.services_required) details["services_required"] = data.services_required;
    if (data.notes) details["notes"] = data.notes;

    await supabaseAdmin.from("service_requests").insert({
      service_type: "ship_agency",
      subject: `Maritime booking ${reference} — ${data.vessel_name}`,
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
        subject: `Your maritime booking — ${reference}`,
        html: bookingConfirmationHtml({
          contactName: data.contact_name,
          reference,
          details,
        }),
      });
    } catch (mailError) {
      console.error("Maritime booking confirmation email failed", mailError);
    }

    return { ok: true, reference, message: "Booking received" };
  });
