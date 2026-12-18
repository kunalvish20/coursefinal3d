# CourseFlow — Test Execution Report

**Execution date:** 18 December 2026. **Scope:** updated source code package as delivered. **Environment:** Linux code inspection using earlier Windows-installed dependency tree; no connected live Supabase/Mux/Razorpay/SMTP/TurboDev accounts.

## Actually executed

| Test suite or check | Result | Meaning |
|---|---|---|
| `npm test` — pre-existing curriculum/learning logic | **9 passed** | Chapter ordering, locked/unlocked lesson flows, assessment prerequisite progress. |
| `npm test` — Mux chunked upload unit tests | **10 passed** | HTTPS origin requirement, empty upload rejection, HTTP byte ranges, 308 acknowledgements, retries, cancellation, progress, stalled-server protection. Mock HTTP fetch, not real Mux. |
| `npm test` — Electron recorder settings/tools | **7 passed** | Recording presets, bit rate/codec config logic, output guards and backup-related checksum/offset tests. |
| `npm test` — static project integrity/security contracts | **6 passed** | Relative import resolution, no legacy video Edge Function, presence of key signature/authorization contracts, no embedded `.env.local`. Static checks are not proof of runtime security. |
| **TOTAL automated Node tests** | **32 passed / 0 failed** | All suites actually run with `node --test tests/*.test.js`. |
| Babel JS/JSX/TS syntax parsing | **Passed** | Syntax checked across source and Edge Function TypeScript; does NOT type-check or bundle. |
| `npm run build` | **BLOCKED (not a pass)** | `Cannot find module @rollup/rollup-linux-x64-gnu` — dependency tree from Windows lacks Linux Rollup binary. Must rerun after `npm ci` on deployment host. |

## Not executed — must NOT be called passed

| Critical E2E/provider case | Status | Required environment |
|---|---|---|
| Supabase migration application + RLS tests | **Not run** | Connected test Supabase PostgreSQL project and non-production migration review. |
| React production build / mobile browser visual QA | **Not verified** | Clean Node install, Vite build, browser automation/devices. |
| New admin lesson -> Mux upload -> asset ready -> DRM playback | **Not run live** | Mux entitled account, private assets, real Edge Functions and test video. |
| DRM screen recording/casting/HDCP | **Not run** | Real supported browser/device and Mux DRM provisioned. No guarantee of universal capture prevention. |
| Razorpay guest payment -> webhook -> email claim -> enrollment | **Not run live** | Razorpay sandbox account, Webhook secret, Supabase Auth. |
| Refund processed and dispute access revocation | **Not run live** | Razorpay sandbox webhook events and DB. |
| SMTP inbox delivery + retry | **Not run live** | SMTP provider on Supabase-allowed port (not 25 or 587), worker schedule, provider credentials. |
| TurboDev approved WhatsApp template | **Not run; adapter disabled** | Real provider endpoint, approved message schema and opt-in. |
| Partial-form abandon + CRM stage across refresh/browser close | **Not run E2E** | Deployed application with a test Supabase DB. |
| Cross-browser accessible UI / Lighthouse / concurrency / security penetration | **Not run** | Devices, staging and monitoring. |

## Go-live verification cases (manual execution required)

1. **ADMIN-01:** Admin creates draft course, chapter, subtopic and lesson. Save returns DB success; editor stays open and refresh preserves data.
2. **ADMIN-02:** Before lesson save, video upload action disabled; after save, admin uploads real >100 MB file and sees progress, pending, ready. Cancel/retry tests.
3. **MUX-01:** Student not enrolled requests token — HTTP 403. Enrolled student gets signed token for same lesson. Replaced video keeps previous ready playback until new asset ready. Confirm no public playback ID.
4. **MUX-02:** Run real DRM playback in Chrome/Edge/Safari on relevant devices. Check platform recording restrictions individually; document unsupported combinations.
5. **LESSON-01:** Student cannot complete without valid current-asset playback session; completed lesson + pass required assessment opens next; replace asset resets session record.
6. **PAY-01:** Guest pays verified order, closes browser before callback, later email-verifies account and clicks Recover paid purchase. Exactly one enrollment.
7. **PAY-02:** Reject forged signatures, wrong amounts, failed payments, duplicate captured webhook, claim by a different verified email.
8. **PAY-03:** Admin requests refund — status pending. After confirmed full refund webhook revoke last paid enrollment; duplicated event has no additional effect.
9. **CRM-01:** Fill only name/email, leave checkout; lead appears as partial in CRM. Submit full enquiry; stage updates, UTM/source captured, no duplicated lead. Admin stage remains contacted after visitor autosave.
10. **CRM-02:** Queue email and WhatsApp from admin, verify SMTP receipt and TurboDev delivery. Opted-out WhatsApp send rejected. Broken provider produces retried/dead outbox status.
11. **SEC-01:** Student cannot list other users' paid orders, bypass RLS, read SMTP provider keys or invoke admin-only refunds/uploads.
12. **QA-01:** Run clean production build, visual regression checks in Chrome/Edge/Safari/mobile, keyboard navigation, reduced motion, complete course purchase and enrollment journey.

## Commands to reproduce

```bash
npm ci
npm test
npm run build
```

A passing test result must come from your deployment/staging environment, not from this report or mock-only tests.
