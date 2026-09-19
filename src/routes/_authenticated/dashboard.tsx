import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useRoles, useSession } from "@/hooks/use-session";
import { Bar, EmptyState, Panel, StatCard, StatusBadge, formatMoney } from "@/components/dashboard/ui";
import {
  ArrowUpRight,
  Boxes,
  CircleDollarSign,
  Clock3,
  LifeBuoy,
  MailQuestion,
  Ship,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";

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
  const websiteQuotes = requests.filter((r) => r.source === "website");

  return (
    <div className="mx-auto max-w-[1500px] space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-1 text-xs font-bold uppercase tracking-widest text-primary">Command center</p>
          <h1 className="text-display text-2xl sm:text-3xl">HELLO, OPERATIONS TEAM</h1>
          <p className="mt-1 text-sm text-muted-foreground">Here is today’s cargo, customer and revenue picture.</p>
        </div>
        <Button asChild variant="outline"><Link to="/shipments">Open cargo board <ArrowUpRight /></Link></Button>
      </div>

      <section className="relative overflow-hidden rounded-lg bg-sidebar p-6 text-sidebar-foreground sm:p-8">
        <div className="absolute right-0 top-0 h-full w-1.5 bg-brand-yellow" />
        <div className="grid gap-6 lg:grid-cols-[1.25fr_.75fr] lg:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-sidebar-foreground/60">Operations pulse</p>
            <p className="mt-3 text-display text-3xl sm:text-5xl">{shipments.length} ACTIVE CARGO MOVEMENTS</p>
            <p className="mt-3 max-w-2xl text-sm text-sidebar-foreground/65">Live coordination across vessels, clients, invoices and support requests.</p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-lg border border-sidebar-border bg-sidebar-accent p-4">
              <p className="text-xs text-sidebar-foreground/60">Collected</p>
              <p className="mt-2 text-display text-xl">{formatMoney(collected)}</p>
            </div>
            <div className="rounded-lg border border-sidebar-border bg-sidebar-accent p-4">
              <p className="text-xs text-sidebar-foreground/60">Open requests</p>
              <p className="mt-2 text-display text-xl">{requests.filter((r) => r.status !== "closed").length}</p>
            </div>
          </div>
        </div>
      </section>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Active shipments" value={String(shipments.length)} trend="Live" tone="positive" icon={<Ship className="h-4 w-4" />} />
        <StatCard
          label="In transit"
          value={String(shipments.filter((s) => s.status === "in_transit").length)}
          trend="On water"
          icon={<Boxes className="h-4 w-4" />}
        />
        <StatCard label="Customer balances" value={formatMoney(balances)} trend="Accounts" icon={<Users className="h-4 w-4" />} />
        <StatCard label="Outstanding" value={formatMoney(outstanding)} trend="Attention" tone="negative" icon={<Clock3 className="h-4 w-4" />} />
      </div>

      <Panel
        title="Quote requests from the website"
        description="Every “Get a quote” submission, newest first — open one to follow it up."
        action={
          <Link to="/support" className="text-xs font-bold uppercase text-primary">
            Manage all
          </Link>
        }
      >
        {isLoading ? (
          <EmptyState message="Loading quote requests…" />
        ) : websiteQuotes.length === 0 ? (
          <EmptyState message="No website quote requests yet." />
        ) : (
          <>
            <div className="mb-4 grid gap-3 sm:grid-cols-3">
              <StatCard
                label="Quote requests"
                value={String(websiteQuotes.length)}
                trend="Website"
                icon={<MailQuestion className="h-4 w-4" />}
              />
              <StatCard
                label="Awaiting first contact"
                value={String(
                  websiteQuotes.filter((r) => (r.follow_up_stage ?? "new") === "new").length,
                )}
                tone="negative"
                trend="Follow up"
                icon={<Clock3 className="h-4 w-4" />}
              />
              <StatCard
                label="Quotes sent"
                value={String(websiteQuotes.filter((r) => r.follow_up_stage === "quote_sent").length)}
                tone="positive"
                trend="In play"
                icon={<CircleDollarSign className="h-4 w-4" />}
              />
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-sm">
                <thead>
                  <tr className="border-b border-border text-xs uppercase tracking-wide text-muted-foreground">
                    <th className="py-2 pr-3 text-left font-semibold">Reference</th>
                    <th className="py-2 pr-3 text-left font-semibold">Client</th>
                    <th className="py-2 pr-3 text-left font-semibold">Request</th>
                    <th className="py-2 pr-3 text-left font-semibold">Status</th>
                    <th className="py-2 pr-3 text-left font-semibold">Follow-up</th>
                    <th className="py-2 text-left font-semibold">Received</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {websiteQuotes.slice(0, 8).map((r) => (
                    <tr key={r.id} className="align-top">
                      <td className="py-3 pr-3 font-bold">{r.request_number}</td>
                      <td className="py-3 pr-3">
                        <p className="font-semibold">{r.contact_name ?? "—"}</p>
                        <p className="text-xs text-muted-foreground">
                          {r.contact_company ?? r.contact_email ?? ""}
                        </p>
                      </td>
                      <td className="py-3 pr-3">
                        <p className="max-w-[22rem] truncate">{r.subject}</p>
                        <p className="text-xs text-muted-foreground">
                          {r.contact_phone ?? r.contact_email ?? ""}
                        </p>
                      </td>
                      <td className="py-3 pr-3">
                        <StatusBadge value={r.status} />
                      </td>
                      <td className="py-3 pr-3">
                        <StatusBadge value={r.follow_up_stage ?? "new"} />
                      </td>
                      <td className="py-3 text-xs text-muted-foreground">
                        {new Date(r.created_at).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </Panel>

      <div className="grid gap-4 xl:grid-cols-[1.35fr_.65fr]">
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
              <ul className="space-y-4">
                {shipments.slice(0, 4).map((s) => (
                  <li key={s.id} className="space-y-2 rounded-lg bg-muted/45 p-3">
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
              <ul className="space-y-2">
                {invoices.slice(0, 5).map((inv) => (
                  <li key={inv.id} className="flex items-center justify-between gap-2 rounded-lg bg-muted/45 p-3">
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

      <div className="grid gap-3 sm:grid-cols-3">
        <Link to="/customers" className="group flex items-center gap-4 rounded-lg border border-border bg-card p-4 transition hover:border-primary/40">
          <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-success-soft text-success-foreground"><Users /></span>
          <div><p className="font-bold">Customer accounts</p><p className="text-xs text-muted-foreground">Balances and contacts</p></div>
          <ArrowUpRight className="ml-auto h-4 w-4 text-muted-foreground transition group-hover:text-primary" />
        </Link>
        <Link to="/invoices" className="group flex items-center gap-4 rounded-lg border border-border bg-card p-4 transition hover:border-primary/40">
          <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-info-soft text-primary"><CircleDollarSign /></span>
          <div><p className="font-bold">Finance desk</p><p className="text-xs text-muted-foreground">Invoices and receipts</p></div>
          <ArrowUpRight className="ml-auto h-4 w-4 text-muted-foreground transition group-hover:text-primary" />
        </Link>
        <Link to="/support" className="group flex items-center gap-4 rounded-lg border border-border bg-card p-4 transition hover:border-primary/40">
          <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-warning-soft text-warning-foreground"><LifeBuoy /></span>
          <div><p className="font-bold">Service desk</p><p className="text-xs text-muted-foreground">Requests and quotations</p></div>
          <ArrowUpRight className="ml-auto h-4 w-4 text-muted-foreground transition group-hover:text-primary" />
        </Link>
      </div>
    </div>
  );
}
