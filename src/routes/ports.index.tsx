import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { KmShell } from "@/components/kingmarine/chrome";
import { listPorts } from "@/lib/kingmarine.functions";
import { text } from "@/components/kingmarine/format";

export const Route = createFileRoute("/ports/")({
  head: () => ({
    meta: [
      { title: "Ports — KINGMARINE" },
      {
        name: "description",
        content:
          "Major West African ports covered by KINGMARINE, with coordinates, UN/LOCODE and live vessel activity around each port.",
      },
      { property: "og:title", content: "Ports — KINGMARINE" },
      {
        property: "og:description",
        content: "West African port directory with live vessel activity from the AIS feed.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PortsPage,
});

function PortsPage() {
  const [query, setQuery] = useState("");
  const { data, isLoading } = useQuery({ queryKey: ["km-ports"], queryFn: () => listPorts() });

  const ports = (data ?? []).filter((port) => {
    const term = query.trim().toLowerCase();
    if (!term) return true;
    return [port.name, port.country, port.locode ?? ""].some((field) =>
      field.toLowerCase().includes(term),
    );
  });

  return (
    <KmShell>
      <div className="mx-auto w-full max-w-7xl px-4 py-8 md:px-6">
        <p className="text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-km-accent">
          Port directory
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">Ports</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Major ports in the current coverage area. Open a port to see the vessels around it right now.
        </p>

        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search port, country or UN/LOCODE"
          aria-label="Search ports"
          className="mt-6 w-full max-w-md border border-border bg-card px-3 py-2 text-sm outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-km-accent"
        />

        {isLoading && <p className="mt-6 text-sm text-muted-foreground">Loading ports…</p>}

        <div className="mt-6 grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
          {ports.map((port) => (
            <Link
              key={port.id}
              to="/ports/$id"
              params={{ id: port.id }}
              className="bg-card p-5 transition-colors hover:bg-muted"
            >
              <h2 className="text-base font-semibold">{port.name}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{port.country}</p>
              <dl className="mt-4 space-y-1 text-xs text-muted-foreground">
                <div className="flex justify-between gap-3">
                  <dt>UN/LOCODE</dt>
                  <dd className="text-foreground">{text(port.locode)}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt>Coordinates</dt>
                  <dd className="text-foreground">
                    {port.latitude.toFixed(3)}, {port.longitude.toFixed(3)}
                  </dd>
                </div>
              </dl>
            </Link>
          ))}
        </div>

        {!isLoading && ports.length === 0 && (
          <p className="mt-6 text-sm text-muted-foreground">No ports match “{query}”.</p>
        )}
      </div>
    </KmShell>
  );
}
