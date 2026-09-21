/**
 * Server-only AIS ingestion. The browser never talks to AISStream: a scheduled
 * collector opens a short-lived WebSocket, normalises the messages and persists
 * current vessel state plus sampled history.
 */
import {
  AIS_COVERAGE,
  AIS_MESSAGE_TYPES,
  COLLECT_WINDOW_SECONDS,
  POSITION_SAMPLE_MINUTES,
  navigationStatusLabel,
  shipTypeCategory,
} from "./config";
import { flagFromMmsi } from "./mid.server";

export type CollectedVessel = {
  mmsi: string;
  imo?: string | null;
  name?: string | null;
  callsign?: string | null;
  ship_type?: string | null;
  flag?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  speed?: number | null;
  course?: number | null;
  heading?: number | null;
  navigation_status?: string | null;
  destination?: string | null;
  eta?: string | null;
  draught?: number | null;
  length?: number | null;
  width?: number | null;
  last_updated: string;
};

export type CollectResult = {
  provider: "aisstream" | "mock";
  messages: number;
  vessels: CollectedVessel[];
  error?: string;
};

export interface AISDataProvider {
  readonly name: "aisstream" | "mock";
  collect(seconds: number): Promise<CollectResult>;
}

function clean(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.replace(/@+/g, "").trim();
  return trimmed.length > 0 ? trimmed : null;
}

