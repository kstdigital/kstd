import { createServerFn } from "@tanstack/react-start";
import { enquiryRecord, oilGasEnquirySchema } from "./oilgas-enquiry";

export const submitOilGasEnquiry = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => oilGasEnquirySchema.parse(input))
  .handler(async ({ data }) => {
    if (data.website) return { ok: false, message: "Please try again." };
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { count, error: limitError } = await supabaseAdmin.from("service_requests")
      .select("id", { count: "exact", head: true })
      .eq("contact_email", data.email)
      .gte("created_at", new Date(Date.now() - 15 * 60 * 1000).toISOString());
    if (limitError) return { ok: false, message: "We could not submit your enquiry. Please try again." };
    if ((count ?? 0) >= 5) return { ok: false, message: "Too many enquiries. Please wait 15 minutes before trying again." };
    const { data: saved, error } = await supabaseAdmin.from("service_requests")
      .insert(enquiryRecord(data)).select("id, request_number").single();
    if (error || !saved) return { ok: false, message: "We could not save your enquiry. Please try again." };
    return { ok: true, message: `Enquiry received. Your reference is ${saved.request_number}.` };
  });