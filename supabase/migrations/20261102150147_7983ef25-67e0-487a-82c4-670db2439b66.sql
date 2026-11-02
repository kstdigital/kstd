DO $$
DECLARE old_download timestamptz; new_download timestamptz; records integer;
BEGIN
 SELECT downloaded_at INTO old_download FROM public.brochure_visits WHERE id = 'a54e723d-4264-4f34-9694-1c9c081622fa';
 IF old_download IS NULL THEN RAISE EXCEPTION 'Download test record missing'; END IF;
 PERFORM public.record_brochure_activity('a54e723d-4264-4f34-9694-1c9c081622fa','/','download');
 PERFORM public.record_brochure_activity('a54e723d-4264-4f34-9694-1c9c081622fa','/','view');
 SELECT count(*), max(downloaded_at) INTO records, new_download FROM public.brochure_visits WHERE id = 'a54e723d-4264-4f34-9694-1c9c081622fa';
 IF records <> 1 OR new_download IS DISTINCT FROM old_download THEN RAISE EXCEPTION 'Duplicate event verification failed'; END IF;
 DELETE FROM public.brochure_visits WHERE id = 'a54e723d-4264-4f34-9694-1c9c081622fa';
END;
$$;