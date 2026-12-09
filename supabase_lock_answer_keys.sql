-- Lock down public.answer_keys so anonymous / student clients cannot read answer keys directly.
-- Only Supabase Edge Functions (Service Role) can read answer_keys on demand.
ALTER TABLE public.answer_keys ENABLE ROW LEVEL SECURITY;

DO $$
DECLARE
  pol RECORD;
BEGIN
  FOR pol IN
    SELECT policyname
    FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'answer_keys'
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.answer_keys', pol.policyname);
  END LOOP;
END $$;
