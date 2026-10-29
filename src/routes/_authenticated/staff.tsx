import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { MailCheck, RotateCcw, ShieldOff, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { EmptyState, Panel, StatCard } from "@/components/dashboard/ui";
import { ROLE_LABELS, useRoles, useSession, type AppRole } from "@/hooks/use-session";
import {
  inviteStaffMember,
  resendStaffInvite,
  revokeStaffMember,
} from "@/lib/staff-admin.functions";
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
        content: "Invite staff accounts and control which modules each role can reach.",
      },
      { property: "og:title", content: "Staff & Access — King Shipping Trading" },
      { property: "og:description", content: "Invite-only staff accounts with role-based access." },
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
  const invite = useServerFn(inviteStaffMember);
  const resend = useServerFn(resendStaffInvite);
  const revokeAll = useServerFn(revokeStaffMember);

  const [form, setForm] = useState({ email: "", full_name: "", role: "operations" as AppRole });
  const [issued, setIssued] = useState<{ email: string; password: string } | null>(null);
  const [selected, setSelected] = useState({ userId: "", role: "operations" as AppRole });

  const { data, isLoading } = useQuery({
    queryKey: ["staff"],
    enabled: isSuperAdmin,
    queryFn: async () => {
      const [profiles, roles, invites] = await Promise.all([
        supabase.from("profiles").select("*").order("full_name"),
        supabase.from("user_roles").select("*"),
        supabase.from("staff_invites").select("*").order("created_at", { ascending: false }),
      ]);
      if (profiles.error) throw profiles.error;
      if (roles.error) throw roles.error;
      if (invites.error) throw invites.error;
      return { profiles: profiles.data, roles: roles.data, invites: invites.data };
    },
  });

  const refresh = () => void queryClient.invalidateQueries({ queryKey: ["staff"] });

  const sendInvite = useMutation({
    mutationFn: async () => invite({ data: form }),
    onSuccess: (result) => {
      if (result.emailed) toast.success(result.message);
      else toast.warning(result.message);
      setIssued(result.credentials);
      setForm({ email: "", full_name: "", role: "operations" });
      refresh();
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const resendInvite = useMutation({
    mutationFn: async (email: string) => resend({ data: { email } }),
    onSuccess: (result) => {
      result.emailed ? toast.success(result.message) : toast.warning(result.message);
      setIssued(result.credentials);
      refresh();
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const removeStaff = useMutation({
    mutationFn: async (userId: string) => revokeAll({ data: { user_id: userId } }),
    onSuccess: (result) => {
      result.ok ? toast.success(result.message) : toast.error(result.message);
      refresh();
    },
    onError: (error: Error) => toast.error(error.message),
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
      refresh();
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
      refresh();
    },
    onError: (error: Error) => toast.error(error.message),
  });

  if (rolesLoading) return <EmptyState message="Checking your access…" />;

  if (!isSuperAdmin) {
    return (
      <Panel title="Staff & access">
        <p className="text-sm text-muted-foreground">
          Only a Super Admin can invite staff and manage roles.
        </p>
      </Panel>
    );
  }

  const profiles = data?.profiles ?? [];
  const roles = data?.roles ?? [];
  const invites = data?.invites ?? [];
  const rolesFor = (id: string) => roles.filter((r) => r.user_id === id);
  const inviteFor = (id: string) => invites.find((i) => i.user_id === id);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-display text-2xl sm:text-3xl">STAFF &amp; ACCESS</h1>
        <p className="text-sm text-muted-foreground">
          Accounts are invitation only — nobody can sign themselves up. Every sign-in also needs a
          6-digit code emailed to the staff member.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-4">
        <StatCard label="Staff accounts" value={String(profiles.length)} />
        <StatCard label="Roles assigned" value={String(roles.length)} />
        <StatCard
          label="Awaiting first sign-in"
          value={String(invites.filter((i) => i.status === "invited").length)}
        />
        <StatCard
          label="Super admins"
          value={String(roles.filter((r) => r.role === "super_admin").length)}
        />
      </div>

      {issued && (
        <Panel title="Sign-in details to share">
          <p className="text-sm text-muted-foreground">
            Give these to the team member privately. This password is shown only once; they will
            also need the code emailed to them each time they sign in.
          </p>
          <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs uppercase tracking-wide text-muted-foreground">Email</dt>
              <dd className="font-medium">{issued.email}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-muted-foreground">
                Temporary password
              </dt>
              <dd className="font-mono font-medium">{issued.password}</dd>
            </div>
          </dl>
          <div className="mt-3 flex gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                void navigator.clipboard
                  .writeText(`Email: ${issued.email}\nTemporary password: ${issued.password}\nSign in: ${window.location.origin}/auth`)
                  .then(() => toast.success("Copied"));
              }}
            >
              Copy details
            </Button>
            <Button type="button" variant="ghost" onClick={() => setIssued(null)}>
              Done
            </Button>
          </div>
        </Panel>
      )}

      <Panel title="Create a staff account">
        <form
          className="grid gap-3 sm:grid-cols-4"
          onSubmit={(e) => {
            e.preventDefault();
            sendInvite.mutate();
          }}
        >
          <div className="space-y-1.5">
            <Label htmlFor="invite-name">Full name</Label>
            <Input
              id="invite-name"
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="invite-email">Work email</Label>
            <Input
              id="invite-email"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label>Role</Label>
            <Select
              value={form.role}
              onValueChange={(role) => setForm({ ...form, role: role as AppRole })}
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
            <Button type="submit" disabled={sendInvite.isPending}>
              {sendInvite.isPending ? "Creating…" : "Create account"}
            </Button>
          </div>
        </form>
        <p className="mt-3 text-xs text-muted-foreground">
          Creates the account with the chosen role and emails a temporary password. The sign-in
          details also appear here so you can share them if the email doesn't arrive.
        </p>
      </Panel>

      <Panel title="Team">
        {isLoading ? (
          <EmptyState message="Loading staff…" />
        ) : profiles.length === 0 ? (
          <EmptyState message="No staff accounts yet — send your first invitation above." />
        ) : (
          <ul className="divide-y divide-border">
            {profiles.map((p) => {
              const record = inviteFor(p.id);
              return (
                <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="text-sm font-bold">{p.full_name || "Unnamed staff"}</p>
                    <p className="text-xs text-muted-foreground">
                      {record?.email ?? p.job_title ?? p.id}
                      {record?.status === "invited" && " · invitation sent, not signed in yet"}
                      {record?.status === "revoked" && " · access revoked"}
                      {record?.last_login_at &&
                        ` · last signed in ${new Date(record.last_login_at).toLocaleDateString()}`}
                    </p>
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
                    {record?.email && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={resendInvite.isPending}
                        onClick={() => resendInvite.mutate(record.email)}
                      >
                        <RotateCcw className="mr-1 h-3.5 w-3.5" /> Resend invite
                      </Button>
                    )}
                    {p.id !== user?.id && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={removeStaff.isPending}
                        onClick={() => removeStaff.mutate(p.id)}
                      >
                        <ShieldOff className="mr-1 h-3.5 w-3.5" /> Block access
                      </Button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Panel>

      <Panel title="Grant an extra role">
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
          <p className="flex items-start gap-2">
            <MailCheck className="mt-0.5 h-3.5 w-3.5" />
            <span>
              <strong>Super Admin:</strong> everything, including staff and access.
            </span>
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
