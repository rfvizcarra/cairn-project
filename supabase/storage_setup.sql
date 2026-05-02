-- ============================================================
-- Cairn MVP — Storage Bucket + Policies
-- Run this AFTER 001_initial_schema.sql
-- ============================================================

-- Create the private bucket for assignment briefs
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'assignment-briefs',
  'assignment-briefs',
  FALSE,
  10485760,   -- 10 MB in bytes
  ARRAY[
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ]
)
ON CONFLICT (id) DO NOTHING;

-- Allow authenticated users to upload to their own folder
CREATE POLICY "storage: upload own brief"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'assignment-briefs'
    AND (storage.foldername(name))[1] = auth.uid()::TEXT
  );

-- Allow authenticated users to read their own files
CREATE POLICY "storage: read own brief"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'assignment-briefs'
    AND (storage.foldername(name))[1] = auth.uid()::TEXT
  );

-- Allow authenticated users to delete their own files
CREATE POLICY "storage: delete own brief"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'assignment-briefs'
    AND (storage.foldername(name))[1] = auth.uid()::TEXT
  );
