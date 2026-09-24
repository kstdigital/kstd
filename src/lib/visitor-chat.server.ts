/** Server-only helpers used by the /api/chat route to record visitor threads. */
export async function loadVisitorChat(chatId: unknown, token: unknown) {
  if (typeof chatId !== "string" || typeof token !== "string") return null;
  if (!/^[0-9a-f-]{36}$/i.test(chatId) || token.length < 20) return null;
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data } = await supabaseAdmin
    .from("visitor_chats")
    .select("id, status, email, name")
    .eq("id", chatId)
    .eq("visitor_token", token)
    .maybeSingle();
  return data;
}

export async function saveVisitorChatMessage(
  chatId: string,
  role: "visitor" | "assistant",
  content: string,
) {
  const text = content.trim();
  if (!text) return;
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { error } = await supabaseAdmin
    .from("visitor_chat_messages")
    .insert({ chat_id: chatId, role, content: text.slice(0, 8000), author_name: role === "assistant" ? "King Assist" : null });
  if (error) console.error("saveVisitorChatMessage failed", error);
  await supabaseAdmin
    .from("visitor_chats")
    .update({ last_message_at: new Date().toISOString() })
    .eq("id", chatId);
}

export async function markChatWaiting(chatId: string, serviceRequestId: string | null) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { error } = await supabaseAdmin
    .from("visitor_chats")
    .update({ status: "waiting", service_request_id: serviceRequestId })
    .eq("id", chatId)
    .neq("status", "staff");
  if (error) console.error("markChatWaiting failed", error);
}
