import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { KmStatusBar, KmTopBar } from "@/components/kingmarine/chrome";
import { VesselMap } from "@/components/kingmarine/vessel-map";
import { VesselPanel } from "@/components/kingmarine/vessel-panel";
import { SHIP_TYPE_CATEGORIES, NAVIGATION_STATUSES } from "@/lib/ais/config";
import { getVesselTrack, listPorts, listVessels } from "@/lib/kingmarine.functions";

export const Route = createFileRoute("/map")({
  head: () => ({
    meta: [
      { title: "KINGMARINE — Live AIS vessel map" },
      {
        name: "description",
        content:
          "Live AIS vessel positions across West Africa and the Gulf of Guinea. Track vessels, inspect voyage data and monitor port activity on one interactive map.",
      },
      { property: "og:title", content: "KINGMARINE — Live AIS vessel map" },
      {
        property: "og:description",
        content: "Real-time AIS vessel tracking for West Africa and the Gulf of Guinea.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MapPage,
});

const selectClass =
  "border border-border bg-card px-3 py-2 text-xs font-medium text-foreground outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-km-accent";

function MapPage() {
  const [shipType, setShipType] = useState("");
  const [navStatus, setNavStatus] = useState("");
  const [selected, setSelected] = useState<string | null>(null);
  const [showTrack, setShowTrack] = useState(false);
  const [focus, setFocus] = useState<{ longitude: number; latitude: number; zoom?: number } | null>(
    null,
  );

  const { data, isLoading } = useQuery({
    queryKey: ["km-vessels", shipType, navStatus],
    queryFn: () =>
      listVessels({
        data: {
          limit: 1000,
          page: 1,
          ...(shipType ? { shipType } : {}),
          ...(navStatus ? { navigationStatus: navStatus } : {}),
        },
      }),
    refetchInterval: 20000,
  });

  const { data: ports } = useQuery({ queryKey: ["km-ports"], queryFn: () => listPorts() });

  const vessels = data?.vessels ?? [];
  const selectedVessel = useMemo(
    () => vessels.find((v) => v.mmsi === selected) ?? null,
    [vessels, selected],
  );

  const { data: track } = useQuery({
    queryKey: ["km-track", selectedVessel?.id, showTrack],
    queryFn: () => getVesselTrack({ data: { id: selectedVessel!.id, hours: 24 } }),
    enabled: Boolean(selectedVessel && showTrack),
  });

  return (
    <div className="flex h-screen flex-col bg-km-surface">
      <KmTopBar />

      <div className="relative flex min-h-0 flex-1 flex-col md:flex-row">
        <div className="relative min-h-0 flex-1">
          <VesselMap
            vessels={vessels}
            ports={ports ?? []}
            selectedMmsi={selected}
            onSelect={(mmsi) => {
              setSelected(mmsi);
              setShowTrack(false);
            }}
            track={showTrack ? (track ?? []) : []}
            focus={focus}
            autoFit
            className="h-full w-full"

          />

          <div className="pointer-events-none absolute left-3 top-3 z-10 flex flex-wrap gap-2">
            <div className="pointer-events-auto flex flex-wrap items-center gap-2 border border-border bg-card/95 p-2">
              <label className="sr-only" htmlFor="km-type">
                Filter by vessel type
              </label>
              <select
                id="km-type"
                className={selectClass}
                value={shipType}
                onChange={(e) => setShipType(e.target.value)}
              >
                <option value="">All vessel types</option>
                {SHIP_TYPE_CATEGORIES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
              <label className="sr-only" htmlFor="km-nav">
                Filter by navigation status
              </label>
              <select
                id="km-nav"
                className={selectClass}
                value={navStatus}
                onChange={(e) => setNavStatus(e.target.value)}
              >
                <option value="">Any navigation status</option>
                {Object.values(NAVIGATION_STATUSES).map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
              <span className="px-1 text-xs text-muted-foreground">
                {isLoading ? "Loading vessels…" : `${vessels.length} shown`}
              </span>
            </div>
          </div>
        </div>

        {selectedVessel && (
          <div className="absolute inset-x-0 bottom-0 z-20 max-h-[62%] border-t border-border bg-card md:static md:z-auto md:max-h-none md:w-[24rem] md:border-t-0">
            <VesselPanel
              vessel={selectedVessel}
              onClose={() => {
                setSelected(null);
                setShowTrack(false);
              }}
              onCenter={() =>
                setFocus({
                  longitude: selectedVessel.longitude!,
                  latitude: selectedVessel.latitude!,
                  zoom: 11,
                })
              }
              onShowTrack={() => setShowTrack((prev) => !prev)}
              trackVisible={showTrack}
            />
          </div>
        )}
      </div>

      <KmStatusBar />
    </div>
  );
}
