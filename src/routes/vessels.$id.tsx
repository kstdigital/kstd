import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { KmShell, useAisStatus } from "@/components/kingmarine/chrome";
import { VesselMap } from "@/components/kingmarine/vessel-map";
import { KmField } from "@/components/kingmarine/vessel-panel";
import {
  absoluteTime,
  coords,
  degrees,
  knots,
  metres,
  relativeTime,
  text,
} from "@/components/kingmarine/format";
import { getVessel, getVesselTrack } from "@/lib/kingmarine.functions";

export const Route = createFileRoute("/vessels/$id")({
  head: () => ({
    meta: [
      { title: "Vessel details — KINGMARINE" },
      {
        name: "description",
        content:
          "Vessel particulars, current voyage, AIS status and recent track from the KINGMARINE live AIS feed.",
      },
      { property: "og:title", content: "Vessel details — KINGMARINE" },
      {
        property: "og:description",
        content: "Particulars, current voyage and recent movement for a vessel reporting AIS.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: VesselDetailPage,
});

const RANGES = [
  { hours: 1, label: "1 hour" },
  { hours: 6, label: "6 hours" },
  { hours: 24, label: "24 hours" },
  { hours: 168, label: "7 days" },
] as const;

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border border-border bg-card p-5">
      <h2 className="text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-km-accent">
        {title}
      </h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}

function VesselDetailPage() {
  const { id } = Route.useParams();
  const [hours, setHours] = useState<number>(24);
  const status = useAisStatus();

  const { data: vessel, isLoading } = useQuery({
    queryKey: ["km-vessel", id],
    queryFn: () => getVessel({ data: { id } }),
    refetchInterval: 30000,
  });

  const { data: track } = useQuery({
    queryKey: ["km-vessel-track", id, hours],
    queryFn: () => getVesselTrack({ data: { id, hours } }),
    enabled: Boolean(vessel),
  });

  if (isLoading) {
    return (
      <KmShell>
        <p className="mx-auto max-w-7xl px-4 py-10 text-sm text-muted-foreground md:px-6">
          Loading vessel…
        </p>
      </KmShell>
    );
  }

  if (!vessel) {
    return (
      <KmShell>
        <div className="mx-auto max-w-7xl px-4 py-10 md:px-6">
          <h1 className="text-xl font-semibold">Vessel not found</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            This vessel is not in the current AIS dataset. It may not have reported a position inside
            the coverage area yet.
          </p>
          <Link to="/vessels" className="mt-5 inline-flex text-sm font-medium text-km-accent">
            Back to vessels
          </Link>
        </div>
      </KmShell>
    );
  }

  return (
    <KmShell>
      <div className="mx-auto w-full max-w-7xl px-4 py-8 md:px-6">
        <Link
          to="/vessels"
          className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
          All vessels
        </Link>

        <div className="mt-4 flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">
              {vessel.name ?? `MMSI ${vessel.mmsi}`}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {text(vessel.shipType)} · {text(vessel.flag)} · MMSI {vessel.mmsi}
            </p>
          </div>
          <p className="text-xs text-muted-foreground">
            Last AIS update {relativeTime(vessel.lastUpdated)}
          </p>
        </div>

        <div className="mt-6 grid gap-5 lg:grid-cols-3">
          <Section title="Vessel overview">
            <dl className="grid grid-cols-2 gap-x-6">
              <KmField label="Name" value={text(vessel.name)} />
              <KmField label="Type" value={text(vessel.shipType)} />
              <KmField label="Flag" value={text(vessel.flag)} />
              <KmField label="IMO" value={text(vessel.imo)} />
              <KmField label="MMSI" value={vessel.mmsi} />
              <KmField label="Callsign" value={text(vessel.callsign)} />
              <KmField
                label="Dimensions"
                value={
                  vessel.length != null || vessel.width != null
                    ? `${metres(vessel.length)} × ${metres(vessel.width)}`
                    : "Not available"
                }
              />
              <KmField label="Draught" value={metres(vessel.draught)} />
            </dl>
          </Section>

          <Section title="Current voyage">
            <dl className="grid grid-cols-2 gap-x-6">
              <div className="col-span-2">
                <KmField label="Position" value={coords(vessel.latitude, vessel.longitude)} />
              </div>
              <KmField label="Speed" value={knots(vessel.speed)} />
              <KmField label="Course" value={degrees(vessel.course)} />
              <KmField label="Heading" value={degrees(vessel.heading)} />
              <KmField label="Navigation status" value={text(vessel.navigationStatus)} />
              <KmField label="Destination" value={text(vessel.destination)} />
              <KmField label="ETA" value={text(vessel.eta)} />
            </dl>
          </Section>

          <Section title="AIS status">
            <dl className="grid grid-cols-1 gap-x-6">
              <KmField label="Last AIS message" value={absoluteTime(vessel.lastUpdated)} />
              <KmField label="Feed state" value={text(status.data?.connectionState)} />
              <KmField label="Provider" value={text(status.data?.provider)} />
              <KmField label="Coverage" value={text(status.data?.coverage)} />
              <KmField label="Stored track points" value={String(track?.length ?? 0)} />
            </dl>
          </Section>
        </div>

        <div className="mt-6 border border-border bg-card">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-3">
            <h2 className="text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-km-accent">
              Position &amp; recent track
            </h2>
            <div className="flex flex-wrap gap-2">
              {RANGES.map((range) => (
                <button
                  key={range.hours}
                  type="button"
                  onClick={() => setHours(range.hours)}
                  className={`border px-3 py-1.5 text-[0.65rem] font-semibold uppercase tracking-[0.12em] ${
                    hours === range.hours
                      ? "border-km-chrome bg-km-chrome text-km-chrome-foreground"
                      : "border-border text-foreground hover:bg-muted"
                  }`}
                >
                  {range.label}
                </button>
              ))}
            </div>
          </div>
          <div className="h-[26rem]">
            <VesselMap
              vessels={[vessel]}
              track={track ?? []}
              focus={
                vessel.latitude != null && vessel.longitude != null
                  ? { longitude: vessel.longitude, latitude: vessel.latitude, zoom: 9 }
                  : null
              }
              className="h-full w-full"
            />
          </div>
          {(track?.length ?? 0) < 2 && (
            <p className="border-t border-border px-5 py-3 text-xs text-muted-foreground">
              No stored track for this period yet — history builds up as the vessel keeps reporting.
            </p>
          )}
        </div>
      </div>
    </KmShell>
  );
}
