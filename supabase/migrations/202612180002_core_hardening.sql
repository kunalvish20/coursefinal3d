-- Applies after 202612180001_crm_mux.sql. Non-destructive upgrades; keep all IDs.
begin;
-- Retire old direct-to-Storage VdoCipher delivery; keep historical objects private.
drop policy if exists videos_admin on storage.objects;
revoke all on function public.can_read_video(text) from public,anon,authenticated;
-- Mux replaces VdoCipher; only Mux assets authorize new lesson completions.
alter table public.lessons add column if not exists mux_policy text not null default 'signed';
alter table public.mux_uploads add column if not exists policy text not null default 'signed';
alter table public.mux_uploads drop constraint if exists mux_uploads_policy_check;
alter table public.mux_uploads add constraint mux_uploads_policy_check check(policy in ('signed','drm'));
alter table public.lessons drop constraint if exists lessons_mux_policy_check;
alter table public.lessons add constraint lessons_mux_policy_check check(mux_policy in ('signed','drm'));
alter table public.playback_sessions add column if not exists asset_id text;
create index if not exists lessons_mux_upload_idx on public.lessons(mux_upload_id);
create index if not exists lessons_mux_asset_idx on public.lessons(mux_asset_id);
create table if not exists public.mux_webhook_events(
 event_id text primary key, event_type text not null, received_at timestamptz not null default now(),processed_at timestamptz
);
alter table public.mux_webhook_events enable row level security;
revoke all on public.mux_webhook_events from anon,authenticated;
-- Keep the existing playback start on refresh, but reset it when a video is replaced.
-- Only the trusted Edge Function service role may record a Mux-authorized session.
create or replace function public.start_mux_playback(who uuid, lid uuid, asset text)
returns void language plpgsql security definer set search_path=public as $$
begin
 if asset is null or length(asset)<4 then raise exception 'Missing verified Mux asset ID'; end if;
 insert into public.playback_sessions(user_id,lesson_id,asset_id,started_at)
 values(who,lid,asset,now())
 on conflict(user_id,lesson_id) do update
 set asset_id=excluded.asset_id,
 started_at=case when public.playback_sessions.asset_id is distinct from excluded.asset_id
  then now() else public.playback_sessions.started_at end;
end $$;
revoke all on function public.start_mux_playback(uuid,uuid,text) from public,anon,authenticated;
grant execute on function public.start_mux_playback(uuid,uuid,text) to service_role;
-- Prevent completion based on legacy VdoCipher sessions, old media or a replaced asset.
create or replace function public.complete_lesson(lid uuid) returns void language plpgsql security definer set search_path=public as $$
declare l public.lessons; begin
 if auth.uid() is null or not public.can_open_lesson(lid) then raise exception 'Lesson locked or not enrolled'; end if;
 select * into l from public.lessons where id=lid;
 if not public.is_admin() then
   if l.mux_asset_id is null or l.mux_playback_id is null or l.mux_status <> 'ready' then
     raise exception 'Protected Mux video unavailable';
   end if;
   if not exists(select 1 from public.playback_sessions s where s.user_id=auth.uid() and s.lesson_id=lid
      and s.asset_id=l.mux_asset_id and s.started_at<=now()-make_interval(secs=>greatest(30,l.duration*54))) then
      raise exception 'Watch more of the protected video before completing this lesson';
   end if;
 end if;
 insert into public.progress(user_id,lesson_id) values(auth.uid(),lid) on conflict do nothing;
end $$;
revoke all on function public.complete_lesson(uuid) from public,anon;
grant execute on function public.complete_lesson(uuid) to authenticated;
-- Guard newly published courses: require complete ready Mux curriculum.
create or replace function public.validate_course_publish() returns trigger language plpgsql set search_path=public as $$
begin
 if tg_op='INSERT' then
   if new.published then raise exception 'Create course as draft and add Mux lessons before publishing'; end if;
   return new;
 end if;
 if new.published and not coalesce(old.published,false) then
   if not exists(select 1 from public.lessons where course_id=new.id) then
      raise exception 'Add lessons before publishing';
   end if;
   if exists(select 1 from public.lessons where course_id=new.id and (mux_status is distinct from 'ready' or mux_playback_id is null)) then
      raise exception 'All lessons need ready Mux video before publishing';
   end if;
 end if;
 return new;
