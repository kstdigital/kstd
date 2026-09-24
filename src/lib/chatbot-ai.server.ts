export type ChatbotProvider = "builtin" | "openai" | "custom";

export type ChatbotAiConfig = {
  provider: ChatbotProvider;
  apiKey: string | null;
  model: string;
  baseUrl: string | null;
};

export const DEFAULT_OPENAI_MODEL = "gpt-4.1-mini";

/** Reads the chatbot AI settings saved by a Super Admin. Server-only. */
export async function loadChatbotAiConfig(): Promise<ChatbotAiConfig> {
  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data } = await (supabaseAdmin as any)
      .from("chatbot_ai_settings")
      .select("provider, api_key, model, base_url")
      .eq("id", "current")
      .maybeSingle();
    if (data && data.provider !== "builtin" && data.api_key) {
      return {
        provider: data.provider,
        apiKey: data.api_key,
        model: data.model || DEFAULT_OPENAI_MODEL,
        baseUrl: data.base_url || null,
      };
    }
  } catch (error) {
    console.error("Could not load chatbot AI settings", error);
  }
  return { provider: "builtin", apiKey: null, model: "openai/gpt-6-astra", baseUrl: null };
}

export function resolveBaseUrl(config: ChatbotAiConfig) {
  if (config.provider === "custom" && config.baseUrl) return config.baseUrl.replace(/\/+$/, "");
  return "https://api.openai.com/v1";
}
