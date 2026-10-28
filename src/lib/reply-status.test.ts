import { test } from "node:test";
import assert from "node:assert/strict";
import { replyStatus } from "./reply-status";

const sent = { direction: "outbound", delivery_status: "sent", author_name: "Ada", created_at: "2026-10-28T14:10:00Z" };

test("no messages means not replied", () => {
  assert.equal(replyStatus([]).state, "not_replied");
});
test("a sent email counts as replied with its time", () => {
  const s = replyStatus([sent]);
  assert.equal(s.state, "replied");
  assert.equal(s.lastReplyAt, "2026-10-28T14:10:00Z");
  assert.equal(s.lastReplyBy, "Ada");
});
test("client message after reply means awaiting staff", () => {
  const s = replyStatus([sent, { direction: "inbound", delivery_status: "logged", created_at: "2026-10-29T09:00:00Z" }]);
  assert.equal(s.state, "awaiting_staff");
});
test("a failed email is not a reply", () => {
  assert.equal(replyStatus([{ ...sent, delivery_status: "failed" }]).state, "not_replied");
});
test("notes are ignored", () => {
  assert.equal(replyStatus([{ direction: "note", delivery_status: "logged", created_at: "2026-10-28T10:00:00Z" }]).state, "not_replied");
});
