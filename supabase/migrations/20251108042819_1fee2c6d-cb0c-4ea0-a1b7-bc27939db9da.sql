-- Create internships table
CREATE TABLE public.internships (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  company_name TEXT NOT NULL,
  role TEXT NOT NULL,
  register_link TEXT NOT NULL,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.internships ENABLE ROW LEVEL SECURITY;

-- Anyone can view internships
CREATE POLICY "Anyone can view internships" 
ON public.internships 
FOR SELECT 
USING (true);

-- Admins can manage internships
CREATE POLICY "Admins can manage internships" 
ON public.internships 
FOR ALL 
USING (has_role(auth.uid(), 'admin'::app_role));