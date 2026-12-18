# CourseFlow – Mux + CRM deployment notes (18 Dec 2026)

This update builds upon the original React/Vite + Supabase authentication, Razorpay payment functions, course builder, assessments, community and recording studio. Existing payment and authentication logic is preserved. **It does not activate production services without credentials and deployment.**

## Install and launch

1. Use Node.js 20.19+ or 22+. Run `npm ci`, then `npm run dev`. Do not copy bundled Windows `node_modules` into Linux or vice versa.
2. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `.env.local`; do **not** put service-role credentials or provider secrets in frontend variables. The distributed ZIP excludes any original `.env.local`.
3. For a fresh Supabase database, run `supabase/schema.sql`, then the existing migration files in sequence. For an existing configured database, apply **only missing migrations**, in particular `supabase/migrations/202612180001_crm_mux.sql`. Inspect the schema before applying any migrations to a live database.
4. Create a Supabase admin by following README.md. The CRM route is visible only to authenticated admins.
5. Supabase secrets: `npx supabase secrets set MUX_TOKEN_ID=... MUX_TOKEN_SECRET=... MUX_SIGNING_KEY_ID=... MUX_SIGNING_PRIVATE_KEY='...' APP_ORIGIN='http://localhost:5173,https://yourdomain.com' SMTP_HOST=... SMTP_PORT=587 SMTP_USER=... SMTP_PASS=... SMTP_FROM=... CRM_ALERT_TO=... TURBODEV_SEND_URL=... TURBODEV_API_KEY=...`. Set these through secure deployment settings, not committed files. The Mux signing private key should be a PKCS#8 PEM.
6. Deploy `npx supabase functions deploy mux-media`, `npx supabase functions deploy crm`, plus original `create-order`, `verify-payment`, and `payment-webhook --no-verify-jwt`. Configure Razorpay keys and signed webhook as in README.md. Configure Supabase Auth email SMTP separately for password/reset messages.
7. **Save a lesson first**, open it again, then upload the video. Course builder sends it directly to Mux; `mux-media` checks the admin role, configures signed playback, and returns an upload URL. Video processing is asynchronous; student playback checks processing status and only generates 10-minute tokens for enrolled, unlocked lessons. Add your trusted website origins to `APP_ORIGIN`.
8. Course enquiry form autosaves partial name/email/mobile information after typing, stores opt-in flags and shows it in Admin → Lead CRM. Admin can update stage, send SMTP email, send opted-in WhatsApp, and view message logs. `CRM_ALERT_TO` receives an optional notification when a new partial lead is first recorded or changes to submitted. No email is attempted for every keystroke. Once the enquiry is submitted, the server also attempts an acknowledgement email and an opted-in WhatsApp response (provider adapter must be verified).
9. **TurboDev provider specifics are not verified.** `crm` currently makes an HTTPS POST with `Authorization: Bearer ...` and JSON `{to, message}`. Replace this adapter mapping with the exact API route, authentication scheme and approved template payload supplied by your TurboDev account. WhatsApp outbound marketing may require explicit consent and pre-approved templates; this integration does not bypass those requirements. Do not consider it fully integrated before a successful test send.
10. Test with separate admin/student accounts, Mux upload/processing, signed playback and unauthorized access, simulated partial leads, real SMTP delivery, consented WhatsApp template delivery, Razorpay test payment/captured webhook and enrollment in two different browsers.

## Security/limitations

Signed playback restricts access but is not a promise to prevent screen recording. Partial lead captures happen only after someone supplies at least one field; IP rate limiting, bot challenges and consent/privacy disclosures should be reviewed before public marketing campaigns. Browser origin checks alone are not bot protection. Customer password data is never put into the CRM. No real external send, video upload, payment or deployment was completed in this offline environment.

**Original README references VdoCipher in certain older sections; the live browser video upload/playback code in this update uses Mux.** Historical secure-media/VdoCipher functions are left as legacy compatibility code; do not deploy them for the new Mux-only setup.
