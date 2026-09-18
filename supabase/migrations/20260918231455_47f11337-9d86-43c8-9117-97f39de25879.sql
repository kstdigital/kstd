alter table public.service_requests
  add column if not exists service_type text not null default 'general',
  add column if not exists details jsonb not null default '{}'::jsonb,
  add column if not exists contact_name text,
  add column if not exists contact_email text,
  add column if not exists contact_phone text,
  add column if not exists contact_company text,
  add column if not exists source text not null default 'staff';

create sequence if not exists public.service_request_number_seq as bigint start with 1093;

select setval('public.service_request_number_seq', greatest(1093, coalesce((
  select max((regexp_replace(request_number, '\D', '', 'g'))::bigint)
  from public.service_requests
  where request_number ~ '\d'
), 1092) + 1), false);

alter table public.service_requests
  alter column request_number set default 'REQ-' || nextval('public.service_request_number_seq')::text;

grant usage, select on sequence public.service_request_number_seq to authenticated, service_role;

create index if not exists service_requests_service_type_idx on public.service_requests (service_type);
create index if not exists service_requests_created_at_idx on public.service_requests (created_at desc);