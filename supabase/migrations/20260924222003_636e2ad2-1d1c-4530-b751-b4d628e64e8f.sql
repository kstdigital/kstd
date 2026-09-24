CREATE TABLE public.visitor_chats (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  visitor_token text NOT NULL UNIQUE,
  email text NOT NULL,
  name text,
  status text NOT NULL DEFAULT 'ai',
  assigned_staff_id uuid,
  assigned_staff_name text,
  service_request_id uuid REFERENCES public.service_requests(id) ON DELETE SET NULL,
  last_message_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, UPDATE ON public.visitor_chats TO authenticated;
GRANT ALL ON public.visitor_chats TO service_role;
ALTER TABLE public.visitor_chats ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Staff read visitor chats" ON public.visitor_chats FOR SELECT TO authenticated
USING (has_role(auth.uid(),'super_admin') OR has_role(auth.uid(),'customer_service') OR has_role(auth.uid(),'operations'));
CREATE POLICY "Staff update visitor chats" ON public.visitor_chats FOR UPDATE TO authenticated
USING (has_role(auth.uid(),'super_admin') OR has_role(auth.uid(),'customer_service') OR has_role(auth.uid(),'operations'));
CREATE TRIGGER update_visitor_chats_updated_at BEFORE UPDATE ON public.visitor_chats FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE public.visitor_chat_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  chat_id uuid NOT NULL REFERENCES public.visitor_chats(id) ON DELETE CASCADE,
  role text NOT NULL,
  content text NOT NULL,
  author_name text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX visitor_chat_messages_chat_idx ON public.visitor_chat_messages(chat_id, created_at);
GRANT SELECT ON public.visitor_chat_messages TO authenticated;
GRANT ALL ON public.visitor_chat_messages TO service_role;
ALTER TABLE public.visitor_chat_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Staff read visitor chat messages" ON public.visitor_chat_messages FOR SELECT TO authenticated
USING (has_role(auth.uid(),'super_admin') OR has_role(auth.uid(),'customer_service') OR has_role(auth.uid(),'operations'));

ALTER PUBLICATION supabase_realtime ADD TABLE public.visitor_chats;
ALTER PUBLICATION supabase_realtime ADD TABLE public.visitor_chat_messages;