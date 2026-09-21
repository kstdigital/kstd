import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { KmShell } from "@/components/kingmarine/chrome";
import { SHIP_TYPE_CATEGORIES, NAVIGATION_STATUSES } from "@/lib/ais/config";
import { listVessels } from "@/lib/kingmarine.functions";
import { degrees, knots, relativeTime, text } from "@/components/kingmarine/format";

export const Route = createFileRoute("/vessels/")({
  head: () => ({
    meta: [
      { title: "Vessels — KINGMARINE" },
      {
        name: "description",
        content:
          "Browse every vessel currently reporting AIS in the KINGMARINE coverage area, with type, flag, speed, course and destination.",
      },
      { property: "og:title", content: "Vessels — KINGMARINE" },
      {
        property: "og:description",
        content: "Searchable list of vessels reporting AIS across West Africa and the Gulf of Guinea.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: VesselsPage,
});

const PAGE_SIZE = 50;
const controlClass =
  "border border-border bg-card px-3 py-2 text-sm text-foreground outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-km-accent";

type SortKey = "name" | "shipType" | "speed" | "lastUpdated";

function VesselsPage() {
  const [search, setSearch] = useState("");
  const [shipType, setShipType] = useState("");
  const [navStatus, setNavStatus] = useState("");
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<SortKey>("lastUpdated");

  const { data, isLoading } = useQuery({
    queryKey: ["km-vessel-list", search, shipType, navStatus, page],
    queryFn: () =>
      listVessels({
        data: {
          limit: PAGE_SIZE,
          page,
          ...(search.trim().length >= 2 ? { search: search.trim() } : {}),
          ...(shipType ? { shipType } : {}),
          ...(navStatus ? { navigationStatus: navStatus } : {}),
        },
      }),
    refetchInterval: 30000,
  });

  const rows = useMemo(() => {
    const list = [...(data?.vessels ?? [])];
    list.sort((a, b) => {
      if (sort === "speed") return (b.speed ?? -1) - (a.speed ?? -1);
      if (sort === "name") return (a.name ?? a.mmsi).localeCompare(b.name ?? b.mmsi);
      if (sort === "shipType") return (a.shipType ?? "").localeCompare(b.shipType ?? "");
      return (b.lastUpdated ?? "").localeCompare(a.lastUpdated ?? "");
    });
    return list;
  }, [data, sort]);

  const total = data?.total ?? 0;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <KmShell>
      <div className="mx-auto w-full max-w-7xl px-4 py-8 md:px-6">
        <p className="text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-km-accent">
          AIS coverage
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">Vessels</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          {total} vessel{total === 1 ? "" : "s"} currently reporting a position in the coverage area.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search name, MMSI, IMO or callsign"
            aria-label="Search vessels"
            className={`${controlClass} min-w-[16rem] flex-1`}
          />
          <select
            aria-label="Filter by vessel type"
            className={controlClass}
            value={shipType}
            onChange={(e) => {
              setShipType(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All types</option>
            {SHIP_TYPE_CATEGORIES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
          <select
            aria-label="Filter by navigation status"
            className={controlClass}
            value={navStatus}
            onChange={(e) => {
              setNavStatus(e.target.value);
              setPage(1);
            }}
          >
            <option value="">Any status</option>
            {Object.values(NAVIGATION_STATUSES).map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
          <select
            aria-label="Sort vessels"
            className={controlClass}
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
          >
            <option value="lastUpdated">Sort: last update</option>
            <option value="name">Sort: vessel name</option>
            <option value="shipType">Sort: type</option>
            <option value="speed">Sort: speed</option>
          </select>
        </div>

        <div className="mt-6 overflow-x-auto border border-border bg-card">
          <table className="w-full min-w-[54rem] border-collapse text-sm">
            <thead>
              <tr className="border-b border-border text-left text-[0.62rem] uppercase tracking-[0.16em] text-muted-foreground">
                <th className="px-4 py-3 font-semibold">Vessel</th>
                <th className="px-4 py-3 font-semibold">Type</th>
                <th className="px-4 py-3 font-semibold">Flag</th>
                <th className="px-4 py-3 font-semibold">Speed</th>
                <th className="px-4 py-3 font-semibold">Course</th>
                <th className="px-4 py-3 font-semibold">Destination</th>
                <th className="px-4 py-3 font-semibold">Last update</th>
              </tr>
            </thead>
            <tbody>
              {isLoading && (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">
                    Loading vessels…
                  </td>
                </tr>
              )}
              {!isLoading && rows.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">
                    No vessels match these filters.
                  </td>
                </tr>
              )}
              {rows.map((vessel) => (
                <tr key={vessel.id} className="border-b border-border last:border-0 hover:bg-muted/60">
                  <td className="px-4 py-3">
                    <Link
                      to="/vessels/$id"
                      params={{ id: vessel.id }}
                      className="font-medium text-foreground hover:text-km-accent"
                    >
                      {vessel.name ?? `MMSI ${vessel.mmsi}`}
                    </Link>
                    <span className="block text-xs text-muted-foreground">MMSI {vessel.mmsi}</span>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{text(vessel.shipType)}</td>
                  <td className="px-4 py-3 text-muted-foreground">{text(vessel.flag)}</td>
                  <td className="px-4 py-3">{knots(vessel.speed)}</td>
                  <td className="px-4 py-3">{degrees(vessel.course)}</td>
                  <td className="px-4 py-3 text-muted-foreground">{text(vessel.destination)}</td>
                  <td className="px-4 py-3 text-muted-foreground">{relativeTime(vessel.lastUpdated)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-4 flex items-center justify-between text-sm">
          <span className="text-muted-foreground">
            Page {page} of {pages}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="border border-border px-4 py-2 text-[0.68rem] font-semibold uppercase tracking-[0.14em] disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= pages}
              onClick={() => setPage((p) => p + 1)}
              className="border border-border px-4 py-2 text-[0.68rem] font-semibold uppercase tracking-[0.14em] disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </KmShell>
  );
}
