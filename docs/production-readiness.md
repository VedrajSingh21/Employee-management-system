# Workspace release gate

The portfolio deployment is a synthetic demo only. The default repository build is browser-local: no remote database, no provider credentials, no Supabase fallback. Never enter real employee records or passwords. The historical `supabase/schema.sql` is **not safe** and is not needed by the demo. No live deployment or database was changed by this branch.

## Organization boundary (single organization only)

This candidate supports **exactly one organization per dedicated database and workspace deployment**. The schema has no organization/tenant column: an administrator can read all profiles and tasks. Employee isolation is by authenticated assignee, not by tenant. Never provision an unrelated organization as another admin/employee in the same database. A separate organization needs its own isolated Supabase project and frontend deployment. Multi-organization SaaS requires a different schema and cross-tenant authorization tests; it is not supported by this candidate.

## Isolated candidate setup (trusted operator)

1. Create a **separate disposable local/test Supabase instance** with no real data. Never reuse the demo or a populated project. Apply [production-schema.sql](../supabase/production-schema.sql) as the database operator. Its transaction fails if matching tables already exist; it is not a migration.
2. Disable public user signup in Auth. Set up email delivery and exact redirect allowlisting for your isolated workspace origin. Use only test inboxes. Use the Auth dashboard's trusted operator action to invite/provision a synthetic admin and two synthetic employees. Roles are never sourced from editable Auth user metadata.
3. In the trusted SQL editor, add each verified Auth user's matching profile. Replace the example UUID with the actual UUID verified in the isolated Auth dashboard; no browser UI can create or elevate a profile.

```sql
-- Trusted operator only; examples use reserved synthetic addresses.
insert into public.profiles(id, email, full_name, role)
select id, email, 'Fixture Admin', 'admin'
from auth.users
where id = '00000000-0000-4000-8000-000000000001'
  and email = 'admin@ems.test';
-- Repeat with each employee's verified UUID/email and role 'employee'.
-- Confirm there is exactly one matching row before each operation.
```

Employee removal/disablement must be performed by a trusted operator using the Auth admin tools, after confirming the account and task impact; foreign keys cascade profile/assigned task deletion. No client stores or accepts a privileged key. Do not give browser users access to SQL or Auth administration. An automated, audited provisioning endpoint is future scope; manual operator provisioning is the supported candidate workflow.

4. Copy `.env.example` to `.env.production-workspace.local` and enter the isolated instance's URL and **publishable/anon** key only. Do not place service-role or secret keys in any `VITE_*` variable. The explicit mode rejects missing config, placeholder URLs, and non-publishable keys; it never falls back to demo.
5. Run `npm run dev:workspace`. For a separate candidate deployment use `npm run build:workspace` and its `dist-workspace/` output on a distinct origin (not the portfolio demo). Settings must allow recovery redirect to that exact workspace origin. No live service changes or real-data migration are authorized by this branch.

## Database and application boundary

- Profile UUID references `auth.users`. RLS grants only own profile for employees and all profiles for admins.
- Anonymous application-table grants removed. Profile role assignment is trusted-operator only.
- Admin can assign tasks to a provisioned employee, must be creator, and initially set `new`. Admin deletion is a database permission, not exposed as a browser task action.
- Employees can view their own tasks and update only `status`. A trigger enforces `new → accepted → completed/failed`. Server-side RLS and column privileges implement the real boundaries; the browser checks only improve UX and report errors.
- Production obtains the current user using Supabase Auth `getUser()`, verifies the profile UUID and role, and clears existing workspace records when the auth state changes. Recovery uses Supabase Auth's verified email flow. It does not store proposed passwords or demo credentials; the Supabase client maintains its own auth token store under a separate key.
- The UI uses a distinct build; no demo code is included. The demo ignores Supabase settings and remains synthetic.

