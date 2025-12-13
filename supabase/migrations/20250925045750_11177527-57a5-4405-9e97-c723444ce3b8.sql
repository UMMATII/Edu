-- Update RLS policy to allow admin uploads without strict auth requirement
DROP POLICY IF EXISTS "Admins can upload videos" ON public.videos;

-- Create new policy that allows uploads when uploaded_by is provided
CREATE POLICY "Allow video uploads for admin panel" 
ON public.videos 
FOR INSERT 
WITH CHECK (uploaded_by IS NOT NULL);