-- Apply AFTER the original schema.sql; preserves IDs and historical learning records.
begin;
create table if not exists public.chapters(id uuid primary key default gen_random_uuid(),course_id uuid not null references public.courses(id) on delete cascade,title text not null check(length(trim(title))>0),description text not null default '',position int not null check(position>0));
create table if not exists public.subtopics(id uuid primary key default gen_random_uuid(),chapter_id uuid not null references public.chapters(id) on delete cascade,title text not null check(length(trim(title))>0),position int not null check(position>0));
alter table public.lessons add column if not exists subtopic_id uuid references public.subtopics(id) on delete restrict;
alter table public.lessons add column if not exists drm_video_id text not null default '';
-- Backfill existing flat lessons into a chapter and a topic without replacing IDs.
insert into public.chapters(course_id,title,position) select c.id,'Course introduction',1 from public.courses c where exists(select 1 from public.lessons l where l.course_id=c.id and l.subtopic_id is null) and not exists(select 1 from public.chapters h where h.course_id=c.id);
insert into public.subtopics(chapter_id,title,position) select h.id,'Lessons',1 from public.chapters h where not exists(select 1 from public.subtopics t where t.chapter_id=h.id);
update public.lessons l set subtopic_id=(select t.id from public.subtopics t join public.chapters h on h.id=t.chapter_id where h.course_id=l.course_id order by h.position,h.id,t.position,t.id limit 1) where l.subtopic_id is null;
alter table public.lessons alter column subtopic_id set not null;
create or replace function public.validate_lesson_topic() returns trigger language plpgsql set search_path=public as $$begin if not exists(select 1 from subtopics t join chapters c on c.id=t.chapter_id where t.id=new.subtopic_id and c.course_id=new.course_id) then raise exception 'Subtopic must belong to course'; end if;return new;end$$;
drop trigger if exists lesson_topic_check on public.lessons;
create trigger lesson_topic_check before insert or update of course_id,subtopic_id on public.lessons for each row execute function public.validate_lesson_topic();
alter table public.chapters enable row level security;
alter table public.subtopics enable row level security;
drop policy if exists chapters_read on public.chapters;
create policy chapters_read on public.chapters for select to authenticated using(has_course(course_id));
drop policy if exists chapters_admin on public.chapters;
create policy chapters_admin on public.chapters for all to authenticated using(is_admin()) with check(is_admin());
drop policy if exists subtopics_read on public.subtopics;
create policy subtopics_read on public.subtopics for select to authenticated using(exists(select 1 from chapters c where c.id=chapter_id and has_course(c.course_id)));
drop policy if exists subtopics_admin on public.subtopics;
create policy subtopics_admin on public.subtopics for all to authenticated using(is_admin()) with check(is_admin());
grant select,insert,update,delete on public.chapters,public.subtopics to authenticated;
create or replace function public.can_open_lesson(lid uuid) returns boolean language sql stable security definer set search_path=public as $$
select exists(select 1 from lessons l join subtopics t on t.id=l.subtopic_id join chapters c on c.id=t.chapter_id where l.id=lid and (is_admin() or (has_course(l.course_id) and not exists(select 1 from lessons p join subtopics pt on pt.id=p.subtopic_id join chapters pc on pc.id=pt.chapter_id where p.course_id=l.course_id and (pc.position,pc.id,pt.position,pt.id,p.position,p.id)<(c.position,c.id,t.position,t.id,l.position,l.id) and (not exists(select 1 from progress x where x.lesson_id=p.id and x.user_id=auth.uid()) or exists(select 1 from assessments a where a.lesson_id=p.id and not exists(select 1 from attempts z where z.assessment_id=a.id and z.user_id=auth.uid() and z.passed)))))))$$;
-- Original video access is removed for students, including existing signed-URL issuance.
drop policy if exists videos_students on storage.objects;
-- Existing signed URLs may remain valid until expiry; wait for them to expire or migrate objects.
-- Atomic reorder: restrict swaps to the same parent.
create or replace function public.swap_curriculum(kind text,first_id uuid,second_id uuid) returns void language plpgsql security definer set search_path=public as $$declare a int;b int; pa uuid;pb uuid;tmp int; parent_col text;begin
if not is_admin() then raise exception 'Admin required'; end if;
if kind not in ('chapters','subtopics','lessons') or first_id=second_id then raise exception 'Invalid reorder'; end if;
parent_col:=case kind when 'chapters' then 'course_id' when 'subtopics' then 'chapter_id' else 'subtopic_id' end;
perform pg_advisory_xact_lock(hashtext('courseflow-reorder'));
execute format('select position,%I from %I where id=$1 for update',parent_col,kind) into a,pa using first_id;
execute format('select position,%I from %I where id=$1 for update',parent_col,kind) into b,pb using second_id;
if a is null or b is null or pa is distinct from pb then raise exception 'Items must share parent'; end if;
execute format('select coalesce(max(position),0)+1 from %I',kind) into tmp;
execute format('update %I set position=$1 where id=$2',kind) using tmp,first_id;
execute format('update %I set position=$1 where id=$2',kind) using a,second_id;
execute format('update %I set position=$1 where id=$2',kind) using b,first_id;
end$$;
revoke all on function public.swap_curriculum(text,uuid,uuid) from public,anon;
grant execute on function public.swap_curriculum(text,uuid,uuid) to authenticated;
-- A server-issued session is necessary for video completion; elapsed time is a deterrent,
-- not cryptographic proof of viewing. True watch verification requires trusted provider telemetry.
create table if not exists public.playback_sessions(user_id uuid not null references auth.users on delete cascade,lesson_id uuid not null references public.lessons on delete cascade,started_at timestamptz not null default now(),primary key(user_id,lesson_id));
alter table public.playback_sessions enable row level security;
revoke all on public.playback_sessions from anon,authenticated;
create or replace function public.complete_lesson(lid uuid) returns void language plpgsql security definer set search_path=public as $$declare l lessons;begin
if auth.uid() is null or not can_open_lesson(lid) then raise exception 'Lesson locked';end if;
select * into l from lessons where id=lid;
if not is_admin() and (l.drm_video_id='' or not exists(select 1 from playback_sessions s where s.user_id=auth.uid() and s.lesson_id=lid and s.started_at<=now()-make_interval(secs=>greatest(1,l.duration*54)))) then raise exception 'Watch the protected lesson before marking complete';end if;
insert into progress(user_id,lesson_id) values(auth.uid(),lid) on conflict do nothing;end$$;
-- Public curriculum returns metadata only; never video paths or answers.
create or replace function public.public_outline(cid uuid) returns table(chapter_title text,subtopic_title text,lesson_title text,duration int,has_assessment boolean) language sql stable security definer set search_path=public as $$select c.title,t.title,l.title,l.duration,exists(select 1 from assessments a where a.lesson_id=l.id) from courses co join chapters c on c.course_id=co.id join subtopics t on t.chapter_id=c.id join lessons l on l.subtopic_id=t.id where co.id=cid and (co.published or is_admin()) order by c.position,c.id,t.position,t.id,l.position,l.id$$;
grant execute on function public.public_outline(uuid) to anon,authenticated;
-- Avoid accidental deletion of historical content by administrators using the UI/API.
create or replace function public.guard_course_delete() returns trigger language plpgsql set search_path=public as $$begin if exists(select 1 from enrollments e where e.course_id=old.id) then raise exception 'Unpublish courses with enrollments instead of deleting'; end if;return old;end$$;
drop trigger if exists guard_course_delete on public.courses;
create trigger guard_course_delete before delete on public.courses for each row execute function public.guard_course_delete();
commit;
