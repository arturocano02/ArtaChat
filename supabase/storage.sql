-- Create a public bucket for artworks
insert into storage.buckets (id, name, public)
values ('artworks', 'artworks', true);

-- Policy to allow public access to artworks
create policy "Public Access"
on storage.objects for select
using ( bucket_id = 'artworks' );

-- Policy to allow authenticated users to upload artworks
create policy "Authenticated Export"
on storage.objects for insert
with check ( bucket_id = 'artworks' and auth.role() = 'authenticated' );
