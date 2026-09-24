# Visitor email gate + live chat threads in the admin

## What visitors will see
- When King Assist opens, visitors first see a short card: **Name** (optional) and **Email** (required), then "Start chat". The chat only starts once a valid email is entered.
- The email is remembered in that browser, so returning visitors go straight back to their conversation.
- When a team member joins, the visitor sees "Ada from King Shipping has joined the chat", and staff messages appear with the team member's name and a different badge from King Assist.
- While a team member is in the chat, King Assist stops answering automatically so the visitor talks only to the person. When the staff member hands back (or closes the chat), King Assist resumes.

## What the team will see
- A new **Live chats** page in the admin (visible to Super Admin and Customer Service, muted/locked for others, same as other modules).
- Left: every visitor conversation, newest activity first, with visitor name, email, last message, time, and a badge: **AI**, **Staff joined**, **Waiting for team** (after a handover), or **Closed**. Search by email/name. New chats and messages appear instantly without reloading.
- Right: the full thread — visitor, King Assist and staff messages in order.
- Buttons: **Join chat** (takes over from King Assist), **Hand back to King Assist**, **Close chat**. A message box sends a reply the visitor sees live in their chat window.
- Chat handover requests in Support requests / Ops inbox get a link "Open chat thread".
- The Live desk "pending handovers" count links to Live chats.

## Technical details
- New tables (visitor chats are separate from the existing staff `chat_conversations`):
  - `visitor_chats`: id, visitor_token (random secret held in visitor browser), email, name, status (`ai` | `staff` | `waiting` | `closed`), assigned_staff_id, assigned_staff_name, service_request_id, last_message_at, timestamps.
  - `visitor_chat_messages`: id, chat_id, role (`visitor` | `assistant` | `staff` | `system`), content, author_name, created_at.
  - GRANTs + RLS: staff roles (super_admin, customer_service, operations) can read/update via `has_role`; no anon table access. Realtime enabled on both.
- Visitor access goes only through server functions that check `visitor_token` (via admin client): `startVisitorChat`, `listVisitorMessages` (polled every 3s while open, since anon can't subscribe safely), `sendVisitorMessage`.
- `/api/chat`: takes chatId + token, saves the visitor message and the final AI reply to the thread; if status is `staff`, it saves the visitor message and returns without calling the AI. Handover (`escalateToHuman`) sets status `waiting` and links the service request; the existing contact form is prefilled with the email.
- Staff server functions with `requireSupabaseAuth` + role check: `joinChat`, `handBack`, `closeChat`, `sendStaffMessage`.
- `support-chat.tsx`: email gate card before the conversation; messages load from the server thread instead of only localStorage; staff/system messages rendered with their own styling.
- New route `src/routes/_authenticated/live-chats.tsx` + nav item (MessagesSquare icon).
