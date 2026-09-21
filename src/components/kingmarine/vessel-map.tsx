import { useEffect, useRef, useState } from "react";
import type { Port, Vessel, VesselPositionPoint } from "@/lib/ais/types";
import { AIS_COVERAGE } from "@/lib/ais/config";

type MapLibreMap = {
  on: (event: string, layerOrHandler: unknown, handler?: unknown) => void;
  addImage: (id: string, image: ImageData | ImageBitmap, options?: unknown) => void;
  hasImage: (id: string) => boolean;
  addSource: (id: string, source: unknown) => void;
  getSource: (id: string) => { setData: (data: unknown) => void } | undefined;
  addLayer: (layer: unknown) => void;
  getLayer: (id: string) => unknown;
  addControl: (control: unknown, position?: string) => void;
  easeTo: (options: unknown) => void;
  fitBounds: (bounds: unknown, options?: unknown) => void;
  getCanvas: () => HTMLCanvasElement;
  remove: () => void;
  isStyleLoaded: () => boolean;
};

type Props = {
  vessels: Vessel[];
  ports?: Port[];
  selectedMmsi?: string | null;
  onSelect?: (mmsi: string) => void;
  track?: VesselPositionPoint[];
  focus?: { longitude: number; latitude: number; zoom?: number } | null;
  /** Frame the viewport around the vessels actually present, once they load. */
  autoFit?: boolean;
  className?: string;
};


function vesselFeatures(vessels: Vessel[]) {
  return {
    type: "FeatureCollection",
    features: vessels
      .filter((v) => v.latitude != null && v.longitude != null)
      .map((v) => ({
        type: "Feature",
        id: Number(v.mmsi) || undefined,
        properties: {
          mmsi: v.mmsi,
          name: v.name ?? v.mmsi,
          rotation: v.heading ?? v.course ?? 0,
          moving: (v.speed ?? 0) > 0.5 ? 1 : 0,
        },
        geometry: { type: "Point", coordinates: [v.longitude, v.latitude] },
      })),
  };
}

/** Small directional ship marker drawn once and reused by the symbol layer. */
function shipIcon(moving: boolean): ImageData {
  const size = 34;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  ctx.translate(size / 2, size / 2);
  ctx.beginPath();
  ctx.moveTo(0, -12);
  ctx.lineTo(6.5, 10);
  ctx.lineTo(0, 6);
  ctx.lineTo(-6.5, 10);
  ctx.closePath();
  ctx.fillStyle = moving ? "#1f6feb" : "#6b7280";
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = "rgba(255,255,255,0.9)";
  ctx.stroke();
  return ctx.getImageData(0, 0, size, size);
}

