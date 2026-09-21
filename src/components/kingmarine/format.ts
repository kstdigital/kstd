export const NA = "Not available";

export function text(value: string | null | undefined): string {
  return value && value.trim().length > 0 ? value : NA;
}

export function knots(value: number | null | undefined): string {
  return value == null ? NA : `${value.toFixed(1)} kn`;
}

export function degrees(value: number | null | undefined): string {
  return value == null ? NA : `${Math.round(value)}°`;
}

export function metres(value: number | null | undefined): string {
  return value == null ? NA : `${value.toFixed(value < 10 ? 1 : 0)} m`;
}

export function coords(lat: number | null | undefined, lon: number | null | undefined): string {
  if (lat == null || lon == null) return NA;
  const ns = lat >= 0 ? "N" : "S";
  const ew = lon >= 0 ? "E" : "W";
  return `${Math.abs(lat).toFixed(4)}° ${ns}, ${Math.abs(lon).toFixed(4)}° ${ew}`;
}

export function relativeTime(iso: string | null | undefined): string {
  if (!iso) return NA;
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return NA;
  const diff = Math.max(0, Date.now() - then);
  const seconds = Math.round(diff / 1000);
  if (seconds < 60) return `${seconds} second${seconds === 1 ? "" : "s"} ago`;
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? "" : "s"} ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 48) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  return `${Math.round(hours / 24)} days ago`;
}

export function absoluteTime(iso: string | null | undefined): string {
  if (!iso) return NA;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return NA;
  return `${date.toISOString().slice(0, 16).replace("T", " ")} UTC`;
}
