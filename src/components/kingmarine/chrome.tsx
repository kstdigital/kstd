import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Anchor, Search, Ship } from "lucide-react";
import { getAisStatus, searchMarine } from "@/lib/kingmarine.functions";
import { relativeTime } from "./format";

const NAV = [
  { to: "/map", label: "Live map" },
  { to: "/vessels", label: "Vessels" },
  { to: "/ports", label: "Ports" },
  { to: "/admin/data", label: "Data status" },
] as const;

export function KmWordmark() {
  return (
    <Link to="/map" className="flex items-baseline gap-[0.1em] text-km-chrome-foreground">
      <span className="text-[1.05rem] font-bold uppercase tracking-[0.22em]">King</span>
      <span className="text-[1.05rem] font-light uppercase tracking-[0.22em]">Marine</span>
    </Link>
  );
}

function GlobalSearch() {
  const navigate = useNavigate();
  const [value, setValue] = useState("");
  const [debounced, setDebounced] = useState("");
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const id = setTimeout(() => setDebounced(value.trim()), 300);
    return () => clearTimeout(id);
  }, [value]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      const typing = target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName);
      if (event.key === "/" && !typing) {
        event.preventDefault();
        inputRef.current?.focus();
      }
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const { data } = useQuery({
    queryKey: ["km-search", debounced],
    queryFn: () => searchMarine({ data: { q: debounced } }),
    enabled: debounced.length >= 2,
    staleTime: 15000,
  });

  const vessels = data?.vessels ?? [];
  const ports = data?.ports ?? [];
  const hasResults = vessels.length > 0 || ports.length > 0;

  return (
    <div className="relative w-full max-w-xl">
      <div className="flex items-center gap-2 border border-white/15 bg-white/5 px-3 py-2">
        <Search className="h-4 w-4 shrink-0 text-white/50" aria-hidden />
        <input
          ref={inputRef}
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder="Search vessel name, MMSI, IMO, callsign or port"
          aria-label="Search vessels and ports"
          className="w-full bg-transparent text-sm text-white outline-none placeholder:text-white/40"
        />
        <kbd className="hidden shrink-0 border border-white/15 px-1.5 py-0.5 text-[0.65rem] text-white/45 sm:block">
          /
        </kbd>
      </div>

      {open && debounced.length >= 2 && (
        <div
          className="absolute left-0 right-0 top-[calc(100%+4px)] z-30 max-h-80 overflow-y-auto border border-border bg-card shadow-sm"
          onMouseLeave={() => setOpen(false)}
        >
          {!hasResults && (
            <p className="px-4 py-3 text-sm text-muted-foreground">No vessels or ports match “{debounced}”.</p>
          )}
          {vessels.length > 0 && (
            <div>
              <p className="border-b border-border px-4 py-2 text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                Vessels
              </p>
              {vessels.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    setValue("");
                    navigate({ to: "/vessels/$id", params: { id: v.id } });
                  }}
                  className="flex w-full items-center gap-3 px-4 py-2.5 text-left hover:bg-muted"
                >
                  <Ship className="h-4 w-4 text-km-accent" aria-hidden />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{v.name ?? v.mmsi}</span>
                    <span className="block text-xs text-muted-foreground">
                      MMSI {v.mmsi}
                      {v.shipType ? ` · ${v.shipType}` : ""}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          )}
          {ports.length > 0 && (
            <div>
              <p className="border-y border-border px-4 py-2 text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                Ports
              </p>
              {ports.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    setValue("");
                    navigate({ to: "/ports/$id", params: { id: p.id } });
                  }}
                  className="flex w-full items-center gap-3 px-4 py-2.5 text-left hover:bg-muted"
                >
                  <Anchor className="h-4 w-4 text-km-accent" aria-hidden />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{p.name}</span>
                    <span className="block text-xs text-muted-foreground">
                      {p.country}
                      {p.locode ? ` · ${p.locode}` : ""}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function useAisStatus() {
  return useQuery({
    queryKey: ["km-ais-status"],
    queryFn: () => getAisStatus(),
    refetchInterval: 20000,
  });
}

export function KmStatusBar() {
  const { data } = useAisStatus();
  const state = data?.connectionState ?? "connecting";
  const label =
    state === "live" ? "LIVE AIS" : state === "connecting" ? "CONNECTING" : "AIS CONNECTION LOST";
  const dotClass =
    state === "live" ? "bg-success" : state === "connecting" ? "bg-warning" : "bg-destructive";

  return (
    <div className="flex flex-wrap items-center gap-x-8 gap-y-1 border-t border-white/10 bg-km-chrome px-4 py-2 text-[0.7rem] uppercase tracking-[0.14em] text-white/60">
      <span className="flex items-center gap-2 text-white/85">
        <span className={`h-2 w-2 rounded-full ${dotClass}`} aria-hidden />
        {label}
      </span>
      <span>
        Vessels tracked <span className="text-white/85">{data?.vesselsTracked ?? 0}</span>
      </span>
      <span className="normal-case tracking-normal">
        Updated <span className="text-white/85">{relativeTime(data?.lastMessageAt)}</span>
      </span>
      <span className="normal-case tracking-normal">
        Coverage <span className="text-white/85">{data?.coverage ?? "West Africa / Gulf of Guinea"}</span>
      </span>
    </div>
  );
}

export function KmTopBar() {
  return (
    <header className="bg-km-chrome">
      <div className="flex flex-wrap items-center gap-4 px-4 py-3">
        <KmWordmark />
        <nav className="order-3 flex w-full items-center gap-5 text-[0.72rem] uppercase tracking-[0.16em] text-white/55 md:order-none md:w-auto">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="transition-colors hover:text-white [&.active]:text-white"
              activeProps={{ className: "text-white" }}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex flex-1 items-center justify-end gap-3 md:flex-none md:basis-[36rem]">
          <GlobalSearch />
        </div>
      </div>
    </header>
  );
}

/** Page shell for every KINGMARINE screen except the full-bleed map. */
export function KmShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-km-surface">
      <KmTopBar />
      <main className="flex-1">{children}</main>
      <KmStatusBar />
    </div>
  );
}
