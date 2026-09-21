import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { KmShell } from "@/components/kingmarine/chrome";
import { VesselMap } from "@/components/kingmarine/vessel-map";
import { getPortActivity } from "@/lib/kingmarine.functions";
import { knots, relativeTime, text } from "@/components/kingmarine/format";

export const Route = createFileRoute("/ports/$id")({
  head: () => ({
    meta: [
      { title: "Port activity — KINGMARINE" },
      {
        name: "description",
        content:
          "Live vessel activity around the port: vessels nearby, at anchor, moored and under way, from the KINGMARINE AIS feed.",
      },
      { property: "og:title", content: "Port activity — KINGMARINE" },
      {
        property: "og:description",
        content: "Vessels nearby, anchored, moored and under way around the port right now.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PortDetailPage,
});

const RADII = [10, 25, 50, 100] as const;

function StatBlock({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="border border-border bg-card px-5 py-4">
      <p className="text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
        {label}
      </p>
      <p className="mt-1 text-2xl font-semibold tabular-nums">{value}</p>
    </div>
  );
}

function PortDetailPage() {
  const { id } = Route.useParams();
  const [radiusKm, setRadiusKm] = useState<number>(25);

  const { data, isLoading } = useQuery({
    queryKey: ["km-port", id, radiusKm],
    queryFn: () => getPortActivity({ data: { id, radiusKm } }),
    refetchInterval: 30000,
  });

  const port = data?.port ?? null;
  const vessels = data?.vessels ?? [];

  if (isLoading) {
    return (
      <KmShell>
        <p className="mx-auto max-w-7xl px-4 py-10 text-sm text-muted-foreground md:px-6">
          Loading port activity…
        </p>
      </KmShell>
    );
  }

  if (!port) {
    return (
      <KmShell>
        <div className="mx-auto max-w-7xl px-4 py-10 md:px-6">
          <h1 className="text-xl font-semibold">Port not found</h1>
          <Link to="/ports" className="mt-4 inline-flex text-sm font-medium text-km-accent">
            Back to ports
          </Link>
        </div>
      </KmShell>
    );
  }

  const anchored = vessels.filter((v) => (v.navigationStatus ?? "").toLowerCase().includes("anchor"));
  const moored = vessels.filter((v) => (v.navigationStatus ?? "").toLowerCase().includes("moored"));
  const underWay = vessels.filter((v) => (v.speed ?? 0) > 1);

  return (
    <KmShell>
      <div className="mx-auto w-full max-w-7xl px-4 py-8 md:px-6">
        <Link
          to="/ports"
          className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
          All ports
        </Link>

        <div className="mt-4 flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">{port.name}</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {port.country} · {text(port.locode)} · {port.latitude.toFixed(3)},{" "}
              {port.longitude.toFixed(3)}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs uppercase tracking-[0.14em] text-muted-foreground">Radius</span>
            {RADII.map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setRadiusKm(value)}
                className={`border px-3 py-1.5 text-[0.65rem] font-semibold uppercase tracking-[0.12em] ${
                  radiusKm === value
                    ? "border-km-chrome bg-km-chrome text-km-chrome-foreground"
                    : "border-border text-foreground hover:bg-muted"
                }`}
              >
                {value} km
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 grid gap-px bg-border sm:grid-cols-2 lg:grid-cols-4">
          <StatBlock label="Vessels nearby" value={vessels.length} />
          <StatBlock label="At anchor" value={anchored.length} />
          <StatBlock label="Moored" value={moored.length} />
          <StatBlock label="Under way" value={underWay.length} />
        </div>

        <div className="mt-6 grid gap-5 lg:grid-cols-[3fr_2fr]">
          <div className="h-[24rem] border border-border">
            <VesselMap
              vessels={vessels}
              ports={[port]}
              focus={{ longitude: port.longitude, latitude: port.latitude, zoom: 9.5 }}
              className="h-full w-full"
            />
          </div>

          <div className="border border-border bg-card">
            <h2 className="border-b border-border px-5 py-3 text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-km-accent">
              Vessels within {radiusKm} km
            </h2>
            <div className="max-h-[21rem] overflow-y-auto">
              {vessels.length === 0 && (
                <p className="px-5 py-5 text-sm text-muted-foreground">
                  No vessels are reporting inside this radius right now.
                </p>
              )}
              {vessels.map((vessel) => (
                <Link
                  key={vessel.id}
                  to="/vessels/$id"
                  params={{ id: vessel.id }}
                  className="block border-b border-border px-5 py-3 last:border-0 hover:bg-muted"
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="truncate text-sm font-medium">
                      {vessel.name ?? `MMSI ${vessel.mmsi}`}
                    </span>
                    <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
                      {vessel.distanceKm.toFixed(1)} km
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {text(vessel.shipType)} · {knots(vessel.speed)} · {text(vessel.navigationStatus)} ·{" "}
                    {relativeTime(vessel.lastUpdated)}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </KmShell>
  );
}
