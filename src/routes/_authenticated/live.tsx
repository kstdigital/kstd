import { useEffect } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { EmptyState, Panel, StatCard, StatusBadge } from "@/components/dashboard/ui";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Bot, CheckCircle2, LifeBuoy, Ship } from "lucide-react";

export const Route = createFileRoute("/_authenticated/live")({
  head: () => ({
    meta: [
      { title: "Live Desk — King Shipping Trading Workspace" },
      {
        name: "description",
        content:
          "Live view of incoming shipment bookings, pending chatbot handovers and open support requests, with one-tap mark as answered.",
      },
      { property: "og:title", content: "Live Desk — King Shipping Trading" },
      {
        property: "og:description",
        content: "Incoming bookings, pending handovers and support requests in real time.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: LiveDeskPage,
});

const ANSWERED_NOTE = "Marked as answered from the live desk.";

function LiveDeskPage() {
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["live-desk"],
    refetchInterval: 30_000,
    queryFn: async () => {
      const [bookings, requests] = await Promise.all([
        supabase
          .from("shipments")
          .select("*, customers(company_name)")
          .eq("status", "booking")
          .order("created_at", { ascending: false }),
        supabase
          .from("service_requests")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(300),
      ]);
      return {
        bookings: bookings.data ?? [],
        requests: requests.data ?? [],
      };
    },
  });

  useEffect(() => {
    const channel = supabase
      .channel("live-desk")
      .on("postgres_changes", { event: "*", schema: "public", table: "service_requests" }, () => {
        void queryClient.invalidateQueries({ queryKey: ["live-desk"] });
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "shipments" }, () => {
        void queryClient.invalidateQueries({ queryKey: ["live-desk"] });
      })
      .subscribe();
    return () => {
      void supabase.removeChannel(channel);
    };
  }, [queryClient]);

  const markAnswered = useMutation({
    mutationFn: async (id: string) => {
      const stamp = new Date().toISOString().slice(0, 16).replace("T", " ");
      const { error } = await supabase
        .from("service_requests")
        .update({
          status: "closed",
          follow_up_stage: "resolved",
          follow_up_at: new Date().toISOString(),
          follow_up_note: `[${stamp}] ${ANSWERED_NOTE}`,
        })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Marked as answered.");
      void queryClient.invalidateQueries({ queryKey: ["live-desk"] });
      void queryClient.invalidateQueries({ queryKey: ["service-requests"] });
      void queryClient.invalidateQueries({ queryKey: ["overview"] });
    },
    onError: (error: Error) => toast.error(error.message || "Could not update that request."),
  });

  const bookings = data?.bookings ?? [];
  const requests = data?.requests ?? [];
  const handovers = requests.filter((r) => r.source === "chatbot" && r.status !== "closed");
  const openRequests = requests.filter((r) => r.source !== "chatbot" && r.status !== "closed");
  const answeredToday = requests.filter(
    (r) =>
      r.status === "closed" &&
      r.follow_up_at &&
      new Date(r.follow_up_at).toDateString() === new Date().toDateString(),
  );

  return (
    <div className="mx-auto max-w-[1500px] space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-1 text-xs font-bold uppercase tracking-widest text-primary">Live desk</p>
          <h1 className="text-display text-2xl sm:text-3xl">WHAT NEEDS ANSWERING NOW</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Bookings, chatbot handovers and support requests update themselves as they arrive.
          </p>
        </div>
        <Button asChild variant="outline">
          <Link to="/support">Open service desk</Link>
        </Button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Incoming bookings"
          value={String(bookings.length)}
          trend="Awaiting confirmation"
          icon={<Ship className="h-4 w-4" />}
        />
        <StatCard
          label="Pending handovers"
          value={String(handovers.length)}
          trend="From the chatbot"
          tone={handovers.length > 0 ? "negative" : "positive"}
          icon={<Bot className="h-4 w-4" />}
        />
        <StatCard
          label="Open support requests"
          value={String(openRequests.length)}
          trend="Service desk"
          icon={<LifeBuoy className="h-4 w-4" />}
        />
        <StatCard
          label="Answered today"
          value={String(answeredToday.length)}
          trend="Closed"
          tone="positive"
          icon={<CheckCircle2 className="h-4 w-4" />}
        />
      </div>

      <Panel
        title="Incoming bookings"
        description="Shipments booked from the website that still need confirmation from the operations desk."
        action={
          <Link to="/shipments" className="text-xs font-bold uppercase text-primary">
            Cargo board
          </Link>
        }
      >
        {isLoading ? (
          <EmptyState message="Loading bookings…" />
        ) : bookings.length === 0 ? (
          <EmptyState message="No bookings waiting to be confirmed." />
        ) : (
          <ul className="space-y-2">
            {bookings.map((s) => (
              <li
                key={s.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-muted/45 p-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-bold">
                    {s.reference} · {s.origin} → {s.destination}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {s.customers?.company_name ?? "New client"} · {s.cargo_type ?? "Cargo TBC"} ·{" "}
                    {s.container_count} container(s) · received{" "}
                    {new Date(s.created_at).toLocaleString()}
                  </p>
                </div>
                <StatusBadge value={s.status} />
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <div className="grid gap-4 xl:grid-cols-2">
        <RequestList
          title="Pending handovers"
          description="Visitors the chatbot passed to the team — reach them on the details they left."
          emptyMessage="No chat handovers waiting."
          loading={isLoading}
          rows={handovers}
          busyId={markAnswered.isPending ? (markAnswered.variables as string) : null}
          onAnswered={(id) => markAnswered.mutate(id)}
        />
        <RequestList
          title="Support requests"
          description="Website enquiries and requests logged by staff that are still open."
          emptyMessage="No open support requests."
          loading={isLoading}
          rows={openRequests}
          busyId={markAnswered.isPending ? (markAnswered.variables as string) : null}
          onAnswered={(id) => markAnswered.mutate(id)}
        />
      </div>
    </div>
  );
}

type RequestRow = {
  id: string;
  request_number: string;
  subject: string;
  status: string;
  priority: string;
  source: string;
  contact_name: string | null;
  contact_email: string | null;
  contact_phone: string | null;
  follow_up_stage: string | null;
  created_at: string;
};

function RequestList({
  title,
  description,
  emptyMessage,
  loading,
  rows,
  busyId,
  onAnswered,
}: {
  title: string;
  description: string;
  emptyMessage: string;
  loading: boolean;
  rows: RequestRow[];
  busyId: string | null;
  onAnswered: (id: string) => void;
}) {
  return (
    <Panel
      title={title}
      description={description}
      action={
        <Link to="/support" className="text-xs font-bold uppercase text-primary">
          Open in service desk
        </Link>
      }
    >
      {loading ? (
        <EmptyState message="Loading requests…" />
      ) : rows.length === 0 ? (
        <EmptyState message={emptyMessage} />
      ) : (
        <ul className="space-y-2">
          {rows.slice(0, 12).map((r) => (
            <li key={r.id} className="space-y-2 rounded-lg bg-muted/45 p-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-bold">{r.subject}</p>
                  <p className="text-xs text-muted-foreground">
                    {r.request_number} · {new Date(r.created_at).toLocaleString()}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <StatusBadge value={r.priority} />
                  <StatusBadge value={r.follow_up_stage ?? "new"} />
                </div>
              </div>
              <p className="text-xs text-muted-foreground">
                {r.contact_name ?? "No name given"}
                {r.contact_email ? (
                  <>
                    {" · "}
                    <a className="text-primary underline" href={`mailto:${r.contact_email}`}>
                      {r.contact_email}
                    </a>
                  </>
                ) : null}
                {r.contact_phone ? (
                  <>
                    {" · "}
                    <a className="text-primary underline" href={`tel:${r.contact_phone}`}>
                      {r.contact_phone}
                    </a>
                  </>
                ) : null}
              </p>
              <Button
                size="sm"
                variant="outline"
                disabled={busyId === r.id}
                onClick={() => onAnswered(r.id)}
              >
                <CheckCircle2 className="h-4 w-4" />
                {busyId === r.id ? "Saving…" : "Mark as answered"}
              </Button>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
