-- ============================================================================
-- MyCloud Vault — Supabase PostgreSQL Schema & Row Level Security (RLS)
-- Free-Tier Safe: 500 MB Postgres DB, 1 GB Storage, 50 MB max single file
-- ============================================================================

-- Enable UUID generation
create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. PROFILES TABLE
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null,
  email text not null,
  full_name text,
  avatar_url text,
  storage_quota_bytes bigint not null default 1073741824, -- 1 GB (Supabase Free Tier limit)
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists profiles_username_lower_idx
  on public.profiles (lower(username));

alter table public.profiles enable row level security;

create policy "Users can view their own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can insert their own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "Users can update their own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

create policy "Users can delete their own profile"
  on public.profiles for delete
  using (auth.uid() = id);

-- ----------------------------------------------------------------------------
-- 2. FOLDERS TABLE
-- ----------------------------------------------------------------------------
create table if not exists public.folders (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 120),
  parent_id uuid references public.folders(id) on delete cascade,
  color text not null default '#3b82f6',
  is_deleted boolean not null default false,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists folders_owner_parent_idx
  on public.folders (owner_id, parent_id, is_deleted);

create unique index if not exists folders_unique_active_name_idx
  on public.folders (
    owner_id,
    coalesce(parent_id, '00000000-0000-0000-0000-000000000000'::uuid),
    lower(name)
  )
  where is_deleted = false;

alter table public.folders enable row level security;

create policy "Users can view their own folders"
  on public.folders for select
  using (auth.uid() = owner_id);

create policy "Users can create their own folders"
  on public.folders for insert
  with check (auth.uid() = owner_id);

create policy "Users can update their own folders"
  on public.folders for update
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

create policy "Users can delete their own folders"
  on public.folders for delete
  using (auth.uid() = owner_id);

-- ----------------------------------------------------------------------------
-- 3. FILES TABLE (Metadata only; binary files live in private Supabase Storage)
-- ----------------------------------------------------------------------------
create table if not exists public.files (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  folder_id uuid references public.folders(id) on delete set null,
  file_name text not null check (char_length(trim(file_name)) between 1 and 255),
  original_file_name text not null,
  file_extension text not null default '',
  mime_type text not null default 'application/octet-stream',
  category text not null check (
    category in ('documents', 'images', 'videos', 'audio', 'archives', 'other')
  ),
  file_size bigint not null check (file_size >= 0 and file_size <= 52428800), -- Max 50 MB per file (Free Tier)
  storage_path text not null unique,
  is_deleted boolean not null default false,
  deleted_at timestamptz,
  uploaded_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists files_owner_folder_idx
  on public.files (owner_id, folder_id, is_deleted);

create index if not exists files_owner_category_idx
  on public.files (owner_id, category, is_deleted);

create index if not exists files_owner_uploaded_idx
  on public.files (owner_id, uploaded_at desc);

alter table public.files enable row level security;

create policy "Users can view their own files"
  on public.files for select
  using (auth.uid() = owner_id);

create policy "Users can insert their own files"
  on public.files for insert
  with check (auth.uid() = owner_id);

create policy "Users can update their own files"
  on public.files for update
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

create policy "Users can delete their own files"
  on public.files for delete
  using (auth.uid() = owner_id);

-- ----------------------------------------------------------------------------
-- 4. STARRED FILES TABLE
-- ----------------------------------------------------------------------------
create table if not exists public.starred_files (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  file_id uuid not null references public.files(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (owner_id, file_id)
);

create index if not exists starred_files_owner_idx
  on public.starred_files (owner_id);

alter table public.starred_files enable row level security;

create policy "Users can view their own starred files"
  on public.starred_files for select
  using (auth.uid() = owner_id);

create policy "Users can star their own files"
  on public.starred_files for insert
  with check (auth.uid() = owner_id);

create policy "Users can unstar their own files"
  on public.starred_files for delete
  using (auth.uid() = owner_id);

-- ----------------------------------------------------------------------------
-- 5. FILE ACTIVITY TABLE
-- ----------------------------------------------------------------------------
create table if not exists public.file_activity (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  file_id uuid references public.files(id) on delete set null,
  folder_id uuid references public.folders(id) on delete set null,
  action text not null,
  item_name text not null,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists file_activity_owner_created_idx
  on public.file_activity (owner_id, created_at desc);

alter table public.file_activity enable row level security;

create policy "Users can view their own activity"
  on public.file_activity for select
  using (auth.uid() = owner_id);

create policy "Users can log their own activity"
  on public.file_activity for insert
  with check (auth.uid() = owner_id);

create policy "Users can delete their own activity"
  on public.file_activity for delete
  using (auth.uid() = owner_id);

-- ----------------------------------------------------------------------------
-- 6. FUNCTIONS & TRIGGERS
-- ----------------------------------------------------------------------------

-- Automatically update updated_at timestamp
create or replace function public.update_updated_at_column()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists update_profiles_updated_at on public.profiles;
create trigger update_profiles_updated_at
  before update on public.profiles
  for each row execute function public.update_updated_at_column();

drop trigger if exists update_folders_updated_at on public.folders;
create trigger update_folders_updated_at
  before update on public.folders
  for each row execute function public.update_updated_at_column();

drop trigger if exists update_files_updated_at on public.files;
create trigger update_files_updated_at
  before update on public.files
  for each row execute function public.update_updated_at_column();

-- Automatically create profile on user signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
declare
  base_username text;
begin
  base_username := coalesce(
    nullif(trim(new.raw_user_meta_data->>'username'), ''),
    split_part(new.email, '@', 1)
  );

  insert into public.profiles (id, username, email, full_name)
  values (
    new.id,
    base_username,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', base_username)
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Resolve username -> email for username-based login (e.g. username 'charan')
create or replace function public.get_email_by_username(p_username text)
returns text
language sql
security definer set search_path = public
as $$
  select email
  from public.profiles
  where lower(username) = lower(trim(p_username))
  limit 1;
$$;

grant execute on function public.get_email_by_username(text) to anon, authenticated;

-- Allow authenticated user to delete their own account permanently
create or replace function public.delete_own_account()
returns void
language plpgsql
security definer set search_path = public, auth
as $$
begin
  if auth.uid() is null then
    raise exception 'Not authenticated';
  end if;

  delete from auth.users where id = auth.uid();
end;
$$;

grant execute on function public.delete_own_account() to authenticated;
