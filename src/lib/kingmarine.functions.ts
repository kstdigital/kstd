import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { AIS_COVERAGE } from "@/lib/ais/config";
import { VESSEL_COLUMNS, toVessel } from "@/lib/ais/types";
import type { AisStatus, Port, Vessel, VesselPositionPoint } from "@/lib/ais/types";

/** Public read-only Supabase client (anon key, narrow SELECT policies). */
async function publicClient() {
  const { createClient } = await import("@supabase/supabase-js");
  const url = process.env["SUPABASE_URL"]!;
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"] ?? process.env["SUPABASE_ANON_KEY"]!;
  return createClient(url, key, {
    auth: { persistSession: false },
    global: {
      fetch: (input: RequestInfo | URL, init?: RequestInit) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) {
          headers.delete("Authorization");
        }
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
}

const listSchema = z.object({
  shipType: z.string().trim().max(40).optional(),
  navigationStatus: z.string().trim().max(60).optional(),
  search: z.string().trim().max(60).optional(),
  limit: z.number().int().min(1).max(1000).default(1000),
  page: z.number().int().min(1).max(200).default(1),
});

export const listVessels = createServerFn({ method: "GET" })
  .inputValidator((input: unknown) => listSchema.parse(input ?? {}))
  .handler(async ({ data }): Promise<{ vessels: Vessel[]; total: number }> => {
    const supabase = await publicClient();
    let query = supabase
      .from("vessels")
      .select(VESSEL_COLUMNS, { count: "exact" })
      .not("latitude", "is", null)
      .order("last_updated", { ascending: false });

    if (data.shipType) query = query.eq("ship_type", data.shipType);
    if (data.navigationStatus) query = query.eq("navigation_status", data.navigationStatus);
    if (data.search) {
      const term = data.search.replace(/[%,]/g, " ");
      query = query.or(
        `name.ilike.%${term}%,mmsi.ilike.%${term}%,imo.ilike.%${term}%,callsign.ilike.%${term}%`,
      );
    }

    const from = (data.page - 1) * data.limit;
    const { data: rows, count, error } = await query.range(from, from + data.limit - 1);
    if (error) return { vessels: [], total: 0 };
    return { vessels: (rows ?? []).map((r) => toVessel(r as never)), total: count ?? 0 };
  });

export const getVessel = createServerFn({ method: "GET" })
  .inputValidator((input: unknown) => z.object({ id: z.string().min(1).max(60) }).parse(input))
  .handler(async ({ data }): Promise<Vessel | null> => {
    const supabase = await publicClient();
    const byId = /^[0-9a-f-]{36}$/i.test(data.id);
    const { data: row } = await supabase
      .from("vessels")
      .select(VESSEL_COLUMNS)
      .eq(byId ? "id" : "mmsi", data.id)
      .maybeSingle();
    return row ? toVessel(row as never) : null;
  });

export const getVesselTrack = createServerFn({ method: "GET" })
  .inputValidator((input: unknown) =>
    z.object({ id: z.string().min(1).max(60), hours: z.number().int().min(1).max(168).default(24) }).parse(input),
  )
  .handler(async ({ data }): Promise<VesselPositionPoint[]> => {
    const supabase = await publicClient();
    const since = new Date(Date.now() - data.hours * 3600000).toISOString();
    const { data: rows } = await supabase
      .from("vessel_positions")
      .select("latitude, longitude, speed, course, recorded_at")
      .eq("vessel_id", data.id)
      .gte("recorded_at", since)
      .order("recorded_at", { ascending: true })
      .limit(2000);
    return (rows ?? []).map((r) => ({
      latitude: r.latitude as number,
      longitude: r.longitude as number,
      speed: (r.speed as number | null) ?? null,
      course: (r.course as number | null) ?? null,
      recordedAt: r.recorded_at as string,
    }));
  });

export const listPorts = createServerFn({ method: "GET" }).handler(async (): Promise<Port[]> => {
  const supabase = await publicClient();
  const { data: rows } = await supabase
    .from("ports")
    .select("id, name, country, locode, latitude, longitude, radius_km")
    .order("country", { ascending: true })
    .order("name", { ascending: true });
  return (rows ?? []).map((r) => ({
    id: r.id as string,
    name: r.name as string,
    country: r.country as string,
    locode: (r.locode as string | null) ?? null,
    latitude: r.latitude as number,
    longitude: r.longitude as number,
    radiusKm: r.radius_km as number,
  }));
});

function distanceKm(aLat: number, aLon: number, bLat: number, bLon: number) {
  const r = 6371;
  const dLat = ((bLat - aLat) * Math.PI) / 180;
  const dLon = ((bLon - aLon) * Math.PI) / 180;
  const lat1 = (aLat * Math.PI) / 180;
  const lat2 = (bLat * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return 2 * r * Math.asin(Math.sqrt(h));
}

export const getPortActivity = createServerFn({ method: "GET" })
  .inputValidator((input: unknown) =>
    z.object({ id: z.string().min(1).max(60), radiusKm: z.number().int().min(5).max(200).optional() }).parse(input),
  )
  .handler(async ({ data }): Promise<{ port: Port | null; vessels: (Vessel & { distanceKm: number })[] }> => {
    const supabase = await publicClient();
    const { data: portRow } = await supabase
      .from("ports")
      .select("id, name, country, locode, latitude, longitude, radius_km")
      .eq("id", data.id)
      .maybeSingle();
    if (!portRow) return { port: null, vessels: [] };

    const port: Port = {
      id: portRow.id as string,
      name: portRow.name as string,
      country: portRow.country as string,
      locode: (portRow.locode as string | null) ?? null,
      latitude: portRow.latitude as number,
      longitude: portRow.longitude as number,
      radiusKm: data.radiusKm ?? (portRow.radius_km as number),
    };

    const degLat = port.radiusKm / 111;
    const degLon = port.radiusKm / (111 * Math.max(0.2, Math.cos((port.latitude * Math.PI) / 180)));
    const { data: rows } = await supabase
      .from("vessels")
      .select(VESSEL_COLUMNS)
      .not("latitude", "is", null)
      .gte("latitude", port.latitude - degLat)
      .lte("latitude", port.latitude + degLat)
      .gte("longitude", port.longitude - degLon)
      .lte("longitude", port.longitude + degLon)
      .limit(500);

    const vessels = (rows ?? [])
      .map((r) => {
        const v = toVessel(r as never);
        return { ...v, distanceKm: distanceKm(port.latitude, port.longitude, v.latitude!, v.longitude!) };
      })
      .filter((v) => v.distanceKm <= port.radiusKm)
      .sort((a, b) => a.distanceKm - b.distanceKm);

    return { port, vessels };
  });

export const searchMarine = createServerFn({ method: "GET" })
  .inputValidator((input: unknown) => z.object({ q: z.string().trim().max(60) }).parse(input))
  .handler(async ({ data }): Promise<{ vessels: Vessel[]; ports: Port[] }> => {
    if (data.q.length < 2) return { vessels: [], ports: [] };
    const supabase = await publicClient();
    const term = data.q.replace(/[%,]/g, " ");
    const [vesselRes, portRes] = await Promise.all([
      supabase
        .from("vessels")
        .select(VESSEL_COLUMNS)
        .or(`name.ilike.%${term}%,mmsi.ilike.%${term}%,imo.ilike.%${term}%,callsign.ilike.%${term}%`)
        .limit(8),
      supabase
        .from("ports")
        .select("id, name, country, locode, latitude, longitude, radius_km")
        .or(`name.ilike.%${term}%,country.ilike.%${term}%,locode.ilike.%${term}%`)
        .limit(5),
    ]);
    return {
      vessels: (vesselRes.data ?? []).map((r) => toVessel(r as never)),
      ports: (portRes.data ?? []).map((r) => ({
        id: r.id as string,
        name: r.name as string,
        country: r.country as string,
        locode: (r.locode as string | null) ?? null,
        latitude: r.latitude as number,
        longitude: r.longitude as number,
        radiusKm: r.radius_km as number,
      })),
    };
  });

export const getAisStatus = createServerFn({ method: "GET" }).handler(
  async (): Promise<AisStatus & { positionsStored: number; coverageBox: typeof AIS_COVERAGE.boundingBoxes }> => {
    const supabase = await publicClient();
    const [{ data: row }, { count }] = await Promise.all([
      supabase
        .from("ais_status")
        .select(
          "provider, connection_state, coverage, vessels_tracked, messages_last_run, last_message_at, last_connected_at, last_error",
        )
        .eq("id", "current")
        .maybeSingle(),
      supabase.from("vessel_positions").select("id", { count: "exact", head: true }),
    ]);
    return {
      provider: (row?.provider as string) ?? "unknown",
      connectionState: (row?.connection_state as string) ?? "idle",
      coverage: (row?.coverage as string) ?? AIS_COVERAGE.label,
      vesselsTracked: (row?.vessels_tracked as number) ?? 0,
      messagesLastRun: (row?.messages_last_run as number) ?? 0,
      lastMessageAt: (row?.last_message_at as string | null) ?? null,
      lastConnectedAt: (row?.last_connected_at as string | null) ?? null,
      lastError: (row?.last_error as string | null) ?? null,
      positionsStored: count ?? 0,
      coverageBox: AIS_COVERAGE.boundingBoxes,
    };
  },
);

/** Manual collector trigger for staff on /admin/data. */
export const triggerAisCollection = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: allowed } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "super_admin",
    });
    const { data: ops } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "operations",
    });
    if (!allowed && !ops) throw new Error("Forbidden");
    const { runCollection } = await import("@/lib/ais/collector.server");
    return runCollection();
  });
