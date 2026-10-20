import { test } from "node:test";
import { strictEqual } from "node:assert";
import { OILGAS_SERVICES, enquiryRecord, oilGasEnquirySchema } from "./oilgas-enquiry";
import { CONTACT_ENQUIRY_INBOX } from "./contact-enquiry-email.server";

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
test("Contact us enquiries enter Requests & quotes with their contact details", () => {
  const row = enquiryRecord(oilGasEnquirySchema.parse({ service: "Contact us", name: "Contact Client", email: "contact@example.com", company: "Client Company", phone: "+2349161251826", message: "Please quote for our shipment." }));
  strictEqual(row.subject, "Contact us — Enquiry");
  strictEqual(row.contact_email, "contact@example.com");
  strictEqual(row.contact_company, "Client Company");
  strictEqual(row.details.division, "General");
  strictEqual(row.source, "website");
  strictEqual(row.status, "open");
});
test("Contact us owner notifications use the confirmed operations inbox", () => {
  strictEqual(CONTACT_ENQUIRY_INBOX, "ops@kingshippingtradings.com");
});
test("invalid service names and email addresses cannot be submitted", () => {
  strictEqual(oilGasEnquirySchema.safeParse({ service: "Unknown", name: "Test", email: "client@example.com", message: "Please quote our project." }).success, false);
  strictEqual(oilGasEnquirySchema.safeParse({ service: "Equipment Supply", name: "Test", email: "invalid", message: "Please quote our project." }).success, false);
});test("maritime and logistics enquiries are tagged with their division", () => {
  const base = { name: "Test Client", email: "client@example.com", message: "Please quote for our project." };
  strictEqual(enquiryRecord(oilGasEnquirySchema.parse({ ...base, service: "Ship Chandelling" })).details.division, "Maritime");
  strictEqual(enquiryRecord(oilGasEnquirySchema.parse({ ...base, service: "Customs Clearance" })).details.division, "Logistics");
});
