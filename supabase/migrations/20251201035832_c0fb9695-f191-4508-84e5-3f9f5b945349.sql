-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Add category field to videos table
ALTER TABLE public.videos 
ADD COLUMN IF NOT EXISTS category text CHECK (category IN ('Beginner', 'Intermediate', 'Advanced'));

-- Create index for video category searches
CREATE INDEX IF NOT EXISTS idx_videos_category ON public.videos(category);

-- Create games table
CREATE TABLE IF NOT EXISTS public.games (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  start_link text NOT NULL,
  created_by uuid,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Enable RLS on games table
ALTER TABLE public.games ENABLE ROW LEVEL SECURITY;

-- Policy: Anyone can view games
CREATE POLICY "Anyone can view games"
ON public.games
FOR SELECT
USING (true);

-- Policy: Admins can manage games
CREATE POLICY "Admins can manage games"
ON public.games
FOR ALL
USING (has_role(auth.uid(), 'admin'));

-- Add trigger for games updated_at
CREATE TRIGGER update_games_updated_at
  BEFORE UPDATE ON public.games
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();