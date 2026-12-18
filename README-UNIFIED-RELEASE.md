# CourseFlow Unified Landing + LMS Release

## What is merged

This is **one React/Vite + Supabase application**. The supplied 3D Printing Millionaire
landing (original `CourseLandingPage`, workshop CSS, program copy, gold styling,
creator artwork, legal pages) is integrated at `/`. It is not a second Next.js server.
The preexisting CourseFlow React + Supabase codebase remains the backend/frontend
base: student dashboard `/app`, admin `/admin`, 3D tools `/tools`, public community
`/community`, free bento builder `/tools/bento-builder`, Business Launchpad,
Razorpay guest checkout, Frame.io in-dashboard video, CRM, SMTP and TurboDev adapters.

### Strict color boundary

- Marketing `/`: original **gold/yellow** (`#C9932F`) and dark workshop design.
- CourseFlow LMS / CRM / Community: original **blue / white** (`#2458E8`, white).
- Marketing CSS is scoped to `.sw5`; global dashboard tokens remain blue.
- CourseFlow legacy public homepage is preserved at `/academy`.

### Landing purchase CTA

The landing's `data-enroll` buttons and sticky mobile button now select a published
Supabase course. Set `VITE_LANDING_COURSE_ID` to the exact published course ID to
guarantee a single destination. Without it, the app matches published courses with
`3d`, `printing`, or `millionaire` in title/category/description; if ambiguous,
the visitor sees `/courses`. Existing `/course/:id` contains the guest buyer form
and server-side Razorpay verification. On a verified guest payment, the app shows
`/checkout/success` with **Create Account** and **Sign In** buttons; only authenticated,
server-verified purchase claims grant enrollment. Reloading the transient success
page correctly does not claim payment status without a verified checkout session;
login/recovery remains available.

### Supported routes

`/`, `/academy`, `/courses`, `/course/:id`, `/checkout/success`, `/login`,
`/app`, `/admin`, `/community`, `/tools`, `/tools/bento-builder`,
`/privacy-policy`, `/terms-and-conditions`, `/refund-policy`, `/contact`.
Original landing footer resource links redirect to applicable existing course/tool pages.

### Configuration and deployment

1. Copy `.env.example` to `.env.local`; fill public `VITE_SUPABASE_URL`,
   `VITE_SUPABASE_ANON_KEY`, and `VITE_LANDING_COURSE_ID`.
2. Deploy SQL migrations (in order) **against a backed-up, verified Supabase
   environment** and deploy needed Supabase Edge Functions.
3. Configure Razorpay key, webhook secret, capture and claim-purchases correctly.
   Configure SMTP via supported port, approved TurboDev adapter, and Frame.io V4
   account credentials if using the inline Frame.io lesson player.
4. Run `npm install`, `npm test`, `npm run build`, `npm run dev`; only deploy after
   production build and real end-to-end provider tests pass.
5. Configure SPA route fallback so refresh of `/app/*`, `/course/*`, `/tools/*`
   serves `index.html`.

## Important limitations

- The prior user instruction explicitly switched videos from Mux to **Frame.io**.
  This release retains Frame.io and does not replace it with Mux.
- Marketing visual source is ported from Next.js to Vite; exact pixel parity must
  be checked in real browsers. Supabase courses/prices must exist.
- Frame.io V4 API and playback requires real account permissions, OAuth, video format,
  and configured Edge Function; not verified here. Screenshot/screen recording
  cannot be universally prevented.
- Community keeps existing public-preview/paid-membership access model until
  separate RLS migrations implement broader participation rules.
- Existing Bento builder and 3D tools are retained, but real mesh export and mobile
  touch behavior were not executed in this environment.
- Original legal copy was ported from landing. Review policies for your actual
  payments, CRM use, consent, and applicable law before publishing.
- This is a local integration package, **not** a claim of a production-tested release.

See `TEST-RESULTS-UNIFIED.md` for observed validations.