function num(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

/** AIS encodes ETA as month/day/hour/minute with no year. */
function etaLabel(eta: unknown): string | null {
  if (!eta || typeof eta !== "object") return null;
  const e = eta as Record<string, unknown>;
  const month = num(e["Month"]);
  const day = num(e["Day"]);
  const hour = num(e["Hour"]);
  const minute = num(e["Minute"]);
  if (!month || !day || month > 12 || day > 31) return null;
  const hh = hour != null && hour < 24 ? String(hour).padStart(2, "0") : "00";
  const mm = minute != null && minute < 60 ? String(minute).padStart(2, "0") : "00";
  return `${String(day).padStart(2, "0")}/${String(month).padStart(2, "0")} ${hh}:${mm} UTC`;
}

function mergeVessel(target: Map<string, CollectedVessel>, patch: CollectedVessel) {
  const existing = target.get(patch.mmsi);
  if (!existing) {
    target.set(patch.mmsi, patch);
    return;
  }
  for (const [key, value] of Object.entries(patch)) {
    if (value !== null && value !== undefined) {
      (existing as Record<string, unknown>)[key] = value;
    }
  }
}

function parseMessage(raw: unknown, into: Map<string, CollectedVessel>): boolean {
  if (!raw || typeof raw !== "object") return false;
  const envelope = raw as Record<string, unknown>;
  const meta = (envelope["MetaData"] ?? {}) as Record<string, unknown>;
  const mmsiValue = meta["MMSI"] ?? meta["MMSI_String"];
  const mmsi = mmsiValue == null ? null : String(mmsiValue).trim();
  if (!mmsi || mmsi.length < 6) return false;

  const timeUtc = clean(meta["time_utc"]);
  const parsedTime = timeUtc ? new Date(timeUtc.replace(" +0000 UTC", "Z").replace(" ", "T")) : null;
  const lastUpdated =
    parsedTime && !Number.isNaN(parsedTime.getTime())
      ? parsedTime.toISOString()
      : new Date().toISOString();

  const body = (envelope["Message"] ?? {}) as Record<string, unknown>;
  const type = envelope["MessageType"];

  if (type === "PositionReport" || type === "StandardClassBPositionReport") {
    const pr = (body[type as string] ?? {}) as Record<string, unknown>;
    const lat = num(pr["Latitude"]) ?? num(meta["latitude"]);
    const lon = num(pr["Longitude"]) ?? num(meta["longitude"]);
    // 0,0 is the AIS "position unavailable" default, not a real fix.
    if (lat == null || lon == null || Math.abs(lat) > 90 || Math.abs(lon) > 180) return false;
    if (Math.abs(lat) < 0.0001 && Math.abs(lon) < 0.0001) return false;
    const headingRaw = num(pr["TrueHeading"]);
    const sog = num(pr["Sog"]);
    const cog = num(pr["Cog"]);
    mergeVessel(into, {
      mmsi,
      name: clean(meta["ShipName"]),
      flag: flagFromMmsi(mmsi),
      latitude: lat,
      longitude: lon,
      speed: sog != null && sog < 102 ? sog : null,
      course: cog != null && cog < 360 ? cog : null,
      heading: headingRaw != null && headingRaw >= 0 && headingRaw <= 359 ? headingRaw : null,
      navigation_status: navigationStatusLabel(num(pr["NavigationalStatus"])),
      last_updated: lastUpdated,
    });
    return true;
  }

  if (type === "ShipStaticData") {
    const sd = (body["ShipStaticData"] ?? {}) as Record<string, unknown>;
    const dim = (sd["Dimension"] ?? {}) as Record<string, unknown>;
    const a = num(dim["A"]) ?? 0;
    const b = num(dim["B"]) ?? 0;
    const c = num(dim["C"]) ?? 0;
    const d = num(dim["D"]) ?? 0;
    const imo = num(sd["ImoNumber"]);
    mergeVessel(into, {
      mmsi,
      imo: imo && imo > 0 ? String(imo) : null,
      name: clean(sd["Name"]) ?? clean(meta["ShipName"]),
      callsign: clean(sd["CallSign"]),
      ship_type: shipTypeCategory(num(sd["Type"])),
      flag: flagFromMmsi(mmsi),
      destination: clean(sd["Destination"]),
      eta: etaLabel(sd["Eta"]),
      draught: num(sd["MaximumStaticDraught"]),
      length: a + b > 0 ? a + b : null,
      width: c + d > 0 ? c + d : null,
      last_updated: lastUpdated,
    });
    return true;
  }

  // Class B vessels send their particulars split across two part reports.
  if (type === "StaticDataReport") {
    const sd = (body["StaticDataReport"] ?? {}) as Record<string, unknown>;
    const partA = (sd["ReportA"] ?? {}) as Record<string, unknown>;
    const partB = (sd["ReportB"] ?? {}) as Record<string, unknown>;
    const dim = (partB["Dimension"] ?? {}) as Record<string, unknown>;
    const a = num(dim["A"]) ?? 0;
    const b = num(dim["B"]) ?? 0;
    const c = num(dim["C"]) ?? 0;
    const d = num(dim["D"]) ?? 0;
    const shipType = num(partB["ShipType"]);
    mergeVessel(into, {
      mmsi,
      name: clean(partA["Name"]) ?? clean(meta["ShipName"]),
      callsign: clean(partB["CallSign"]),
      ...(shipType != null ? { ship_type: shipTypeCategory(shipType) } : {}),
      flag: flagFromMmsi(mmsi),
      length: a + b > 0 ? a + b : null,
      width: c + d > 0 ? c + d : null,
      last_updated: lastUpdated,
    });
    return true;
  }

  return false;
}

class AISStreamProvider implements AISDataProvider {
  readonly name = "aisstream" as const;

  constructor(private readonly apiKey: string) {}

  collect(seconds: number): Promise<CollectResult> {
    const endpoint = "wss://stream.aisstream.io/v0/stream";
    const vessels = new Map<string, CollectedVessel>();

    return new Promise<CollectResult>((resolve) => {
      let messages = 0;
      let settled = false;
      let socket: WebSocket;

      const finish = (error?: string) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        try {
          socket?.close();
        } catch {
          /* socket already closed */
        }
        resolve({
          provider: "aisstream",
          messages,
          vessels: [...vessels.values()],
          ...(error ? { error } : {}),
        });
      };

      const timer = setTimeout(() => finish(), Math.max(5, seconds) * 1000);

      try {
        socket = new WebSocket(endpoint);
      } catch (err) {
        clearTimeout(timer);
        resolve({
          provider: "aisstream",
          messages: 0,
          vessels: [],
          error: err instanceof Error ? err.message : "WebSocket unavailable",
        });
        return;
      }

      socket.addEventListener("open", () => {
        socket.send(
          JSON.stringify({
            APIKey: this.apiKey,
            BoundingBoxes: AIS_COVERAGE.boundingBoxes,
            FilterMessageTypes: [...AIS_MESSAGE_TYPES],
          }),
        );
      });

      socket.addEventListener("message", (event: MessageEvent) => {
        // Frames arrive as text or as binary Blobs depending on runtime.
        // One malformed frame must never end the run.
        void (async () => {
          try {
            const data: unknown = event.data;
            let text: string;
            if (typeof data === "string") text = data;
            else if (data instanceof Blob) text = await data.text();
            else if (data instanceof ArrayBuffer) text = new TextDecoder().decode(data);
            else return;

            const payload: unknown = JSON.parse(text);
            if (payload && typeof payload === "object" && "error" in (payload as object)) {
              finish(String((payload as Record<string, unknown>)["error"]));
              return;
            }
            if (parseMessage(payload, vessels)) messages += 1;
          } catch {
            /* ignore malformed AIS frame */
          }
        })();
      });

      socket.addEventListener("error", () => {
        if (messages === 0) finish("AIS connection error");
        else finish();
      });

      socket.addEventListener("close", () => finish());
    });
  }
}

