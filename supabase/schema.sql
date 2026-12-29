-- ForenIX Supabase PostgreSQL Schema: Users Table & Row Level Security
-- Run this script in Supabase Dashboard -> SQL Editor -> New Query.
-- Your table will appear under Table Editor -> schema "public" -> table "users".

-- 1. Non-exposed private schema for internal RLS helper functions
create schema if not exists private;

-- 2. Users table linked to Supabase Auth (auth.users)
create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null unique,
  department text not null default 'ForenIX Personnel',
  role text not null check (role in ('police_it_officer', 'investigation_officer', 'forensic_expert')),
  account_status text not null default 'active' check (account_status in ('active', 'inactive')),
  last_login timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Safe migrations if public.users already existed before adding department / last_login
alter table public.users
  add column if not exists department text not null default 'ForenIX Personnel';

alter table public.users
  add column if not exists last_login timestamptz;

create index if not exists idx_users_role_status
  on public.users (role, account_status);

-- 3. Automatic updated_at timestamp trigger
create or replace function private.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_users_updated_at on public.users;
create trigger trg_users_updated_at
  before update on public.users
  for each row
  execute function private.set_updated_at();

-- 4. Private RLS helper functions (prevents infinite recursion on users)
create or replace function private.get_my_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select case
    when auth.uid() is null then null
    else (select u.role from public.users u where u.id = auth.uid() limit 1)
  end;
$$;

create or replace function private.get_my_account_status()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select case
    when auth.uid() is null then null
    else (select u.account_status from public.users u where u.id = auth.uid() limit 1)
  end;
$$;

revoke all on function private.get_my_role() from public;
grant execute on function private.get_my_role() to authenticated;

revoke all on function private.get_my_account_status() from public;
grant execute on function private.get_my_account_status() to authenticated;

-- 5. Strict table & column grants (no anon access; authenticated cannot update role or account_status)
revoke all on public.users from anon;
revoke all on public.users from authenticated;
grant usage on schema public to authenticated;
grant select on public.users to authenticated;
grant update (full_name) on public.users to authenticated;

-- 6. Enable Row Level Security
alter table public.users enable row level security;

-- Authenticated users can read their own row; active Police IT Officers can read all users
drop policy if exists "Read own user or active IT officer reads all" on public.users;
create policy "Read own user or active IT officer reads all"
  on public.users for select
  to authenticated
  using (
    (select auth.uid()) = id
    or (
      private.get_my_role() = 'police_it_officer'
      and private.get_my_account_status() = 'active'
    )
  );

-- Users can update only their own full_name; role and account_status cannot be self-modified
drop policy if exists "Users update own non-privileged fields" on public.users;
create policy "Users update own non-privileged fields"
  on public.users for update
  to authenticated
  using ((select auth.uid()) = id)
  with check (
    (select auth.uid()) = id
    and role = private.get_my_role()
    and account_status = private.get_my_account_status()
  );

-- 7. Police IT Officer Notifications table (Security, User Admin & System Health alerts)
create table if not exists public.it_notifications (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('security', 'user_admin', 'system')),
  event_type text not null,
  severity text not null default 'info' check (severity in ('info', 'warning', 'critical')),
  title text not null,
  message text not null,
  target_email text,
  actor_email text,
  ip_address text,
  metadata jsonb not null default '{}'::jsonb,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_it_notifications_unread_created
  on public.it_notifications (is_read, created_at desc);

create index if not exists idx_it_notifications_created
  on public.it_notifications (created_at desc);

revoke all on public.it_notifications from anon;
revoke all on public.it_notifications from authenticated;
grant select, update (is_read) on public.it_notifications to authenticated;

alter table public.it_notifications enable row level security;

drop policy if exists "Active IT officers read notifications" on public.it_notifications;
create policy "Active IT officers read notifications"
  on public.it_notifications for select
  to authenticated
  using (
    private.get_my_role() = 'police_it_officer'
    and private.get_my_account_status() = 'active'
  );

drop policy if exists "Active IT officers mark notifications read" on public.it_notifications;
create policy "Active IT officers mark notifications read"
  on public.it_notifications for update
  to authenticated
  using (
    private.get_my_role() = 'police_it_officer'
    and private.get_my_account_status() = 'active'
  )
  with check (
    private.get_my_role() = 'police_it_officer'
    and private.get_my_account_status() = 'active'
  );
