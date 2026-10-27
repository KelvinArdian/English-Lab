CREATE TABLE public.speaking_conversations (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL DEFAULT auth.uid(), topic text NOT NULL, level_context jsonb NOT NULL DEFAULT '{}'::jsonb, messages jsonb NOT NULL DEFAULT '[]'::jsonb, ended_at timestamptz, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.speaking_conversations TO authenticated;
GRANT ALL ON public.speaking_conversations TO service_role;
ALTER TABLE public.speaking_conversations ENABLE ROW LEVEL SECURITY;
CREATE POLICY speaking_owner_read ON public.speaking_conversations FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY speaking_owner_insert ON public.speaking_conversations FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY speaking_owner_update ON public.speaking_conversations FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE TABLE public.speaking_usage (user_id uuid NOT NULL, day date NOT NULL, requests integer NOT NULL DEFAULT 0, PRIMARY KEY (user_id, day));
GRANT SELECT ON public.speaking_usage TO authenticated;
GRANT ALL ON public.speaking_usage TO service_role;
ALTER TABLE public.speaking_usage ENABLE ROW LEVEL SECURITY;
CREATE POLICY usage_owner_read ON public.speaking_usage FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE TABLE public.speaking_service_blocks (user_id uuid NOT NULL, service text NOT NULL, status integer NOT NULL, reason text NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY (user_id, service));
GRANT SELECT ON public.speaking_service_blocks TO authenticated;
GRANT ALL ON public.speaking_service_blocks TO service_role;
ALTER TABLE public.speaking_service_blocks ENABLE ROW LEVEL SECURITY;
CREATE POLICY blocks_owner_read ON public.speaking_service_blocks FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE FUNCTION public.claim_speaking_request() RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE n integer;
BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Unauthorized'; END IF;
 INSERT INTO public.speaking_usage(user_id, day, requests) VALUES(auth.uid(), (now() AT TIME ZONE 'UTC')::date, 1)
 ON CONFLICT (user_id, day) DO UPDATE SET requests = speaking_usage.requests + 1 WHERE speaking_usage.requests < 60 RETURNING requests INTO n;
 RETURN n IS NOT NULL;
END; $$;
REVOKE ALL ON FUNCTION public.claim_speaking_request() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.claim_speaking_request() TO authenticated;
CREATE FUNCTION public.block_speaking_service(p_service text, p_status integer, p_reason text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Unauthorized'; END IF;
 IF p_service NOT IN ('chat','transcription','speech') OR p_status NOT IN (402,403) THEN RAISE EXCEPTION 'Invalid block'; END IF;
 INSERT INTO public.speaking_service_blocks(user_id,service,status,reason) VALUES(auth.uid(),p_service,p_status,left(p_reason,500)) ON CONFLICT (user_id, service) DO UPDATE SET status=excluded.status,reason=excluded.reason;
END; $$;
REVOKE ALL ON FUNCTION public.block_speaking_service(text,integer,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.block_speaking_service(text,integer,text) TO authenticated;
CREATE FUNCTION public.guard_speaking_conversation() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
 IF NEW.user_id <> OLD.user_id OR NEW.topic <> OLD.topic OR NEW.level_context <> OLD.level_context OR NEW.created_at <> OLD.created_at THEN RAISE EXCEPTION 'Session identity is immutable'; END IF;
 IF OLD.ended_at IS NOT NULL THEN RAISE EXCEPTION 'Ended sessions are immutable'; END IF;
 IF jsonb_array_length(NEW.messages) > 80 THEN RAISE EXCEPTION 'Conversation limit reached'; END IF;
 NEW.updated_at = now(); RETURN NEW;
END; $$;
CREATE TRIGGER protect_speaking_history BEFORE UPDATE ON public.speaking_conversations FOR EACH ROW EXECUTE FUNCTION public.guard_speaking_conversation();