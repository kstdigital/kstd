-- Expand store order lifecycle beyond payment confirmation.
ALTER TABLE public.store_orders DROP CONSTRAINT store_orders_status_check;
ALTER TABLE public.store_orders
  ADD CONSTRAINT store_orders_status_check
  CHECK (status = ANY (ARRAY[
    'pending'::text,
    'paid'::text,
    'in_progress'::text,
    'sent_out'::text,
    'delivered'::text,
    'failed'::text,
    'cancelled'::text
  ]));

ALTER TABLE public.store_orders ALTER COLUMN currency SET DEFAULT 'USD';
