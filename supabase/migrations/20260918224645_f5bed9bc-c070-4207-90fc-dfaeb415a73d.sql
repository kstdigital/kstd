-- keep invoice status in step with payments recorded against it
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
  if v_amount is null then return; end if;

  select coalesce(sum(amount), 0), max(paid_on) into v_paid, v_last
  from public.payments where invoice_id = p_invoice_id;

  if v_paid >= v_amount and v_status <> 'cancelled' then
    update public.invoices
      set status = 'paid', paid_at = coalesce(paid_at, (v_last::timestamptz))
      where id = p_invoice_id and status <> 'paid';
  elsif v_status = 'paid' then
    update public.invoices set status = 'sent', paid_at = null where id = p_invoice_id;
  end if;
end;
$$;

revoke all on function public.apply_payment_to_invoice(uuid) from public, anon, authenticated;

create or replace function public.sync_payment_invoice()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op in ('UPDATE','DELETE') and old.invoice_id is not null then
    perform public.apply_payment_to_invoice(old.invoice_id);
  end if;
  if tg_op in ('INSERT','UPDATE') and new.invoice_id is not null then
    perform public.apply_payment_to_invoice(new.invoice_id);
  end if;
  return null;
end;
$$;

revoke all on function public.sync_payment_invoice() from public, anon, authenticated;

create trigger sync_invoice_on_payments
after insert or update or delete on public.payments
for each row execute function public.sync_payment_invoice();

-- balance = billed - received (settled invoices + payments not covered by them)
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
    sum(case when status in ('sent','overdue') and due_date is not null and due_date < current_date
        then amount else 0 end) as overdue_amount,
    count(*) filter (where status in ('draft','sent','overdue')) as open_count,
    min(case when status in ('draft','sent','overdue') then due_date end) as next_due_date
  from public.invoices group by customer_id
) i on i.customer_id = c.id
left join (
  select p.customer_id,
    sum(case when p.invoice_id is null or i.status <> 'paid' then p.amount else 0 end) as unsettled_payments,
    sum(case when i.status in ('sent','overdue') and i.due_date is not null and i.due_date < current_date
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

select public.recalc_customer_balance(id) from public.customers;