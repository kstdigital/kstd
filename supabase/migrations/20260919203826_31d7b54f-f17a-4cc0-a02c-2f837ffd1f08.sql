CREATE TABLE public.marketing_contacts (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  email text NOT NULL,
  name text,
  company text,
  notes text,
  created_by uuid,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT marketing_contacts_email_unique UNIQUE (email)
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.marketing_contacts TO authenticated;
GRANT ALL ON public.marketing_contacts TO service_role;

ALTER TABLE public.marketing_contacts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Staff can read marketing contacts"
  ON public.marketing_contacts FOR SELECT TO authenticated USING (true);

CREATE POLICY "Staff can add marketing contacts"
  ON public.marketing_contacts FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Staff can update marketing contacts"
  ON public.marketing_contacts FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Staff can delete marketing contacts"
  ON public.marketing_contacts FOR DELETE TO authenticated USING (true);

CREATE TRIGGER update_marketing_contacts_updated_at
  BEFORE UPDATE ON public.marketing_contacts
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();