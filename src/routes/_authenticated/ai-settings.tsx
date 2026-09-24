import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { KeyRound, Trash2 } from "lucide-react";
import { EmptyState, Panel } from "@/components/dashboard/ui";
import { useRoles, useSession } from "@/hooks/use-session";
import {
  getChatbotAiSettings,
  removeChatbotAiKey,
  saveChatbotAiSettings,
} from "@/lib/chatbot-settings.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type Provider = "builtin" | "openai" | "custom";

export const Route = createFileRoute("/_authenticated/ai-settings")({
  head: () => ({
    meta: [
      { title: "Chatbot AI Key — King Shipping Trading Workspace" },
      { name: "description", content: "Set the API key that powers the King Assist chatbot." },
      { property: "og:title", content: "Chatbot AI Key — King Shipping Trading" },
      { property: "og:description", content: "Manage the AI provider behind King Assist." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AiSettingsPage,
});

function AiSettingsPage() {
  const { user } = useSession();
  const { isSuperAdmin: isAdmin, isLoading: loading } = useRoles(user?.id);
  const qc = useQueryClient();
  const fetchSettings = useServerFn(getChatbotAiSettings);
  const save = useServerFn(saveChatbotAiSettings);
  const remove = useServerFn(removeChatbotAiKey);

  const { data, isLoading, error } = useQuery({
    queryKey: ["chatbot-ai-settings"],
    queryFn: () => fetchSettings(),
    enabled: isAdmin,
  });

  const [provider, setProvider] = useState<Provider>("openai");
  const [apiKey, setApiKey] = useState("");
  const [model, setModel] = useState("gpt-4.1-mini");
  const [baseUrl, setBaseUrl] = useState("");

  useEffect(() => {
    if (!data) return;
    // Always present the form ready for an OpenAI key: provider OpenAI,
    // model gpt-4.1-mini — the admin only needs to paste the API key.
    setProvider("openai");
    setModel("gpt-4.1-mini");
    setBaseUrl("");
  }, [data]);

  const saveMut = useMutation({
    mutationFn: () =>
      save({
        data: {
          provider,
          apiKey: apiKey.trim() || null,
          model: model.trim(),
          baseUrl: provider === "custom" ? baseUrl.trim() || null : null,
        },
      }),
    onSuccess: (res) => {
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success("Key tested and saved — the chatbot now uses it.");
      setApiKey("");
      qc.invalidateQueries({ queryKey: ["chatbot-ai-settings"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const removeMut = useMutation({
    mutationFn: () => remove(),
    onSuccess: (res) => {
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success("Key removed — the chatbot is back on the built-in AI.");
      qc.invalidateQueries({ queryKey: ["chatbot-ai-settings"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  if (!isAdmin && !loading) {
    return <EmptyState message="Only a Super Admin can manage the chatbot AI key." />;
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <p className="mb-1 text-xs font-bold uppercase tracking-widest text-primary">King Assist</p>
        <h1 className="text-display text-2xl sm:text-3xl">CHATBOT AI KEY</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Enter the API key the website chatbot should use. It is tested before saving and never shown again in full.
        </p>
      </div>

      <Panel title="Current setup">
        {isLoading ? (
          <EmptyState message="Loading…" />
        ) : error ? (
          <EmptyState message={(error as Error).message} />
        ) : data?.hasKey && data.provider !== "builtin" ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-bold">
                {data.provider === "openai"
                  ? "OpenAI"
                  : data.baseUrl?.replace(/\/+$/, "") === "https://api.deepseek.com/v1"
                    ? "DeepSeek"
                    : "Custom provider"}{" "}
                · {data.model}
              </p>
              <p className="text-xs text-muted-foreground">
                Key {data.keyHint}
                {data.updatedAt ? ` · updated ${new Date(data.updatedAt).toLocaleString()}` : ""}
              </p>
            </div>
            <Button variant="outline" onClick={() => removeMut.mutate()} disabled={removeMut.isPending}>
              <Trash2 /> Remove key
            </Button>
          </div>
        ) : (
          <p className="text-sm">
            Using the <strong>built-in AI</strong> (works only on the Lovable-hosted site). Add a key below to make the
            chatbot work anywhere, including Vercel.
          </p>
        )}
      </Panel>

      <Panel title="Set API key">
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            saveMut.mutate();
          }}
        >
          <div className="space-y-1.5">
            <Label>Provider</Label>
            <Select
              value={
                provider === "custom"
                  ? baseUrl.replace(/\/+$/, "") === "https://api.xkiro.com/v1"
                    ? "xkiro"
                    : baseUrl.replace(/\/+$/, "") === "https://api.deepseek.com/v1"
                      ? "deepseek"
                      : "custom"
                  : provider
              }
              onValueChange={(v) => {
                if (v === "xkiro") {
                  setProvider("custom");
                  setBaseUrl("https://api.xkiro.com/v1");
                  setModel("qwen/qwen3.8-omni-flash:free");
                  return;
                }
                if (v === "deepseek") {
                  setProvider("custom");
                  setBaseUrl("https://api.deepseek.com/v1");
                  setModel("deepseek-chat");
                  return;
                }
                setProvider(v as Provider);
                if (v === "openai") setModel("gpt-4.1-mini");
                if (v === "custom" && (baseUrl === "https://api.xkiro.com/v1" || baseUrl === "https://api.deepseek.com/v1")) setBaseUrl("");
              }}
            >
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="openai">OpenAI</SelectItem>
                <SelectItem value="deepseek">DeepSeek (DeepSeek-V3)</SelectItem>
                <SelectItem value="xkiro">xKiro (Qwen free)</SelectItem>
                <SelectItem value="custom">Other OpenAI-compatible (OpenRouter, Groq…)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {provider === "custom" && (
            <div className="space-y-1.5">
              <Label htmlFor="ai-base">API address</Label>
              <Input
                id="ai-base"
                placeholder="https://openrouter.ai/api/v1"
                value={baseUrl}
                onChange={(e) => setBaseUrl(e.target.value)}
                required
              />
            </div>
          )}
          <div className="space-y-1.5">
            <Label htmlFor="ai-key">API key</Label>
            <Input
              id="ai-key"
              type="password"
              autoComplete="off"
              placeholder={data?.hasKey ? "Leave blank to keep the saved key" : "sk-..."}
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="ai-model">Model</Label>
            {provider === "openai" ? (
              <>
                <Input id="ai-model" value="gpt-4.1-mini" readOnly disabled />
                <p className="text-xs text-muted-foreground">
                  Fixed to gpt-4.1-mini — just paste your OpenAI API key above and press Test &amp; save.
                </p>
              </>
            ) : (
              <Input id="ai-model" value={model} onChange={(e) => setModel(e.target.value)} required />
            )}
          </div>
          <Button type="submit" disabled={saveMut.isPending}>
            <KeyRound /> {saveMut.isPending ? "Testing key…" : "Test & save"}
          </Button>
          {saveMut.isError && (
            <p className="text-sm font-medium text-destructive">{(saveMut.error as Error).message}</p>
          )}
          {saveMut.data && !saveMut.isPending && (
            <p className={`text-sm font-medium ${saveMut.data.ok ? "text-primary" : "text-destructive"}`}>
              {saveMut.data.ok ? "Key tested and saved — the chatbot now uses it." : saveMut.data.error}
            </p>
          )}
        </form>
      </Panel>
    </div>
  );
}
