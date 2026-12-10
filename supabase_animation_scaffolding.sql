-- Optional Supabase migration for 3-way Inkworks diagram animation scaffolding mode
-- Allowed values: 'off' | 'after_answer' | 'setup_and_outcome'
ALTER TABLE public.active_assignments
  ADD COLUMN IF NOT EXISTS animation_scaffolding TEXT DEFAULT 'after_answer';
