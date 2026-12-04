-- Restrict public reads on conflict_analyses to curated benchmark samples only
ALTER TABLE public.conflict_analyses
  ADD COLUMN IF NOT EXISTS is_public_sample BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS owner_session_id TEXT;

UPDATE public.conflict_analyses
SET is_public_sample = true
WHERE owner_session_id IS NULL;

CREATE INDEX IF NOT EXISTS conflict_analyses_owner_session_idx
  ON public.conflict_analyses (owner_session_id, created_at DESC);

CREATE INDEX IF NOT EXISTS conflict_analyses_public_sample_idx
  ON public.conflict_analyses (is_public_sample);

DROP POLICY IF EXISTS "Public read access to conflict analyses" ON public.conflict_analyses;

CREATE POLICY "Curated sample conflict analyses are readable"
  ON public.conflict_analyses
  FOR SELECT
  TO anon, authenticated
  USING (is_public_sample = true);

-- Restrict public reads on constitutional_evaluations to curated benchmark samples only
ALTER TABLE public.constitutional_evaluations
  ADD COLUMN IF NOT EXISTS is_public_sample BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS owner_session_id TEXT;

UPDATE public.constitutional_evaluations
SET is_public_sample = true
WHERE owner_session_id IS NULL;

CREATE INDEX IF NOT EXISTS constitutional_evaluations_owner_session_idx
  ON public.constitutional_evaluations (owner_session_id, created_at DESC);

CREATE INDEX IF NOT EXISTS constitutional_evaluations_public_sample_idx
  ON public.constitutional_evaluations (is_public_sample);

DROP POLICY IF EXISTS "Public read access to constitutional evaluations" ON public.constitutional_evaluations;

CREATE POLICY "Curated sample constitutional evaluations are readable"
  ON public.constitutional_evaluations
  FOR SELECT
  TO anon, authenticated
  USING (is_public_sample = true);
