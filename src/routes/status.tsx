import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CONTACT } from "@/lib/kst-knowledge";

type Search = { ref?: string | undefined };

export const Route = createFileRoute("/status")({
  validateSearch: (search: Record<string, unknown>): Search => ({
    ref: typeof search["ref"] === "string" ? search["ref"] : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Booking Status — King Shipping Trading" },
      {
        name: "description",
        content:
          "Enter your King Shipping Trading booking reference to see its current status — booked, underway or arrived — with dates and every logged update.",
      },
      { property: "og:title", content: "Booking Status — King Shipping Trading" },
      {
        property: "og:description",
        content: "Check a booking reference and follow every dated update on your cargo.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: StatusPage,
});

const STAGES = [
  { key: "booked", label: "Booked", statuses: ["booking"] },
  { key: "underway", label: "Underway", statuses: ["loading", "in_transit", "delayed"] },
  { key: "arrived", label: "Arrived", statuses: ["arrived", "delivered"] },
];

function stageIndex(status: string) {
  const found = STAGES.findIndex((stage) => stage.statuses.includes(status));
  return found === -1 ? 0 : found;
}

function pretty(value: string) {
  return value.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

function formatDate(value: string | null) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString(undefined, {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function StatusPage() {
  const search = Route.useSearch();
  const [input, setInput] = useState(search.ref ?? "");
  const [reference, setReference] = useState(search.ref ?? "");

  useEffect(() => {
    if (search.ref) {
      setInput(search.ref);
      setReference(search.ref);
    }
  }, [search.ref]);

  const { data, isFetching, isError } = useQuery({
    queryKey: ["booking-status", reference],
    enabled: reference.trim().length > 2,
    queryFn: async () => {
      const [shipment, timeline] = await Promise.all([
        supabase.rpc("track_shipment", { p_tracking: reference.trim() }),
        supabase.rpc("shipment_timeline", { p_reference: reference.trim() }),
      ]);
      if (shipment.error) throw shipment.error;
      if (timeline.error) throw timeline.error;
      return {
        shipment: shipment.data?.[0] ?? null,
        updates: timeline.data ?? [],
      };
    },
  });

  const shipment = data?.shipment ?? null;
  const active = shipment ? stageIndex(shipment.status) : -1;

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <section className="border-b border-border bg-primary py-14 text-primary-foreground sm:py-20">
          <div className="mx-auto max-w-6xl px-5">
            <p className="text-xs uppercase tracking-[0.35em] text-primary-foreground/60">
              Booking status
            </p>
            <h1 className="text-display mt-3 text-3xl leading-tight sm:text-5xl">
              FOLLOW YOUR BOOKING FROM QUAY TO QUAY
            </h1>
            <p className="mt-4 max-w-2xl text-sm text-primary-foreground/80 sm:text-base">
              Enter the reference we sent when your booking was confirmed. You will see the current
              stage, key dates and every update our operations desk has logged.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-4xl px-5 py-12">
          <form
            className="flex flex-col gap-3 border border-border bg-card p-5 sm:flex-row"
            onSubmit={(event) => {
              event.preventDefault();
              setReference(input.trim());
            }}
          >
            <Input
              id="status-reference"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="e.g. KST-107668"
              className="h-12 flex-1 uppercase"
              aria-label="Booking reference"
            />
            <Button type="submit" className="h-12 px-8" disabled={input.trim().length < 3}>
              {isFetching ? "Checking…" : "Check status"}
            </Button>
          </form>

          {isError && (
            <p className="mt-6 border border-destructive/40 bg-destructive/5 p-4 text-sm">
              We could not check that reference just now. Please try again in a moment.
            </p>
          )}

          {reference && !isFetching && !shipment && !isError && (
            <div className="mt-6 border border-border bg-card p-6 text-sm">
              <p className="font-bold">No booking found for “{reference}”.</p>
              <p className="mt-2 text-muted-foreground">
                Check the reference and try again, or call our operations desk on{" "}
                <a className="font-semibold text-primary" href={`tel:${CONTACT.phone}`}>
                  {CONTACT.phone}
                </a>
                .
              </p>
            </div>
          )}

          {shipment && (
            <div className="mt-8 space-y-8">
              <div className="border border-border bg-card p-6">
                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <div>
                    <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">
                      Reference
                    </p>
                    <p className="text-display text-2xl">{shipment.tracking_number}</p>
                  </div>
                  <span className="border border-primary bg-primary/5 px-3 py-1 text-xs font-bold uppercase tracking-widest text-primary">
                    {pretty(shipment.status)}
                  </span>
                </div>

                <div className="mt-6 grid gap-3 sm:grid-cols-3">
                  {STAGES.map((stage, index) => (
                    <div
                      key={stage.key}
                      className={`border p-4 ${
                        index <= active
                          ? "border-primary bg-primary/5"
                          : "border-border bg-muted/30"
                      }`}
                    >
                      <p className="text-xs uppercase tracking-widest text-muted-foreground">
                        Stage {index + 1}
                      </p>
                      <p
                        className={`text-display mt-1 text-lg ${
                          index <= active ? "text-primary" : "text-muted-foreground"
                        }`}
                      >
                        {stage.label.toUpperCase()}
                      </p>
                    </div>
                  ))}
                </div>

                <dl className="mt-6 grid gap-4 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-xs uppercase tracking-widest text-muted-foreground">
                      Route
                    </dt>
                    <dd className="mt-1 font-semibold">
                      {shipment.origin} → {shipment.destination}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs uppercase tracking-widest text-muted-foreground">
                      Vessel
                    </dt>
                    <dd className="mt-1 font-semibold">{shipment.vessel_name ?? "To be advised"}</dd>
                  </div>
                  <div>
                    <dt className="text-xs uppercase tracking-widest text-muted-foreground">
                      Cargo
                    </dt>
                    <dd className="mt-1 font-semibold">
                      {shipment.cargo_type ?? "—"}
                      {shipment.container_count
                        ? ` · ${shipment.container_count} container(s)`
                        : ""}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs uppercase tracking-widest text-muted-foreground">
                      Estimated arrival
                    </dt>
                    <dd className="mt-1 font-semibold">{formatDate(shipment.eta)}</dd>
                  </div>
                </dl>

                <div className="mt-6 h-2 w-full bg-muted">
                  <div
                    className="h-2 bg-primary"
                    style={{ width: `${Math.min(100, Math.max(0, shipment.progress_percent))}%` }}
                  />
                </div>
                <p className="mt-2 text-xs text-muted-foreground">
                  {shipment.progress_percent}% of the journey ·{" "}
                  {shipment.last_update ?? "No note yet"}
                </p>
              </div>

              <div className="border border-border bg-card p-6">
                <h2 className="text-display text-xl">UPDATE LOG</h2>
                {data?.updates.length === 0 ? (
                  <p className="mt-3 text-sm text-muted-foreground">
                    No dated updates logged yet. The latest position note is shown above.
                  </p>
                ) : (
                  <ol className="mt-5 space-y-5 border-l border-border pl-5">
                    {data?.updates.map((update, index) => (
                      <li key={`${update.created_at}-${index}`} className="relative">
                        <span className="absolute -left-[26px] top-1.5 h-3 w-3 border-2 border-primary bg-background" />
                        <p className="text-xs uppercase tracking-widest text-muted-foreground">
                          {formatDate(update.happened_on)}
                        </p>
                        <p className="text-display text-base">{pretty(update.status)}</p>
                        {update.note && <p className="mt-1 text-sm">{update.note}</p>}
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            </div>
          )}

          <p className="mt-10 text-sm text-muted-foreground">
            Need to make a new booking?{" "}
            <Link to="/book" className="font-semibold text-primary hover:underline">
              Maritime booking form
            </Link>{" "}
            ·{" "}
            <Link to="/track" className="font-semibold text-primary hover:underline">
              Track &amp; trace
            </Link>
          </p>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
