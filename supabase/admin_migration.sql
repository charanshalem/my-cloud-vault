-- ============================================================================
-- MyCloud Vault — Admin Portal Migration
-- Run this in Supabase SQL Editor to enable the Admin Portal for 'charan'
-- ============================================================================

-- 1. Add role column to profiles
alter table public.profiles
  add column if not exists role text not null default 'user'
  check (role in ('admin', 'user'));

-- 2. Promote charan (charanshalem@gmail.com) to admin
update public.profiles
set role = 'admin'
where lower(username) = 'charan'
   or lower(email) = 'charanshalem@gmail.com';

-- 3. Helper function to check if current user is admin
create or replace function public.is_admin()
returns boolean
language sql
security definer set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- 4. Admin RPC: System-wide Vault Stats
create or replace function public.admin_get_dashboard_stats()
returns jsonb
language plpgsql
security definer set search_path = public
as $$
declare
  v_total_users bigint;
  v_total_files bigint;
  v_total_folders bigint;
  v_total_bytes bigint;
  v_trash_files bigint;
begin
  if not public.is_admin() then
    raise exception 'Access denied: Admin privileges required';
  end if;

  select count(*) into v_total_users from public.profiles;
  select count(*) into v_total_files from public.files where is_deleted = false;
  select count(*) into v_trash_files from public.files where is_deleted = true;
  select count(*) into v_total_folders from public.folders where is_deleted = false;
  select coalesce(sum(file_size), 0) into v_total_bytes from public.files;

  return jsonb_build_object(
    'total_users', v_total_users,
    'total_files', v_total_files,
    'trash_files', v_trash_files,
    'total_folders', v_total_folders,
    'total_bytes', v_total_bytes
  );
end;
$$;

grant execute on function public.admin_get_dashboard_stats() to authenticated;

-- 5. Admin RPC: List all users with storage usage
create or replace function public.admin_list_users()
returns table (
  id uuid,
  username text,
  email text,
  full_name text,
  role text,
  storage_quota_bytes bigint,
  file_count bigint,
  used_bytes bigint,
  created_at timestamptz
)
language plpgsql
security definer set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'Access denied: Admin privileges required';
  end if;

  return query
  select
    p.id,
    p.username,
    p.email,
    p.full_name,
    p.role,
    p.storage_quota_bytes,
    count(f.id) filter (where f.is_deleted = false) as file_count,
    coalesce(sum(f.file_size), 0)::bigint as used_bytes,
    p.created_at
  from public.profiles p
  left join public.files f on f.owner_id = p.id
  group by p.id
  order by p.created_at asc;
end;
$$;

grant execute on function public.admin_list_users() to authenticated;

-- 6. Admin RPC: Update user storage quota
create or replace function public.admin_update_user_quota(p_user_id uuid, p_quota_bytes bigint)
returns void
language plpgsql
security definer set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'Access denied: Admin privileges required';
  end if;

  if p_quota_bytes < 1048576 then
    raise exception 'Quota must be at least 1 MB';
  end if;

  update public.profiles
  set storage_quota_bytes = p_quota_bytes
  where id = p_user_id;
end;
$$;

grant execute on function public.admin_update_user_quota(uuid, bigint) to authenticated;

-- 7. Admin RPC: Update user role
create or replace function public.admin_update_user_role(p_user_id uuid, p_role text)
returns void
language plpgsql
security definer set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'Access denied: Admin privileges required';
  end if;

  if p_user_id = auth.uid() and p_role <> 'admin' then
    raise exception 'You cannot remove your own admin role';
  end if;

  if p_role not in ('admin', 'user') then
    raise exception 'Invalid role';
  end if;

  update public.profiles
  set role = p_role
  where id = p_user_id;
end;
$$;

grant execute on function public.admin_update_user_role(uuid, text) to authenticated;
