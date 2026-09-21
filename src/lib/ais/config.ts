/**
 * Centralised AIS coverage + taxonomy configuration for KINGMARINE.
 * Expand COVERAGE_BOX later to widen geographic coverage.
 */

export const AIS_COVERAGE = {
  label: "West Africa / Gulf of Guinea",
  /**
   * AISStream bounding boxes are [[lat, lon], [lat, lon]] pairs.
   * Terrestrial AIS coverage in the Gulf of Guinea is sparse, so the box also
   * takes in the West African seaboard and its Atlantic approaches. Widen here
   * to extend coverage later.
   */
  boundingBoxes: [
    [
      [-20, -30],
      [30, 22],
    ],
  ] as number[][][],
  /** Initial map view. */
  center: { longitude: 3.4, latitude: 5.2 },
  zoom: 5.4,
} as const;

export const AIS_MESSAGE_TYPES = [
  "PositionReport",
  "StandardClassBPositionReport",
  "ShipStaticData",
  "StaticDataReport",
] as const;

/** Seconds the collector stays connected per run. */
export const COLLECT_WINDOW_SECONDS = 25;

/** Minimum minutes between stored history points per vessel. */
export const POSITION_SAMPLE_MINUTES = 5;

export const SHIP_TYPE_CATEGORIES = [
  "Cargo",
  "Container",
  "Tanker",
  "Oil Tanker",
  "Chemical Tanker",
  "LNG",
  "Passenger",
  "Ferry",
  "Fishing",
  "Tug",
  "Pilot",
  "Military",
  "Pleasure",
  "Other",
] as const;

export type ShipTypeCategory = (typeof SHIP_TYPE_CATEGORIES)[number];

export const NAVIGATION_STATUSES: Record<number, string> = {
  0: "Under way using engine",
  1: "At anchor",
  2: "Not under command",
  3: "Restricted manoeuvrability",
  4: "Constrained by draught",
  5: "Moored",
  6: "Aground",
  7: "Engaged in fishing",
  8: "Under way sailing",
  11: "Towing astern",
  12: "Pushing ahead",
  14: "AIS-SART",
  15: "Undefined",
};

/** Maps the raw AIS ship-type code to a simple product category. */
export function shipTypeCategory(code: number | null | undefined): ShipTypeCategory {
  if (code == null || Number.isNaN(code)) return "Other";
  if (code === 30) return "Fishing";
  if (code === 31 || code === 32 || code === 52) return "Tug";
  if (code === 50) return "Pilot";
  if (code === 35) return "Military";
  if (code === 36 || code === 37) return "Pleasure";
  if (code === 60 || (code >= 61 && code <= 69)) return "Passenger";
  if (code === 70 || (code >= 71 && code <= 79)) return "Cargo";
  if (code === 80) return "Tanker";
  if (code >= 81 && code <= 84) return "Oil Tanker";
  if (code === 85) return "Chemical Tanker";
  if (code === 86) return "LNG";
  if (code >= 87 && code <= 89) return "Tanker";
  return "Other";
}

export function navigationStatusLabel(code: number | null | undefined): string | null {
  if (code == null) return null;
  return NAVIGATION_STATUSES[code] ?? null;
}
