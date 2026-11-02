CREATE TABLE public.brochure_visits (
 id uuid PRIMARY KEY,
 source_page text NOT NULL,
 viewed_at timestamptz NOT NULL DEFAULT now(),
 downloaded_at timestamptz,
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.brochure_visits TO authenticated;
GRANT ALL ON public.brochure_visits TO service_role;
ALTER TABLE public.brochure_visits ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Request team can read brochure activity" ON public.brochure_visits FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'super_admin') OR public.has_role(auth.uid(), 'operations') OR public.has_role(auth.uid(), 'customer_service'));
CREATE TRIGGER brochure_visits_updated_at BEFORE UPDATE ON public.brochure_visits FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE OR REPLACE FUNCTION public.record_brochure_activity(p_offer_id uuid, p_source_page text, p_event text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
 IF p_offer_id IS NULL OR p_event NOT IN ('view','download') OR p_event IS NULL OR p_source_page IS NULL OR length(p_source_page) > 300 OR p_source_page !~ '^/([A-Za-z0-9_/-]|%[A-Fa-f0-9]{2})*$' THEN
  RAISE EXCEPTION 'Invalid brochure event';
 END IF;
 INSERT INTO public.brochure_visits(id, source_page, downloaded_at)
 VALUES (p_offer_id, p_source_page, CASE WHEN p_event = 'download' THEN now() ELSE NULL END)
 ON CONFLICT (id) DO UPDATE SET downloaded_at = COALESCE(brochure_visits.downloaded_at, EXCLUDED.downloaded_at);
END;
$$;
REVOKE ALL ON FUNCTION public.record_brochure_activity(uuid,text,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.record_brochure_activity(uuid,text,text) TO anon, authenticated, service_role;