-- PAYMENTS
create table public.payments (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers(id) on delete cascade,
  invoice_id uuid references public.invoices(id) on delete set null,
  amount numeric(14,2) not null default 0,
  currency text not null default 'NGN',
  method text not null default 'bank_transfer',
  reference text,
  paid_on date not null default current_date,
  note text,
  recorded_by uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

grant select, insert, update, delete on public.payments to authenticated;
grant all on public.payments to service_role;

alter table public.payments enable row level security;

create policy "Finance staff manage payments"
on public.payments for all to authenticated
using (public.has_role(auth.uid(), 'super_admin') or public.has_role(auth.uid(), 'finance'))
with check (public.has_role(auth.uid(), 'super_admin') or public.has_role(auth.uid(), 'finance'));

create policy "Staff view payments"
on public.payments for select to authenticated
using (
  public.has_role(auth.uid(), 'super_admin')
  or public.has_role(auth.uid(), 'finance')
  or public.has_role(auth.uid(), 'customer_service')
  or public.has_role(auth.uid(), 'operations')
);

create trigger update_payments_updated_at
before update on public.payments
for each row execute function public.update_updated_at_column();

create index payments_customer_idx on public.payments(customer_id);
create index payments_invoice_idx on public.payments(invoice_id);

-- PAYMENT REMINDERS
create table public.payment_reminders (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers(id) on delete cascade,
  invoice_id uuid references public.invoices(id) on delete set null,
  channel text not null default 'email',
  to_email text not null,
  subject text not null,
  body text not null,
  status text not null default 'pending',
  scheduled_for timestamptz,
  sent_at timestamptz,
  provider text not null default 'zeptomail',
  provider_message_id text,
  error text,
  created_by uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

grant select, insert, update, delete on public.payment_reminders to authenticated;
grant all on public.payment_reminders to service_role;

alter table public.payment_reminders enable row level security;

create policy "Finance and support manage reminders"
on public.payment_reminders for all to authenticated
using (
  public.has_role(auth.uid(), 'super_admin')
  or public.has_role(auth.uid(), 'finance')
  or public.has_role(auth.uid(), 'customer_service')
)
with check (
  public.has_role(auth.uid(), 'super_admin')
  or public.has_role(auth.uid(), 'finance')
  or public.has_role(auth.uid(), 'customer_service')
);

create policy "Staff view reminders"
on public.payment_reminders for select to authenticated
using (
  public.has_role(auth.uid(), 'super_admin')
  or public.has_role(auth.uid(), 'finance')
  or public.has_role(auth.uid(), 'customer_service')
  or public.has_role(auth.uid(), 'operations')
);

create trigger update_payment_reminders_updated_at
before update on public.payment_reminders
for each row execute function public.update_updated_at_column();

create index payment_reminders_customer_idx on public.payment_reminders(customer_id);

-- AUTOMATIC BALANCE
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
        select sum(p.amount) from public.payments p
        where p.customer_id = c.id
      ), 0)
  where c.id = p_customer_id;
$$;

create or replace function public.sync_customer_balance()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op in ('UPDATE','DELETE') and old.customer_id is not null then
    perform public.recalc_customer_balance(old.customer_id);
  end if;
  if tg_op in ('INSERT','UPDATE') and new.customer_id is not null then
    perform public.recalc_customer_balance(new.customer_id);
  end if;
  return null;
end;
$$;

create trigger sync_balance_on_invoices
after insert or update or delete on public.invoices
for each row execute function public.sync_customer_balance();

create trigger sync_balance_on_payments
after insert or update or delete on public.payments
for each row execute function public.sync_customer_balance();

-- ACCOUNT SUMMARY VIEW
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
  coalesce(p.paid, 0)::numeric(14,2) as paid,
  (coalesce(i.billed, 0) - coalesce(p.paid, 0))::numeric(14,2) as outstanding,
  coalesce(i.overdue_amount, 0)::numeric(14,2) as overdue_amount,
  coalesce(i.open_count, 0) as open_invoice_count,
  i.next_due_date,
  p.last_payment_on,
  r.last_reminder_at
from public.customers c
left join (
  select customer_id,
    sum(case when status <> 'cancelled' then amount else 0 end) as billed,
    sum(case when status in ('sent','overdue') and due_date is not null and due_date < current_date
        then amount else 0 end) as overdue_amount,
    count(*) filter (where status in ('draft','sent','overdue')) as open_count,
    min(case when status in ('draft','sent','overdue') then due_date end) as next_due_date
  from public.invoices group by customer_id
) i on i.customer_id = c.id
left join (
  select customer_id, sum(amount) as paid, max(paid_on) as last_payment_on
  from public.payments group by customer_id
) p on p.customer_id = c.id
left join (
  select customer_id, max(coalesce(sent_at, created_at)) as last_reminder_at
  from public.payment_reminders group by customer_id
) r on r.customer_id = c.id;

grant select on public.customer_account_summary to authenticated;

-- align existing balances with the records
select public.recalc_customer_balance(id) from public.customers;