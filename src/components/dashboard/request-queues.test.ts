import { describe, expect, test } from "bun:test";
import { filterRequests, parseRequestQueue } from "./request-queues";

const rows = [
  { id: "quote", source: "website", service_type: "general", follow_up_stage: null },
  { id: "handover", source: "chatbot", service_type: "general", follow_up_stage: "contacted" },
  { id: "staff", source: "staff", service_type: "freight", follow_up_stage: "quote_sent" },
];

describe("consolidated requests queue", () => {
  test("all sources remain reachable", () => {
    expect(filterRequests(rows, "all", "all", "all").map((r) => r.id)).toEqual(["quote", "handover", "staff"]);
  });
  test("website view retains quote filtering", () => {
    expect(filterRequests(rows, "website", "all", "new").map((r) => r.id)).toEqual(["quote"]);
  });
  test("service and follow-up filters combine", () => {
    expect(filterRequests(rows, "staff", "freight", "quote_sent").map((r) => r.id)).toEqual(["staff"]);
    expect(filterRequests(rows, "staff", "general", "quote_sent")).toEqual([]);
  });
  test("invalid source defaults to all", () => {
    expect(parseRequestQueue("unknown")).toBe("all");
    expect(parseRequestQueue("website")).toBe("website");
  });
});