# Employee Management System

A role-based Employee Management System (EMS) built with React, Vite, Tailwind CSS, and Supabase. Administrators can manage employees, assign tasks, and handle password reset requests, while employees can track and update their assigned tasks.

## Features

### Admin Dashboard
- **Add & Manage Employees**: Create employee accounts and remove team members.
- **Create & Assign Tasks**: Set task title, description, due date, category, and priority (`low`, `medium`, `high`).
- **All Tasks Overview**: Monitor all tasks across the team with status indicators.
- **Password Reset Requests**: Approve or reject employee password reset requests.

### Employee Dashboard
- **Task Summary Cards**: View counts for `New`, `In Progress`, `Completed`, and `Failed` tasks.
- **Task Workflow**: Accept new tasks and mark them as completed or failed:
  ```text
  new -> accepted -> completed
                  -> failed
  ```

## Tech Stack
- **Frontend**: React 19, Vite, Tailwind CSS v4, Lucide React
- **Backend / Database**: Supabase (`@supabase/supabase-js`) with local storage fallback for offline/demo use

## Getting Started

### Prerequisites
- Node.js 20+
- A [Supabase](https://supabase.com/) project

### 1. Clone and install dependencies
```sh
git clone https://github.com/VedrajSingh21/Employee-management-system.git
cd Employee-management-system
npm install
```

### 2. Configure environment variables
Copy `.env.example` to `.env` and add your Supabase credentials:
```sh
cp .env.example .env
```
```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-publishable-or-anon-key
```

### 3. Set up the Supabase database
Open your Supabase Dashboard → **SQL Editor** and run the SQL in [`supabase/schema.sql`](supabase/schema.sql) to create the `profiles` and `tasks` tables along with their RLS policies.

### 4. Start the development server
```sh
npm run dev
```

### Default Admin Login
Select the **Admin** tab on the login screen and sign in with:
- **Email**: `admin@123`
- **Password**: `EMS`

## Scripts
- `npm run dev` — Start the Vite development server
- `npm run build` — Build for production into `dist/`
- `npm run preview` — Preview the production build
- `npm run lint` — Run ESLint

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
  assets/       Static images and icons
  utils/        Supabase client and local storage helpers
supabase/
  schema.sql    Database schema and RLS policies
public/         Public static assets
```

## Production Notes
Before deploying to production with real user data:
- Replace the demo admin login (`admin@123`) with a real Supabase Auth admin account.
- Tighten the development RLS policies in `supabase/schema.sql` to restrict reads/writes by `auth.uid()` and user role.
- Never place a Supabase `service_role` key in `.env` or any `VITE_` variable.
