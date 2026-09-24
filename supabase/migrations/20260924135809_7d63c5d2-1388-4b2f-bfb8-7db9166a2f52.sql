ALTER TABLE public.chatbot_ai_settings ADD COLUMN base_url text;
ALTER TABLE public.chatbot_ai_settings DROP CONSTRAINT IF EXISTS chatbot_ai_settings_provider_check;
ALTER TABLE public.chatbot_ai_settings ADD CONSTRAINT chatbot_ai_settings_provider_check CHECK (provider IN ('builtin','openai','custom'));
CREATE TRIGGER update_chatbot_ai_settings_updated_at BEFORE UPDATE ON public.chatbot_ai_settings FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();