-- LEGACY DEMO SCHEMA: not safe for production. The current browser demo needs no database.
-- Retained for historical reference; do not deploy it. See production-schema.sql.
-- Run this SQL in your Supabase Dashboard -> SQL Editor

create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  full_name text not null,
  role text not null default 'employee' check (role in ('admin', 'employee')),
  created_at timestamptz not null default now()
);

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  deadline date,
  assigned_to_id uuid not null references public.profiles(id) on delete cascade,
  category text default 'General',
  priority_level text not null default 'medium' check (priority_level in ('low', 'medium', 'high')),
  status text not null default 'new' check (status in ('new', 'accepted', 'completed', 'failed')),
  created_by text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.tasks enable row level security;

-- Development policies (tighten these before deploying to production)
create policy "Allow all access to profiles"
  on public.profiles
  for all
  using (true)
  with check (true);

create policy "Allow all access to tasks"
  on public.tasks
  for all
  using (true)
  with check (true);
