# Employee Management System

Employee Management System (EMS) is a web app for managing an employee roster and coordinating assigned work. Administrators onboard employees and create tasks; employees review their own task queue and update task progress.

> **Project status:** This repository is a development/demo project. See [Security and production readiness](#security-and-production-readiness) before using it with real users.

## Features

### Admin workspace

- Register and remove employee profiles.
- Create tasks with a description, assignee, deadline, category, and priority.
- Review tasks across the team, including assignee and status.
- Review employee password-reset requests.

### Employee workspace

- View tasks assigned to the signed-in employee.
- See task deadlines, priority, and counts by status.
- Accept new tasks, then mark accepted tasks as completed or failed.

### Task statuses

Tasks follow this workflow:

```text
New -> Accepted -> Completed
                 -> Failed
```

## Technology

- React 19
- Vite
- Tailwind CSS
- Supabase JavaScript client
- Lucide React

## Run locally

### Prerequisites

- Node.js 20.19+ or 22.12+
- npm
- A Supabase project

### Setup

1. Install the dependencies:

   ```sh
   npm ci
   ```

2. Create a `.env` file in the project root and configure your Supabase project:

   ```env
   VITE_SUPABASE_URL=your-supabase-project-url
   VITE_SUPABASE_ANON_KEY=your-supabase-publishable-or-anon-key
   ```

3. Start the development server:

   ```sh
   npm run dev
   ```

Vite prints the local development URL in the terminal.

## Supabase data requirements

The app expects a `profiles` table with profile fields including `id`, `email`, `full_name`, and `role`. Roles used by the interface are `admin` and `employee`.

The `tasks` table is expected to contain `title`, `description`, `deadline`, `assigned_to_id`, `category`, `priority_level`, `status`, and `created_by`. The app reads related profile details for task assignees, so configure a relationship from `tasks.assigned_to_id` to `profiles.id`.

Task status values are `new`, `accepted`, `completed`, and `failed`. This repository does not include database migrations or Row Level Security (RLS) policies. Configure and test your schema, authentication settings, relationships, and RLS policies in Supabase before deployment.

## Available commands

- `npm run dev` - Start the Vite development server.
- `npm run build` - Create a production build in `dist/`.
- `npm run preview` - Preview a production build locally.
- `npm run lint` - Run ESLint.

## Project structure

```text
src/
  Components/
    Admin/      Employee management, task creation, global task list, reset requests
    Auth/       Login and password reset
    Dashboard/  Admin and employee dashboard views
    Layout/     Shared header and sidebar navigation
    Tasklist/   Employee task summary cards and task status actions
  Context/      Authentication and task state
  assets/       App images and static assets
  utils/        Supabase client and local storage helpers
public/         Static public assets
```

## Security and production readiness

**Do not use the current demo and local fallback flows for real accounts or sensitive data.** The current implementation includes a demo admin login path, can store fallback employee credentials in browser `localStorage`, and stores password-reset requests (including the proposed password) in `localStorage`. Browser-local data is not a secure or shared user database.

Before deploying for real users:

1. Remove the demo login and local credential fallbacks.
2. Replace the browser-local password-reset request flow with a secure authentication recovery process that never stores proposed passwords in `localStorage`.
3. Enforce authorization in Supabase with reviewed RLS policies; hiding or showing a dashboard in the client is not authorization.
4. Use only a Supabase publishable/anon key in the browser. Never expose a service-role key in frontend code or a `VITE_` variable.

The `.env` file is ignored by Git. Public visibility of the repository does not make frontend environment variables secret: values prefixed with `VITE_` are included in the client build.

## License

No license is currently included. Making this repository public does not grant permission to reuse, modify, or redistribute its code. Add a license if you want to grant those permissions.
