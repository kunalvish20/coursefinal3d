# CourseFlow + 3DPM merge test report — 2026-12-18

## Executed
- `npm test`: **PASS, 45/45** (34 existing CourseFlow tests + 11 new tests).
- JSX/JS parser check using TypeScript `transpileModule` over 11 frontend JS/JSX files: **PASS (no parser errors)**.
- Pure functional test cases:
  1. Cost calculation arithmetic — PASS
  2. Cost invalid inputs rejected — PASS
  3. Profit reconciliation — PASS
  4. Business break-even negative contribution — PASS
  5. Break-even quantity rounding — PASS
  6. ASCII STL parsing and bounds — PASS
  7. Degenerate triangle detection — PASS
  8. Binary STL parsing — PASS
  9. Unsupported file type rejection — PASS
  10. Supabase row-ownership SQL policies present — PASS (static only, not live RLS)
  11. Integrated CourseFlow routes and Frame.io player present — PASS (static)

## Could not verify
- `npm run build` — **BLOCKED**, `npm ci` exceeded tool installation time and the partial
  node_modules tree had no `vite` binary (`sh: vite: Permission denied`).
  This is not proof the app builds successfully or unsuccessfully.
- Browser visual/mobile UI and complete user interactions — **NOT RUN**.
- Supabase PostgreSQL migration execution and database RLS enforcement — **NOT RUN**.
- Live Razorpay payment, Frame.io playback, SMTP/TurboDev messaging — **NOT RUN**.
- 3DPM full functional parity — **NOT ACHIEVED** (see README for unported modules).

## Launch checklist
1. Install fresh dependencies on deployment environment and run `npm run build`.
2. Apply versioned Supabase migrations, confirm `lab_entries` RLS by testing two distinct users.
3. Test learner mobile and desktop page rendering and screen reader/keyboard behavior.
4. Import example STL/OBJ models, compare bounds to slicer reference output.
5. Exercise saved records, checklist, CSV output with authenticated user.
6. Test existing Frame.io playback access and prerequisite enforcement.
7. Verify Razorpay sandbox flows, refunds and recovery.
8. Test SMTP/TurboDev credentials and compliant consent flows.
