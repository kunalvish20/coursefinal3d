# CourseFlow — Engineering Upgrade & Honest Release Report

**Code package:** 18 December 2026. **Source:** existing CourseFlow React + Supabase + Electron app, not a replacement application.

> This is an **implementation and testable deployment candidate**, **not a certification that all requested enterprise LMS features or external integrations are live**. Do not treat code parsing or mocked unit tests as production E2E verification. See `TEST-RESULTS-2026-12-18.md`.

## P0 fixes and extensions implemented in this upgrade

| Area | Implementation | Primary files |
|---|---|---|
| Curriculum studio | Course list and contextual editor are exclusive views, rather than vertically stacked. Lesson persists before uploads can be attempted; editor remains open. | `src/Builder.jsx`, `src/main.jsx` |
| Save bug | UI-only `persisted` key removed before Supabase upsert to prevent invalid-column errors. | `src/lib.js`, `src/Builder.jsx` |
| Mux production video | Removed legacy `secure-media` Edge Function from deliverable. Dedicated Mux direct upload, chunk retries, progress, Abort, webhook/status sync, signed/drm playback tokens. Local IndexedDB video only in development demo mode. | `src/media.js`, `src/integrations/mux/chunkedUpload.js`, `supabase/functions/mux-media/`, `supabase/functions/mux-webhook/` |
| Video replacements | Pending replacement does not overwrite ready playback, verified upload-to-asset association before processing webhook, policy applied when new asset is ready. | `mux-media`, `mux-webhook`, `202612180002_core_hardening.sql` |
| Lesson completion | Removed dependency on VdoCipher video IDs. RLS-based entitlement and prerequisites checked; issued Mux session tied to current asset required. Refresh preserves original playback-session start. **Elapsed-session gating is not verified watch-time telemetry.** | `supabase/migrations/202612180002_core_hardening.sql` |
| Purchase lifecycle | Server-defined prices and captured-payment verification, HMAC callback/webhook, guest payment email, verified-email claim, recovery endpoint and learner action, captured-payment reconciliation worker. | `create-order`, `verify-payment`, `payment-webhook`, `claim-purchases`, `reconcile-payments`, `src/main.jsx` |
| Refund request | Admin refund-request button, provider refund API and pending status; webhook updates settled refund and enrollment revocation. | `src/main.jsx`, `refund-payment`, `payment-webhook` |
| CRM and abandoned leads | Partial enquiries plus guest checkout autosave to Supabase; stage preservation, basic deduplication per visitor, source/UTMs, opt-in tracking, admin composer and queue status timeline. | `src/main.jsx`, `supabase/functions/crm/`, migrations |
| SMTP communications | Server-only SMTP via a retrying SQL outbox worker, lead acknowledgements, verified-purchase email, admin send. SMTP credentials never shipped. **Supabase hosted Edge blocks ports 25 and 587; use 465 or a provider-supported alternative.** | `automation-worker`, `crm`, migration |
| WhatsApp integration | Queue/outbox, API adapter that is deliberately disabled until the actual TurboDev provider payload is confirmed. No fictitious success status or mock conversation inbox. | `automation-worker`, `crm` |
| Recording studio | Existing Electron recorder and recording tests retained. | `desktop/`, `tests/` |

## What remains unimplemented or not proven live

This source package is **not a completed implementation of every item in the supplied 480-line master prompt**. These items require additional work and/or live access:

- Frontend remains React **JSX**, not migrated to full TypeScript; `src/main.jsx` and `src/style.css` have not undergone the requested comprehensive component/design-system refactor.
- No full Mux DRM account provisioning or production device/browser DRM playback test; the `drm` policy is fail-closed if `MUX_DRM_CONFIGURATION_ID` is absent. Screen capture, external cameras and unauthorized copying cannot be categorically prevented. No server-side concurrent-device limit or trusted video watch-time integration has been demonstrated.
- No verified Mux upload and playback on real account, live Razorpay sandbox transaction/webhook, deployed SQL/RLS test, real SMTP delivery, or TurboDev approved-template delivery without customer-owned accounts and credentials.
- Generalized user-role RBAC (Instructor/Sales/Support), certificates, assignment grading, coupons, GST-compliant numbered invoices and receipt PDFs, complete refund/dispute reconciliation, and multiple LMS reporting/learning features are not fully implemented.
- No deployed production job schedule, provider-specific WhatsApp inbound conversations or media templates, provider-delivery acknowledgements, user-facing transactional email templates/attachments, or true exactly-once external message delivery. Outbox is at-least-once: a crash after provider delivery may result in retry duplicate.
- No full E2E browser, performance benchmarking/Lighthouse report, accessibility audit, browser screenshot/recording prevention validation, or externally provable clean production build. Existing Windows-installed node_modules lack the Linux native Rollup binary in this audit environment.
- Basic admin UI/marketing UI styles retained and improved locally; design has not been validated for all responsive breakpoints on production browsers.
- Lead autosave is debounced and may miss a form abandoned faster than the debounce/network latency; opt-in/privacy notices, lifecycle retention and consumer compliance need legal review and organization-specific configuration.

