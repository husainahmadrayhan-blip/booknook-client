# MentorLagbe Client

Responsive Next.js App Router frontend for the MentorLagbe Smart Tuition & Mentorship Platform.

- **Live URL:** Not deployed yet.
- **Stack:** Next.js 16, React 19, TypeScript, Tailwind CSS, BetterAuth.
- **Features:** landing page, tuition search/filter/pagination, tuition detail and apply form, Student/Tutor/Admin dashboard views, saved tuitions, applicant decisions, admin moderation, profile editing, ImgBB direct image upload, Stripe subscription checkout, reviews and dark/light theme.
- **Admin email:** value of `ADMIN_EMAIL` in `.env.local` (default `admin@mentorlagbe.local`).
- **Admin password:** set your own `ADMIN_PASSWORD`; do not commit it.

## Run locally
Copy `.env.example` to `.env.local`, set the real MongoDB URI, BetterAuth secret, API URL and matching internal auth secret. Then run `npm install` and `npm run dev`.

Build verification: `npm run build` succeeds when required build-time environment variables are supplied.

Admin BetterAuth identity: run `npm run seed:admin` after the API is running and after running the server seed script.

Main packages: `next`, `react`, `better-auth`, `mongodb`, `tailwindcss`, `typescript`, `tsx`.
