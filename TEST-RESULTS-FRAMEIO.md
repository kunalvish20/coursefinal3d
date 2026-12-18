# CourseFlow Frame.io Edition — test execution results
Date: 2026-12-18

## Locally executed
- `node --test tests/*.test.js` — details in `reports/frameio-tests.log`.
- JSX/JS parser validation — details in `reports/frameio-syntax.log`.
- `npm run build` attempted against a previously supplied Windows-targeted node_modules folder — **BLOCKED by missing Linux @rollup/rollup-linux-x64-gnu dependency**. Not an application-level compilation pass. Details in `reports/frameio-build-attempt.log`.

## Provider / real environment tests NOT executed
- Supabase SQL migration syntax, RLS, service-role function permissions (no database connection).
- Frame.io share URL playback by real invited and non-invited viewers; Downloads OFF; password and expiry.
- Browser-based course editor and link confirmation with a live Supabase session.
- Razorpay test transaction, enrollment and refund flows.
- SMTP and TurboDev actual outbound delivery.
- Screen capture and DRM behavior across browsers/devices.

Production launch requires manual verification of the above items. Static tests do not prove authorization security on a live database or actual prevention of downloads.
