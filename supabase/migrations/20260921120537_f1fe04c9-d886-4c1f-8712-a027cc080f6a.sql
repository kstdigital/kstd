CREATE TABLE public.request_messages (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  request_id UUID NOT NULL REFERENCES public.service_requests(id) ON DELETE CASCADE,
  direction TEXT NOT NULL DEFAULT 'outbound',
  channel TEXT NOT NULL DEFAULT 'email',
  subject TEXT,
  body TEXT NOT NULL,
  to_email TEXT,
  to_name TEXT,
  author_id UUID,
  author_name TEXT,
  delivery_status TEXT NOT NULL DEFAULT 'logged',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE INDEX request_messages_request_id_created_at_idx ON public.request_messages (request_id, created_at);

GRANT SELECT, INSERT ON public.request_messages TO authenticated;
GRANT ALL ON public.request_messages TO service_role;

ALTER TABLE public.request_messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Staff can read request messages"
  ON public.request_messages FOR SELECT TO authenticated USING (true);

CREATE POLICY "Staff can add request messages"
  ON public.request_messages FOR INSERT TO authenticated WITH CHECK (auth.uid() = author_id OR author_id IS NULL);

ALTER PUBLICATION supabase_realtime ADD TABLE public.request_messages;