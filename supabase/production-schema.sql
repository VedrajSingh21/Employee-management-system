-- Candidate production schema for ONE organization per NEW isolated Supabase project.
-- There is no cross-organization isolation in this schema: every admin may see all rows.
-- Never provision another organization in the same database; multi-tenant hosting is not supported.
-- Not a migration: existing demo tables cause this transaction to abort.
-- See docs/production-readiness.md before applying. Never use real data
-- until real Supabase Auth and end-to-end authorization tests pass.
begin;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  full_name text not null,
  role text not null default 'employee' check (role in ('admin', 'employee')),
  created_at timestamptz not null default now()
);

create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  deadline date,
  assigned_to_id uuid not null references public.profiles(id) on delete cascade,
  category text default 'General',
  priority_level text not null default 'medium' check (priority_level in ('low', 'medium', 'high')),
  status text not null default 'new' check (status in ('new', 'accepted', 'completed', 'failed')),
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create index tasks_assignee_idx on public.tasks (assigned_to_id);
alter table public.profiles enable row level security;
alter table public.tasks enable row level security;

-- No browser role can create or promote profiles; trusted provisioning
-- must create an Auth user and profile using a server-side administrator.
revoke all on table public.profiles, public.tasks from public, anon, authenticated;
grant select on public.profiles to authenticated;
grant select, insert, delete on public.tasks to authenticated;
grant update (status) on public.tasks to authenticated;

-- Avoid a recursive RLS policy on profiles by looking up the caller in a
-- non-exposed schema. No caller-supplied ID, no user_metadata authority.
create schema ems_private;
revoke all on schema ems_private from public, anon, authenticated;
grant usage on schema ems_private to authenticated;

create function ems_private.has_role(required_role text)
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = required_role
  );
$$;

revoke all on function ems_private.has_role(text) from public, anon, authenticated;
grant execute on function ems_private.has_role(text) to authenticated;

create policy profile_read_self_or_admin on public.profiles
  for select to authenticated
  using (id = (select auth.uid()) or (select ems_private.has_role('admin')));

create policy task_read_admin_or_assignee on public.tasks
  for select to authenticated
  using (
    (select ems_private.has_role('admin'))
    or ((select ems_private.has_role('employee')) and assigned_to_id = (select auth.uid()))
  );

create policy task_create_admin on public.tasks
  for insert to authenticated
  with check (
    (select ems_private.has_role('admin'))
    and created_by = (select auth.uid())
    and status = 'new'
    and exists (
      select 1 from public.profiles
      where id = assigned_to_id and role = 'employee'
    )
  );

create policy task_delete_admin on public.tasks
  for delete to authenticated
  using ((select ems_private.has_role('admin')));

create policy task_update_assignee_status on public.tasks
  for update to authenticated
  using ((select ems_private.has_role('employee')) and assigned_to_id = (select auth.uid()))
  with check ((select ems_private.has_role('employee')) and assigned_to_id = (select auth.uid()));

-- Enforce the workflow even if the REST client bypasses the UI.
create function ems_private.enforce_task_transition()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if old.status is distinct from new.status and not (
    (old.status = 'new' and new.status = 'accepted')
    or (old.status = 'accepted' and new.status in ('completed', 'failed'))
  ) then
    raise exception 'Invalid task status transition' using errcode = '23514';
  end if;
  return new;
end;
$$;
revoke all on function ems_private.enforce_task_transition() from public, anon, authenticated;
create trigger enforce_task_transition
  before update of status on public.tasks
  for each row execute function ems_private.enforce_task_transition();

commit;
