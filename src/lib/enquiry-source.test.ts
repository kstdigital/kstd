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