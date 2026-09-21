/** Normalised application-level vessel model. The UI only ever uses this shape. */
export type Vessel = {
  id: string;
  mmsi: string;
  imo: string | null;
  name: string | null;
  callsign: string | null;
  shipType: string | null;
  flag: string | null;
  latitude: number | null;
  longitude: number | null;
  speed: number | null;
  course: number | null;
  heading: number | null;
  navigationStatus: string | null;
  destination: string | null;
  eta: string | null;
  draught: number | null;
  length: number | null;
  width: number | null;
  lastUpdated: string | null;
};

export type VesselPositionPoint = {
  latitude: number;
  longitude: number;
  speed: number | null;
  course: number | null;
  recordedAt: string;
};

export type Port = {
  id: string;
  name: string;
  country: string;
  locode: string | null;
  latitude: number;
  longitude: number;
  radiusKm: number;
};

export type AisStatus = {
  provider: string;
  connectionState: "live" | "connecting" | "lost" | "idle" | string;
  coverage: string;
  vesselsTracked: number;
  messagesLastRun: number;
  lastMessageAt: string | null;
  lastConnectedAt: string | null;
  lastError: string | null;
};

type VesselRow = {
  id: string;
  mmsi: string;
  imo: string | null;
  name: string | null;
  callsign: string | null;
  ship_type: string | null;
  flag: string | null;
  latitude: number | null;
  longitude: number | null;
  speed: number | null;
  course: number | null;
  heading: number | null;
  navigation_status: string | null;
  destination: string | null;
  eta: string | null;
  draught: number | null;
  length: number | null;
  width: number | null;
  last_updated: string | null;
};

export function toVessel(row: VesselRow): Vessel {
  return {
    id: row.id,
    mmsi: row.mmsi,
    imo: row.imo,
    name: row.name,
    callsign: row.callsign,
    shipType: row.ship_type,
    flag: row.flag,
    latitude: row.latitude,
    longitude: row.longitude,
    speed: row.speed,
    course: row.course,
    heading: row.heading,
    navigationStatus: row.navigation_status,
    destination: row.destination,
    eta: row.eta,
    draught: row.draught,
    length: row.length,
    width: row.width,
    lastUpdated: row.last_updated,
  };
}

export const VESSEL_COLUMNS =
  "id, mmsi, imo, name, callsign, ship_type, flag, latitude, longitude, speed, course, heading, navigation_status, destination, eta, draught, length, width, last_updated";
