export type ReplyMessage = {
  direction: string;
  channel?: string | null;
  delivery_status: string;
  author_name?: string | null;
  created_at: string;
};

export type ReplyState = "not_replied" | "replied" | "awaiting_staff";

export type ReplySummary = {
  state: ReplyState;
  count: number;
  lastReplyAt: string | null;
  lastReplyBy: string | null;
};

export const REPLY_FILTERS = ["all", "not_replied", "replied", "awaiting_staff"] as const;

/** Only successfully sent outbound emails count as replies; notes are ignored. */
export function replyStatus(messages: ReplyMessage[]): ReplySummary {
  const sorted = [...messages].sort((a, b) => a.created_at.localeCompare(b.created_at));
  const replies = sorted.filter((m) => m.direction === "outbound" && m.delivery_status === "sent");
  const last = replies[replies.length - 1];
  if (!last) return { state: "not_replied", count: 0, lastReplyAt: null, lastReplyBy: null };
  const clientAfter = sorted.some((m) => m.direction === "inbound" && m.created_at > last.created_at);
  return {
    state: clientAfter ? "awaiting_staff" : "replied",
    count: replies.length,
    lastReplyAt: last.created_at,
    lastReplyBy: last.author_name ?? null,
  };
}
