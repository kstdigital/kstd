import { z } from "zod";

export const OILGAS_SERVICES = [
  "Offshore Rig Supply", "Fuel & Lubricant Delivery", "Equipment Supply",
  "Marine Logistics Support", "Pipeline Support Services", "Terminal Operations Management",
  "Crew Change & Transportation", "Safety Equipment Supply", "Emergency Response Support",
  "Waste Management Services", "HSE Monitoring & Reporting",
] as const;

export const oilGasEnquirySchema = z.object({
  service: z.enum(OILGAS_SERVICES),
  name: z.string().trim().min(2, "Please enter your name.").max(120),
  email: z.string().trim().email("Please enter a valid email address.").max(255).transform((v) => v.toLowerCase()),
  phone: z.string().trim().max(40).default(""),
  company: z.string().trim().max(160).default(""),
  message: z.string().trim().min(10, "Please enter at least 10 characters.").max(2000),
  website: z.string().max(200).default(""),
});

export function enquiryRecord(data: z.infer<typeof oilGasEnquirySchema>) {
  return {
    service_type: "general", subject: `${data.service} — Enquiry`,
    description: data.message,
    details: { subject: data.service, message: data.message, division: "Oil & Gas" },
    contact_name: data.name, contact_email: data.email,
    contact_phone: data.phone || null, contact_company: data.company || null,
    source: "website", priority: "normal", status: "open", follow_up_stage: "new",
  };
}