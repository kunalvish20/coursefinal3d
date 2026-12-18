-- Apply after schema.sql. Do not expose provider credentials to the browser.
alter table public.lessons add column if not exists mux_upload_id text;
alter table public.lessons add column if not exists mux_asset_id text;
alter table public.lessons add column if not exists mux_playback_id text;
alter table public.lessons add column if not exists mux_status text;
create table if not exists public.mux_uploads (
 upload_id text primary key, lesson_id uuid not null references public.lessons(id) on delete cascade,
 asset_id text, playback_id text, status text not null default 'waiting', created_at timestamptz default now()
);
create table if not exists public.crm_leads (
 id uuid primary key default gen_random_uuid(), visitor_key uuid not null unique, name text, email text, phone text,
 course_id uuid references public.courses(id) on delete set null, source text not null default 'website',
 stage text not null default 'partial' check(stage in ('partial','submitted','contacted','converted','closed')),
 whatsapp_opt_in boolean not null default false, email_opt_in boolean not null default false,
 last_seen_at timestamptz not null default now(), created_at timestamptz not null default now()
);
create table if not exists public.crm_messages (
 id uuid primary key default gen_random_uuid(), lead_id uuid references public.crm_leads(id) on delete set null,
 channel text not null check(channel in ('email','whatsapp')), destination text not null,
 subject text, body text, status text not null check(status in ('sent','failed')),
 provider_response text, created_at timestamptz not null default now(), sent_by uuid
);
create index if not exists crm_leads_last_seen on public.crm_leads(last_seen_at desc);
create index if not exists crm_messages_lead on public.crm_messages(lead_id,created_at desc);
alter table public.crm_leads enable row level security;
alter table public.crm_messages enable row level security;
alter table public.mux_uploads enable row level security;
create policy crm_leads_admin_read on public.crm_leads for select to authenticated using (public.is_admin());
create policy crm_leads_admin_update on public.crm_leads for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy crm_messages_admin_read on public.crm_messages for select to authenticated using (public.is_admin());
create policy mux_uploads_admin on public.mux_uploads for select to authenticated using (public.is_admin());
grant select,update on public.crm_leads to authenticated;
grant select on public.crm_messages,public.mux_uploads to authenticated;
-- Anonymous submissions and communications go only through validated Edge Functions using service role.
revoke all on public.crm_leads, public.crm_messages, public.mux_uploads from anon;
