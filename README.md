# MentorLagbe Client

Responsive Next.js App Router frontend for the MentorLagbe Smart Tuition & Mentorship Platform.

- **Live URL:** Not deployed yet.
- **Stack:** Next.js 16, React 19, TypeScript, Tailwind CSS, BetterAuth, Sonner.
- **Features:** responsive landing page with live featured tuitions; search, subject/class/mode filters and pagination; tuition details and student-only application flow; Student/Tutor/Admin dashboards with collapsible sidebar; saved tuitions; applicant decisions; admin moderation and transaction views; profile and ImgBB uploads; recurring Stripe checkout; accepted-student reviews; dark/light theme; toast notifications.
- **Admin email:** value of `ADMIN_EMAIL` in `.env.local` (default `admin@mentorlagbe.local`).
- **Admin password:** set your own `ADMIN_PASSWORD`; do not commit it.

## Run locally
Copy `.env.example` to `.env.local`, set a valid MongoDB URI, BetterAuth secret, API URL and the same internal auth secret used by the server. Run `npm install` and `npm run dev`.

Build verification: `npm run build` succeeds. A valid MongoDB URI is required for BetterAuth index setup and runtime auth.

Admin BetterAuth identity: run `npm run seed:admin` after the API is running and after running the server seed script.

Main packages: `next`, `react`, `better-auth`, `mongodb`, `tailwindcss`, `typescript`, `tsx`, `sonner`.
