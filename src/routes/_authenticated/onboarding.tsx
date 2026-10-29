import { DeleteButton } from "@/components/dashboard/delete-button";
import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Bar, DashboardTabs, EmptyState, Panel, StatCard } from "@/components/dashboard/ui";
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
import { cn } from "@/lib/utils";

const STAGES = [
  { id: "intake", label: "Intake", progress: 0 },
  { id: "documentation", label: "Documentation", progress: 20 },
  { id: "contract_review", label: "Contract review", progress: 40 },
  { id: "setup", label: "Setup", progress: 60 },
  { id: "training", label: "Training", progress: 80 },
  { id: "live", label: "Live", progress: 100 },
] as const;

type StageId = (typeof STAGES)[number]["id"];

function stageIndex(stage: string) {
  const index = STAGES.findIndex((s) => s.id === stage);
  return index === -1 ? 0 : index;
}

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

type Project = {
  id: string;
  customer_id: string | null;
  owner_name: string | null;
  next_action: string | null;
  target_launch_date: string | null;
  current_stage: string;
  progress_percent: number;
  customers: { company_name: string } | null;
};

function ProjectCard({
  project,
  onPatch,
  saving,
}: {
  project: Project;
  onPatch: (patch: {
    id: string;
    current_stage?: string;
    progress_percent?: number;
    next_action?: string;
  }) => void;
  saving: boolean;
}) {
  const current = stageIndex(project.current_stage);
  const [nextAction, setNextAction] = useState(project.next_action ?? "");
  const dirty = nextAction.trim() !== (project.next_action ?? "");

  return (
    <li className="rounded-lg border border-border p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-display text-sm">
          {(project.customers?.company_name ?? "Client").toUpperCase()}
        </p>
        <div className="flex items-center gap-2">
          <p className="text-xs text-muted-foreground">
            Owner: {project.owner_name ?? "—"} · Target launch: {project.target_launch_date ?? "—"}
          </p>
          <DeleteButton
            table="onboarding_projects"
            id={project.id}
            label={`onboarding for ${project.customers?.company_name ?? "this client"}`}
            invalidate={["onboarding", "overview"]}
            allowedRoles={["operations", "customer_service"]}
          />
        </div>
      </div>

      <div className="mt-3">
        <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Stage — click to move the client forward
        </p>
        <div className="flex flex-wrap gap-1.5">
          {STAGES.map((stage, index) => {
            const reached = index <= current;
            const isCurrent = index === current;
            return (
              <button
                key={stage.id}
                type="button"
                disabled={saving}
                onClick={() =>
                  onPatch({
                    id: project.id,
                    current_stage: stage.id,
                    progress_percent: stage.progress,
                  })
                }
                className={cn(
                  "rounded-full border px-3 py-1 text-xs font-bold transition",
                  isCurrent
                    ? "border-primary bg-primary text-primary-foreground"
                    : reached
                      ? "border-primary/40 bg-primary/10 text-primary"
                      : "border-border bg-muted/40 text-muted-foreground hover:border-primary/40",
                )}
              >
                {stage.label}
              </button>
            );
          })}
        </div>
        <div className="mt-2 flex items-center gap-3">
          <Bar percent={project.progress_percent} />
          <span className="w-10 shrink-0 text-right text-xs font-bold text-muted-foreground">
            {project.progress_percent}%
          </span>
        </div>
      </div>

      <div className="mt-3 space-y-1.5">
        <Label htmlFor={`next-${project.id}`} className="text-xs">
          Next action
        </Label>
        <div className="flex gap-2">
          <Input
            id={`next-${project.id}`}
            value={nextAction}
            placeholder="e.g. Collect signed contract"
            onChange={(e) => setNextAction(e.target.value)}
            className="h-8"
          />
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={!dirty || saving}
            onClick={() => onPatch({ id: project.id, next_action: nextAction.trim() || "" })}
          >
            Save
          </Button>
        </div>
      </div>
    </li>
  );
}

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
      return data as Project[];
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
        customer_id: form.customer_id,
        owner_name: form.owner_name.trim() || null,
        next_action: form.next_action.trim() || null,
        target_launch_date: form.target_launch_date || null,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Onboarding started — the client now appears on the progress board");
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
      toast.success("Saved");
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
        <Panel
          title="Progress board"
          description="Click a stage to move a client forward — the progress bar updates itself."
        >
          {isLoading ? (
            <EmptyState message="Loading projects…" />
          ) : projects.length === 0 ? (
            <EmptyState message="No onboarding projects yet. Use the Start onboarding tab to add one." />
          ) : (
            <ul className="space-y-4">
              {projects.map((p) => (
                <ProjectCard
                  key={p.id}
                  project={p}
                  saving={patchProject.isPending}
                  onPatch={(patch) => patchProject.mutate(patch)}
                />
              ))}
            </ul>
          )}
        </Panel>
      )}

      {tab === "start" && (
        <Panel
          title="Start onboarding"
          description="Pick the client and tell the team who owns the file and what happens next."
        >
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
                placeholder="e.g. Ada Okafor"
                value={form.owner_name}
                onChange={(e) => setForm({ ...form, owner_name: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="next">Next action</Label>
              <Input
                id="next"
                placeholder="e.g. Collect signed contract"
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
              <Button type="submit" disabled={createProject.isPending || !form.customer_id}>
                {createProject.isPending ? "Saving…" : "Start onboarding"}
              </Button>
            </div>
          </form>
        </Panel>
      )}
    </div>
  );
}
