import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useRoles, useSession } from "@/hooks/use-session";
import { NAV_ITEMS, canAccess } from "@/components/dashboard/nav";
import { EmptyState, StatCard } from "@/components/dashboard/ui";
import { ArrowUpRight, Clock3, LifeBuoy, Ship, Users } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — King Shipping Trading Workspace" },
      { name: "description", content: "Workspace summary of King Shipping Trading shipments, enquiries, customers and invoices." },
      { property: "og:title", content: "Dashboard — King Shipping Trading" },
      { property: "og:description", content: "Bookings, open enquiries and staff workspace activity at a glance." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: OverviewPage,
});

function OverviewPage() {
  const { user } = useSession();
  const { roles, has } = useRoles(user?.id);
  const { data, isLoading, isError } = useQuery({
    queryKey: ["overview"],
    refetchInterval: 30_000,
    queryFn: async () => {
      const results = await Promise.all([
        supabase.from("shipments").select("*").order("updated_at", { ascending: false }),
        supabase.from("customers").select("*").order("balance", { ascending: false }),
        supabase.from("invoices").select("*").order("created_at", { ascending: false }),
        supabase.from("service_requests").select("*").order("created_at", { ascending: false }),
        supabase.from("onboarding_projects").select("*, customers(company_name)"),
      ]);
      const error = results.find((result) => result.error)?.error;
      if (error) throw error;
      return {
        shipments: results[0].data ?? [], customers: results[1].data ?? [],
        invoices: results[2].data ?? [], requests: results[3].data ?? [],
        onboarding: results[4].data ?? [],
      };
    },
  });
  const shipments = data?.shipments ?? [];
  const requests = data?.requests ?? [];
  const invoices = data?.invoices ?? [];
  const bookings = shipments.filter((row) => row.status === "booking").length;
  const openRequests = requests.filter((row) => row.status !== "closed");
  const awaitingContact = openRequests.filter((row) => (row.follow_up_stage ?? "new") === "new").length;
  const handovers = openRequests.filter((row) => row.source === "chatbot").length;
  const websiteQuotes = openRequests.filter((row) => row.source === "website").length;
  const overdue = invoices.filter((row) => row.status === "overdue").length;
  const modules = NAV_ITEMS.filter((item) => item.to !== "/dashboard" && canAccess(item, roles));

  return (
    <div className="mx-auto max-w-[1500px] space-y-8">
      <header className="border-b border-border pb-6">
        <p className="mb-2 text-xs font-bold uppercase tracking-widest text-primary">King Shipping Trading</p>
        <h1 className="text-display text-2xl sm:text-3xl">DASHBOARD</h1>
      </header>

      {isLoading ? <EmptyState message="Loading workspace summary…" /> : isError ? (
        <p role="alert" className="text-sm text-destructive">Could not load the workspace summary. Your workspaces remain available below.</p>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {has("operations") && <StatCard label="Shipments" value={String(shipments.length)} icon={<Ship className="h-4 w-4" />} />}
            {has("customer_service", "operations") && <StatCard label="Open requests & quotes" value={String(openRequests.length)} icon={<LifeBuoy className="h-4 w-4" />} />}
            {has("operations", "customer_service", "finance") && <StatCard label="Customer accounts" value={String(data?.customers.length ?? 0)} icon={<Users className="h-4 w-4" />} />}
            {has("finance") && <StatCard label="Overdue invoices" value={String(overdue)} tone={overdue ? "negative" : "default"} icon={<Clock3 className="h-4 w-4" />} />}
          </div>

          <section className="border-y border-border py-6">
            <h2 className="text-display text-lg">NEEDS ATTENTION</h2>
            <div className="mt-4 divide-y divide-border">
              {has("operations") && (
                <div className="flex flex-wrap items-center justify-between gap-3 py-4">
                  <div><p className="font-semibold">Bookings awaiting confirmation <span className="ml-2 text-primary">{bookings}</span></p></div>
                  <Button asChild size="sm" variant="outline"><Link to="/shipments">Shipments <ArrowUpRight className="h-4 w-4" /></Link></Button>
                </div>
              )}
              {has("customer_service", "operations") && (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-3 py-4">
                    <div><p className="font-semibold">Awaiting first contact <span className="ml-2 text-primary">{awaitingContact}</span></p><p className="mt-1 text-xs text-muted-foreground">{websiteQuotes} open website quotes · {handovers} pending chat handovers</p></div>
                    <Button asChild size="sm" variant="outline"><Link to="/support" search={{ queue: "all" }}>Requests & quotes <ArrowUpRight className="h-4 w-4" /></Link></Button>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-3 py-4">
                    <p className="font-semibold">Client onboarding <span className="ml-2 text-primary">{data?.onboarding.length ?? 0}</span></p>
                    <Button asChild size="sm" variant="outline"><Link to="/onboarding">Onboarding <ArrowUpRight className="h-4 w-4" /></Link></Button>
                  </div>
                </>
              )}
              {has("finance") && (
                <div className="flex flex-wrap items-center justify-between gap-3 py-4">
                  <p className="font-semibold">Invoices overdue <span className="ml-2 text-primary">{overdue}</span></p>
                  <Button asChild size="sm" variant="outline"><Link to="/invoices">Invoices <ArrowUpRight className="h-4 w-4" /></Link></Button>
                </div>
              )}
            </div>
          </section>
        </>
      )}

      <section>
        <h2 className="text-display text-lg">WORKSPACES</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {modules.map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.to} to={item.to} className="group flex min-w-0 items-center gap-3 rounded-lg border border-border bg-card p-4 transition hover:border-primary/40">
                <Icon className="h-5 w-5 shrink-0 text-primary" />
                <div className="min-w-0"><p className="break-words font-bold">{item.label}</p><p className="text-xs text-muted-foreground">{item.hint}</p></div>
                <ArrowUpRight className="ml-auto h-4 w-4 shrink-0 text-muted-foreground group-hover:text-primary" />
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
