
CREATE OR REPLACE FUNCTION public.protect_baseline()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF OLD.is_baseline THEN
    -- Allow removal only when the owning account no longer exists (account deletion cleanup).
    IF TG_OP = 'DELETE' AND NOT EXISTS (SELECT 1 FROM auth.users WHERE id = OLD.user_id) THEN
      RETURN OLD;
    END IF;
    RAISE EXCEPTION 'Baseline assessment cannot be changed or deleted';
  END IF;
  IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
  RETURN NEW;
END $$;

CREATE OR REPLACE FUNCTION public.handle_user_deleted()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  DELETE FROM public.learning_goals WHERE user_id = OLD.id;
  DELETE FROM public.lesson_completions WHERE user_id = OLD.id;
  DELETE FROM public.reviewed_words WHERE user_id = OLD.id;
  DELETE FROM public.practice_sessions WHERE user_id = OLD.id;
  DELETE FROM public.assessment_attempts WHERE user_id = OLD.id;
  RETURN OLD;
END $$;
CREATE TRIGGER on_auth_user_deleted AFTER DELETE ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_user_deleted();

-- Clean up rows left by already-deleted test accounts
DELETE FROM public.assessment_attempts a WHERE NOT EXISTS (SELECT 1 FROM auth.users u WHERE u.id = a.user_id);
