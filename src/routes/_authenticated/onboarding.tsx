import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Bar, DashboardTabs, EmptyState, Panel, StatCard, StatusBadge } from "@/components/dashboard/ui";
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

const STAGES = ["intake", "documentation", "contract_review", "setup", "training", "live"];

export const Route = createFileRoute("/_authenticated/onboarding")({
  head: () => ({
    meta: [
      { title: "Client Onboarding Progress — King Shipping Trading Workspace" },
      {
        name: "description",
        content: "Monitor each new client through intake, documentation, contract, setup and go-live.",
      },
      { property: "og:title", content: "Client Onboarding — King Shipping Trading" },
      { property: "og:description", content: "Track onboarding stages, owners and next actions." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: OnboardingPage,
});

function OnboardingPage() {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<"board" | "start">("board");
  const [form, setForm] = useState({
    customer_id: "",
    owner_name: "",
    next_action: "",
    target_launch_date: "",
  });

  const { data: projects = [], isLoading } = useQuery({
    queryKey: ["onboarding"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("onboarding_projects")
        .select("*, customers(company_name)")
        .order("updated_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const { data: customers = [] } = useQuery({
    queryKey: ["customers-lite"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("customers")
        .select("id, company_name")
        .order("company_name");
      if (error) throw error;
      return data;
    },
  });

  const createProject = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("onboarding_projects").insert({
        customer_id: form.customer_id || null,
        owner_name: form.owner_name.trim() || null,
        next_action: form.next_action.trim() || null,
        target_launch_date: form.target_launch_date || null,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Onboarding project started");
      setForm({ customer_id: "", owner_name: "", next_action: "", target_launch_date: "" });
      void queryClient.invalidateQueries({ queryKey: ["onboarding"] });
      setTab("board");
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const patchProject = useMutation({
    mutationFn: async (input: {
      id: string;
      current_stage?: string;
      progress_percent?: number;
      next_action?: string;
    }) => {
      const { id, ...patch } = input;
      const { error } = await supabase.from("onboarding_projects").update(patch).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["onboarding"] });
      void queryClient.invalidateQueries({ queryKey: ["overview"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const average = projects.length
    ? Math.round(projects.reduce((sum, p) => sum + p.progress_percent, 0) / projects.length)
    : 0;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-display text-2xl sm:text-3xl">CLIENT ONBOARDING</h1>
        <p className="text-sm text-muted-foreground">
          Monitor every new client from intake through to go-live.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard label="Projects" value={String(projects.length)} />
        <StatCard label="Average progress" value={`${average}%`} />
        <StatCard
          label="Live clients"
          value={String(projects.filter((p) => p.current_stage === "live").length)}
        />
      </div>

      <DashboardTabs
        value={tab}
        onChange={setTab}
        tabs={[
          { id: "board" as const, label: "Progress board", hint: "Stages, owners & next actions" },
          { id: "start" as const, label: "Start onboarding", hint: "Open a new client file" },
        ]}
      />

      {tab === "board" && (
      <Panel title="Progress board">
        {isLoading ? (
          <EmptyState message="Loading projects…" />
        ) : projects.length === 0 ? (
          <EmptyState message="No onboarding projects yet." />
        ) : (
          <ul className="space-y-4">
            {projects.map((p) => (
              <li key={p.id} className="rounded-lg border border-border p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-display text-sm">
                    {(p.customers?.company_name ?? "Client").toUpperCase()}
                  </p>
                  <StatusBadge value={p.current_stage} />
                </div>
                <div className="mt-3 flex items-center gap-3">
                  <Bar percent={p.progress_percent} />
                  <Input
                    type="number"
                    min={0}
                    max={100}
                    defaultValue={p.progress_percent}
                    className="h-8 w-20"
                    onBlur={(e) => {
                      const value = Number(e.target.value);
                      if (value !== p.progress_percent) {
                        patchProject.mutate({ id: p.id, progress_percent: value });
                      }
                    }}
                  />
                  <Select
                    value={p.current_stage}
                    onValueChange={(current_stage) =>
                      patchProject.mutate({ id: p.id, current_stage })
                    }
                  >
                    <SelectTrigger className="h-8 w-44">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {STAGES.map((stage) => (
                        <SelectItem key={stage} value={stage}>
                          {stage.replace(/_/g, " ")}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="mt-3 grid gap-2 text-xs text-muted-foreground sm:grid-cols-3">
                  <p>Owner: {p.owner_name ?? "—"}</p>
                  <p>Target launch: {p.target_launch_date ?? "—"}</p>
                  <p>Next action: {p.next_action ?? "—"}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>
      )}

      {tab === "start" && (
      <Panel title="Start onboarding">
        <form
          className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
          onSubmit={(e) => {
            e.preventDefault();
            createProject.mutate();
          }}
        >
          <div className="space-y-1.5">
            <Label>Client</Label>
            <Select
              value={form.customer_id}
              onValueChange={(customer_id) => setForm({ ...form, customer_id })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select client" />
              </SelectTrigger>
              <SelectContent>
                {customers.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.company_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="owner">Internal owner</Label>
            <Input
              id="owner"
              value={form.owner_name}
              onChange={(e) => setForm({ ...form, owner_name: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="next">Next action</Label>
            <Input
              id="next"
              value={form.next_action}
              onChange={(e) => setForm({ ...form, next_action: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="target">Target launch</Label>
            <Input
              id="target"
              type="date"
              value={form.target_launch_date}
              onChange={(e) => setForm({ ...form, target_launch_date: e.target.value })}
            />
          </div>
          <div className="sm:col-span-2 xl:col-span-4">
            <Button type="submit" disabled={createProject.isPending}>
              {createProject.isPending ? "Saving…" : "Start onboarding"}
            </Button>
          </div>
        </form>
      </Panel>
      )}
    </div>
  );
}
