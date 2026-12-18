create table if not exists public.recording_backups (
 id uuid primary key, user_id uuid not null references auth.users(id) on delete cascade,
 title text not null, size_bytes bigint not null check(size_bytes>0), drive_file_id text not null unique,
 metadata jsonb not null default '{}', checksum text not null, created_at timestamptz not null default now()
);
alter table public.recording_backups enable row level security;
revoke all on public.recording_backups from anon;
grant select,insert,update on public.recording_backups to authenticated;
drop policy if exists recording_owner_admin on public.recording_backups;
create policy recording_owner_admin on public.recording_backups for all to authenticated using (public.is_admin() and user_id=auth.uid()) with check (public.is_admin() and user_id=auth.uid());
