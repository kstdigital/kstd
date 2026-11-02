import { test } from "node:test";
import assert from "node:assert/strict";
import { brochureActivitySchema, brochureConversion } from "./brochure-activity";

test("brochure conversion counts downloads against pop-up views", () => {
  assert.equal(brochureConversion(20, 5), 25);
  assert.equal(brochureConversion(0, 0), 0);
});

test("brochure records accept only view and download events on local pages", () => {
  const input = { offerId: "6eac1eaa-49a4-4a81-bebc-407bd0b749c2", sourcePage: "/blog/port-services", event: "download" };
  assert.equal(brochureActivitySchema.safeParse(input).success, true);
  assert.equal(brochureActivitySchema.safeParse({ ...input, event: "enquiry" }).success, false);
  assert.equal(brochureActivitySchema.safeParse({ ...input, sourcePage: "https://example.com" }).success, false);
});