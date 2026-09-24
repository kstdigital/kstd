CREATE TABLE public.chatbot_ai_settings (
  id text PRIMARY KEY DEFAULT 'current' CHECK (id = 'current'),
  provider text NOT NULL DEFAULT 'builtin' CHECK (provider IN ('builtin','openai')),
  api_key text,
  model text NOT NULL DEFAULT 'gpt-4.1-mini',
  updated_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.chatbot_ai_settings TO service_role;
ALTER TABLE public.chatbot_ai_settings ENABLE ROW LEVEL SECURITY;
INSERT INTO public.chatbot_ai_settings (id) VALUES ('current') ON CONFLICT DO NOTHING;