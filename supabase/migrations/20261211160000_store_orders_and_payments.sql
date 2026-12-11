-- Payment gateway settings (Flutterwave + Bachs). Server-only: no client access; only the service role (server functions) reads the keys.
CREATE TABLE public.payment_settings (
  id text PRIMARY KEY DEFAULT 'current' CHECK (id = 'current'),
  checkout_enabled boolean NOT NULL DEFAULT false,
  active_gateway text NOT NULL DEFAULT 'flutterwave' CHECK (active_gateway IN ('flutterwave', 'bachs')),
  auto_failover boolean NOT NULL DEFAULT true,
  flutterwave_secret_key text,
  flutterwave_secret_hash text,
  bachs_api_key text,
  bachs_webhook_secret text,
  updated_by uuid,
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.payment_settings ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.payment_settings FROM anon, authenticated;
GRANT ALL ON public.payment_settings TO service_role;
INSERT INTO public.payment_settings (id) VALUES ('current') ON CONFLICT DO NOTHING;

-- Customer orders. Written only by server functions; staff with store/finance roles can read.
CREATE TABLE public.store_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number text NOT NULL UNIQUE,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'failed', 'cancelled')),
  customer_name text NOT NULL,
  customer_email text NOT NULL,
  customer_phone text,
  delivery_address text,
  notes text,
  currency text NOT NULL DEFAULT 'NGN',
  total numeric(14,2) NOT NULL,
  gateway text CHECK (gateway IN ('flutterwave', 'bachs')),
  failed_over_from text CHECK (failed_over_from IN ('flutterwave', 'bachs')),
  gateway_checkout_id text,
  gateway_transaction_id text,
  paid_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.store_orders ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.store_orders FROM anon, authenticated;
GRANT SELECT ON public.store_orders TO authenticated;
GRANT ALL ON public.store_orders TO service_role;
CREATE POLICY "Store staff view orders" ON public.store_orders FOR SELECT TO authenticated USING (
  (SELECT public.has_role((SELECT auth.uid()), 'super_admin'))
  OR (SELECT public.has_role((SELECT auth.uid()), 'finance'))
  OR (SELECT public.has_role((SELECT auth.uid()), 'content_manager'))
);
CREATE INDEX store_orders_created_idx ON public.store_orders (created_at DESC);
CREATE INDEX store_orders_email_idx ON public.store_orders (customer_email, created_at DESC);
CREATE INDEX store_orders_checkout_idx ON public.store_orders (gateway_checkout_id);
CREATE TRIGGER store_orders_updated_at BEFORE UPDATE ON public.store_orders FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE public.store_order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.store_orders(id) ON DELETE CASCADE,
  product_id uuid REFERENCES public.store_products(id) ON DELETE SET NULL,
  name text NOT NULL,
  unit_price numeric(14,2) NOT NULL,
  quantity integer NOT NULL CHECK (quantity > 0),
  line_total numeric(14,2) NOT NULL
);
ALTER TABLE public.store_order_items ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.store_order_items FROM anon, authenticated;
GRANT SELECT ON public.store_order_items TO authenticated;
GRANT ALL ON public.store_order_items TO service_role;
CREATE POLICY "Store staff view order items" ON public.store_order_items FOR SELECT TO authenticated USING (
  (SELECT public.has_role((SELECT auth.uid()), 'super_admin'))
  OR (SELECT public.has_role((SELECT auth.uid()), 'finance'))
  OR (SELECT public.has_role((SELECT auth.uid()), 'content_manager'))
);
CREATE INDEX store_order_items_order_idx ON public.store_order_items (order_id);

-- Webhook audit + de-duplication (a provider event is processed once).
CREATE TABLE public.store_payment_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  provider text NOT NULL CHECK (provider IN ('flutterwave', 'bachs')),
  event_id text NOT NULL,
  event_type text,
  order_id uuid REFERENCES public.store_orders(id) ON DELETE SET NULL,
  outcome text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (provider, event_id)
);
ALTER TABLE public.store_payment_events ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.store_payment_events FROM anon, authenticated;
GRANT ALL ON public.store_payment_events TO service_role;