end$$;
drop trigger if exists guard_course_publish on public.courses;
create trigger guard_course_publish before insert or update on public.courses for each row execute function public.validate_course_publish();
-- CRM: normalize lead attribution and allow genuine opt-out (not sticky true).
alter table public.crm_leads add column if not exists utm_source text;
alter table public.crm_leads add column if not exists utm_medium text;
alter table public.crm_leads add column if not exists utm_campaign text;
alter table public.crm_leads add column if not exists submitted_at timestamptz;
alter table public.crm_leads add column if not exists last_form_step text;
alter table public.crm_leads add column if not exists notes text;
create index if not exists crm_leads_stage_idx on public.crm_leads(stage,last_seen_at desc);
alter table public.crm_messages drop constraint if exists crm_messages_status_check;
alter table public.crm_messages add constraint crm_messages_status_check check(status in ('queued','sent','failed'));
-- Audit reliable communications, retaining failures for retry; provider dispatch is server-only.
create table if not exists public.communication_outbox(
 id uuid primary key default gen_random_uuid(),
 lead_id uuid references public.crm_leads(id) on delete set null,
 order_id uuid references public.orders(id) on delete set null,
 channel text not null check(channel in ('email','whatsapp')),
 destination text not null,
 subject text,
 body text not null,
 idempotency_key text not null unique,
 status text not null default 'queued' check(status in ('queued','processing','sent','dead')),
 attempts int not null default 0,
 run_after timestamptz not null default now(),
 last_error text,
 claimed_at timestamptz,
 created_at timestamptz not null default now(),
 sent_at timestamptz
);
create index if not exists communication_outbox_due_idx on public.communication_outbox(run_after) where status='queued';
alter table public.communication_outbox enable row level security;
create policy communication_outbox_admin_read on public.communication_outbox for select to authenticated using(public.is_admin());
revoke all on public.communication_outbox from anon,authenticated;
grant select on public.communication_outbox to authenticated;
-- Use SQL-level skip locked queue claiming for safe concurrent workers.
create or replace function public.claim_communication_jobs(batch_size int default 15)
returns setof public.communication_outbox language plpgsql security definer set search_path=public as $$
begin
 return query update public.communication_outbox q set status='processing',claimed_at=now(),attempts=q.attempts+1
 where q.id in (select id from public.communication_outbox
  where (status='queued' and run_after<=now()) or (status='processing' and claimed_at<now()-interval '15 minutes') order by run_after asc limit least(greatest(batch_size,1),50) for update skip locked)
 returning q.*;
end$$;
revoke all on function public.claim_communication_jobs(int) from public,anon,authenticated;
grant execute on function public.claim_communication_jobs(int) to service_role;
-- Guest-first orders are unclaimed until the buyer proves email ownership via Supabase Auth.
alter table public.orders alter column user_id drop not null;
alter table public.orders add column if not exists buyer_email text;
alter table public.orders add column if not exists buyer_phone text;
alter table public.orders add column if not exists buyer_name text;
update public.orders o set buyer_email=lower(a.email) from auth.users a where o.user_id=a.id and o.buyer_email is null;
alter table public.orders drop constraint if exists orders_buyer_identified;
alter table public.orders add constraint orders_buyer_identified check(user_id is not null or buyer_email is not null);
create index if not exists orders_guest_claim_idx on public.orders(lower(buyer_email)) where user_id is null and status='paid';
-- Trusted Edge Function uses auth.uid() from its service client, never client-provided identity.
create or replace function public.claim_guest_purchases(buyer uuid) returns integer
language plpgsql security definer set search_path=public as $$
declare verified_email text; n integer:=0; rec record; begin
 select lower(email) into verified_email from auth.users where id=buyer and email_confirmed_at is not null;
 if verified_email is null then raise exception 'Email verification required'; end if;
 for rec in select id,course_id from public.orders
   where user_id is null and status='paid' and lower(buyer_email)=verified_email for update
 loop
   update public.orders set user_id=buyer where id=rec.id and user_id is null;
   insert into public.enrollments(user_id,course_id) values(buyer,rec.course_id) on conflict do nothing;
   n:=n+1;
 end loop;
 return n;
end$$;
revoke all on function public.claim_guest_purchases(uuid) from public,anon,authenticated;
grant execute on function public.claim_guest_purchases(uuid) to service_role;
-- At most one email/WhatsApp automation per newly paid order; no user-triggered payment state.
create or replace function public.finalize_payment(gateway_id text,payment_id text,paid_amount int) returns void language plpgsql security definer set search_path=public as $$
declare o public.orders; buyer_email text; begin
 select * into o from public.orders where gateway_order_id=gateway_id for update;
 if not found or o.amount<>paid_amount then raise exception 'Order mismatch'; end if;
 if o.status='paid' and o.gateway_payment_id<>payment_id then raise exception 'Order already paid'; end if;
 if o.status not in ('created','paid') then raise exception 'Order cannot be paid in this status'; end if;
 update public.orders set status='paid',gateway_payment_id=payment_id where id=o.id;
 if o.user_id is not null then
  insert into public.enrollments(user_id,course_id) values(o.user_id,o.course_id) on conflict do nothing;
 end if;
 buyer_email:=o.buyer_email;
 if buyer_email is null and o.user_id is not null then select email into buyer_email from auth.users where id=o.user_id; end if;
 if buyer_email is not null then
  insert into public.communication_outbox(order_id,channel,destination,subject,body,idempotency_key)
  values(o.id,'email',buyer_email,'Course enrollment confirmed',
   'Your payment has been verified. If you were checking out as a guest, create an account with this email address, verify it, and open My Learning to claim your course.','order-enrolled-email:'||o.id)
  on conflict(idempotency_key) do nothing;
 end if;
end$$;
revoke all on function public.finalize_payment(text,text,int) from public,anon,authenticated;
grant execute on function public.finalize_payment(text,text,int) to service_role;
-- Refunds and disputes: never pretend a requested refund is already settled.
alter table public.orders drop constraint if exists orders_status_check;
alter table public.orders add constraint orders_status_check check(status in ('created','paid','refund_pending','refunded','disputed','failed'));
alter table public.orders add column if not exists refunded_amount integer not null default 0;
alter table public.orders add column if not exists updated_at timestamptz not null default now();
-- Strong baseline on existing payment tables; payment events may be replayed safely.
create table if not exists public.payment_webhook_events(
 event_id text primary key,event_type text not null, received_at timestamptz not null default now(),processed_at timestamptz
);
alter table public.payment_webhook_events enable row level security;
revoke all on public.payment_webhook_events from anon,authenticated;
commit;
