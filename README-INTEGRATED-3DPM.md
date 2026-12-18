# CourseFlow + 3DPM Studio (integrated edition)

## What this package is

The **CourseFlow React/Vite + Supabase** project remains the application of record. The uploaded
`course website.zip` is a distinct **3DPM Studio Next.js + SQLite** application. Its Next.js server,
SQLite database, login, cookie sessions and `/api` handlers are **not merged directly**: shipping
two unrelated backends inside one login would break CourseFlow's Supabase security model.

Instead, compatible 3DPM functionality is **ported into CourseFlow** as user-facing React modules
styled to match CourseFlow's blue/white Manrope + DM Sans design.

## New pages

- `/app` learner overview includes 3D printing tools and business launchpad entry points.
- `/app/tools` 3D printing tools menu.
  - Interactive STL/OBJ model preview (canvas-based approximation, drag to rotate).
  - Local STL geometry diagnostics (dimensions and degenerate triangles; no repairs).
  - Print cost calculator with saved calculations and CSV export.
  - Business calculators: contribution, monthly profit, break-even and ROI.
  - Print Doctor: quick guidance for ten common print symptoms.
  - STL Finder: curated links to external model websites (check licences).
  - Utilities: unit conversions and CSV starter templates.
- `/app/launchpad` business launchpad menu.
  - Business setup records
  - Ten-step launch checklist
  - Business planning records
  - Product idea records
  - Pricing records
  - First-customer/order records

## Existing CourseFlow features preserved in the package

Frame.io inline learner player, curriculum studio, account flows, learner dashboard,
assessments, existing community, Razorpay Edge Functions, CRM, SMTP/WhatsApp integration
adapters, Electron recording studio and admin workflows.

No replacement auth, payment, video, CRM or database backend was installed.

## Run

1. `npm ci`
2. Set the variables in `.env.example` (and configure Supabase Edge Function secrets). Never commit real secrets.
3. Apply Supabase migrations in order, **including**
   `supabase/migrations/202612180004_3dpm_lab.sql`.
4. Deploy the original Supabase functions as specified in `README-FRAMEIO-INLINE.md`
   and other base-project READMEs.
5. `npm run dev`
6. Run tests: `npm test`; build: `npm run build`.

**Production requirements:** configure real Supabase project, email provider, payments,
Frame.io V4 API access and supported video asset/codec. Browser-based video is not DRM-protected.

## User data

New user-owned business planning records are stored in `public.lab_entries` with RLS.
Authenticated users can only read/write their own entries. Anonymous/local demo mode saves
lab drafts to localStorage only; demo content is not a production database.
Mesh files are inspected on-device and are not uploaded to your service.

## Important limits

The supplied 3DPM Next.js app was not a drop-in compatible React component library.
Consequently this release is **a practical integration, not a literal 100% port of 3DPM**.

Not yet ported (or not fully equivalent):
- Original 3DPM authenticated Next.js admin/API workflows and SQLite data/history;
- Full three.js model viewer and OBJ/3MF export pipelines;
- STL automatic repair / 3MF split and parametric mesh authoring;
- AI print-photo diagnosis, community attachment moderation and semantic sitewide search;
- Original 3DPM onboarding business reports and detailed charts;
- Full e2e deployed browser flows across every original module.

The supplied 3DPM reference implementation is **not included as executable production code**.
For exact feature parity, each module needs a separate Supabase data model and integration work.
Do not treat the feature tiles as promises of full original parity.

## Visual quality

- Consistent white / pale-blue / blue design aligned with CourseFlow.
- Responsive 3-column/2-column/1-column layout and accessible labels and focus.
- Reduced-motion aware hover and intro animation.
- Inline navigation using the existing CourseFlow app shell; no extra login.

## Testing

See `TEST-RESULTS-MERGE.md`. The scripts verify pure calculation and geometry logic,
route integrity, security policy presence, and existing CourseFlow tests.
Run a clean `npm ci` plus `npm run build` on target deployment runner.
Test live providers with credentials before launch.
