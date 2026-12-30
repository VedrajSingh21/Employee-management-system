# Employee Management System (EMS)

React 19, Vite 8 and Tailwind CSS task-management demonstration. The public demo is intentionally synthetic and browser-local. A separate workspace candidate uses Supabase Auth and database row-level security.

**[Portfolio demo](https://employee-management-system-theta-blue.vercel.app)**

> Use fictional information only. The live demo is not approved for workplace data. The workspace candidate passed real disposable local Supabase Auth, REST and Mailpit recovery checks in [CI](https://github.com/VedrajSingh21/Employee-management-system/actions/runs/52701012483). It has not been deployed or approved for real workforce records.

![Employee Management System Overview](docs/images/ems-banner.jpg)

## Run the demo (no API keys or database)

Use Node.js 22 or newer.

```sh
git clone https://github.com/VedrajSingh21/Employee-management-system.git
cd Employee-management-system
npm ci
npm run dev
```

Choose **Explore manager demo** for guided entry, then **Set up a demo employee** (sample fictional details are available). You can also select the Admin tab and use the publicly documented **synthetic demo** credentials: email `admin@123`, password `EMS`. Add a fictional employee, assign a task and sign out. Sign in as that employee to accept and complete the task. The demo's simulated reset queue and state stay in browser storage; do not enter real credentials or employee information. The default build makes no Supabase calls. Clear browser site data to reset the demo.

![Admin to Employee Task Workflow](docs/images/ems-workflow.jpg)

## Separate workspace candidate

The workspace is an explicit, separate build for one organization per dedicated database and deployment, not a runtime switch or multi-tenant SaaS. It loads only Supabase-authenticated, verified profiles, enables admin task assignment and employee-owned status changes, and uses verified Auth recovery rather than storing proposed passwords. Employee account provisioning/removal is a trusted operator action. No browser-side service keys, demo-login fallback, or local task storage are available in the workspace bundle.

Read the [release gate and isolated setup](docs/production-readiness.md) before configuring anything. **Do not connect this build to the public demo database or real records.**

```sh
# Only after configuring a separate disposable workspace via the guide
npm run dev:workspace
npm run build:workspace
```

## Verification (local, no external services)

```sh
npm run lint
npm test
npm run verify:builds
```

Tests include actual in-process PostgreSQL row-level policies and transition triggers with synthetic identities and a minimal Supabase Auth identity shim; mock Auth/REST adapter tests; and separate bundle checks. An optional headless Chromium smoke (Python Playwright + Chromium, run `python scripts/smoke-browser.py` after building with workspace credentials unset) checks the actual demo login, employee creation, assignment, acceptance/completion, sign-out and blocked unconfigured workspace, without external requests. The demo smoke is not a full Supabase Auth/PostgREST test; the separate real-stack gate is required. No hosted database, email or deployment access is needed for these checks. The separate [real-stack integration gate](docs/production-readiness.md#reproducible-real-stack-gate-separate-synthetic-only) can exercise actual local Supabase Auth, PostgREST and Mailpit recovery once native/Docker service artifacts are available.

## Scripts

- `npm run dev`, `npm run build`, `npm run preview`: browser-only demo (output `dist/`).
- `npm run dev:workspace`, `npm run build:workspace`: separate candidate (output `dist-workspace/`).
- `npm run lint`, `npm test`, `npm run verify:builds`: repeatable offline verification.

The old [demo SQL schema](supabase/schema.sql) is historical and deliberately insecure. Do not apply it. The isolated [workspace schema](supabase/production-schema.sql) and [policy smoke checks](supabase/production-policy-smoke.sql) are the candidate database baseline.
