# Production readiness: separate from the public demo

The portfolio deployment is a **demonstration with synthetic data only**. Demo credentials, local browser storage, and `supabase/schema.sql` are intended for that use. Do not enter workplace records or real employee credentials in the demo.

This branch adds a **candidate database baseline**, not a completed production conversion. It must not be applied to the live demo or to a populated Supabase instance.

## Database baseline

Use [production-schema.sql](../supabase/production-schema.sql) only in a fresh, disposable Supabase project for validation. It is intentionally not an in-place migration. The baseline:
- Links profile identity to Supabase Auth, with user UUIDs as the primary key.
- Removes application-table grants from anonymous users.
- Allows authenticated users to view their own profile and assigned tasks; admins can view all profiles and tasks.
- Allows admins to create and delete tasks, but not assign privileges from the browser.
- Allows employees to change only the status of their own tasks, along the defined workflow.
- Requires a trusted backend or administrator to provision and remove accounts and profiles; browser clients cannot assign roles.

The policy design follows Supabase's [RLS](https://supabase.com/docs/guides/database/postgres/row-level-security), [column privileges](https://supabase.com/docs/guides/database/postgres/column-level-security), and [user management](https://supabase.com/docs/guides/auth/managing-user-data) guidance.

## Validation before use

In a disposable project with no records, apply the production schema as the project database administrator. Run [production-policy-smoke.sql](../supabase/production-policy-smoke.sql) in a transaction with the same administrator; the fixture records roll back. The script tests anonymous privileges, both roles' data visibility, assignment ownership, status permissions, invalid transitions, profile-role writes, and unauthorized creation/deletion. If a check fails, resolve it before proceeding. This branch does not claim those checks have been executed against a Supabase project.

## Remaining application release gate

- [ ] Add an explicit production mode with required Supabase configuration; never fall back to a demo login, local session, locally saved password, task record, or reset request in production.
- [ ] Authenticate through Supabase only and fail closed when a profile cannot be loaded. Provision the initial administrator as a real Auth user with an administrator profile in the isolated project; do not ship default credentials.
- [ ] Move employee invitation and account deletion to a trusted backend endpoint which verifies the caller's JWT and role. Store privileged service credentials server-side only, never in frontend environment variables.
- [ ] Replace the demo reset queue with Supabase Auth's verified password recovery flow. Do not retain proposed passwords.
- [ ] Propagate data-operation failures to the UI rather than saving locally and reporting success.
- [ ] Run the SQL policy checks plus end-to-end tests with admin, two employees, anonymous user, expired session, and unavailable network/DB. Confirm production and demo cannot share storage, accounts, or databases.
- [ ] Confirm owner approval, appropriate project settings, backups, and a staged migration/cutover plan before storing any real employee data.

No database changes or credential changes are part of this branch. This repository remains suitable for demonstration only until the release gate is complete.
