import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

async function assertSuperAdmin(context: { supabase: any; userId: string }) {
  const { data, error } = await context.supabase.rpc("has_role", {
    _user_id: context.userId,
    _role: "super_admin",
  });
  if (error) throw error;
  if (!data) throw new Error("Only a Super Admin can manage the chatbot AI key.");
}

function mask(key: string | null) {
  if (!key) return null;
  return key.length <= 8 ? "••••" : `${key.slice(0, 4)}••••${key.slice(-4)}`;
}

export const getChatbotAiSettings = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertSuperAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data } = await (supabaseAdmin as any)
      .from("chatbot_ai_settings")
      .select("provider, api_key, model, base_url, updated_at")
      .eq("id", "current")
      .maybeSingle();
    return {
      provider: (data?.provider ?? "builtin") as "builtin" | "openai" | "custom",
      model: (data?.model as string) ?? "gpt-4.1-mini",
      baseUrl: (data?.base_url as string | null) ?? null,
      keyHint: mask(data?.api_key ?? null),
      hasKey: Boolean(data?.api_key),
      updatedAt: (data?.updated_at as string | null) ?? null,
    };
  });

const saveSchema = z.object({
  provider: z.enum(["builtin", "openai", "custom"]),
  apiKey: z.string().trim().max(500).nullable(),
  model: z.string().trim().min(1).max(120),
  baseUrl: z.string().trim().url().max(300).nullable(),
});

async function testKey(apiKey: string, model: string, baseUrl: string) {
  const res = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({ model, messages: [{ role: "user", content: "Reply with OK" }] }),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    let message = text.slice(0, 300);
    try {
      message = JSON.parse(text)?.error?.message ?? message;
    } catch {}
    return { ok: false as const, error: `Provider refused the key (${res.status}): ${message}` };
  }
  return { ok: true as const };
}

export const saveChatbotAiSettings = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => saveSchema.parse(input))
  .handler(async ({ data, context }) => {
    await assertSuperAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const table = (supabaseAdmin as any).from("chatbot_ai_settings");

    const { data: existing } = await (supabaseAdmin as any)
      .from("chatbot_ai_settings")
      .select("api_key")
      .eq("id", "current")
      .maybeSingle();
    const apiKey = data.apiKey || existing?.api_key || null;

    if (data.provider !== "builtin") {
      if (!apiKey) return { ok: false as const, error: "Please enter an API key." };
      if (data.provider === "custom" && !data.baseUrl)
        return { ok: false as const, error: "Please enter the provider's API address." };
      const baseUrl =
        data.provider === "custom" ? data.baseUrl!.replace(/\/+$/, "") : "https://api.openai.com/v1";
      const test = await testKey(apiKey, data.model, baseUrl);
      if (!test.ok) return test;
    }

    const { error } = await table.upsert({
      id: "current",
      provider: data.provider,
      api_key: apiKey,
      model: data.model,
      base_url: data.provider === "custom" ? data.baseUrl : null,
      updated_by: context.userId,
    });
    if (error) return { ok: false as const, error: error.message };
    return { ok: true as const };
  });

export const removeChatbotAiKey = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertSuperAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await (supabaseAdmin as any)
      .from("chatbot_ai_settings")
      .upsert({ id: "current", provider: "builtin", api_key: null, base_url: null, updated_by: context.userId });
    if (error) return { ok: false as const, error: error.message };
    return { ok: true as const };
  });
