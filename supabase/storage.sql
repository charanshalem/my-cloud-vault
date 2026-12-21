-- ============================================================================
-- MyCloud Vault — Private Storage Bucket & Access Policies
-- ============================================================================

-- 1. Create private bucket 'vault-files' (50 MB max single file size)
insert into storage.buckets (id, name, public, file_size_limit)
values ('vault-files', 'vault-files', false, 52428800)
on conflict (id) do update
  set public = false,
      file_size_limit = 52428800;

-- 2. Storage RLS Policies: Only the authenticated owner can access their folder
--    Every file is stored under: <auth.uid()>/<uuid>-<filename>

create policy "Users can view their own vault files"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'vault-files'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Users can upload to their own vault folder"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'vault-files'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Users can update their own vault files"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'vault-files'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'vault-files'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Users can delete their own vault files"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'vault-files'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