export function VesselMap({
  vessels,
  ports = [],
  selectedMmsi,
  onSelect,
  track,
  focus,
  autoFit = false,
  className,
}: Props) {
  const container = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const readyRef = useRef(false);
  const fittedRef = useRef(false);
  const [ready, setReady] = useState(false);
  const selectRef = useRef(onSelect);
  selectRef.current = onSelect;


  useEffect(() => {
    let disposed = false;
    let observer: ResizeObserver | null = null;
    if (!container.current) return;

    (async () => {
      // The bundled maplibre chunk resolves its web worker relative to its own URL,
      // which does not exist in a production bundle. Point it at the worker Vite emits.
      const [maplibregl, workerModule] = await Promise.all([
        import("maplibre-gl"),
        import("maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url"),
        import("maplibre-gl/dist/maplibre-gl.css"),
      ]);
      const workerUrl = (workerModule as { default?: string }).default;
      if (workerUrl) maplibregl.setWorkerUrl(workerUrl);
      if (disposed || !container.current) return;

      const map = new maplibregl.Map({
        container: container.current,
        style: "https://tiles.openfreemap.org/styles/positron",
        center: [AIS_COVERAGE.center.longitude, AIS_COVERAGE.center.latitude],
        zoom: AIS_COVERAGE.zoom,
        attributionControl: { compact: true },
      }) as unknown as MapLibreMap;
      mapRef.current = map;
      map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "bottom-right");
      map.addControl(new maplibregl.ScaleControl({ maxWidth: 90, unit: "metric" }), "bottom-left");

      map.on("load", () => {
        if (disposed) return;
        map.addImage("km-ship", shipIcon(true));
        map.addImage("km-ship-idle", shipIcon(false));

        map.addSource("vessels", {
          type: "geojson",
          data: vesselFeatures(vessels),
          cluster: true,
          clusterRadius: 44,
          clusterMaxZoom: 6,
        });

        map.addLayer({
          id: "vessel-clusters",
          type: "circle",
          source: "vessels",
          filter: ["has", "point_count"],
          paint: {
            "circle-color": "#1f2937",
            "circle-opacity": 0.85,
            "circle-radius": ["step", ["get", "point_count"], 14, 25, 18, 100, 23],
            "circle-stroke-width": 1.5,
            "circle-stroke-color": "#ffffff",
          },
        });
        map.addLayer({
          id: "vessel-cluster-count",
          type: "symbol",
          source: "vessels",
          filter: ["has", "point_count"],
          layout: {
            "text-field": ["get", "point_count_abbreviated"],
            "text-size": 11,
          },
          paint: { "text-color": "#ffffff" },
        });
        map.addLayer({
          id: "vessel-points",
          type: "symbol",
          source: "vessels",
          filter: ["!", ["has", "point_count"]],
          layout: {
            "icon-image": ["case", ["==", ["get", "moving"], 1], "km-ship", "km-ship-idle"],
            "icon-rotate": ["get", "rotation"],
            "icon-rotation-alignment": "map",
            "icon-allow-overlap": true,
            "icon-size": ["interpolate", ["linear"], ["zoom"], 4, 0.55, 9, 0.9],
          },
        });
        map.addLayer({
          id: "vessel-labels",
          type: "symbol",
          source: "vessels",
          minzoom: 9,
          filter: ["!", ["has", "point_count"]],
          layout: {
            "text-field": ["get", "name"],
            "text-size": 10,
            "text-offset": [0, 1.4],
            "text-anchor": "top",
          },
          paint: { "text-color": "#374151", "text-halo-color": "#ffffff", "text-halo-width": 1.2 },
        });

        map.addSource("track", {
          type: "geojson",
          data: { type: "FeatureCollection", features: [] },
        });
        map.addLayer({
          id: "track-line",
          type: "line",
          source: "track",
          paint: { "line-color": "#1f6feb", "line-width": 2, "line-opacity": 0.85 },
        });

        map.addSource("ports", {
          type: "geojson",
          data: { type: "FeatureCollection", features: [] },
        });
        map.addLayer({
          id: "port-points",
          type: "circle",
          source: "ports",
          paint: {
            "circle-radius": 4,
            "circle-color": "#0f172a",
            "circle-stroke-width": 2,
            "circle-stroke-color": "#ffffff",
          },
        });
        map.addLayer({
          id: "port-labels",
          type: "symbol",
          source: "ports",
          layout: {
            "text-field": ["get", "name"],
            "text-size": 10,
            "text-offset": [0, -1.1],
            "text-anchor": "bottom",
          },
          paint: { "text-color": "#0f172a", "text-halo-color": "#ffffff", "text-halo-width": 1.2 },
        });

        readyRef.current = true;
        setReady(true);
        map.getSource("vessels")?.setData(vesselFeatures(vessels));
        map.getSource("ports")?.setData({
          type: "FeatureCollection",
          features: ports.map((p) => ({
            type: "Feature",
            properties: { name: p.name, id: p.id },
            geometry: { type: "Point", coordinates: [p.longitude, p.latitude] },
          })),
        });
      });

      map.on("click", "vessel-points", (event: unknown) => {
        const e = event as { features?: { properties?: Record<string, unknown> }[] };
        const mmsi = e.features?.[0]?.properties?.["mmsi"];
        if (typeof mmsi === "string") selectRef.current?.(mmsi);
      });
      map.on("mouseenter", "vessel-points", () => {
        map.getCanvas().style.cursor = "pointer";
      });
      map.on("mouseleave", "vessel-points", () => {
        map.getCanvas().style.cursor = "";
      });
      // The map is created inside a flex layout; keep the canvas matched to it.
      const resizable = map as unknown as { resize: () => void };
      resizable.resize();
      if (typeof ResizeObserver !== "undefined" && container.current) {
        observer = new ResizeObserver(() => resizable.resize());
        observer.observe(container.current);
      }
    })();

    return () => {
      disposed = true;
      readyRef.current = false;
      observer?.disconnect();
      observer = null;
      mapRef.current?.remove();
      mapRef.current = null;
    };
    // Sources are updated incrementally below; the map is created once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Incremental data updates — the map is never recreated.
  useEffect(() => {
    if (!mapRef.current || !readyRef.current) return;
    mapRef.current.getSource("vessels")?.setData(vesselFeatures(vessels));

    if (!autoFit || fittedRef.current || focus || selectedMmsi) return;
    const points = vessels.filter((v) => v.latitude != null && v.longitude != null);
    if (points.length === 0) return;
    const lons = points.map((v) => v.longitude as number);
    const lats = points.map((v) => v.latitude as number);
    fittedRef.current = true;
    mapRef.current.fitBounds(
      [
        [Math.min(...lons), Math.min(...lats)],
        [Math.max(...lons), Math.max(...lats)],
      ],
      { padding: 64, maxZoom: 8, duration: 700 },
    );
    // Fitting is a one-off framing pass keyed on the vessel data.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vessels, ready]);


  useEffect(() => {
    if (!mapRef.current || !readyRef.current) return;
    mapRef.current.getSource("ports")?.setData({
      type: "FeatureCollection",
      features: ports.map((p) => ({
        type: "Feature",
        properties: { name: p.name, id: p.id },
        geometry: { type: "Point", coordinates: [p.longitude, p.latitude] },
      })),
    });
  }, [ports]);

  useEffect(() => {
    if (!mapRef.current || !readyRef.current) return;
    const points = (track ?? []).map((p) => [p.longitude, p.latitude]);
    mapRef.current.getSource("track")?.setData({
      type: "FeatureCollection",
      features:
        points.length > 1
          ? [{ type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: points } }]
          : [],
    });
  }, [track]);

  useEffect(() => {
    if (!mapRef.current || !focus) return;
    mapRef.current.easeTo({
      center: [focus.longitude, focus.latitude],
      zoom: focus.zoom ?? 10,
      duration: 700,
    });
  }, [focus, ready]);

  useEffect(() => {
    if (!mapRef.current || !readyRef.current || !selectedMmsi) return;
    const vessel = vessels.find((v) => v.mmsi === selectedMmsi);
    if (!vessel?.latitude || !vessel.longitude) return;
    mapRef.current.easeTo({ center: [vessel.longitude, vessel.latitude], duration: 600 });
    // Only recentre when the selection changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedMmsi]);

  return <div ref={container} className={className ?? "h-full w-full"} />;
}