## Deployment instructions

1. **Do not upload any actual `.env.local` to source control.** The uploaded legacy ZIP contained a local env file, intentionally excluded here. Rotate any credentials that were previously shared/committed.
2. Install dependencies in the target OS with Node 20+ and a network-enabled environment: `npm ci`; run `npm test` and `npm run build` (a clean Linux install is necessary to obtain Rollup's Linux optional native package).
3. Create/choose a Supabase project. On a **fresh DB only**, run `supabase/schema.sql` in SQL editor. Then apply the migrations in filename order: `202612110001_hierarchy.sql`, `202612110002_recording_backups.sql`, `202612180001_crm_mux.sql`, `202612180002_core_hardening.sql`. On an existing production DB, **back up first** and apply only unapplied migrations, after reviewing schema drift. Migrations must not be blindly re-run. Confirm RLS grants and admin list for your real account. DB migration scripts were **not run** in this environment.
4. Set frontend values from `.env.example` as `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY`. Set provider keys in **Supabase Edge Function secrets**, NEVER `VITE_`. Configure `APP_ORIGIN` with exact site origin (including localhost if needed).
5. Deploy Edge Functions: `mux-media`, `mux-webhook`, `create-order`, `verify-payment`, `payment-webhook`, `claim-purchases`, `refund-payment`, `reconcile-payments`, `crm`, `automation-worker`.
6. Disable Supabase JWT verification **only for public webhook/guest/worker endpoints that implement their own authorization**: `mux-webhook`, `payment-webhook`, `create-order`, `verify-payment`, `crm`, `automation-worker`, `reconcile-payments`. CLI example: `supabase functions deploy mux-webhook --no-verify-jwt`. Keep JWT verification for user-admin endpoints `mux-media`, `claim-purchases`, `refund-payment`. Preserve function-level role checks. See Supabase CLI version requirements before running.
7. Configure Mux webhook URL `https://<PROJECT>.supabase.co/functions/v1/mux-webhook`, configure signing key and signing webhook secret. Use DRM configuration on a DRM-entitled Mux account, or **intentionally** opt into `MUX_VIDEO_POLICY=signed` for DRM-free access. Upload a real video, verify webhook, ready status, token playback and enrollment gating.
8. Configure Razorpay checkout webhooks at `https://<PROJECT>.supabase.co/functions/v1/payment-webhook` for `payment.captured`, `refund.processed`, `payment.dispute.created`; store the exact webhook signing secret. Verify success, pending, failed, captured but browser closed, duplicate webhooks, refunded and disputed orders.
9. Set SMTP provider on supported TCP port such as 465 or 2587. Configure DNS SPF/DKIM/DMARC at your domain for deliverability. Test inbox and retry behavior after deploying the queue worker.
10. **TurboDev:** inspect the actual provider API docs/approved templates from your account before enabling `TURBODEV_PAYLOAD_CONFIRMED=true`. The generic `{to,message}` adapter is only a candidate; update code to the real documented request fields/auth. Do not claim delivery until provider confirms it. Users must explicitly opt in where required.
11. Invoke `automation-worker` and `reconcile-payments` from a trusted scheduler (Supabase pg_cron + HTTPS, secure external cron, etc.) using secret `x-worker-secret: <AUTOMATION_WORKER_SECRET>`. Do not put the worker secret in browser code. Add logging/alerts and verify queues recover after worker interruption.
12. Verify email confirmation is enabled in Supabase Auth for guest purchase claims, test actual paid email matching, then run the complete go-live checklist in `TEST-RESULTS-2026-12-18.md`.

## Security posture

- Paid-course videos require server-issued signed tokens or configured DRM; **never create public Mux playback IDs**.
- RLS and server-side enrollment/lesson prerequisites are required; frontend hide/disable is not authorization.
- Payment amounts are taken from Supabase course records, not from the browser. Razorpay capture is re-queried server-side before enrollment.
- Mux watermarks are deterrents, not proof against screen recording. No browser-based application can guarantee capture prevention by screenshots, screen shares, extensions or an external camera.
- SMTP and payment signing keys remain server-only. Older leaked credentials must be rotated at source.
