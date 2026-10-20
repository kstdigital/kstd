import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AlertTriangle, Loader2, PackageCheck, Search, Ship } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

export type TrackResult = {
  tracking_number: string;
  status: string;
  progress_percent: number;
  vessel_name: string | null;
  origin: string;
  destination: string;
  cargo_type: string | null;
  container_count: number;
  eta: string | null;
  last_update: string | null;
};

const STATUS_LABELS: Record<string, { label: string; icon: typeof Ship; tone: string }> = {
  in_transit: { label: "In Transit", icon: Ship, tone: "text-primary" },
  loading: { label: "Loading", icon: PackageCheck, tone: "text-muted-foreground" },
  delayed: { label: "Delayed", icon: AlertTriangle, tone: "text-destructive" },
  booking: { label: "Booking", icon: PackageCheck, tone: "text-muted-foreground" },
  delivered: { label: "Delivered", icon: PackageCheck, tone: "text-primary" },
};

export function TrackBox({ inputId = "tracking-reference" }: { inputId?: string }) {
  const [reference, setReference] = useState("");
  const [submittedReference, setSubmittedReference] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const tracking = useQuery({
    queryKey: ["live-tracking", submittedReference],
    enabled: !!submittedReference,
    refetchInterval: 10000,
    refetchIntervalInBackground: true,
    refetchOnWindowFocus: true,
    queryFn: async () => {
      const [shipment, timeline] = await Promise.all([
        supabase.rpc("track_shipment", { p_tracking: submittedReference }),
        supabase.rpc("shipment_timeline", { p_reference: submittedReference }),
      ]);
      if (shipment.error) throw shipment.error;
      if (timeline.error) throw timeline.error;
      return { shipment: shipment.data?.[0] ?? null, updates: timeline.data ?? [] };
    },
  });
  const result = tracking.data?.shipment ?? null;
  const loading = tracking.isFetching;
  const error = validationError ?? (tracking.isError ? "Tracking is unavailable right now. Please try again." : submittedReference && tracking.data && !result ? "No shipment found for that reference. Please check and try again." : null);

  function track(e: React.FormEvent) {
    e.preventDefault();
    const parsed = z.string().trim().min(3).max(80).regex(/^[a-zA-Z0-9-]+$/).safeParse(reference);
    if (!parsed.success) {
      setValidationError("Enter a valid reference using letters, numbers and hyphens.");
      return;
    }
    setValidationError(null);
    if (submittedReference === parsed.data) void tracking.refetch();
    else setSubmittedReference(parsed.data);
  }

  const statusMeta = result
    ? STATUS_LABELS[result.status] ?? {
        label: result.status.replace(/_/g, " "),
        icon: Ship,
        tone: "text-primary",
      }
    : null;
  const StatusIcon = statusMeta?.icon ?? Ship;

  return (
    <div>
      <form
        onSubmit={track}
        className="flex flex-col gap-3 border border-border bg-card p-3 text-card-foreground sm:flex-row"
      >
        <label htmlFor={inputId} className="sr-only">
          Tracking reference
        </label>
        <Input
          maxLength={80}
          required
          id={inputId}
          value={reference}
          onChange={(e) => setReference(e.target.value)}
          placeholder="Enter tracking reference"
          className="flex-1 bg-transparent px-4 py-4 text-sm font-semibold text-foreground outline-none placeholder:font-normal placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        />
        <Button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 bg-primary px-8 py-4 text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-60"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
          ) : (
            <Search className="h-4 w-4" aria-hidden />
          )}
          Track
        </Button>
      </form>

      <div aria-live="polite">
        {error && (
          <p className="mt-3 border border-border bg-card px-5 py-4 text-sm font-medium text-destructive">
            {error}
          </p>
        )}

        {result && (
          <div className="mt-3 border border-border bg-card p-6 text-card-foreground">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="font-display text-lg uppercase">{result.tracking_number}</span>
              <span
                className={`inline-flex items-center gap-2 text-[0.7rem] font-semibold uppercase tracking-[0.16em] ${statusMeta?.tone}`}
              >
                <StatusIcon className="h-4 w-4" aria-hidden />
                {statusMeta?.label}
              </span>
            </div>
            <p className="mt-2 text-sm font-medium text-muted-foreground">
              {result.vessel_name ? `${result.vessel_name} · ` : ""}
              {result.origin} → {result.destination}
            </p>
            <div className="mt-4 h-1.5 w-full bg-secondary">
              <div className="h-full bg-primary" style={{ width: `${Math.max(0, Math.min(100, result.progress_percent))}%` }} />
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs font-medium text-muted-foreground">
              <span>{result.progress_percent}% complete</span>
              {result.last_update && <span>Latest: {result.last_update}</span>}
              {result.eta && (
                <span>
                  ETA{" "}
                  {new Date(result.eta).toLocaleDateString(undefined, {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
              )}
            </div>
            <div className="mt-4 flex items-center justify-between gap-3 border-t border-border pt-3">
              <span className="text-xs text-muted-foreground">Updated {new Date(tracking.dataUpdatedAt).toLocaleTimeString()}</span>
              <Button type="button" variant="outline" size="sm" disabled={loading} onClick={() => void tracking.refetch()}>{loading ? "Updating…" : "Refresh status"}</Button>
            </div>
            {!!tracking.data?.updates.length && <ol aria-label="Job updates" className="mt-4 space-y-3 border-l-2 border-primary pl-4">
              {tracking.data.updates.map((update, index) => <li key={`${update.created_at}-${index}`}>
                <p className="text-xs text-muted-foreground">{new Date(update.happened_on).toLocaleDateString()} · {update.status.replace(/_/g, " ")}</p>
                <p className="mt-1 break-words text-sm text-card-foreground">{update.note}</p>
              </li>)}
            </ol>}
            {result.cargo_type && (
              <p className="mt-3 text-xs font-medium text-muted-foreground">
                {result.cargo_type}
                {result.container_count ? ` · ${result.container_count} containers` : ""}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
