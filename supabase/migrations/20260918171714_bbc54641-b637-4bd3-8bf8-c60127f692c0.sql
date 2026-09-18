drop function public.track_shipment(text);

create function public.track_shipment(p_tracking text)
returns table (
  tracking_number text,
  status text,
  progress_percent integer,
  vessel_name text,
  origin text,
  destination text,
  cargo_type text,
  container_count integer,
  eta timestamptz,
  latitude double precision,
  longitude double precision,
  last_update text
)
language sql stable security definer
set search_path = public
as $$
  select s.reference, s.status, s.progress_percent, s.vessel_name, s.origin, s.destination,
         s.cargo_type, s.container_count, s.eta, s.latitude::double precision, s.longitude::double precision,
         s.last_update
  from public.shipments s
  where lower(s.reference) = lower(p_tracking)
  limit 1
$$;
grant execute on function public.track_shipment(text) to anon, authenticated;
