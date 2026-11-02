REVOKE EXECUTE ON FUNCTION public.record_brochure_activity(uuid,text,text) FROM anon, authenticated;
GRANT EXECUTE ON FUNCTION public.record_brochure_activity(uuid,text,text) TO service_role;