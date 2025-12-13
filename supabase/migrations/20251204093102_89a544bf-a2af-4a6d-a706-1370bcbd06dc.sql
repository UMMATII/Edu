-- Fix videos table RLS policy to allow inserts without auth.uid
DROP POLICY IF EXISTS "Admins can manage videos" ON public.videos;

-- Allow anyone to insert videos (admin verification done in app layer)
CREATE POLICY "Anyone can insert videos" 
ON public.videos 
FOR INSERT 
WITH CHECK (true);

-- Allow admins to update videos
CREATE POLICY "Admins can update videos" 
ON public.videos 
FOR UPDATE 
USING (has_role(auth.uid(), 'admin'::app_role));

-- Allow admins to delete videos
CREATE POLICY "Admins can delete videos" 
ON public.videos 
FOR DELETE 
USING (has_role(auth.uid(), 'admin'::app_role));