import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { CheckCircle2, Copy, Loader2, PlugZap, XCircle } from "lucide-react";
import { EmptyState, Panel, StatusBadge } from "@/components/dashboard/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { GATEWAYS, GATEWAY_LABELS, otherGateway, type Gateway } from "@/lib/payments";
import { getPaymentAdminSettings, savePaymentAdminSettings, testPaymentGateway } from "@/lib/store-orders.functions";
import { cn } from "@/lib/utils";

type Secrets = { flutterwaveSecretKey: string; flutterwaveSecretHash: string; bachsApiKey: string; bachsWebhookSecret: string };
const NO_SECRETS: Secrets = { flutterwaveSecretKey: "", flutterwaveSecretHash: "", bachsApiKey: "", bachsWebhookSecret: "" };

export function StorePayments() {
  const queryClient = useQueryClient();
  const { data, isLoading, error } = useQuery({ queryKey: ["store-admin", "payment-settings"], queryFn: () => getPaymentAdminSettings() });
  const [enabled, setEnabled] = useState(false);
  const [active, setActive] = useState<Gateway>("flutterwave");
  const [failover, setFailover] = useState(true);
  const [secrets, setSecrets] = useState<Secrets>(NO_SECRETS);
  const [tests, setTests] = useState<Partial<Record<Gateway, { ok: boolean; detail: string; ms: number } | "running">>>({});

  useEffect(() => {
    if (!data) return;
    setEnabled(data.checkoutEnabled);
    setActive(data.activeGateway);
    setFailover(data.autoFailover);
  }, [data]);

  const save = useMutation({
    mutationFn: async (clear: Gateway[] = []) => {
      const clean = Object.fromEntries(Object.entries(secrets).filter(([, v]) => v.trim()));
      const result = await savePaymentAdminSettings({
        data: { checkoutEnabled: enabled, activeGateway: active, autoFailover: failover, clear, ...clean },
      });
      if (!result.ok) throw new Error(result.error);
    },
    onSuccess: () => {
      toast.success("Payment settings saved");
      setSecrets(NO_SECRETS);
      void queryClient.invalidateQueries({ queryKey: ["store-admin", "payment-settings"] });
      void queryClient.invalidateQueries({ queryKey: ["store", "checkout-status"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  async function runTest(gateway: Gateway) {
    setTests((t) => ({ ...t, [gateway]: "running" }));
    try {
      const result = await testPaymentGateway({ data: { gateway } });
      setTests((t) => ({ ...t, [gateway]: result }));
    } catch (e) {
      setTests((t) => ({ ...t, [gateway]: { ok: false, detail: (e as Error).message, ms: 0 } }));
    }
  }

  if (isLoading) return <EmptyState message="Loading payment settings…" />;
  if (error || !data) return <EmptyState message="Only a Super Admin can manage payment settings." />;

  const configured: Record<Gateway, boolean> = { flutterwave: data.flutterwave.configured, bachs: data.bachs.configured };
  const copy = (value: string) => navigator.clipboard.writeText(value).then(() => toast.success("Copied"), () => toast.error("Could not copy"));

  return (
    <div className="space-y-5">
      <Panel title="Online checkout" description="Turn card/bank payment on or off for the whole store. Products without a price always use enquiries.">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Switch id="checkout-enabled" checked={enabled} onCheckedChange={setEnabled} />
            <Label htmlFor="checkout-enabled">Accept online payments</Label>
            <StatusBadge value={data.checkoutEnabled ? "published" : "draft"} />
          </div>
          <Button disabled={save.isPending} onClick={() => save.mutate([])}>
            {save.isPending && <Loader2 className="animate-spin" aria-hidden />} Save settings
          </Button>
        </div>
      </Panel>

      <Panel
        title="Active gateway"
        description="Customers pay through the active gateway. If it goes down, switch to the other one in one click — or let the store do it automatically."
      >
        <div className="grid gap-3 sm:grid-cols-2">
          {GATEWAYS.map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setActive(g)}
              aria-pressed={active === g}
              className={cn(
                "rounded border p-4 text-left transition-colors",
                active === g ? "border-primary bg-primary/5" : "border-border hover:border-primary/50",
              )}
            >
              <span className="flex items-center justify-between">
                <span className="font-bold">{GATEWAY_LABELS[g]}</span>
                {active === g && <span className="text-xs font-bold uppercase text-primary">Active</span>}
              </span>
              <span className="mt-1 block text-xs text-muted-foreground">
                {configured[g] ? "Keys saved" : "Keys not added yet"}
              </span>
            </button>
          ))}
        </div>
        <div className="mt-4 flex items-start gap-3">
          <Switch id="auto-failover" checked={failover} onCheckedChange={setFailover} />
          <div>
            <Label htmlFor="auto-failover">Automatic failover</Label>
            <p className="text-xs text-muted-foreground">
              If {GATEWAY_LABELS[active]} cannot start a payment (error or no answer in 15 seconds), try {GATEWAY_LABELS[otherGateway(active)]} for that customer. Requires both gateways to be set up.
            </p>
          </div>
        </div>
        <p className="mt-4 text-xs text-muted-foreground">Remember to press “Save settings” above after changing the active gateway.</p>
      </Panel>

      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="Flutterwave" description="Dashboard → Settings → API keys (use the Secret key, not the Public key), and Settings → Webhooks.">
          <div className="space-y-4">
            <SecretField
              id="flw-key"
              label="Secret key (starts with FLWSECK-)"
              hint={data.flutterwave.keyHint}
              value={secrets.flutterwaveSecretKey}
              placeholder="FLWSECK-… (not FLWPUBK-)"
              onChange={(v) => setSecrets((s) => ({ ...s, flutterwaveSecretKey: v }))}
            />
            <SecretField
              id="flw-hash"
              label="Webhook secret hash (your own phrase)"
              hint={data.flutterwave.hashSet ? "set" : null}
              value={secrets.flutterwaveSecretHash}
              placeholder="Create this in Flutterwave → Settings → Webhooks"
              onChange={(v) => setSecrets((s) => ({ ...s, flutterwaveSecretHash: v }))}
            />
            <WebhookUrl url={data.webhookUrls.flutterwave} onCopy={copy} />
            <GatewayActions
              gateway="flutterwave"
              configured={data.flutterwave.configured}
              test={tests.flutterwave}
              onTest={() => runTest("flutterwave")}
              onSave={() => save.mutate([])}
              onClear={() => window.confirm("Remove the saved Flutterwave keys?") && save.mutate(["flutterwave"])}
              saving={save.isPending}
            />
          </div>
        </Panel>

        <Panel title="Bachs" description="Developer Portal → API keys, and Webhooks (events: collection.succeeded, checkout.completed).">
          <div className="space-y-4">
            <SecretField
              id="bachs-key"
              label={`API key${data.bachs.mode ? ` (${data.bachs.mode})` : ""}`}
              hint={data.bachs.keyHint}
              value={secrets.bachsApiKey}
              placeholder="sk_sandbox_… or sk_live_…"
              onChange={(v) => setSecrets((s) => ({ ...s, bachsApiKey: v }))}
            />
            <SecretField
              id="bachs-secret"
              label="Webhook signing secret"
              hint={data.bachs.webhookSecretSet ? "set" : null}
              value={secrets.bachsWebhookSecret}
              placeholder="whsec_…"
              onChange={(v) => setSecrets((s) => ({ ...s, bachsWebhookSecret: v }))}
            />
            <WebhookUrl url={data.webhookUrls.bachs} onCopy={copy} />
            <GatewayActions
              gateway="bachs"
              configured={data.bachs.configured}
              test={tests.bachs}
              onTest={() => runTest("bachs")}
              onSave={() => save.mutate([])}
              onClear={() => window.confirm("Remove the saved Bachs keys?") && save.mutate(["bachs"])}
              saving={save.isPending}
            />
          </div>
        </Panel>
      </div>
    </div>
  );
}

function SecretField({ id, label, hint, value, placeholder, onChange }: {
  id: string;
  label: string;
  hint: string | null;
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        type="password"
        autoComplete="off"
        value={value}
        placeholder={hint ? `Saved (${hint}) — type to replace` : placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

function WebhookUrl({ url, onCopy }: { url: string; onCopy: (value: string) => void }) {
  return (
    <div className="space-y-1.5">
      <Label>Webhook URL (paste into the gateway dashboard)</Label>
      <div className="flex items-center gap-2">
        <code className="min-w-0 flex-1 truncate rounded bg-muted px-2 py-2 text-xs">{url}</code>
        <Button type="button" size="icon" variant="outline" className="h-8 w-8 shrink-0" aria-label="Copy webhook URL" onClick={() => onCopy(url)}>
          <Copy className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

function GatewayActions({ gateway, configured, test, onTest, onSave, onClear, saving }: {
  gateway: Gateway;
  configured: boolean;
  test: { ok: boolean; detail: string; ms: number } | "running" | undefined;
  onTest: () => void;
  onSave: () => void;
  onClear: () => void;
  saving: boolean;
}) {
  return (
    <div className="space-y-3 border-t border-border pt-4">
      <div className="flex flex-wrap gap-2">
        <Button type="button" size="sm" disabled={saving} onClick={onSave}>Save keys</Button>
        <Button type="button" size="sm" variant="outline" disabled={!configured || test === "running"} onClick={onTest}>
          {test === "running" ? <Loader2 className="animate-spin" aria-hidden /> : <PlugZap aria-hidden />} Test {GATEWAY_LABELS[gateway]}
        </Button>
        {configured && (
          <Button type="button" size="sm" variant="ghost" className="text-destructive" onClick={onClear}>Remove keys</Button>
        )}
      </div>
      {test && test !== "running" && (
        <p role="status" className={cn("flex items-start gap-2 text-sm", test.ok ? "text-green-700" : "text-destructive")}>
          {test.ok ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> : <XCircle className="mt-0.5 h-4 w-4 shrink-0" />}
          <span>{test.detail} {test.ms > 0 && <span className="text-muted-foreground">({test.ms} ms)</span>}</span>
        </p>
      )}
    </div>
  );
}
