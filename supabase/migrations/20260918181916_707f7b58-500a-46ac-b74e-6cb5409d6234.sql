create type public.app_role as enum ('super_admin', 'operations', 'finance', 'customer_service', 'content_manager');

create table public.profiles (
  id uuid primary key,
  full_name text not null default '',
  job_title text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, insert, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  role public.app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = _user_id and role = _role
  )
$$;

revoke execute on function public.has_role(uuid, public.app_role) from anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated;

create table public.customers (
  id uuid primary key default gen_random_uuid(),
  company_name text not null,
  contact_name text not null,
  email text,
  phone text,
  country text,
  account_status text not null default 'active',
  balance numeric(14,2) not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, insert, update, delete on public.customers to authenticated;
grant all on public.customers to service_role;
alter table public.customers enable row level security;

create table public.shipments (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  customer_id uuid references public.customers(id) on delete set null,
  origin text not null,
  destination text not null,
  vessel_name text,
  cargo_type text,
  container_count integer not null default 1,
  progress_percent integer not null default 0,
  status text not null default 'booking',
  eta timestamptz,
  latitude numeric(9,6),
  longitude numeric(9,6),
  last_update text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, insert, update, delete on public.shipments to authenticated;
grant all on public.shipments to service_role;
alter table public.shipments enable row level security;

create table public.invoices (
  id uuid primary key default gen_random_uuid(),
  invoice_number text not null unique,
  customer_id uuid references public.customers(id) on delete set null,
  amount numeric(14,2) not null default 0,
  currency text not null default 'NGN',
  status text not null default 'draft',
  due_date date,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, insert, update, delete on public.invoices to authenticated;
grant all on public.invoices to service_role;
alter table public.invoices enable row level security;

create table public.service_requests (
  id uuid primary key default gen_random_uuid(),
  request_number text not null unique,
  customer_id uuid references public.customers(id) on delete set null,
  subject text not null,
  description text,
  priority text not null default 'normal',
  status text not null default 'open',
  assigned_to uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, insert, update, delete on public.service_requests to authenticated;
grant all on public.service_requests to service_role;
alter table public.service_requests enable row level security;

create table public.onboarding_projects (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references public.customers(id) on delete cascade,
  current_stage text not null default 'intake',
  progress_percent integer not null default 0,
  owner_name text,
  next_action text,
  target_launch_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, insert, update, delete on public.onboarding_projects to authenticated;
grant all on public.onboarding_projects to service_role;
alter table public.onboarding_projects enable row level security;

create table public.chat_conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  title text not null default 'New support conversation',
  customer_id uuid references public.customers(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, insert, update, delete on public.chat_conversations to authenticated;
grant all on public.chat_conversations to service_role;
alter table public.chat_conversations enable row level security;

create table public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.chat_conversations(id) on delete cascade,
  user_id uuid not null,
  role text not null,
  content text not null,
  created_at timestamptz not null default now()
);
grant select, insert, update, delete on public.chat_messages to authenticated;
grant all on public.chat_messages to service_role;
alter table public.chat_messages enable row level security;

create or replace function public.update_updated_at_column()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

grant execute on function public.update_updated_at_column() to authenticated, service_role;

create trigger update_profiles_updated_at before update on public.profiles for each row execute function public.update_updated_at_column();
create trigger update_customers_updated_at before update on public.customers for each row execute function public.update_updated_at_column();
create trigger update_shipments_updated_at before update on public.shipments for each row execute function public.update_updated_at_column();
create trigger update_invoices_updated_at before update on public.invoices for each row execute function public.update_updated_at_column();
create trigger update_service_requests_updated_at before update on public.service_requests for each row execute function public.update_updated_at_column();
create trigger update_onboarding_projects_updated_at before update on public.onboarding_projects for each row execute function public.update_updated_at_column();
create trigger update_chat_conversations_updated_at before update on public.chat_conversations for each row execute function public.update_updated_at_column();

create policy "Users can view their own profile" on public.profiles for select to authenticated using (id = auth.uid() or public.has_role(auth.uid(), 'super_admin'));
create policy "Users can create their own profile" on public.profiles for insert to authenticated with check (id = auth.uid());
create policy "Users can update their own profile" on public.profiles for update to authenticated using (id = auth.uid() or public.has_role(auth.uid(), 'super_admin')) with check (id = auth.uid() or public.has_role(auth.uid(), 'super_admin'));

create policy "Users can view their assigned roles" on public.user_roles for select to authenticated using (user_id = auth.uid() or public.has_role(auth.uid(), 'super_admin'));
create policy "Super admins manage roles" on public.user_roles for all to authenticated using (public.has_role(auth.uid(), 'super_admin')) with check (public.has_role(auth.uid(), 'super_admin'));

create policy "Operations and support staff view customers" on public.customers for select to authenticated using (public.has_role(auth.uid(), 'super_admin') or public.has_role(auth.uid(), 'operations') or public.has_role(auth.uid(), 'customer_service') or public.has_role(auth.uid(), 'finance'));
create policy "Operations and support staff manage customers" on public.customers for all to authenticated using (public.has_role(auth.uid(), 'super_admin') or public.has_role(auth.uid(), 'operations') or public.has_role(auth.uid(), 'customer_service')) with check (public.has_role(auth.uid(), 'super_admin') or public.has_role(auth.uid(), 'operations') or public.has_role(auth.uid(), 'customer_service'));

create policy "Operations staff view shipments" on public.shipments for select to authenticated using (public.has_role(auth.uid(), 'super_admin') or public.has_role(auth.uid(), 'operations') or public.has_role(auth.uid(), 'customer_service'));
create policy "Operations staff manage shipments" on public.shipments for all to authenticated using (public.has_role(auth.uid(), 'super_admin') or public.has_role(auth.uid(), 'operations')) with check (public.has_role(auth.uid(), 'super_admin') or public.has_role(auth.uid(), 'operations'));

create policy "Finance staff view invoices" on public.invoices for select to authenticated using (public.has_role(auth.uid(), 'super_admin') or public.has_role(auth.uid(), 'finance') or public.has_role(auth.uid(), 'customer_service'));
create policy "Finance staff manage invoices" on public.invoices for all to authenticated using (public.has_role(auth.uid(), 'super_admin') or public.has_role(auth.uid(), 'finance')) with check (public.has_role(auth.uid(), 'super_admin') or public.has_role(auth.uid(), 'finance'));

create policy "Support staff view requests" on public.service_requests for select to authenticated using (public.has_role(auth.uid(), 'super_admin') or public.has_role(auth.uid(), 'operations') or public.has_role(auth.uid(), 'customer_service'));
create policy "Support staff manage requests" on public.service_requests for all to authenticated using (public.has_role(auth.uid(), 'super_admin') or public.has_role(auth.uid(), 'operations') or public.has_role(auth.uid(), 'customer_service')) with check (public.has_role(auth.uid(), 'super_admin') or public.has_role(auth.uid(), 'operations') or public.has_role(auth.uid(), 'customer_service'));

create policy "Operations and support view onboarding" on public.onboarding_projects for select to authenticated using (public.has_role(auth.uid(), 'super_admin') or public.has_role(auth.uid(), 'operations') or public.has_role(auth.uid(), 'customer_service'));
create policy "Operations and support manage onboarding" on public.onboarding_projects for all to authenticated using (public.has_role(auth.uid(), 'super_admin') or public.has_role(auth.uid(), 'operations') or public.has_role(auth.uid(), 'customer_service')) with check (public.has_role(auth.uid(), 'super_admin') or public.has_role(auth.uid(), 'operations') or public.has_role(auth.uid(), 'customer_service'));

create policy "Users view own conversations and staff view support conversations" on public.chat_conversations for select to authenticated using (user_id = auth.uid() or public.has_role(auth.uid(), 'super_admin') or public.has_role(auth.uid(), 'customer_service'));
create policy "Users create own conversations" on public.chat_conversations for insert to authenticated with check (user_id = auth.uid());
create policy "Users update own conversations and staff manage support" on public.chat_conversations for update to authenticated using (user_id = auth.uid() or public.has_role(auth.uid(), 'super_admin') or public.has_role(auth.uid(), 'customer_service')) with check (user_id = auth.uid() or public.has_role(auth.uid(), 'super_admin') or public.has_role(auth.uid(), 'customer_service'));
create policy "Users delete own conversations" on public.chat_conversations for delete to authenticated using (user_id = auth.uid() or public.has_role(auth.uid(), 'super_admin'));

create policy "Users view their conversation messages" on public.chat_messages for select to authenticated using (user_id = auth.uid() or public.has_role(auth.uid(), 'super_admin') or public.has_role(auth.uid(), 'customer_service'));
create policy "Users add their conversation messages" on public.chat_messages for insert to authenticated with check (user_id = auth.uid());
create policy "Users manage their own conversation messages" on public.chat_messages for update to authenticated using (user_id = auth.uid() or public.has_role(auth.uid(), 'super_admin') or public.has_role(auth.uid(), 'customer_service')) with check (user_id = auth.uid() or public.has_role(auth.uid(), 'super_admin') or public.has_role(auth.uid(), 'customer_service'));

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

insert into public.customers (company_name, contact_name, email, phone, country, account_status, balance) values
('Meridian Freight Co.', 'Amina Okafor', 'amina@meridianfreight.example', '+234 803 440 1180', 'Nigeria', 'active', 1900000),
('Northgate Logistics', 'Jon Bell', 'jon@northgate.example', '+44 20 7946 0831', 'United Kingdom', 'active', 1200000),
('Aster & Vale Imports', 'Lina Mensah', 'lina@astervale.example', '+233 24 555 0184', 'Ghana', 'review', 840000),
('Harborline Traders', 'Musa Bello', 'musa@harborline.example', '+234 809 112 0041', 'Nigeria', 'onboarding', 0);

insert into public.shipments (reference, customer_id, origin, destination, vessel_name, cargo_type, container_count, progress_percent, status, eta, latitude, longitude, last_update)
select 'MS-4471', id, 'Rotterdam', 'Singapore', 'MV Meridian Star', 'Electronics', 24, 68, 'in_transit', now() + interval '8 days', 14.200000, 101.600000, 'Crossed Malacca Strait'
from public.customers where company_name = 'Meridian Freight Co.';
insert into public.shipments (reference, customer_id, origin, destination, vessel_name, cargo_type, container_count, progress_percent, status, eta, latitude, longitude, last_update)
select 'MS-4468', id, 'Hamburg', 'Port Klang', 'MV Halcyon', 'Refrigerated food', 12, 41, 'delayed', now() + interval '11 days', 6.200000, 3.400000, 'Weather delay · 6 hours'
from public.customers where company_name = 'Northgate Logistics';
insert into public.shipments (reference, customer_id, origin, destination, vessel_name, cargo_type, container_count, progress_percent, status, eta, latitude, longitude, last_update)
select 'MS-4460', id, 'Antwerp', 'Colombo', 'MV Seafarer', 'Industrial equipment', 8, 18, 'loading', now() + interval '18 days', 51.220000, 4.400000, 'Loading at berth 4'
from public.customers where company_name = 'Aster & Vale Imports';

insert into public.invoices (invoice_number, customer_id, amount, currency, status, due_date)
select 'INV-2049', id, 412900, 'NGN', 'paid', current_date - 4
from public.customers where company_name = 'Meridian Freight Co.';
insert into public.invoices (invoice_number, customer_id, amount, currency, status, due_date)
select 'INV-2050', id, 288450, 'NGN', 'sent', current_date + 6
from public.customers where company_name = 'Northgate Logistics';
insert into public.invoices (invoice_number, customer_id, amount, currency, status, due_date)
select 'INV-2051', id, 196200, 'NGN', 'overdue', current_date - 9
from public.customers where company_name = 'Aster & Vale Imports';

insert into public.service_requests (request_number, customer_id, subject, description, priority, status)
select 'REQ-1092', id, 'Update consignee details', 'Please update the consignee information before customs submission.', 'high', 'open'
from public.customers where company_name = 'Northgate Logistics';
insert into public.service_requests (request_number, customer_id, subject, description, priority, status)
select 'REQ-1088', id, 'Request shipment quote', 'Quote request for a new 40ft electronics lane.', 'normal', 'in_progress'
from public.customers where company_name = 'Harborline Traders';

insert into public.onboarding_projects (customer_id, current_stage, progress_percent, owner_name, next_action, target_launch_date)
select id, 'documentation', 78, 'Amara K.', 'Review insurance certificate', current_date + 8
from public.customers where company_name = 'Harborline Traders';
insert into public.onboarding_projects (customer_id, current_stage, progress_percent, owner_name, next_action, target_launch_date)
select id, 'contract_review', 45, 'David A.', 'Send revised service agreement', current_date + 15
from public.customers where company_name = 'Aster & Vale Imports';