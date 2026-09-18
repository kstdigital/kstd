alter table public.invoices
  add column if not exists shipment_id uuid references public.shipments(id) on delete set null,
  add column if not exists issued_on date not null default current_date,
  add column if not exists notes text;

create table if not exists public.invoice_items (
  id uuid primary key default gen_random_uuid(),
  invoice_id uuid not null references public.invoices(id) on delete cascade,
  description text not null,
  quantity numeric(12,2) not null default 1,
  unit_price numeric(14,2) not null default 0,
  amount numeric(14,2) generated always as (round(quantity * unit_price, 2)) stored,
  position integer not null default 0,
  created_at timestamptz not null default now()
);

grant select, insert, update, delete on public.invoice_items to authenticated;
grant all on public.invoice_items to service_role;

alter table public.invoice_items enable row level security;

create policy "Finance staff manage invoice items"
  on public.invoice_items for all to authenticated
  using (has_role(auth.uid(), 'super_admin') or has_role(auth.uid(), 'finance'))
  with check (has_role(auth.uid(), 'super_admin') or has_role(auth.uid(), 'finance'));

create policy "Staff view invoice items"
  on public.invoice_items for select to authenticated
  using (
    has_role(auth.uid(), 'super_admin')
    or has_role(auth.uid(), 'finance')
    or has_role(auth.uid(), 'customer_service')
    or has_role(auth.uid(), 'operations')
  );

create index if not exists invoice_items_invoice_id_idx on public.invoice_items(invoice_id);

-- invoice total follows its line items
create or replace function public.recalc_invoice_total(p_invoice_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_count integer;
  v_total numeric;
begin
  select count(*), coalesce(sum(amount), 0) into v_count, v_total
  from public.invoice_items where invoice_id = p_invoice_id;

  if v_count > 0 then
    update public.invoices set amount = v_total where id = p_invoice_id;
  end if;

  perform public.apply_payment_to_invoice(p_invoice_id);
end;
$$;

revoke all on function public.recalc_invoice_total(uuid) from public, anon, authenticated;

create or replace function public.sync_invoice_total()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op in ('UPDATE','DELETE') then
    perform public.recalc_invoice_total(old.invoice_id);
  end if;
  if tg_op in ('INSERT','UPDATE') then
    perform public.recalc_invoice_total(new.invoice_id);
  end if;
  return null;
end;
$$;

revoke all on function public.sync_invoice_total() from public, anon, authenticated;

drop trigger if exists sync_total_on_invoice_items on public.invoice_items;
create trigger sync_total_on_invoice_items
after insert or update or delete on public.invoice_items
for each row execute function public.sync_invoice_total();

-- payment-driven status now includes partially_paid
create or replace function public.apply_payment_to_invoice(p_invoice_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_amount numeric;
  v_paid numeric;
  v_status text;
  v_last date;
begin
  select amount, status into v_amount, v_status from public.invoices where id = p_invoice_id;
  if v_amount is null or v_status = 'cancelled' then return; end if;

  select coalesce(sum(amount), 0), max(paid_on) into v_paid, v_last
  from public.payments where invoice_id = p_invoice_id;

  if v_paid >= v_amount and v_amount > 0 then
    update public.invoices
      set status = 'paid', paid_at = coalesce(paid_at, v_last::timestamptz)
      where id = p_invoice_id and status <> 'paid';
  elsif v_paid > 0 then
    update public.invoices set status = 'partially_paid', paid_at = null
      where id = p_invoice_id and status <> 'partially_paid';
  elsif v_status in ('paid', 'partially_paid') then
    update public.invoices set status = 'sent', paid_at = null where id = p_invoice_id;
  end if;
end;
$$;

revoke all on function public.apply_payment_to_invoice(uuid) from public, anon, authenticated;

create or replace function public.recalc_customer_balance(p_customer_id uuid)
returns void
language sql
security definer
set search_path = public
as $$
  update public.customers c
  set balance = coalesce((
        select sum(i.amount) from public.invoices i
        where i.customer_id = c.id and i.status <> 'cancelled'
      ), 0)
      - coalesce((
        select sum(i.amount) from public.invoices i
        where i.customer_id = c.id and i.status = 'paid'
      ), 0)
      - coalesce((
        select sum(p.amount) from public.payments p
        left join public.invoices i on i.id = p.invoice_id
        where p.customer_id = c.id and (p.invoice_id is null or i.status <> 'paid')
      ), 0)
  where c.id = p_customer_id;
$$;

revoke all on function public.recalc_customer_balance(uuid) from public, anon, authenticated;

drop view if exists public.customer_account_summary;

create view public.customer_account_summary
with (security_invoker = on) as
select
  c.id as customer_id,
  c.company_name,
  c.contact_name,
  c.email,
  c.phone,
  c.country,
  c.account_status,
  coalesce(i.billed, 0)::numeric(14,2) as billed,
  (coalesce(i.settled, 0) + coalesce(p.unsettled_payments, 0))::numeric(14,2) as paid,
  (coalesce(i.billed, 0) - coalesce(i.settled, 0) - coalesce(p.unsettled_payments, 0))::numeric(14,2) as outstanding,
  greatest(coalesce(i.overdue_amount, 0) - coalesce(p.overdue_part_payments, 0), 0)::numeric(14,2) as overdue_amount,
  coalesce(i.open_count, 0) as open_invoice_count,
  i.next_due_date,
  p.last_payment_on,
  r.last_reminder_at
from public.customers c
left join (
  select customer_id,
    sum(case when status <> 'cancelled' then amount else 0 end) as billed,
    sum(case when status = 'paid' then amount else 0 end) as settled,
    sum(case when status in ('sent','overdue','partially_paid') and due_date is not null and due_date < current_date
        then amount else 0 end) as overdue_amount,
    count(*) filter (where status in ('draft','sent','overdue','partially_paid')) as open_count,
    min(case when status in ('draft','sent','overdue','partially_paid') then due_date end) as next_due_date
  from public.invoices group by customer_id
) i on i.customer_id = c.id
left join (
  select p.customer_id,
    sum(case when p.invoice_id is null or i.status <> 'paid' then p.amount else 0 end) as unsettled_payments,
    sum(case when i.status in ('sent','overdue','partially_paid') and i.due_date is not null and i.due_date < current_date
        then p.amount else 0 end) as overdue_part_payments,
    max(p.paid_on) as last_payment_on
  from public.payments p
  left join public.invoices i on i.id = p.invoice_id
  group by p.customer_id
) p on p.customer_id = c.id
left join (
  select customer_id, max(coalesce(sent_at, created_at)) as last_reminder_at
  from public.payment_reminders group by customer_id
) r on r.customer_id = c.id;

grant select on public.customer_account_summary to authenticated;