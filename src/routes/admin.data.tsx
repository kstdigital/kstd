import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { RefreshCw } from "lucide-react";
import { KmShell, useAisStatus } from "@/components/kingmarine/chrome";
import { absoluteTime, relativeTime, text } from "@/components/kingmarine/format";
import { triggerAisCollection } from "@/lib/kingmarine.functions";

export const Route = createFileRoute("/admin/data")({
  head: () => ({
    meta: [
      { title: "AIS data status — KINGMARINE" },
      {
        name: "description",
        content:
          "Monitoring view for the KINGMARINE AIS feed: provider, connection state, coverage, vessels tracked and stored history.",
      },
      { property: "og:title", content: "AIS data status — KINGMARINE" },
      {
        property: "og:description",
        content: "Provider, connection state, coverage and stored history for the AIS feed.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DataStatusPage,
});

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-border py-3 last:border-0">
      <dt className="text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
        {label}
      </dt>
      <dd className="text-sm text-foreground">{value}</dd>
    </div>
  );
}

function DataStatusPage() {
  const { data } = useAisStatus();
  const queryClient = useQueryClient();
  const collect = useServerFn(triggerAisCollection);

  const run = useMutation({
    mutationFn: () => collect({}),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["km-ais-status"] });
      void queryClient.invalidateQueries({ queryKey: ["km-vessels"] });
    },
  });

  return (
    <KmShell>
      <div className="mx-auto w-full max-w-3xl px-4 py-8 md:px-6">
        <p className="text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-km-accent">
          System monitoring
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">AIS data status</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Live state of the AIS ingestion. The provider key is held server-side and never shown here.
        </p>

        <div className="mt-6 border border-border bg-card px-5 py-2">
          <dl>
            <Row label="AIS provider" value={text(data?.provider)} />
            <Row label="Connection status" value={text(data?.connectionState)} />
            <Row label="Coverage" value={text(data?.coverage)} />
            <Row label="Vessels currently tracked" value={String(data?.vesselsTracked ?? 0)} />
            <Row label="Messages in last run" value={String(data?.messagesLastRun ?? 0)} />
            <Row
              label="Last AIS message"
              value={`${absoluteTime(data?.lastMessageAt)} (${relativeTime(data?.lastMessageAt)})`}
            />
            <Row label="Last successful connection" value={absoluteTime(data?.lastConnectedAt)} />
            <Row label="Historical positions stored" value={String(data?.positionsStored ?? 0)} />
            <Row label="Last error" value={data?.lastError ? data.lastError : "None"} />
          </dl>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={() => run.mutate()}
            disabled={run.isPending}
            className="inline-flex items-center gap-2 border border-km-chrome bg-km-chrome px-5 py-2.5 text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-km-chrome-foreground disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${run.isPending ? "animate-spin" : ""}`} aria-hidden />
            {run.isPending ? "Collecting…" : "Run collection now"}
          </button>
          <span aria-live="polite" className="text-sm text-muted-foreground">
            {run.isError && "Collection failed — staff sign-in with operations access is required."}
            {run.isSuccess &&
              `Collected ${run.data?.messages ?? 0} messages from ${run.data?.vessels ?? 0} vessels.`}
          </span>
        </div>
      </div>
    </KmShell>
  );
}
