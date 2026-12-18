# CourseFlow + 3D Studio + Community — integrated navigation release
Date: 18 December 2026

## Base project and scope
Base: CourseFlow-FrameIO-3DPM-Community-Final-2026-12-18.zip.
Reference: user's `course website(1).zip`, a separate 3DPM Studio Next.js app.
The existing CourseFlow React + Supabase, Frame.io V4 inline-player integration, commerce, CRM, recording studio, and community database implementation were retained.

This update is an in-place UX/navigation and overview upgrade. It is NOT an exhaustive conversion of the separate Next.js 3DPM application. The Next.js/SQLite backend was not copied into CourseFlow.

## Implemented
- Expandable 3D Tools and Business Launchpad navigation with links for every ported tool.
- Deep links: `/app/tools/<tool>` and `/app/launchpad/<tool>` plus overview routes, instead of local-only selections.
- Overview: current course enrolments, completed lesson counts, assessments, per-course progress, quick actions and connected 3D workspace metrics (saved calculations, launch roadmap and product ideas).
- Public `/community`: remains accessible without signing in, limited to two public preview posts by the database RPC.
- Member `/app/community`: now renders inside authenticated CourseFlow learner layout, not as a redirect.
- Text and JPG/PNG/WebP image posts and replies/likes; paid-course membership access logic preserved.
- Improved mobile menus, responsive tool tabs, visible focus states, reduced-motion considerations and consistent CourseFlow styling.
- Versioned Supabase migrations retained; no destructive changes.

## Direct routes
/app — Learner overview
/app/learning — Course progress and course list
/app/community — Community within learner workspace
/community — Public community (2 previews)
/app/tools — Tools overview
/app/tools/studio — Local STL/OBJ mesh viewer
/app/tools/print-cost — Print costing
/app/tools/stl-fixer — Mesh diagnostics
/app/tools/stl-finder — Model library links
/app/tools/print-doctor — Troubleshooting
/app/tools/calculators — Business calculators
/app/tools/utilities — Other utilities
/app/launchpad — Launchpad overview
/app/launchpad/setup — Business setup
/app/launchpad/checklist — Launch checklist
/app/launchpad/plan — Business planning
/app/launchpad/products — Product shortlist
/app/launchpad/pricing — Pricing
/app/launchpad/customers — First customer/order records

## Tests
- `npm test`: 57 tests PASS, 0 failed.
- Five new navigation/workspace tests were added, plus updated community route assertion.
- Production bundle: NOT VERIFIED; npm ci timed out due to environment dependency download.
- Actual responsive rendering: NOT VERIFIED in browsers; CSS media queries updated.
- Live Supabase RLS, payments, Frame.io playback, image uploads: NOT TESTED; requires credentials and deployed services.

## Known scope limits
- The 3D Studio uses a lightweight local STL/OBJ mesh renderer, not the original full Three.js/3MF experience.
- STL Fixer is a diagnostics tool, not full geometry repair.
- Community uses database queries/refresh rather than realtime chat.
- API/provider secrets, database migrations and paid Frame.io access require deployment.
- Video playback availability, embedded content access and screenshot protection depend on provider and client environment. No guaranteed recording prevention.

## Deploy
1. Extract and run `npm ci` from a network-enabled development environment.
2. Configure values from `.env.example`; do not put provider secrets in React client variables.
3. Apply versioned Supabase migrations through `202612180005_public_community.sql` in order.
4. Deploy Supabase Edge Functions; configure Frame.io API access, Razorpay, CRM/email, and messaging providers as applicable.
5. Run `npm test` and `npm run build`.
6. Test public /community in a private browser session and /app/community with a paid enrolled user.
7. Test mobile/tablet/desktop navigation, workspace CRUD, and Frame.io playback with real credentials.

## Security
Do not ship `.env.local`; it is excluded from the ZIP. Check Supabase RLS and image bucket policies on deployment.
