import { z } from "zod";
import { LOGISTICS_SERVICES, MARITIME_SERVICES, OILGAS_SERVICES, serviceDivision } from "./oilgas-enquiry";
import { serviceTitle } from "./service-request-fields";

export function enquiryPage(service: string): string | null {
  if (service === "Contact us") return "/contact";
  if (![...LOGISTICS_SERVICES, ...MARITIME_SERVICES, ...OILGAS_SERVICES].some((name) => name === service)) return null;
  const overrides: Record<string, string> = {
    "Ship Agency & Husbandry": "ship-agency-husbandry",
    "Bunker & Fresh Water Supply": "bunker-fresh-water-supply",
    "Sludge/Slop Removal": "sludge-slop-removal",
    "Crew Change & Transportation": "crew-change-transportation",
    "Container Handling & Drayage": "container-handling-drayage",
    "Warehousing & Storage": "warehousing-storage",
    "Ship Spare Parts Supply & Repairs": "ship-spare-parts-supply-repairs",
  };
  return `/${overrides[service] ?? service.toLowerCase().replace(/ & /g, "-").replace(/[^a-z0-9]+/g, "-")}`;
}

export function enquirySource(request: { source: string; service_type: string; details?: unknown }) {
  const parsed = z.record(z.unknown()).safeParse(request.details);
  const details = parsed.success ? parsed.data : {};
  if (request.source === "website" && typeof details["blog_post_id"] === "string"
    && z.string().uuid().safeParse(details["blog_post_id"]).success
    && typeof details["blog_slug"] === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(details["blog_slug"])
    && typeof details["blog_title"] === "string") {
    return { service: details["blog_title"], division: "Blog", page: `/blog/${details["blog_slug"]}`, channel: "Website" };
  }
  if (request.source === "website" && typeof details["product_id"] === "string"
    && z.string().uuid().safeParse(details["product_id"]).success
    && typeof details["product_slug"] === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(details["product_slug"])
    && typeof details["product_name"] === "string") {
    return { service: details["product_name"], division: "Store", page: `/store/${details["product_slug"]}`, channel: "Website" };
  }
  const service = typeof details["subject"] === "string" && enquiryPage(details["subject"])
    ? details["subject"] : serviceTitle(request.service_type);
  const page = request.source === "website" ? enquiryPage(service) ?? "/request" : null;
  const division = typeof details["division"] === "string" ? details["division"]
    : enquiryPage(service) ? serviceDivision(service) : "General";
  return { service, division, page, channel: request.source === "website" ? "Website" : request.source === "chatbot" ? "Chat handover" : "Staff" };
}