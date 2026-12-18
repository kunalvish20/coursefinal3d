# CourseFlow Admin Studio – Editor and Mux Security Update

## Fixed UI
- **Courses → Curriculum** now opens the dedicated curriculum workspace without showing the course list above it.
- **Back to courses** returns to the list.
- The editing workspace uses full available page height with responsive curriculum tree and editor.
- New lesson workflow: create a lesson, click **Save lesson**, then upload video to Mux. This avoids attempting an upload for a lesson that does not exist in Supabase.
- Mux processing can be checked from the video upload panel.

## Media security facts (important)
- The current integration creates **Mux signed playback** assets; this is **not Mux DRM**.
- Short-lived playback tokens are signed in the Supabase Edge Function; the signing key must remain server-only.
- The `mux-media` function checks enrollment/lesson authorization for playback and administrator role for upload.
- Signed URLs prevent anonymous access but do **not** prevent all downloading, browser capture, screenshots, screen-sharing, HDMI recording, or filming a display with another camera.
- `controlsList=nodownload` only hides native browser UI; it is not protection. Avoid making an absolute anti-recording guarantee to learners or customers.
- Stronger protection requires Mux DRM licensing and **DRM playback implementation**, with supported browsers/devices and additional fees/eligibility. Even DRM cannot stop a camera pointed at a screen.
- For deterrence consider dynamic, personalized visible watermark overlays and forensic watermarking where available; these are **not** foolproof.

## Deployment checklist
1. `npm ci` on your target operating system, then `npm run dev` for local verification.
2. Fill `.env` according to `.env.example` (never commit real secrets).
3. Apply the Supabase migrations including `202612180001_crm_mux.sql`.
4. Deploy the `mux-media` and CRM Edge Functions and configure `MUX_TOKEN_ID`, `MUX_TOKEN_SECRET`, `MUX_SIGNING_KEY_ID`, `MUX_SIGNING_PRIVATE_KEY`, `APP_ORIGIN` in Supabase secrets.
5. Ensure Mux Direct Upload CORS allows the exact frontend origin; upload large videos using a stable connection.
6. Test with an enrolled learner **and** a logged-out visitor; logged-out or non-enrolled playback must fail.
7. Test upload lifecycle, signed playback token expiry, payment webhooks, CRM events, email, and WhatsApp in a staging environment before production.

## Validation in this package
- React JSX syntax parsed successfully using `@babel/parser`.
- Node's 16 included unit tests passed.
- Live video upload, external provider services, DRM and browser-based end-to-end scenarios were **not tested** without connected provider credentials.
