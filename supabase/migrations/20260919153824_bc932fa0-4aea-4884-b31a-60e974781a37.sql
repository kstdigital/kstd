ALTER TABLE public.customers
  ADD COLUMN IF NOT EXISTS reminder_emails_enabled boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS reminder_interval_days integer NOT NULL DEFAULT 7,
  ADD COLUMN IF NOT EXISTS marketing_opt_in boolean NOT NULL DEFAULT true;

CREATE TABLE IF NOT EXISTS public.marketing_sends (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  customer_id uuid REFERENCES public.customers(id) ON DELETE SET NULL,
  template text NOT NULL,
  subject text NOT NULL,
  to_email text NOT NULL,
  to_name text,
  status text NOT NULL DEFAULT 'pending',
  provider text NOT NULL DEFAULT 'zeptomail',
  provider_message_id text,
  error text,
  created_by uuid,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.marketing_sends TO authenticated;
GRANT ALL ON public.marketing_sends TO service_role;

ALTER TABLE public.marketing_sends ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Staff can view marketing sends"
ON public.marketing_sends FOR SELECT TO authenticated
USING (
  public.has_role(auth.uid(), 'super_admin')
  OR public.has_role(auth.uid(), 'operations')
  OR public.has_role(auth.uid(), 'finance')
  OR public.has_role(auth.uid(), 'customer_service')
  OR public.has_role(auth.uid(), 'content_manager')
);

CREATE POLICY "Marketing staff manage marketing sends"
ON public.marketing_sends FOR ALL TO authenticated
USING (
  public.has_role(auth.uid(), 'super_admin')
  OR public.has_role(auth.uid(), 'content_manager')
  OR public.has_role(auth.uid(), 'customer_service')
  OR public.has_role(auth.uid(), 'finance')
)
WITH CHECK (
  public.has_role(auth.uid(), 'super_admin')
  OR public.has_role(auth.uid(), 'content_manager')
  OR public.has_role(auth.uid(), 'customer_service')
  OR public.has_role(auth.uid(), 'finance')
);

CREATE TRIGGER update_marketing_sends_updated_at
BEFORE UPDATE ON public.marketing_sends
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE INDEX IF NOT EXISTS marketing_sends_created_at_idx ON public.marketing_sends (created_at DESC);