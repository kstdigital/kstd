# Reply status in Requests & quotes

## What you'll see
- A new **Reply** column in the Requests & quotes list showing one of these:
  - **Not replied** (amber): no email has been sent to the client yet
  - **Replied** with the date and time of the last email, and who sent it (e.g. "Replied 28 Oct, 15:10 · Ada")
  - **Client replied**: the client wrote back after your last reply, so it needs your attention
- A count next to it when more than one email was sent (e.g. "3 replies").
- A filter above the list: All / Not replied / Replied / Awaiting you.
- Inside "View & reply", the top of the conversation shows "Last replied …" next to the existing follow-up stage.

The current follow-up stages (New, Contacted, …) stay as they are. The reply status is worked out from the emails you actually sent, so it can't get out of step if someone changes the stage by hand.

## Technical details
- The list query in `src/routes/_authenticated/support.tsx` also loads `request_messages` (request_id, direction, delivery_status, author_name, created_at) for the visible requests, and builds a reply summary per request: last outbound email that was sent successfully, its count and author, and the last inbound message.
- New pure helper `replyStatus(messages)` in `src/lib/reply-status.ts` returns `not_replied | replied | awaiting_staff` plus last-reply time/author/count; failed sends don't count as replies; notes are ignored.
- Unit tests in `src/lib/reply-status.test.ts`: no messages → not replied; one sent email → replied with its time; inbound after outbound → awaiting staff; failed email → not replied.
- After a reply is sent, the existing query invalidation refreshes the list so the status updates immediately.
- No database changes.
