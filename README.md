# Employee Management System (EMS)

A role-based Employee Management System built with React, Vite, Tailwind CSS, and Supabase. Administrators manage team members, assign tasks, and handle password reset requests, while employees track and update their assigned work in real time.

**[Live Demo](https://employee-management-system-theta-blue.vercel.app)**

> **Demo only:** Use synthetic examples, not real employee information or workplace credentials. See [production readiness](docs/production-readiness.md) for the separate production baseline and release checklist.

![Employee Management System Overview](docs/images/ems-banner.jpg)

---

## Key Features

### Admin Workspace
- **Team Management**: Add new employee accounts and remove team members.
- **Task Assignment**: Create tasks with title, description, due date, category, and priority (`low`, `medium`, `high`).
- **Global Task Tracking**: Monitor all assigned tasks across the team with live status badges.
- **Password Reset Queue**: Review, approve, or reject employee password reset requests.

### Employee Workspace
- **Task Summary**: At-a-glance counts for `New`, `In Progress`, `Completed`, and `Failed` tasks.
- **Actionable Task Cards**: Accept incoming tasks and mark active tasks as completed or failed.

---

## How It Works

![Admin to Employee Task Workflow](docs/images/ems-workflow.jpg)

1. **Admin** signs in, adds employees, and assigns tasks with due dates and priorities.
2. **Employee** signs in to view their assigned queue and accepts new tasks (`new -> accepted`).
3. **Employee** updates the final outcome (`completed` or `failed`), which syncs immediately to the Admin overview.

---

## Tech Stack

- **Frontend**: React 19, Vite 8, Tailwind CSS v4, Lucide React
- **Backend & Database**: Supabase (`@supabase/supabase-js`) with `localStorage` fallback for offline/demo use
- **Deployment**: Vercel

---

## Getting Started

### Prerequisites
- Node.js 20+
- A [Supabase](https://supabase.com/) project

### 1. Clone and install
```sh
git clone https://github.com/VedrajSingh21/Employee-management-system.git
cd Employee-management-system
npm install
```

### 2. Configure environment variables
Copy `.env.example` to `.env` and add your Supabase project URL and publishable/anon key:
```sh
cp .env.example .env
```
```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-publishable-or-anon-key
```

### 3. Set up the Supabase database
Open your Supabase Dashboard → **SQL Editor** and run [`supabase/schema.sql`](supabase/schema.sql) to create the `profiles` and `tasks` tables and their RLS policies.

### 4. Start the development server
```sh
npm run dev
```

### Demo Admin Login
Select the **Admin** tab on the login page and sign in with:
- **Email**: `admin@123`
- **Password**: `EMS`

---

## Project Structure

```text
src/
  Components/
    Admin/      Employee management, task creation, global task list, reset requests
    Auth/       Login and password reset
    Dashboard/  Admin and employee dashboard views
    Layout/     Shared header and sidebar navigation
    Tasklist/   Employee task summary cards and task status actions
  Context/      Authentication and task state
  assets/       Static icons and images
  utils/        Supabase client and local storage helpers
supabase/
  schema.sql    Database schema and RLS policies
docs/
  images/       README banner and workflow illustrations
public/         Public static assets
```

## Available Scripts

- `npm run dev` — Start the Vite development server
- `npm run build` — Build for production into `dist/`
- `npm run preview` — Preview the production build
- `npm run lint` — Run ESLint

## Production Notes

The existing application and setup above are intentionally demonstration-only. Before any real-data deployment, follow [the production readiness guide](docs/production-readiness.md), including the separate [candidate production schema](supabase/production-schema.sql), authorization checks, and remaining Auth and UI release gates. Do not apply the candidate schema to the demo database or expose privileged keys in frontend variables.
