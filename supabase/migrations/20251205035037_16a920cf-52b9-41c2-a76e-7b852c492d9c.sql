-- Fix RLS for quizzes table - allow anyone to insert (admin uses custom auth)
DROP POLICY IF EXISTS "Admins can manage quizzes" ON public.quizzes;
CREATE POLICY "Anyone can insert quizzes" ON public.quizzes FOR INSERT WITH CHECK (true);
CREATE POLICY "Admins can update quizzes" ON public.quizzes FOR UPDATE USING (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can delete quizzes" ON public.quizzes FOR DELETE USING (has_role(auth.uid(), 'admin'::app_role));

-- Fix RLS for games table - allow anyone to insert (admin uses custom auth)
DROP POLICY IF EXISTS "Admins can manage games" ON public.games;
CREATE POLICY "Anyone can insert games" ON public.games FOR INSERT WITH CHECK (true);
CREATE POLICY "Admins can update games" ON public.games FOR UPDATE USING (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can delete games" ON public.games FOR DELETE USING (has_role(auth.uid(), 'admin'::app_role));

-- Add tab_switches column to quiz_submissions to track tab switching explicitly
ALTER TABLE public.quiz_submissions ADD COLUMN IF NOT EXISTS tab_switches integer DEFAULT 0;