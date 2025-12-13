-- Add access_code column to quizzes table
ALTER TABLE public.quizzes ADD COLUMN IF NOT EXISTS access_code text;

-- Add index for faster lookups
CREATE INDEX IF NOT EXISTS idx_quizzes_access_code ON public.quizzes(access_code);