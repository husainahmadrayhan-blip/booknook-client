# MentorLagbe Client

Responsive Next.js App Router frontend for the MentorLagbe Smart Tuition & Mentorship Platform.

- **Live website (Production):** https://booknook-client-1wtc.vercel.app
- **API deployment:** https://mentorlagbe-api-husainahmadrayhan.vercel.app
- **API configuration:** The production API is `https://mentorlagbe-api-husainahmadrayhan.vercel.app`. Keep `MONGODB_URI`, `JWT_SECRET`, `INTERNAL_AUTH_SECRET`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, and `IMGBB_API_KEY` in the API project's environment variables. Keep `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_API_URL`, and the matching `INTERNAL_AUTH_SECRET` in the client project's environment variables.
- **Stack:** Next.js 16, React 19, TypeScript, Tailwind CSS, BetterAuth, Sonner.
- **Database design:** exactly four MongoDB collections — users, tuitions, applications, and payments. BetterAuth's credential accounts, sessions, verification and rate-limit storage are contained within users.
- **Features:** responsive landing page with live featured tuitions; server-side search, subject/class/mode filters and pagination; tuition details and student-only application flow; Student/Tutor/Admin dashboards with collapsible sidebar; saved tuitions; applicant decisions; admin moderation and transaction views; profile and ImgBB uploads; Stripe Checkout and signed Webhook handling; accepted-student reviews; dark/light theme; toast notifications.
- **Admin demo email:** admin@mentorlagbe.local (or the ADMIN_EMAIL configured for the deployment).
- **Admin password:** provisioned from ADMIN_PASSWORD in the private server/.env file. Do not publish the actual secret in this public repository; share evaluator credentials through the private assignment submission channel.
- **Tutor demo email:** tutor1@mentorlagbe.local. Run `npm run seed:tutor` from the client directory; it provisions the BetterAuth identity, connects it to the Express API, and reuses the two seeded tuition listings assigned to this tutor. A strong password is generated once and stored in the git-ignored client/.env.local; use that password in the private tutor-credentials submission field. Share evaluator credentials only through the assignment submission process.

## Run locally

Copy .env.example to .env.local and configure a valid MongoDB URI, BetterAuth secret, API URL and the same internal auth secret used by the server. Run npm install and npm run dev. For demo identities, run `npm run seed:admin` and `npm run seed:tutor` after configuring the private local environment variables.

In a separate terminal, run the server from the server directory. Use npm run seed for sample tuitions and npm run seed:admin in the client to create the BetterAuth admin identity.

Main packages: next, react, better-auth, mongodb, tailwindcss, typescript, tsx, sonner.


## Assignment 9 submission details

- **Live website:** https://booknook-client-1wtc.vercel.app
- **Server repository:** https://github.com/husainahmadrayhan-blip/MentorLagbe-project
- **Client repository:** https://github.com/husainahmadrayhan-blip/booknook-client
- **Demo Tutor:** `tutor1@mentorlagbe.local`; its one-time generated password is saved locally in `.env.local` after running `npm run seed:tutor`. Do not commit that password.
- **Demo Admin:** `admin@mentorlagbe.local`; its password is supplied through the private `ADMIN_PASSWORD` environment variable. Share it only through the private assignment submission channel.


## bKash Checkout

The Pro pricing page starts bKash Tokenized Checkout through the Express API. Configure the bKash credentials and merchant-approved BDT plan amounts only in the server deployment environment. The client never receives bKash secrets. The current checkout is a one-time payment; automatic monthly renewal is not enabled.
