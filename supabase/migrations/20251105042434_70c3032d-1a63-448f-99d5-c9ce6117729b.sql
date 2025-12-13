-- Add file storage columns to videos table
ALTER TABLE videos ADD COLUMN IF NOT EXISTS file_path TEXT;
ALTER TABLE videos ADD COLUMN IF NOT EXISTS file_size BIGINT;
ALTER TABLE videos ADD COLUMN IF NOT EXISTS duration INTEGER;

-- Make url nullable since we'll use file_path for uploaded videos
ALTER TABLE videos ALTER COLUMN url DROP NOT NULL;

-- Create videos storage bucket if it doesn't exist
INSERT INTO storage.buckets (id, name, public)
VALUES ('videos', 'videos', true)
ON CONFLICT (id) DO NOTHING;