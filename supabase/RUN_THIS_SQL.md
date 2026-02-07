# CRITICAL: Run This SQL in Supabase Dashboard

## Instructions:
1. Go to https://supabase.com/dashboard
2. Select your project
3. Click "SQL Editor" in the left sidebar
4. Click "New Query"
5. Copy and paste the SQL below
6. Click "Run" or press Cmd+Enter

## SQL to Run:

```sql
-- Create a public bucket for artworks
INSERT INTO storage.buckets (id, name, public)
VALUES ('artworks', 'artworks', true)
ON CONFLICT (id) DO NOTHING;

-- Policy to allow public access to artworks
CREATE POLICY IF NOT EXISTS "Public Access"
ON storage.objects FOR SELECT
USING ( bucket_id = 'artworks' );

-- Policy to allow authenticated users to upload
CREATE POLICY IF NOT EXISTS "Authenticated Upload"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'artworks' 
  AND auth.role() = 'authenticated'
);

-- Policy to allow users to update their own uploads
CREATE POLICY IF NOT EXISTS "User Update Own"
ON storage.objects FOR UPDATE
USING ( 
  bucket_id = 'artworks' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Policy to allow users to delete their own uploads
CREATE POLICY IF NOT EXISTS "User Delete Own"
ON storage.objects FOR DELETE
USING ( 
  bucket_id = 'artworks' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);
```

## After Running:
The "Bucket not found" error will be fixed and you can upload artworks!
