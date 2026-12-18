
-- Unified CourseFlow / 3DPM Lab workspace. User-owned items only.
create table if not exists public.lab_entries (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 kind text not null check(kind in ('setup','checklist','plan','products','pricing','customers','calculations')),
 title text not null default '',
 content jsonb not null default '{}'::jsonb,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create index if not exists lab_entries_owner_kind_idx on public.lab_entries(user_id,kind,updated_at desc);
alter table public.lab_entries enable row level security;
drop policy if exists lab_entries_owner_select on public.lab_entries;
create policy lab_entries_owner_select on public.lab_entries for select to authenticated using (user_id=auth.uid());
drop policy if exists lab_entries_owner_insert on public.lab_entries;
create policy lab_entries_owner_insert on public.lab_entries for insert to authenticated with check (user_id=auth.uid());
drop policy if exists lab_entries_owner_update on public.lab_entries;
create policy lab_entries_owner_update on public.lab_entries for update to authenticated using (user_id=auth.uid()) with check(user_id=auth.uid());
drop policy if exists lab_entries_owner_delete on public.lab_entries;
create policy lab_entries_owner_delete on public.lab_entries for delete to authenticated using (user_id=auth.uid());
create or replace function public.lab_entries_touch() returns trigger language plpgsql set search_path = '' as $$
 begin new.updated_at=now();return new;end
$$;
drop trigger if exists lab_entries_updated_at on public.lab_entries;
create trigger lab_entries_updated_at before update on public.lab_entries for each row execute function public.lab_entries_touch();
