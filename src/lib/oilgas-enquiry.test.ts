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
test("each blog lead retains the exact article identity in Requests & quotes", () => {
  const blog = { id: "2e3b6615-fb28-4b9a-a388-66a246f02f36", title: "Ship Husbandry", slug: "ship-husbandry" };
  const data = oilGasEnquirySchema.parse({ service: "Contact us", blogPostId: blog.id, name: "Test Client", email: "client@example.com", message: "Please quote for our vessel." });
  const row = enquiryRecord(data, blog);
  strictEqual(row.subject, "Ship Husbandry — Service enquiry");
  strictEqual(row.details.blog_post_id, blog.id);
  strictEqual(row.details.blog_title, blog.title);
  strictEqual(row.details.blog_slug, blog.slug);
  strictEqual(row.details.division, "Blog");
  strictEqual(row.source, "website");
  strictEqual(row.status, "open");
});
test("invalid service names and email addresses cannot be submitted", () => {
  strictEqual(oilGasEnquirySchema.safeParse({ service: "Unknown", name: "Test", email: "client@example.com", message: "Please quote our project." }).success, false);
  strictEqual(oilGasEnquirySchema.safeParse({ service: "Equipment Supply", name: "Test", email: "invalid", message: "Please quote our project." }).success, false);
});test("maritime and logistics enquiries are tagged with their division", () => {
  const base = { name: "Test Client", email: "client@example.com", message: "Please quote for our project." };
  strictEqual(enquiryRecord(oilGasEnquirySchema.parse({ ...base, service: "Ship Chandelling" })).details.division, "Maritime");
  strictEqual(enquiryRecord(oilGasEnquirySchema.parse({ ...base, service: "Customs Clearance" })).details.division, "Logistics");
});

test("each store lead retains the exact product identity in Requests & quotes", () => {
  const product = { id: "2e3b6615-fb28-4b9a-a388-66a246f02f36", name: "Mooring Rope", slug: "mooring-rope", price: 1500, currency: "NGN" };
  const data = oilGasEnquirySchema.parse({ service: "Contact us", productId: product.id, name: "Test Client", email: "client@example.com", message: "Please quote for 20 units." });
  const row = enquiryRecord(data, undefined, product);
  strictEqual(row.subject, "Mooring Rope — Store enquiry");
  strictEqual(row.details.product_id, product.id);
  strictEqual(row.details.product_slug, product.slug);
  strictEqual(row.details.division, "Store");
});
