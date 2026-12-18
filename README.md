# Courseflow Academy

A white-and-blue, responsive course-selling and learning platform. React + Vite frontend; Supabase Auth, Postgres, private Storage and Edge Functions backend. Razorpay is the optional payment provider (INR). No separate Node server is needed.

## 1. Run locally (preview without credentials)

Requirements: Node.js 20.19+ or 22+, npm.

```bash
npm install
npm run dev
```

Open the URL shown in your terminal (normally http://localhost:5173). Click **Sign in → Preview as student** or **Preview as admin**. Demo uses browser localStorage, includes sample courses and a sample assessment after lesson 2, and does not collect real payments or upload files. Sign out to switch roles. To reset the demo, remove `cf-data-v1` and `cf-session` from localStorage. The sample course has no actual video files. Demo placeholders can be marked complete for testing.

## 2. Connect Supabase (real backend)

1. Create a fresh project at https://supabase.com/dashboard.
2. Open **SQL Editor → New query**. Paste the entire `supabase/schema.sql`, then Run once. Do not run it on an existing database without reviewing table names and policies.
3. Get the Project URL and publishable/anon key from the project's Connect dialog or API keys settings. Copy `.env.example` to `.env` and set:

```env
VITE_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_PUBLISHABLE_OR_ANON_KEY
VITE_DEMO_MODE=false
```

Never put a service role key or Razorpay secret in a VITE_ variable. Restart Vite after changing env vars. With both Supabase credentials present, demo mode is automatically disabled.
4. In Authentication URL Configuration set Site URL and permitted redirect URLs for local and production origins, including `/app` and `/reset`. Enable email/password authentication. Sign up through the app; confirm email if required. Configure production SMTP and rate limits in Supabase before launch.
5. Promote your own confirmed account in SQL Editor (replace the example email):

```sql
insert into public.admins(user_id)
select id from auth.users where email = 'your-admin@example.com'
on conflict do nothing;
```

Sign out and sign back in. Open **Admin studio**. Regular students cannot promote themselves. To remove an admin, delete that user's row in `public.admins` in SQL Editor. There are no hard-coded live admin passwords.

## 3. Publish your first course

Admin studio → Courses → New course. Enter title, description, category, instructor, price in rupees (0 = free), and optional cover image URL. Leave it as a draft initially. Open Curriculum, add lessons with unique ascending positions and durations, upload MP4/WebM videos to the private `course-videos` bucket. Saving an even-numbered lesson opens an assessment editor automatically if there is no checkpoint yet. Add questions, four options, choose correct answers and pass percentage; save. Checkpoints can be placed after any lesson or removed by admin. Add them after lessons 2, 4, 6 etc. for the requested every-two-videos pattern. **A checkpoint must be configured and saved by the admin; the software does not invent course-specific questions.** Finally publish the course. Free courses self-enroll; paid courses require Razorpay or manual enrollment by admin.

Students see only the next unlocked lesson. In live mode the player enables Mark complete after playback ends; database RPCs enforce lesson ordering and passing configured assessments, and answer keys are not returned to students. The progress RPC does not cryptographically prove video watch time: determined users could call the completion endpoint directly or seek to the end. Video signed URLs expire after one hour and can be shared until expiry; this is access control, not DRM. Long uploads may require Supabase resumable uploads, larger storage limits, or a streaming provider; this implementation uses standard Storage upload. Keep original videos backed up; storage objects are not automatically deleted when a lesson is deleted/replaced.

## 4. Enable Razorpay (optional, needed for self-service paid courses)

Create Razorpay test keys in your Razorpay account. Install Supabase CLI, authenticate and link the project:

```bash
npx supabase login
npx supabase link --project-ref YOUR_PROJECT_REF
npx supabase secrets set RAZORPAY_KEY_ID=rzp_test_REPLACE RAZORPAY_KEY_SECRET=REPLACE RAZORPAY_WEBHOOK_SECRET=REPLACE_WITH_YOUR_WEBHOOK_SECRET
npx supabase functions deploy create-order
npx supabase functions deploy verify-payment
npx supabase functions deploy payment-webhook --no-verify-jwt
```

In Razorpay configure payment capture and add a webhook endpoint:
`https://YOUR_PROJECT_REF.supabase.co/functions/v1/payment-webhook`
Select `payment.captured`, and use the exact webhook secret from the command. Test with test keys and a small-priced course before switching to live keys. Edge functions validate the signed-in user, fetch authoritative pricing, verify HMAC signatures and captured INR payment amount, and enroll the student atomically. Webhooks support recovery when a buyer closes checkout. Payment refunds, taxes/GST invoicing, subscriptions, chargebacks and automatic refund-based access revocation are not implemented; manage those separately and reconcile payments before going live. Courses with existing order records cannot be deleted; unpublish instead. Avoid sharing secrets. If an order is captured but not reflected, check function logs and Razorpay webhook delivery; manually reconcile before charging again.

## 5. Deploy frontend

```bash
npm run build
npm run preview
```

Push this directory to GitHub, import it into Vercel or another Vite-compatible static host. Build command `npm run build`, output directory `dist`, add the two VITE Supabase environment variables and `VITE_DEMO_MODE=false`. `vercel.json` provides SPA routing. Configure Supabase Auth redirect URLs to match the deployed origin. Supabase hosts the backend; it is not a static React hosting service.

## What is included

- Public landing page, course search/category filter, course detail/checkout.
- Email signup/signin, password reset, student and admin authorization.
- Student overview, enrolled courses, ordered lessons, private video playback, progress, scored multiple-choice assessments with retries.
- Community posts, categories, likes, comments, lesson discussions, admin announcements/moderation.
- Admin course/lesson/assessment editor, publish/unpublish, price, cover image, instructor, student enroll/revoke, assessment results, payment records, brand name/headline/tagline/accent editing.
- Responsive navigation, mobile/desktop layouts, subtle transitions, reduced-motion support.
- SQL row-level security, separate admin roles, private storage, signed playback URLs, verified payment functions.

## Verification and launch checklist

`npm test` exercises six pure logic cases for lesson locking, assessment gating and progress. All six passed during packaging. Source syntax was checked with the available TypeScript parser. Dependency installation was blocked in the packaging environment by npm DNS/network access, so a Vite build and browser visual smoke test could not be executed here. Supabase/Razorpay credentials were not provided; the SQL, RLS, email delivery, upload/playback, checkout/webhook and mobile layout need live integration testing on a fresh project before real customer launch. This is a source-code starter, not a claim of a deployed or fully production-certified system.

Suggested acceptance flow: sign up as admin and learner in separate browsers; publish test course with four videos and quizzes after 2/4; enroll; verify lesson 3 locked until passing quiz 2; verify a failed quiz does not unlock it; test private video access from an unenrolled account; post and reply; verify learner cannot enter admin or mutate payment data; test free and Razorpay test-mode purchase, webhook replay, and mobile layout. Add real content, policies (privacy, terms, refund), support contact, backups and monitoring before launch.

## V3 recording upgrade
See [README-STUDIO.md](README-STUDIO.md) for desktop installation, profile setup, Google Drive and current verification limits.
