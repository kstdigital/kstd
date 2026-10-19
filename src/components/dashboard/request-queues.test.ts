import { describe, test } from "node:test";
import { deepStrictEqual, strictEqual } from "node:assert";
import { filterRequests, parseRequestQueue } from "./request-queues";

const rows = [
  { id: "quote", source: "website", service_type: "general", follow_up_stage: null },
  { id: "handover", source: "chatbot", service_type: "general", follow_up_stage: "contacted" },
  { id: "staff", source: "staff", service_type: "freight", follow_up_stage: "quote_sent" },
];

describe("consolidated requests queue", () => {
  test("all sources remain reachable", () => {
    deepStrictEqual(filterRequests(rows, "all", "all", "all").map((r) => r.id), ["quote", "handover", "staff"]);
  });
  test("website view retains quote filtering", () => {
    deepStrictEqual(filterRequests(rows, "website", "all", "new").map((r) => r.id), ["quote"]);
  });
  test("service and follow-up filters combine", () => {
    deepStrictEqual(filterRequests(rows, "staff", "freight", "quote_sent").map((r) => r.id), ["staff"]);
    deepStrictEqual(filterRequests(rows, "staff", "general", "quote_sent"), []);
  });
  test("invalid source defaults to all", () => {
    strictEqual(parseRequestQueue("unknown"), "all");
    strictEqual(parseRequestQueue("website"), "website");
  });
});