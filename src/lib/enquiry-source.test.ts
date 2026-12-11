import { test } from "node:test";
import { strictEqual } from "node:assert";
import { enquirySource, enquiryPage } from "./enquiry-source";

test("enquiries show their exact division and service page", () => {
  const source = enquirySource({ source: "website", service_type: "general", details: { subject: "Equipment Supply", division: "Oil & Gas" } });
  strictEqual(source.division, "Oil & Gas");
  strictEqual(source.service, "Equipment Supply");
  strictEqual(source.page, "/equipment-supply");
});
test("Contact us and legacy maritime enquiries have correct source pages", () => {
  strictEqual(enquirySource({ source: "website", service_type: "general", details: { subject: "Contact us" } }).page, "/contact");
  strictEqual(enquirySource({ source: "website", service_type: "general", details: { subject: "Ship Chandelling" } }).division, "Maritime");
  strictEqual(enquiryPage("Crew Change & Transportation"), "/crew-change-transportation");
  strictEqual(enquiryPage("https://untrusted.example"), null);
});
test("blog enquiries link to their article rather than the Contact page", () => {
  const source = enquirySource({ source: "website", service_type: "general", details: { subject: "Contact us", blog_post_id: "2e3b6615-fb28-4b9a-a388-66a246f02f36", blog_title: "Ship Husbandry", blog_slug: "ship-husbandry" } });
  strictEqual(source.division, "Blog");
  strictEqual(source.service, "Ship Husbandry");
  strictEqual(source.page, "/blog/ship-husbandry");
});
test("store product enquiries link to their product page", () => {
  const source = enquirySource({ source: "website", service_type: "general", details: { subject: "Contact us", product_id: "2e3b6615-fb28-4b9a-a388-66a246f02f36", product_name: "Mooring Rope", product_slug: "mooring-rope" } });
  strictEqual(source.division, "Store");
  strictEqual(source.service, "Mooring Rope");
  strictEqual(source.page, "/store/mooring-rope");
});
