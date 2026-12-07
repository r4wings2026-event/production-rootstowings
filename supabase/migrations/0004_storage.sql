-- 0004_storage.sql
-- Supabase Storage bucket and policies for media uploads

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'media',
  'media',
  true,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "Public can read media objects"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'media');

create policy "Editors can upload media objects"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'media' and public.is_editor());

create policy "Editors can update media objects"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'media' and public.is_editor())
  with check (bucket_id = 'media' and public.is_editor());

create policy "Editors can delete media objects"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'media' and public.is_editor());
