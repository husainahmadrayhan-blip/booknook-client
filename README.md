# MentorLagbe Client

Responsive Next.js App Router frontend for the MentorLagbe Smart Tuition & Mentorship Platform.

- **Live site:** https://mentorlagbe-client.vercel.app`r`n- **Frontend preview:** https://booknook-client-1wtc-git-mentorlagbe-sync-husainahmadrayhan.vercel.app
- **API deployment:** https://mentorlagbe-api-husainahmadrayhan.vercel.app
- **API configuration:** Add `MONGODB_URI`, `JWT_SECRET`, and the shared `INTERNAL_AUTH_SECRET` to the API Vercel project; add `BETTER_AUTH_SECRET` and the same `INTERNAL_AUTH_SECRET` to the client Vercel project before testing production sign-in and data requests.
- **Stack:** Next.js 16, React 19, TypeScript, Tailwind CSS, BetterAuth, Sonner.
- **Database design:** exactly four MongoDB collections â€” users, tuitions, applications, and payments. BetterAuth's credential accounts, sessions, verification and rate-limit storage are contained within users.
- **Features:** responsive landing page with live featured tuitions; server-side search, subject/class/mode filters and pagination; tuition details and student-only application flow; Student/Tutor/Admin dashboards with collapsible sidebar; saved tuitions; applicant decisions; admin moderation and transaction views; profile and ImgBB uploads; Stripe checkout; accepted-student reviews; dark/light theme; toast notifications.
- **Admin email:** ADMIN_EMAIL in server/.env (default admin@mentorlagbe.local).
- **Admin password:** configured locally through ADMIN_PASSWORD; do not commit it. Share evaluator credentials only through the assignment submission process.

## Run locally

Copy .env.example to .env.local and configure a valid MongoDB URI, BetterAuth secret, API URL and the same internal auth secret used by the server. Run npm install and npm run dev.

In a separate terminal, run the server from the server directory. Use npm run seed for sample tuitions and npm run seed:admin in the client to create the BetterAuth admin identity.

Main packages: next, react, better-auth, mongodb, tailwindcss, typescript, tsx, sonner.