/** Deterministic simulated feed for development and for when no key is configured. */
class MockAISProvider implements AISDataProvider {
  readonly name = "mock" as const;

  async collect(): Promise<CollectResult> {
    const now = Date.now();
    const types = ["Cargo", "Container", "Tanker", "Oil Tanker", "Tug", "Fishing", "Passenger"];
    const destinations = ["NGAPP", "NGTIN", "GHTEM", "TGLFW", "BJCOO", "CIABJ", "NGONN"];
    const vessels: CollectedVessel[] = [];

    for (let i = 0; i < 90; i += 1) {
      const phase = (now / 900000 + i * 0.37) % (Math.PI * 2);
      const lat = 4 + ((i * 7) % 90) / 12 - 1.5 + Math.sin(phase) * 0.4;
      const lon = -3 + ((i * 11) % 110) / 9 + Math.cos(phase) * 0.4;
      const course = (i * 37 + (now / 600000) * 5) % 360;
      vessels.push({
        mmsi: String(657100000 + i * 137),
        imo: i % 3 === 0 ? String(9100000 + i * 91) : null,
        name: `SIMULATED VESSEL ${String(i + 1).padStart(2, "0")}`,
        callsign: `5N${String(1000 + i)}`,
        ship_type: types[i % types.length] ?? "Other",
        flag: flagFromMmsi(String(657100000 + i * 137)),
        latitude: Number(lat.toFixed(4)),
        longitude: Number(lon.toFixed(4)),
        speed: Number((2 + ((i * 3) % 14)).toFixed(1)),
        course: Number(course.toFixed(1)),
        heading: Math.round(course),
        navigation_status: i % 7 === 0 ? "At anchor" : "Under way using engine",
        destination: destinations[i % destinations.length] ?? null,
        eta: null,
        draught: Number((4 + (i % 9)).toFixed(1)),
        length: 90 + (i % 12) * 18,
        width: 14 + (i % 5) * 4,
        last_updated: new Date(now).toISOString(),
      });
    }

    return { provider: "mock", messages: vessels.length, vessels };
  }
}

export function getAisProvider(): AISDataProvider {
  const key = process.env["AISSTREAM_API_KEY"];
  const mode = process.env["AIS_MODE"];
  if (mode === "MOCK" || !key) return new MockAISProvider();
  return new AISStreamProvider(key);
}

