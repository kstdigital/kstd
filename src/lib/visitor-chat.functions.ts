import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export type VisitorChatMessage = {
  id: string;
  role: "visitor" | "assistant" | "staff" | "system";
  content: string;
  author_name: string | null;
  created_at: string;
};

// ---------------- Visitor side (public, token-checked) ----------------

const startInput = z.object({
  email: z.string().trim().email().max(255),
  name: z.string().trim().max(120).optional(),
});

export const startVisitorChat = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => startInput.parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const bytes = new Uint8Array(24);
    crypto.getRandomValues(bytes);
    const token = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
    const { data: row, error } = await supabaseAdmin
      .from("visitor_chats")
      .insert({ visitor_token: token, email: data.email.toLowerCase(), name: data.name || null })
      .select("id")
      .single();
    if (error || !row) {
      console.error("startVisitorChat failed", error);
      return { ok: false as const, message: "We couldn't start the chat. Please try again." };
    }
    return { ok: true as const, chatId: row.id, token };
  });

const pollInput = z.object({
  chatId: z.string().uuid(),
  token: z.string().min(20).max(100),
  after: z.string().max(40).optional(),
});

export const pollVisitorChat = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => pollInput.parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: chat } = await supabaseAdmin
      .from("visitor_chats")
      .select("id, status, assigned_staff_name, email, name")
      .eq("id", data.chatId)
      .eq("visitor_token", data.token)
      .maybeSingle();
    if (!chat) return { ok: false as const };
    let q = supabaseAdmin
      .from("visitor_chat_messages")
      .select("id, role, content, author_name, created_at")
      .eq("chat_id", chat.id)
      .in("role", ["staff", "system"])
      .order("created_at", { ascending: true })
      .limit(100);
    if (data.after) q = q.gt("created_at", data.after);
    const { data: msgs } = await q;
    return {
      ok: true as const,
      status: chat.status,
      staffName: chat.assigned_staff_name,
      email: chat.email,
      name: chat.name,
      messages: (msgs ?? []) as VisitorChatMessage[],
    };
  });

const sendInput = z.object({
  chatId: z.string().uuid(),
  token: z.string().min(20).max(100),
  content: z.string().trim().min(1).max(4000),
});

/** Visitor message while a team member is handling the chat (AI is paused). */
export const sendVisitorMessage = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => sendInput.parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: chat } = await supabaseAdmin
      .from("visitor_chats")
      .select("id, status")
      .eq("id", data.chatId)
      .eq("visitor_token", data.token)
      .maybeSingle();
    if (!chat) return { ok: false as const };
    const { error } = await supabaseAdmin
      .from("visitor_chat_messages")
      .insert({ chat_id: chat.id, role: "visitor", content: data.content });
    if (error) {
      console.error("sendVisitorMessage failed", error);
      return { ok: false as const };
    }
    await supabaseAdmin
      .from("visitor_chats")
      .update({ last_message_at: new Date().toISOString(), ...(chat.status === "closed" ? { status: "waiting" } : {}) })
      .eq("id", chat.id);
    return { ok: true as const };
  });

// ---------------- Staff side ----------------

const STAFF_ROLES = ["super_admin", "customer_service", "operations"] as const;

async function assertChatStaff(context: { supabase: any; userId: string }) {
  for (const role of STAFF_ROLES) {
    const { data } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: role });
    if (data) return;
  }
  throw new Error("You don't have access to live chats.");
}

async function staffName(context: { supabase: any; userId: string }) {
  const { data } = await context.supabase
    .from("profiles")
    .select("full_name")
    .eq("id", context.userId)
    .maybeSingle();
  return (data?.full_name as string | undefined)?.trim() || "King Shipping team";
}

const actionInput = z.object({
  chatId: z.string().uuid(),
  action: z.enum(["join", "hand_back", "close"]),
});

export const updateVisitorChat = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => actionInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertChatStaff(context);
    const name = await staffName(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const now = new Date().toISOString();
    const first = name.split(" ")[0];
    const map = {
      join: {
        patch: { status: "staff", assigned_staff_id: context.userId, assigned_staff_name: name },
        note: `${first} from King Shipping has joined the chat.`,
      },
      hand_back: {
        patch: { status: "ai", assigned_staff_id: null, assigned_staff_name: null },
        note: `${first} has left the chat. King Assist is back to help you.`,
      },
      close: {
        patch: { status: "closed" },
        note: "This conversation has been closed by our team. Send a message any time to reopen it.",
      },
    }[data.action];
    const { error } = await supabaseAdmin
      .from("visitor_chats")
      .update({ ...map.patch, last_message_at: now })
      .eq("id", data.chatId);
    if (error) throw new Error("Could not update the chat.");
    await supabaseAdmin
      .from("visitor_chat_messages")
      .insert({ chat_id: data.chatId, role: "system", content: map.note, author_name: name });
    return { ok: true };
  });

const staffMsgInput = z.object({
  chatId: z.string().uuid(),
  content: z.string().trim().min(1).max(4000),
});

export const sendStaffChatMessage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => staffMsgInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertChatStaff(context);
    const name = await staffName(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: chat } = await supabaseAdmin
      .from("visitor_chats")
      .select("id, status")
      .eq("id", data.chatId)
      .maybeSingle();
    if (!chat) throw new Error("Chat not found.");
    // Replying takes the chat over from King Assist automatically.
    if (chat.status !== "staff") {
      await supabaseAdmin
        .from("visitor_chats")
        .update({ status: "staff", assigned_staff_id: context.userId, assigned_staff_name: name })
        .eq("id", chat.id);
      await supabaseAdmin.from("visitor_chat_messages").insert({
        chat_id: chat.id,
        role: "system",
        content: `${name.split(" ")[0]} from King Shipping has joined the chat.`,
        author_name: name,
      });
    }
    const { error } = await supabaseAdmin
      .from("visitor_chat_messages")
      .insert({ chat_id: chat.id, role: "staff", content: data.content, author_name: name });
    if (error) throw new Error("Message not sent.");
    await supabaseAdmin
      .from("visitor_chats")
      .update({ last_message_at: new Date().toISOString() })
      .eq("id", chat.id);
    return { ok: true };
  });
