import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useRoles, useSession } from "@/hooks/use-session";
import { Bar, EmptyState, Panel, StatCard, StatusBadge, formatMoney } from "@/components/dashboard/ui";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Operations Overview — King Shipping Trading Workspace" },
      {
        name: "description",
        content:
          "Live statistics panel for shipments, customer balances, invoices and open service requests.",
      },
      { property: "og:title", content: "Operations Overview — King Shipping Trading" },
      { property: "og:description", content: "Shipments, balances, invoices and support at a glance." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: OverviewPage,
});

function OverviewPage() {
  const { user } = useSession();
  const { has } = useRoles(user?.id);

  const { data, isLoading } = useQuery({
    queryKey: ["overview"],
    queryFn: async () => {
      const [shipments, customers, invoices, requests, onboarding] = await Promise.all([
        supabase.from("shipments").select("*").order("updated_at", { ascending: false }),
        supabase.from("customers").select("*").order("balance", { ascending: false }),
        supabase.from("invoices").select("*").order("created_at", { ascending: false }),
        supabase.from("service_requests").select("*").order("created_at", { ascending: false }),
        supabase.from("onboarding_projects").select("*, customers(company_name)"),
      ]);
      return {
        shipments: shipments.data ?? [],
        customers: customers.data ?? [],
        invoices: invoices.data ?? [],
        requests: requests.data ?? [],
        onboarding: onboarding.data ?? [],
      };
    },
  });

  const shipments = data?.shipments ?? [];
  const customers = data?.customers ?? [];
  const invoices = data?.invoices ?? [];
  const requests = data?.requests ?? [];
  const onboarding = data?.onboarding ?? [];

  const outstanding = invoices
    .filter((inv) => inv.status !== "paid")
    .reduce((sum, inv) => sum + Number(inv.amount), 0);
  const collected = invoices
    .filter((inv) => inv.status === "paid")
    .reduce((sum, inv) => sum + Number(inv.amount), 0);
  const balances = customers.reduce((sum, c) => sum + Number(c.balance), 0);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-display text-2xl sm:text-3xl">STATISTICS PANEL</h1>
          <p className="text-sm text-muted-foreground">
            Everything you can see here follows your role permissions.
          </p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard label="Active shipments" value={String(shipments.length)} />
        <StatCard
          label="In transit"
          value={String(shipments.filter((s) => s.status === "in_transit").length)}
        />
        <StatCard label="Customer balances" value={formatMoney(balances)} />
        <StatCard label="Outstanding" value={formatMoney(outstanding)} tone="negative" />
        <StatCard label="Collected" value={formatMoney(collected)} />
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        {has("operations") && (
          <Panel
            title="Cargo tracking"
            action={
              <Link to="/shipments" className="text-xs font-bold uppercase text-primary">
                View all
              </Link>
            }
          >
            {isLoading ? (
              <EmptyState message="Loading shipments…" />
            ) : shipments.length === 0 ? (
              <EmptyState message="No shipments yet." />
            ) : (
              <ul className="space-y-3">
                {shipments.slice(0, 4).map((s) => (
                  <li key={s.id} className="space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-bold">
                        {s.reference} · {s.origin} → {s.destination}
                      </p>
                      <StatusBadge value={s.status} />
                    </div>
                    <Bar percent={s.progress_percent} />
                    <p className="text-xs text-muted-foreground">
                      {s.vessel_name ?? "Vessel TBC"} · {s.last_update ?? "No update"} ·{" "}
                      {s.progress_percent}%
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        )}

        {has("finance") && (
          <Panel
            title="Invoices & payments"
            action={
              <Link to="/invoices" className="text-xs font-bold uppercase text-primary">
                View all
              </Link>
            }
          >
            {invoices.length === 0 ? (
              <EmptyState message="No invoices yet." />
            ) : (
              <ul className="divide-y divide-border">
                {invoices.slice(0, 5).map((inv) => (
                  <li key={inv.id} className="flex items-center justify-between gap-2 py-2">
                    <div>
                      <p className="text-sm font-bold">{inv.invoice_number}</p>
                      <p className="text-xs text-muted-foreground">Due {inv.due_date ?? "—"}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold">
                        {formatMoney(Number(inv.amount), inv.currency)}
                      </p>
                      <StatusBadge value={inv.status} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        )}

        {has("customer_service", "operations") && (
          <Panel
            title="Service requests"
            action={
              <Link to="/support" className="text-xs font-bold uppercase text-primary">
                View all
              </Link>
            }
          >
            {requests.length === 0 ? (
              <EmptyState message="No open requests." />
            ) : (
              <ul className="divide-y divide-border">
                {requests.slice(0, 5).map((r) => (
                  <li key={r.id} className="flex items-center justify-between gap-2 py-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold">{r.subject}</p>
                      <p className="text-xs text-muted-foreground">{r.request_number}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <StatusBadge value={r.priority} />
                      <StatusBadge value={r.status} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        )}

        {has("customer_service", "operations") && (
          <Panel
            title="Client onboarding"
            action={
              <Link to="/onboarding" className="text-xs font-bold uppercase text-primary">
                View all
              </Link>
            }
          >
            {onboarding.length === 0 ? (
              <EmptyState message="No onboarding projects." />
            ) : (
              <ul className="space-y-3">
                {onboarding.map((p) => (
                  <li key={p.id} className="space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-bold">
                        {p.customers?.company_name ?? "Client"}
                      </p>
                      <StatusBadge value={p.current_stage} />
                    </div>
                    <Bar percent={p.progress_percent} />
                    <p className="text-xs text-muted-foreground">
                      {p.progress_percent}% · Owner {p.owner_name ?? "—"} · Next:{" "}
                      {p.next_action ?? "—"}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        )}
      </div>
    </div>
  );
}