/** Runs one collection window and persists the result. */
export async function runCollection(): Promise<{
  provider: string;
  messages: number;
  vessels: number;
  positionsStored: number;
  error?: string;
}> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const provider = getAisProvider();

  await supabaseAdmin
    .from("ais_status")
    .update({ connection_state: "connecting", updated_at: new Date().toISOString() })
    .eq("id", "current");

  const result = await provider.collect(COLLECT_WINDOW_SECONDS);
  const positioned = result.vessels.filter((v) => v.latitude != null && v.longitude != null);

  if (result.vessels.length > 0) {
    // Position reports carry no particulars, so merge each update over whatever
    // the vessel already has. Without this, identity details (type, destination,
    // callsign, IMO…) are wiped by the next position-only message.
    const mmsiList = result.vessels.map((v) => v.mmsi);
    const existingByMmsi = new Map<string, Record<string, unknown>>();
    for (let i = 0; i < mmsiList.length; i += 300) {
      const { data } = await supabaseAdmin
        .from("vessels")
        .select(
          "mmsi, imo, name, callsign, ship_type, flag, latitude, longitude, speed, course, heading, navigation_status, destination, eta, draught, length, width",
        )
        .in("mmsi", mmsiList.slice(i, i + 300));
      for (const row of data ?? []) {
        existingByMmsi.set(String((row as { mmsi: string }).mmsi), row as Record<string, unknown>);
      }
    }

    const fields = [
      "imo",
      "name",
      "callsign",
      "ship_type",
      "flag",
      "latitude",
      "longitude",
      "speed",
      "course",
      "heading",
      "navigation_status",
      "destination",
      "eta",
      "draught",
      "length",
      "width",
    ] as const;

    const merged = result.vessels.map((vessel) => {
      const prior = existingByMmsi.get(vessel.mmsi) ?? {};
      const row: Record<string, unknown> = {
        mmsi: vessel.mmsi,
        last_updated: vessel.last_updated,
      };
      for (const field of fields) {
        const incoming = (vessel as Record<string, unknown>)[field];
        row[field] = incoming ?? prior[field] ?? null;
      }
      return row as CollectedVessel;
    });

    // Upsert in chunks so one oversized request cannot fail the whole run.
    for (let i = 0; i < merged.length; i += 200) {
      const chunk = merged.slice(i, i + 200);
      const { error } = await supabaseAdmin
        .from("vessels")
        .upsert(chunk, { onConflict: "mmsi" });
      if (error) console.error("vessel upsert failed", error.message);
    }
  }


  let positionsStored = 0;
  if (positioned.length > 0) {
    const mmsis = positioned.map((v) => v.mmsi);
    const rows: {
      id: string;
      mmsi: string;
    }[] = [];
    for (let i = 0; i < mmsis.length; i += 300) {
      const { data } = await supabaseAdmin
        .from("vessels")
        .select("id, mmsi")
        .in("mmsi", mmsis.slice(i, i + 300));
      if (data) rows.push(...data);
    }
    const idByMmsi = new Map(rows.map((r) => [r.mmsi, r.id]));

    const cutoff = new Date(Date.now() - POSITION_SAMPLE_MINUTES * 60000).toISOString();
    const recent = new Set<string>();
    const ids = [...idByMmsi.values()];
    for (let i = 0; i < ids.length; i += 300) {
      const { data } = await supabaseAdmin
        .from("vessel_positions")
        .select("vessel_id")
        .in("vessel_id", ids.slice(i, i + 300))
        .gte("recorded_at", cutoff);
      for (const row of data ?? []) recent.add(row.vessel_id);
    }

    const inserts = positioned
      .filter((v) => {
        const id = idByMmsi.get(v.mmsi);
        return id && !recent.has(id);
      })
      .map((v) => ({
        vessel_id: idByMmsi.get(v.mmsi)!,
        mmsi: v.mmsi,
        latitude: v.latitude!,
        longitude: v.longitude!,
        speed: v.speed ?? null,
        course: v.course ?? null,
        heading: v.heading ?? null,
        recorded_at: v.last_updated,
      }));

    for (let i = 0; i < inserts.length; i += 300) {
      const { error } = await supabaseAdmin
        .from("vessel_positions")
        .insert(inserts.slice(i, i + 300));
      if (error) console.error("position insert failed", error.message);
      else positionsStored += Math.min(300, inserts.length - i);
    }
  }

  const { count } = await supabaseAdmin
    .from("vessels")
    .select("id", { count: "exact", head: true })
    .not("latitude", "is", null);

  const live = result.messages > 0;
  await supabaseAdmin
    .from("ais_status")
    .update({
      provider: result.provider,
      connection_state: live ? "live" : "lost",
      vessels_tracked: count ?? 0,
      messages_last_run: result.messages,
      ...(live ? { last_message_at: new Date().toISOString() } : {}),
      ...(live ? { last_connected_at: new Date().toISOString() } : {}),
      last_error: result.error ?? null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", "current");

  return {
    provider: result.provider,
    messages: result.messages,
    vessels: result.vessels.length,
    positionsStored,
    ...(result.error ? { error: result.error } : {}),
  };
}
