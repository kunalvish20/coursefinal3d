# CourseFlow — Frame.io Share Link Edition (18 December 2026)

## What's implemented
- Preserves existing React/Supabase courses, guest Razorpay commerce, Supabase Auth, CRM, SMTP/TurboDev adapters and Electron studio.
- Removes Mux controls from the lesson editor/player and retires Mux Edge Function upload/playback/webhooks (HTTP 410). Historical Mux database fields remain for non-destructive migration.
- Admin pastes a **Frame.io hosted Share Link** in a saved lesson; this link is validated and stored in a separate no-client-SELECT table.
- Students see a **Watch on Frame.io** action only when the lesson is linked. Edge Function checks enrollment, published course and prior lesson/assessment progress before issuing the link.
- Completion uses an opening timestamp plus elapsed-time gate, not Frame.io watch telemetry. This **does not prove** that the student watched the content.
- Course publishing requires every lesson to have a Frame.io share row. No iframe embed or URL pretending to be a stream.

## Setup (Supabase project with existing CourseFlow migrations)
1. Back up production database. Deploy the updated frontend (build requires compatible Node/npm dependencies).
2. Apply `supabase/migrations/202612180003_frameio_links.sql` after migration `202612180002_core_hardening.sql`. Do NOT re-run `schema.sql` on an existing production database.
3. Deploy `supabase/functions/frameio-link` **with JWT verification enabled** (default). Also deploy `mux-media` and `mux-webhook` retired handlers or remove their deployments to stop old Mux access.
4. Ensure `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` work. Edge needs existing `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` (server-only).
5. Sign in as an admin → Courses → Curriculum → save/create lesson → paste Frame.io Share URL → Save Frame.io link. In Frame.io, manually set **Downloads OFF**, share access (invite-only or passphrase where supported), expiry and watermark where provisioned. Do not paste an internal asset URL or raw file download URL.
6. Publish only after all links are attached. Sign in as a real student with enrollment, open a lesson, click **Open video on Frame.io**.
7. Check permissions with an unenrolled user and a sequentially locked lesson. Test a share password/invite from a separate user account.

### Frame.io itself
Frame.io V4 share URLs often look like `https://f.io/<share-id>`. Other supported hostnames: `frame.io`, `app.frame.io`, `next.frame.io`. No Frame.io API token is required for this manual-link integration. The `frameio-link` Edge Function requires Supabase service-role access to protected metadata.

**Important privacy limitation:** Frame.io shares open on Frame.io, outside CourseFlow's player. After a URL has been delivered it can potentially be forwarded, and disabling Frame.io download controls **cannot guarantee** the original video will never be captured, screenshotted, recorded, or extracted. Frame.io shares are not guaranteed to be iframe-embeddable. You must independently set Frame.io account permissions and review the actual account tier. CourseFlow cannot revoke an already copied share URL; revoke/change the underlying Frame.io share if leaked. Invite-only and passphrase restrictions are managed by Frame.io; membership in CourseFlow alone does not restrict usage of an already-copied public share URL.

## Limitations
- No automatic Frame.io uploads or API import: user requested **link-only now**.
- No third-party Frame.io watch-time verification. Elapsed time after opening is only a weak anti-skip gate.
- No DRM guarantees or universal screen-recording protection.
- Live Supabase migration and RLS verification, Razorpay sandbox, SMTP delivery, TurboDev delivery and Frame.io viewer tests require deployed accounts; not tested in this environment.
- Existing advanced LMS incomplete features, historical payment adapters and production build verification are not claimed complete.

## Test
`npm ci && npm test && npm run build`

See `TEST-RESULTS-FRAMEIO.md` for locally executed test numbers and pending integration cases.