See Supabase [RLS](https://supabase.com/docs/guides/database/postgres/row-level-security), [column privileges](https://supabase.com/docs/guides/database/postgres/column-level-security) and [user management](https://supabase.com/docs/guides/auth/managing-user-data).

## Validation and remaining release gate

`npm test` runs the exact production SQL and rollback-only smoke SQL in ephemeral PostgreSQL (PGlite) using a minimal synthetic Auth identity shim, plus mock Supabase client tests for configuration, UUID/role checks, read filtering, mutation and failures. `npm run verify:builds` checks both isolated builds and absence of demo login code in the workspace. GitHub CI repeats these checks. A local headless Chromium smoke also verified the actual demo workflow and fail-closed unconfigured workspace, with no attempted external network requests or runtime errors. These offline tests and demo smoke are distinct from the actual Supabase Auth/PostgREST/Mailpit gate below.

Before a real deployment:

- [x] Verify the isolated native Supabase integration with synthetic accounts and real Auth/REST/Mailpit (CI evidence below).
- [ ] Run [production-policy-smoke.sql](../supabase/production-policy-smoke.sql) under its database administrator. Ensure fixture transaction rolls back.
- [x] Actual local browser e2e with one admin, two employees, missing profile, anonymous and forged token denial, recovery inbox, no role escalation or cross-employee task access.
- [ ] Verify actual expired-session and prolonged provider/network failure recovery; test dedicated hosted staging Auth and SMTP delivery with authorized test inboxes.
- [ ] Confirm Auth settings, recovery email delivery/redirect restrictions, rate limits, monitoring, backups, credential management, access review, retention and migration/cutover plan before any real records.
- [ ] Obtain consent for a limited, dedicated single-organization pilot and owner approval for deployment and data migration. Nothing here authorizes actions on the existing public service.

Do not market the candidate as production-ready until those release gates pass.

## Reproducible real-stack gate (separate, synthetic only)

The executable runner `scripts/smoke-workspace.py` creates its own temporary Supabase project and private CLI home. It never accepts a remote URL, a linked project, existing credentials, real user inputs or external SMTP. It copies the actual candidate schema into a fresh migration, starts only Postgres/Auth/PostgREST/Mailpit, checks that users and records are empty before provisioning fictional accounts, builds the workspace with the **local public key only**, runs browser and direct REST assertions, and destroys only its own disposable local stack. A nonzero result means blocked or failed, never a pass.

Install the official CLI 3.8.0 and Python Playwright with its Chromium binary on a test machine. Run this command from the repository root (use an explicit CLI executable if it is not on PATH):

```sh
npm ci
python -m pip install playwright
python -m playwright install chromium
python -m unittest discover -s scripts -p 'test_workspace_gate.py'
python scripts/smoke-workspace.py --cli /path/to/supabase --runtime native
# A machine with Docker may use --runtime docker instead.
```

The public pull-request CI also attempts this gate on a standard GitHub-hosted Linux runner; it is deliberately not run on private repositories to avoid consuming private-runner minutes. The native runtime is experimental and requires access to the official artifact hosts. See [native runtime prerequisites](https://supabase.com/docs/guides/local-development/docker-and-native-runtimes) and [testing Auth emails with Mailpit](https://supabase.com/docs/guides/auth/testing-auth-flows). Only the synthetic browser, local API, and local captured recovery link are allowed during assertions. The test requires real password signin, signup denial, anonymous/forged-token denial, missing-profile denial, administrator assignment, cross-employee read/write restriction, role escalation denial, immutable task fields, transition enforcement, browser reload and password recovery via delivered Mailpit message. It does not certify hosted SMTP deliverability, retention, recovery of lost data, production session expiry or multi-organization isolation.

### Recorded real integration evidence

[GitHub Actions run 52701012483](https://github.com/VedrajSingh21/Employee-management-system/actions/runs/52701012483), exact code commit `e18bab6a3eb9c0167141fa8df64af1ac2f6d8f42`, completed both standard and real-local-workspace jobs successfully. Native Postgres/Auth/PostgREST/Mailpit initialized in a disposable stack. Tests passed actual authenticated fixture provisioning/sign-in, manager directory, signup/anonymous/forged/missing-profile denial, manager assignments, cross-assignee/role/title/transition denial, employee acceptance/completion and reload persistence. Mailpit captured the actual local recovery email, the link returned to the permitted browser origin, password change succeeded, the old password was rejected, and the new password worked. No external browser requests or runtime errors were permitted. Only synthetic data was used; this does not validate a hosted database, actual external email delivery, multiple organizations or production operations.

The first native attempt on the cloud computer could not resolve official GitHub/S3 artifact hosts. The above CI run exercised actual services on an authorized standard public runner instead. Offline gate-parser tests alone are not evidence of real Auth or recovery.
