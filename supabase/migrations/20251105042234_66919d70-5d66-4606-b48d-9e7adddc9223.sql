-- Add file storage columns to videos table
ALTER TABLE videos ADD COLUMN IF NOT EXISTS file_path TEXT;
ALTER TABLE videos ADD COLUMN IF NOT EXISTS file_size BIGINT;

-- Rename duration_minutes to duration for consistency
ALTER TABLE videos RENAME COLUMN duration_minutes TO duration;

-- Make url nullable since we'll use file_path for uploaded videos
ALTER TABLE videos ALTER COLUMN url DROP NOT NULL;

-- Create videos storage bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('videos', 'videos', true)
ON CONFLICT (id) DO NOTHING;

-- Add RLS policy for video uploads (admins only)
CREATE POLICY "Admins can upload videos"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'videos' AND
  has_role(auth.uid(), 'admin'::app_role)
);

-- Add RLS policy for admins to update videos
CREATE POLICY "Admins can update videos"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'videos' AND has_role(auth.uid(), 'admin'::app_role));

-- Add RLS policy for admins to delete videos
CREATE POLICY "Admins can delete videos"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'videos' AND has_role(auth.uid(), 'admin'::app_role));

-- Allow public read access to videos
CREATE POLICY "Anyone can view videos"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'videos');