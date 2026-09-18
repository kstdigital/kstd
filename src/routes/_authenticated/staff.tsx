import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { EmptyState, Panel, StatCard } from "@/components/dashboard/ui";
import { ROLE_LABELS, useRoles, useSession, type AppRole } from "@/hooks/use-session";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const ROLES: AppRole[] = [
  "super_admin",
  "operations",
  "finance",
  "customer_service",
  "content_manager",
];

export const Route = createFileRoute("/_authenticated/staff")({
  head: () => ({
    meta: [
      { title: "Staff & Access — King Shipping Trading Workspace" },
      {
        name: "description",
        content: "Manage staff accounts and which modules each role can reach.",
      },
      { property: "og:title", content: "Staff & Access — King Shipping Trading" },
      { property: "og:description", content: "Role-based access control for the staff workspace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: StaffPage,
});

function StaffPage() {
  const queryClient = useQueryClient();
  const { user } = useSession();
  const { isSuperAdmin, isLoading: rolesLoading } = useRoles(user?.id);
  const [selected, setSelected] = useState({ userId: "", role: "operations" as AppRole });

  const { data, isLoading } = useQuery({
    queryKey: ["staff"],
    enabled: isSuperAdmin,
    queryFn: async () => {
      const [profiles, roles] = await Promise.all([
        supabase.from("profiles").select("*").order("full_name"),
        supabase.from("user_roles").select("*"),
      ]);
      if (profiles.error) throw profiles.error;
      if (roles.error) throw roles.error;
      return { profiles: profiles.data, roles: roles.data };
    },
  });

  const grant = useMutation({
    mutationFn: async () => {
      const { error } = await supabase
        .from("user_roles")
        .insert({ user_id: selected.userId, role: selected.role });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Access granted");
      void queryClient.invalidateQueries({ queryKey: ["staff"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const revoke = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("user_roles").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Access removed");
      void queryClient.invalidateQueries({ queryKey: ["staff"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  if (rolesLoading) return <EmptyState message="Checking your access…" />;

  if (!isSuperAdmin) {
    return (
      <Panel title="Staff & access">
        <p className="text-sm text-muted-foreground">
          Only a Super Admin can manage staff accounts and roles.
        </p>
      </Panel>
    );
  }

  const profiles = data?.profiles ?? [];
  const roles = data?.roles ?? [];
  const rolesFor = (id: string) => roles.filter((r) => r.user_id === id);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-display text-2xl sm:text-3xl">STAFF &amp; ACCESS</h1>
        <p className="text-sm text-muted-foreground">
          Staff sign up themselves at the sign-in page; you decide what each person can reach.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard label="Staff accounts" value={String(profiles.length)} />
        <StatCard label="Roles assigned" value={String(roles.length)} />
        <StatCard
          label="Super admins"
          value={String(roles.filter((r) => r.role === "super_admin").length)}
        />
      </div>

      <Panel title="Team">
        {isLoading ? (
          <EmptyState message="Loading staff…" />
        ) : profiles.length === 0 ? (
          <EmptyState message="No staff profiles yet." />
        ) : (
          <ul className="divide-y divide-border">
            {profiles.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="text-sm font-bold">{p.full_name || "Unnamed staff"}</p>
                  <p className="text-xs text-muted-foreground">{p.job_title ?? p.id}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {rolesFor(p.id).length === 0 && (
                    <span className="text-xs text-muted-foreground">No access yet</span>
                  )}
                  {rolesFor(p.id).map((r) => (
                    <span
                      key={r.id}
                      className="inline-flex items-center gap-1 rounded bg-primary/10 px-2 py-1 text-xs font-bold text-primary"
                    >
                      {ROLE_LABELS[r.role]}
                      <button
                        type="button"
                        aria-label={`Remove ${ROLE_LABELS[r.role]}`}
                        onClick={() => revoke.mutate(r.id)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </span>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <Panel title="Grant access">
        <form
          className="grid gap-3 sm:grid-cols-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (!selected.userId) {
              toast.error("Pick a staff member first");
              return;
            }
            grant.mutate();
          }}
        >
          <div className="space-y-1.5">
            <Label>Staff member</Label>
            <Select
              value={selected.userId}
              onValueChange={(userId) => setSelected({ ...selected, userId })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select staff" />
              </SelectTrigger>
              <SelectContent>
                {profiles.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.full_name || p.id}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Role</Label>
            <Select
              value={selected.role}
              onValueChange={(role) => setSelected({ ...selected, role: role as AppRole })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ROLES.map((role) => (
                  <SelectItem key={role} value={role}>
                    {ROLE_LABELS[role]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-end">
            <Button type="submit" disabled={grant.isPending}>
              {grant.isPending ? "Saving…" : "Grant access"}
            </Button>
          </div>
        </form>
        <div className="mt-4 grid gap-2 text-xs text-muted-foreground sm:grid-cols-2">
          <p>
            <strong>Super Admin:</strong> everything, including staff and access.
          </p>
          <p>
            <strong>Operations:</strong> shipments, tracking, customers, onboarding.
          </p>
          <p>
            <strong>Finance:</strong> invoices, payments, balances.
          </p>
          <p>
            <strong>Customer Service:</strong> customers, support, quotes, onboarding.
          </p>
        </div>
      </Panel>
    </div>
  );
}
