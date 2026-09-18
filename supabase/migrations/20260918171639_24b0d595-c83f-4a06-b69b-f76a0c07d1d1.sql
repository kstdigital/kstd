-- Access grants (missing from the earlier migration)
grant select, insert, update on public.profiles to authenticated;
grant select on public.user_roles to authenticated;
grant select, insert, update, delete on public.customers to authenticated;
grant select, insert, update, delete on public.shipments to authenticated;
grant select, insert, update, delete on public.invoices to authenticated;
grant select, insert, update, delete on public.service_requests to authenticated;
grant select, insert, update, delete on public.onboarding_projects to authenticated;
grant select, insert, update, delete on public.chat_conversations to authenticated;
grant select, insert, update, delete on public.chat_messages to authenticated;
grant all on public.profiles, public.user_roles, public.customers, public.shipments, public.invoices, public.service_requests, public.onboarding_projects, public.chat_conversations, public.chat_messages to service_role;

-- updated_at triggers
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger set_profiles_updated_at before update on public.profiles for each row execute function public.set_updated_at();
create trigger set_customers_updated_at before update on public.customers for each row execute function public.set_updated_at();
create trigger set_shipments_updated_at before update on public.shipments for each row execute function public.set_updated_at();
create trigger set_invoices_updated_at before update on public.invoices for each row execute function public.set_updated_at();
create trigger set_service_requests_updated_at before update on public.service_requests for each row execute function public.set_updated_at();
create trigger set_onboarding_updated_at before update on public.onboarding_projects for each row execute function public.set_updated_at();
create trigger set_chat_conversations_updated_at before update on public.chat_conversations for each row execute function public.set_updated_at();

-- Public tracking lookup (limited columns, no customer info)
create or replace function public.track_shipment(p_tracking text)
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
  last_update timestamptz
)
language sql stable security definer
set search_path = public
as $$
  select s.reference, s.status, s.progress_percent, s.vessel_name, s.origin, s.destination,
         s.cargo_type, s.container_count, s.eta, s.latitude, s.longitude,
         s.last_update::timestamptz
  from public.shipments s
  where lower(s.reference) = lower(p_tracking)
  limit 1
$$;
grant execute on function public.track_shipment(text) to anon, authenticated;

-- One-time bootstrap: first staff account claims Super Admin
create or replace function public.bootstrap_first_admin(p_user_id uuid)
returns boolean
language plpgsql security definer
set search_path = public
as $$
begin
  if not exists (select 1 from public.user_roles) then
    insert into public.user_roles (user_id, role)
    values (p_user_id, 'super_admin')
    on conflict (user_id, role) do nothing;
    return true;
  end if;
  return false;
end;
$$;
revoke execute on function public.bootstrap_first_admin(uuid) from anon;
grant execute on function public.bootstrap_first_admin(uuid) to authenticated;
