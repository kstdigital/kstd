create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean
language sql stable security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = _user_id and role = _role
  )
$$;

create or replace function public.update_updated_at_column()
returns trigger language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function public.set_updated_at()
returns trigger language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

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

revoke execute on function public.has_role(uuid, public.app_role) from anon;
revoke execute on function public.bootstrap_first_admin(uuid) from anon;