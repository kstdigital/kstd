-- 1. Shipment update log
CREATE TABLE public.shipment_updates (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  shipment_id uuid NOT NULL REFERENCES public.shipments(id) ON DELETE CASCADE,
  status text NOT NULL,
  note text,
  happened_on date NOT NULL DEFAULT current_date,
  created_by uuid,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);
CREATE INDEX shipment_updates_shipment_idx ON public.shipment_updates (shipment_id, happened_on DESC, created_at DESC);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.shipment_updates TO authenticated;
GRANT ALL ON public.shipment_updates TO service_role;
ALTER TABLE public.shipment_updates ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Staff can read shipment updates" ON public.shipment_updates FOR SELECT TO authenticated USING (true);
CREATE POLICY "Staff can add shipment updates" ON public.shipment_updates FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Staff can edit shipment updates" ON public.shipment_updates FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Staff can delete shipment updates" ON public.shipment_updates FOR DELETE TO authenticated USING (true);

-- Public timeline for a booking reference
CREATE OR REPLACE FUNCTION public.shipment_timeline(p_reference text)
RETURNS TABLE(status text, note text, happened_on date, created_at timestamp with time zone)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT u.status, u.note, u.happened_on, u.created_at
  FROM public.shipment_updates u
  JOIN public.shipments s ON s.id = u.shipment_id
  WHERE lower(s.reference) = lower(trim(p_reference))
  ORDER BY u.happened_on ASC, u.created_at ASC
$$;

-- 2. Staff invitations
CREATE TABLE public.staff_invites (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  email text NOT NULL UNIQUE,
  full_name text NOT NULL,
  role app_role NOT NULL,
  user_id uuid,
  invited_by uuid,
  status text NOT NULL DEFAULT 'invited',
  last_login_at timestamp with time zone,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);
GRANT SELECT ON public.staff_invites TO authenticated;
GRANT ALL ON public.staff_invites TO service_role;
ALTER TABLE public.staff_invites ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Super admins can read invites" ON public.staff_invites FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'super_admin'));
CREATE TRIGGER update_staff_invites_updated_at BEFORE UPDATE ON public.staff_invites FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 3. One-time sign-in codes (system only)
CREATE TABLE public.login_codes (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  email text NOT NULL,
  code_hash text NOT NULL,
  expires_at timestamp with time zone NOT NULL,
  consumed_at timestamp with time zone,
  attempts integer NOT NULL DEFAULT 0,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);
CREATE INDEX login_codes_email_idx ON public.login_codes (email, created_at DESC);
GRANT ALL ON public.login_codes TO service_role;
ALTER TABLE public.login_codes ENABLE ROW LEVEL SECURITY;