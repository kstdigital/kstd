CREATE TABLE public.marketing_lists (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  description text,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.marketing_lists TO authenticated;
GRANT ALL ON public.marketing_lists TO service_role;
ALTER TABLE public.marketing_lists ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Staff manage marketing lists" ON public.marketing_lists FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE TRIGGER update_marketing_lists_updated_at BEFORE UPDATE ON public.marketing_lists FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE public.marketing_list_members (
  list_id uuid NOT NULL REFERENCES public.marketing_lists(id) ON DELETE CASCADE,
  contact_id uuid NOT NULL REFERENCES public.marketing_contacts(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (list_id, contact_id)
);
GRANT SELECT, INSERT, DELETE ON public.marketing_list_members TO authenticated;
GRANT ALL ON public.marketing_list_members TO service_role;
ALTER TABLE public.marketing_list_members ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Staff manage marketing list members" ON public.marketing_list_members FOR ALL TO authenticated USING (true) WITH CHECK (true);