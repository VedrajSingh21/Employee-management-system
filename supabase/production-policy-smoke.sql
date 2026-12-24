-- Run only in a disposable Supabase test project after applying
-- production-schema.sql. Fixtures and authorization checks roll back.
begin;

insert into auth.users (id, email) values
  ('00000000-0000-4000-8000-000000000001', 'admin@ems.test'),
  ('00000000-0000-4000-8000-000000000002', 'employee1@ems.test'),
  ('00000000-0000-4000-8000-000000000003', 'employee2@ems.test');
insert into public.profiles (id, email, full_name, role) values
  ('00000000-0000-4000-8000-000000000001', 'admin@ems.test', 'Test Admin', 'admin'),
  ('00000000-0000-4000-8000-000000000002', 'employee1@ems.test', 'Test Employee 1', 'employee'),
  ('00000000-0000-4000-8000-000000000003', 'employee2@ems.test', 'Test Employee 2', 'employee');

set local role anon;
do $$
begin
  if has_table_privilege(current_user, 'public.profiles', 'SELECT')
    or has_table_privilege(current_user, 'public.tasks', 'SELECT')
    or has_table_privilege(current_user, 'public.tasks', 'INSERT') then
    raise exception 'Anonymous role has forbidden data access';
  end if;
  begin
    perform 1 from public.tasks;
    raise exception 'Anonymous direct task read was allowed';
  exception when insufficient_privilege then null;
  end;
end $$;
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000001', true);
do $$
begin
  if (select count(*) from public.profiles) <> 3 then
    raise exception 'Admin should see all three fixture profiles';
  end if;
end $$;
insert into public.tasks (id, title, description, assigned_to_id, created_by) values
  ('00000000-0000-4000-8000-000000000011', 'Own task', 'Fixture', '00000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000001'),
  ('00000000-0000-4000-8000-000000000012', 'Other task', 'Fixture', '00000000-0000-4000-8000-000000000003', '00000000-0000-4000-8000-000000000001');
do $$
begin
  if (select count(*) from public.tasks) <> 2 then
    raise exception 'Admin should see all fixture tasks';
  end if;
  begin
    insert into public.tasks(title, description, assigned_to_id, created_by)
      values ('Invalid assignment', 'Fixture',
        '00000000-0000-4000-8000-000000000001',
        '00000000-0000-4000-8000-000000000001');
    raise exception 'Admin assigned task to non-employee';
  exception when insufficient_privilege then null;
  end;
  begin
    insert into public.tasks(title, description, assigned_to_id, created_by, status)
      values ('Invalid initial status', 'Fixture',
        '00000000-0000-4000-8000-000000000002',
        '00000000-0000-4000-8000-000000000001', 'completed');
    raise exception 'Admin bypassed initial status';
  exception when insufficient_privilege then null;
  end;
end $$;

select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000099', true);
do $$
begin
  if (select count(*) from public.profiles) <> 0 or (select count(*) from public.tasks) <> 0 then
    raise exception 'Authenticated account without a profile can read records';
  end if;
end $$;

select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000002', true);
do $$
declare changed bigint;
begin
  if (select count(*) from public.profiles) <> 1 then
    raise exception 'Employee should see only their own profile';
  end if;
  if (select count(*) from public.tasks) <> 1 then
    raise exception 'Employee should see only their assigned task';
  end if;

  update public.tasks set status = 'accepted'
    where id = '00000000-0000-4000-8000-000000000011';
  get diagnostics changed = row_count;
  if changed <> 1 then raise exception 'Assigned task update failed'; end if;

  update public.tasks set status = 'accepted'
    where id = '00000000-0000-4000-8000-000000000012';
  get diagnostics changed = row_count;
  if changed <> 0 then raise exception 'Cross-user task update was allowed'; end if;

  begin
    update public.tasks set title = 'Unauthorized edit'
      where id = '00000000-0000-4000-8000-000000000011';
    raise exception 'Employee title update was allowed';
  exception when insufficient_privilege then null;
  end;

  begin
    update public.profiles set role = 'admin'
      where id = '00000000-0000-4000-8000-000000000002';
    raise exception 'Employee role elevation was allowed';
  exception when insufficient_privilege then null;
  end;

  begin
    insert into public.tasks (title, description, assigned_to_id, created_by)
      values ('Unauthorized insert', 'Fixture',
        '00000000-0000-4000-8000-000000000002',
        '00000000-0000-4000-8000-000000000002');
    raise exception 'Employee task creation was allowed';
  exception when insufficient_privilege then null;
  end;

  begin
    update public.tasks set status = 'new'
      where id = '00000000-0000-4000-8000-000000000011';
    raise exception 'Invalid backward status transition was accepted';
  exception when check_violation then null;
  end;

  update public.tasks set status = 'completed'
    where id = '00000000-0000-4000-8000-000000000011';
  get diagnostics changed = row_count;
  if changed <> 1 then raise exception 'Assigned task completion failed'; end if;

  delete from public.tasks where id = '00000000-0000-4000-8000-000000000011';
  get diagnostics changed = row_count;
  if changed <> 0 then raise exception 'Employee task deletion was allowed'; end if;
end $$;

select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000001', true);
do $$
declare changed bigint;
begin
  delete from public.tasks where id = '00000000-0000-4000-8000-000000000011';
  get diagnostics changed = row_count;
  if changed <> 1 then raise exception 'Trusted admin task deletion failed'; end if;
end $$;
reset role;
rollback;
