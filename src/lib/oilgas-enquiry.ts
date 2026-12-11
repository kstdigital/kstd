import { z } from "zod";

export const OILGAS_SERVICES = [
  "Offshore Rig Supply", "Fuel & Lubricant Delivery", "Equipment Supply",
  "Marine Logistics Support", "Pipeline Support Services", "Terminal Operations Management",
  "Crew Change & Transportation", "Safety Equipment Supply", "Emergency Response Support",
  "Waste Management Services", "HSE Monitoring & Reporting",
] as const;

export const MARITIME_SERVICES = [
  "Bonded Terminal", "Ship Chandelling", "Port Stevedores", "Ship Agency & Husbandry",
  "Underwater Services", "Sludge/Slop Removal", "Bunker & Fresh Water Supply", "Ship Management",
  "Armed Men Onboard", "Mooring Ropes Supply", "Admiralty Charts Publication",
  "Security Boat Services", "Ship Spare Parts Supply & Repairs",
] as const;

export const LOGISTICS_SERVICES = [
  "Multimodal Transport", "Customs Clearance", "Warehousing & Storage", "Freight Forwarding",
  "Last-Mile Delivery", "Cargo Consolidation", "Project Cargo Handling", "Distribution Services",
  "Container Handling & Drayage", "Cross-Border Logistic", "Logistics Consulting",
] as const;

const ALL_SERVICES = [...OILGAS_SERVICES, ...MARITIME_SERVICES, ...LOGISTICS_SERVICES, "Contact us"] as const;

export function serviceDivision(service: string) {
  if (service === "Contact us") return "General";
  if ((MARITIME_SERVICES as readonly string[]).includes(service)) return "Maritime";
  if ((LOGISTICS_SERVICES as readonly string[]).includes(service)) return "Logistics";
  return "Oil & Gas";
}

export const oilGasEnquirySchema = z.object({
  service: z.enum(ALL_SERVICES),
  blogPostId: z.string().uuid().optional(),
  productId: z.string().uuid().optional(),
  name: z.string().trim().min(2, "Please enter your name.").max(120),
  email: z.string().trim().email("Please enter a valid email address.").max(255).transform((v) => v.toLowerCase()),
  phone: z.string().trim().max(40).default(""),
  company: z.string().trim().max(160).default(""),
  message: z.string().trim().min(10, "Please enter at least 10 characters.").max(2000),
  website: z.string().max(200).default(""),
});

export type StoreEnquiryProduct = { id: string; name: string; slug: string; price: number; currency: string };

export function enquiryRecord(data: z.infer<typeof oilGasEnquirySchema>, blog?: { id: string; title: string; slug: string }, product?: StoreEnquiryProduct) {
  return {
    service_type: "general",
    subject: product ? `${product.name} — Store enquiry` : blog ? `${blog.title} — Service enquiry` : `${data.service} — Enquiry`,
    description: data.message,
    details: { subject: data.service, message: data.message, division: product ? "Store" : blog ? "Blog" : serviceDivision(data.service),
      ...(blog ? { blog_post_id: blog.id, blog_title: blog.title, blog_slug: blog.slug } : {}),
      ...(product ? { product_id: product.id, product_name: product.name, product_slug: product.slug, product_price: product.price, product_currency: product.currency } : {}) },
    contact_name: data.name, contact_email: data.email,
    contact_phone: data.phone || null, contact_company: data.company || null,
    source: "website", priority: "normal", status: "open", follow_up_stage: "new",
  };
}