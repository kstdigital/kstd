import { test } from "node:test";
import { strictEqual } from "node:assert";
import { OILGAS_SERVICES, enquiryRecord, oilGasEnquirySchema } from "./oilgas-enquiry";

test("each Oil & Gas service enquiry retains its service and client email in the staff inbox", () => {
  strictEqual(OILGAS_SERVICES.length, 11);
  for (const service of OILGAS_SERVICES) {
    const row = enquiryRecord(oilGasEnquirySchema.parse({ service, name: "Test Client", email: "client@example.com", message: "Please quote for our project." }));
    strictEqual(row.subject, `${service} — Enquiry`);
    strictEqual(row.contact_email, "client@example.com");
    strictEqual(row.source, "website");
    strictEqual(row.status, "open");
  }
});
test("invalid service names and email addresses cannot be submitted", () => {
  strictEqual(oilGasEnquirySchema.safeParse({ service: "Unknown", name: "Test", email: "client@example.com", message: "Please quote our project." }).success, false);
  strictEqual(oilGasEnquirySchema.safeParse({ service: "Equipment Supply", name: "Test", email: "invalid", message: "Please quote our project." }).success, false);
});test("maritime and logistics enquiries are tagged with their division", () => {
  const base = { name: "Test Client", email: "client@example.com", message: "Please quote for our project." };
  strictEqual(enquiryRecord(oilGasEnquirySchema.parse({ ...base, service: "Ship Chandelling" })).details.division, "Maritime");
  strictEqual(enquiryRecord(oilGasEnquirySchema.parse({ ...base, service: "Customs Clearance" })).details.division, "Logistics");
});
