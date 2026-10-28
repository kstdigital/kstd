import { describe, expect, it } from "bun:test";
import { replyStatus } from "./reply-status";

const sent = { direction: "outbound", delivery_status: "sent", author_name: "Ada", created_at: "2026-10-28T14:10:00Z" };

describe("replyStatus", () => {
  it("no messages means not replied", () => {
    expect(replyStatus([]).state).toBe("not_replied");
  });
  it("a sent email counts as replied with its time", () => {
    const s = replyStatus([sent]);
    expect(s.state).toBe("replied");
    expect(s.lastReplyAt).toBe("2026-10-28T14:10:00Z");
    expect(s.lastReplyBy).toBe("Ada");
  });
  it("client message after reply means awaiting staff", () => {
    const s = replyStatus([sent, { direction: "inbound", delivery_status: "logged", created_at: "2026-10-29T09:00:00Z" }]);
    expect(s.state).toBe("awaiting_staff");
  });
  it("a failed email is not a reply", () => {
    expect(replyStatus([{ ...sent, delivery_status: "failed" }]).state).toBe("not_replied");
  });
  it("notes are ignored", () => {
    expect(replyStatus([{ direction: "note", delivery_status: "logged", created_at: "2026-10-28T10:00:00Z" }]).state).toBe("not_replied");
  });
});
