# CourseFlow — Current System Architecture

```mermaid
flowchart TD
    Learner[Student / Guest browser] --> React[React + Vite web application]
    Admin[Admin Studio] --> React
    React --> Auth[Supabase Auth and session JWT]
    React --> DB[(Supabase PostgreSQL + RLS)]
    React --> EF[Supabase Edge Functions]
    EF --> DB
    EF --> Razorpay[Razorpay API]
    Razorpay --> PWebhook[Signed payment-webhook]
    PWebhook --> DB
    EF --> Mux[Mux Uploads + DRM or signed playback]
    Mux --> MWebhook[Signed mux-webhook]
    MWebhook --> DB
    DB --> Outbox[(Communication outbox)]
    Cron[Trusted HTTP scheduler] --> Worker[automation-worker + reconcile-payments]
    Worker --> Outbox
    Worker --> SMTP[SMTP provider]
    Worker --> WhatsApp[TurboDev adapter: provider contract pending]
    Recorder[Electron / OBS recording studio] -. optional asset creation .-> Admin
```

## Trust boundaries

- **Browser:** public Supabase anon key, JWT. Never provider secrets, never service-role key, never final payment-enrollment authority.
- **Supabase Auth:** identity and email verification. Paid guest checkout must be claimed using the verified order email.
- **Supabase PostgreSQL:** enrollment, course, progress and payment state with row-level security, uniqueness and restricted service functions.
- **Edge Function:** checks Supabase user/admin, enforces course price and video-access authorization, validates signed webhook events, queues outbound communications.
- **Mux:** receives upload directly from browser, offers server-verified asset state and signed playback. DRM must be configured with an entitled Mux account.
- **SMTP/TurboDev:** trusted worker only; provider-specific confirmation pending for TurboDev. The queue is at-least-once delivery semantics.

## Main data entities

`auth.users`, `profiles`, `admins`, `courses`, `chapters`, `subtopics`, `lessons`, `assessments`, `attempts`, `progress`, `enrollments`, `orders`, `payment_webhook_events`, `playback_sessions`, `mux_uploads`, `mux_webhook_events`, `crm_leads`, `crm_messages`, `communication_outbox`.

`lessons.mux_upload_id` points to the latest attempted upload; the existing `mux_playback_id` remains until a new upload is fully ready, avoiding interrupted classes during replacement. `mux_uploads.policy` preserves the pending policy. Video-session start is per learner and asset, not per browser refresh.

## Files to maintain next

- Extract large application code from `src/main.jsx` into feature-level pages and reusable form/video components before further scaling.
- Split `src/style.css` into design tokens, layout and component styles; add accessible mobile test coverage.
- Implement strong paid-course resource entitlement, provider video analytics, full RBAC, and idempotent invoicing with compliance-reviewed PDF files.
