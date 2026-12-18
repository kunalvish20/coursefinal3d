# CourseFlow Community Edition — 18 December 2026

This ZIP builds on **CourseFlow-FrameIO-3DPM-Merged-2026-12-18**. The existing Frame.io in-lesson video, CRM, checkout, Studio, Launchpad and recording-studio code are preserved.

## New community experience

- Public route: `/community`; legacy `/app/community` redirects to it.
- Logged-out users and logged-in users **without enrollment in a paid course** see exactly **two** recent text previews. Never the full feed.
- Paid-course enrollees and admins get all community posts and text replies/likes and can publish text or images.
- Image uploads accept JPEG, PNG, WebP, maximum 5 MiB; no video/audio/file attachments.
- Supabase Storage bucket `community-images` is private. Signed image URLs are issued only to entitled accounts.
- Post and comment moderation: user can remove own content; admin can remove all.
- Community follows CourseFlow blue/white design, responsive desktop/mobile layout, empty/loading/error states.

## Deploy in order

1. Configure existing `.env`/Supabase Auth/Razorpay/Frame.io integration according to existing README. Do not put service-role key in Vite env.
2. Apply **all existing versioned migrations in order**, THEN `supabase/migrations/202612180005_public_community.sql`. Back up database first and check migrations already applied.
3. Verify the private Supabase Storage bucket `community-images` and policies. Do not flip bucket to public.
4. Confirm `/community` loads in a signed-out session; exactly two posts visible. For a new community with no posts, preview is empty until someone posts.
5. Login without paid enrollment: verify the same 2 preview posts only.
6. Purchase a paid course; verify Razorpay server-side payment and enrollment claim; return to `/community`.
7. Test image uploads, comments, likes and moderation using multiple accounts. Test desktop/mobile and privacy in incognito.
8. Route `/community` through your SPA hosting fallback (existing `vercel.json` has Vite rewrite).

## Access rule
`has_community_access()` checks server-side:
- Current user is a CourseFlow admin, OR
- Current user has a **Supabase enrollment for a course with price > 0**.

A user who only registers, or who enrolls in a *free* course, does not receive full community access. Manual admin-granted enrollment to a paid course grants full access as well.

For the public preview, a SECURITY DEFINER RPC returns only two newest cards, text truncated to 650 characters and author display name. The full post table is protected by RLS and is not exposed to anonymous users or non-enrollees.

## Testing (local, without provider credentials)
- `npm test`: **52/52 PASS** (45 inherited + 7 new community/source-policy regression tests)
- Main React JSX: TypeScript parse diagnostics 0.
- Community React JSX: TypeScript parse diagnostics 0.
- Production Vite bundle: **NOT VERIFIED** (uploaded dependencies do not contain an executable Vite binary).
- Supabase migration/RLS: **NOT EXECUTED** against a running project.
- Real Razorpay/Frame.io/SMTP/TurboDev delivery: **NOT TESTED**.
- Real-world device checks: **NOT TESTED**.

## Security limits
- Signed image URL may be copied and accessed until expiry (15 minutes).
- Text previews are intentionally public. Do not post confidential content.
- Storage file extension/MIME checks and bucket size limits are enforced; production systems should additionally consider anti-malware scanning, abuse moderation and rate limiting.
- Browser-side text/image access controls are **not** a substitute for applying the SQL migration.
- Community is a discussion feed, **not a true instant-message service** (updates on reload).
- "SIAS3D-inspired" means similar discovery/member-gating concept; the full authenticated SIAS3D app was not accessible for a precise feature-by-feature comparison.

## Files changed
- `src/features/community/Community.jsx`
- `src/features/community/community.css`
- `src/main.jsx`
- `supabase/migrations/202612180005_public_community.sql`
- `tests/community.test.js`
