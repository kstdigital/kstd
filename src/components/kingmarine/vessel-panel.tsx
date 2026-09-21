import { Link } from "@tanstack/react-router";
import { Crosshair, X } from "lucide-react";
import type { Vessel } from "@/lib/ais/types";
import { coords, degrees, knots, metres, relativeTime, text } from "./format";

export function KmField({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-b border-border py-2">
      <dt className="text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
        {label}
      </dt>
      <dd className="mt-0.5 text-sm text-foreground">{value}</dd>
    </div>
  );
}

export function VesselFields({ vessel }: { vessel: Vessel }) {
  return (
    <dl className="grid grid-cols-2 gap-x-6">
      <KmField label="Ship type" value={text(vessel.shipType)} />
      <KmField label="Flag" value={text(vessel.flag)} />
      <KmField label="MMSI" value={vessel.mmsi} />
      <KmField label="IMO" value={text(vessel.imo)} />
      <KmField label="Callsign" value={text(vessel.callsign)} />
      <KmField label="Navigation status" value={text(vessel.navigationStatus)} />
      <KmField label="Speed" value={knots(vessel.speed)} />
      <KmField label="Course" value={degrees(vessel.course)} />
      <KmField label="Heading" value={degrees(vessel.heading)} />
      <KmField label="Draught" value={metres(vessel.draught)} />
      <KmField label="Destination" value={text(vessel.destination)} />
      <KmField label="ETA" value={text(vessel.eta)} />
      <div className="col-span-2">
        <KmField label="Position" value={coords(vessel.latitude, vessel.longitude)} />
      </div>
      <div className="col-span-2">
        <KmField label="Last AIS update" value={relativeTime(vessel.lastUpdated)} />
      </div>
    </dl>
  );
}

type Props = {
  vessel: Vessel;
  onClose: () => void;
  onCenter: () => void;
  onShowTrack: () => void;
  trackVisible: boolean;
};

export function VesselPanel({ vessel, onClose, onCenter, onShowTrack, trackVisible }: Props) {
  return (
    <aside className="flex h-full flex-col border-border bg-card md:border-l">
      <div className="flex items-start justify-between gap-3 border-b border-border px-5 py-4">
        <div className="min-w-0">
          <p className="text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-km-accent">
            Selected vessel
          </p>
          <h2 className="mt-1 truncate text-lg font-semibold leading-tight">
            {vessel.name ?? `MMSI ${vessel.mmsi}`}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close vessel panel"
          className="border border-border p-1.5 text-muted-foreground transition-colors hover:text-foreground"
        >
          <X className="h-4 w-4" aria-hidden />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-3">
        <VesselFields vessel={vessel} />
      </div>

      <div className="flex flex-wrap gap-2 border-t border-border px-5 py-4">
        <Link
          to="/vessels/$id"
          params={{ id: vessel.id }}
          className="border border-km-chrome bg-km-chrome px-4 py-2 text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-km-chrome-foreground"
        >
          View vessel
        </Link>
        <button
          type="button"
          onClick={onShowTrack}
          className="border border-border px-4 py-2 text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-foreground hover:bg-muted"
        >
          {trackVisible ? "Hide track" : "View track"}
        </button>
        <button
          type="button"
          onClick={onCenter}
          className="flex items-center gap-2 border border-border px-4 py-2 text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-foreground hover:bg-muted"
        >
          <Crosshair className="h-3.5 w-3.5" aria-hidden />
          Center
        </button>
      </div>
    </aside>
  );
}
