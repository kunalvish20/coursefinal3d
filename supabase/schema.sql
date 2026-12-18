-- Run once on a fresh Supabase project using the SQL editor.
create extension if not exists pgcrypto;
create table public.profiles (id uuid primary key references auth.users on delete cascade, name text not null default 'Learner', created_at timestamptz not null default now());
create table public.admins (user_id uuid primary key references auth.users on delete cascade);
create function public.is_admin() returns boolean language sql stable security definer set search_path=public as $$select exists(select 1 from admins where user_id=auth.uid())$$;
create function public.handle_new_user() returns trigger language plpgsql security definer set search_path=public as $$begin insert into profiles(id,name) values(new.id,coalesce(nullif(new.raw_user_meta_data->>'name',''),'Learner')); return new; end$$;
create trigger on_auth_user_created after insert on auth.users for each row execute procedure public.handle_new_user();
insert into public.profiles(id,name) select id,coalesce(nullif(raw_user_meta_data->>'name',''),'Learner') from auth.users on conflict do nothing;
create table public.settings (id int primary key check(id=1), brand text not null default 'Courseflow', tagline text not null default 'Learn with direction.', hero_title text not null default 'Build skills that move you forward.', hero_text text not null default 'Practical courses, guided assessments and a community that grows with you.', accent text not null default '#2458e8');
insert into public.settings(id) values(1);
create table public.courses (id uuid primary key default gen_random_uuid(), title text not null, description text not null default '', category text not null default 'Business', instructor text not null default 'Course team', price int not null default 0 check(price>=0), cover text not null default '', published boolean not null default false, created_at timestamptz not null default now());
create table public.lessons (id uuid primary key default gen_random_uuid(), course_id uuid not null references courses on delete cascade, title text not null, description text not null default '', position int not null check(position>0), duration int not null default 0 check(duration>=0), video_path text not null default '', unique(course_id,position));
create table public.assessments (id uuid primary key default gen_random_uuid(), lesson_id uuid not null unique references lessons on delete cascade, title text not null default 'Knowledge check', pass_percent int not null default 70 check(pass_percent between 1 and 100), questions jsonb not null default '[]' check(jsonb_typeof(questions)='array'));
create table public.enrollments (user_id uuid not null references auth.users on delete cascade, course_id uuid not null references courses on delete cascade, created_at timestamptz not null default now(), primary key(user_id,course_id));
create table public.progress (user_id uuid not null references auth.users on delete cascade, lesson_id uuid not null references lessons on delete cascade, completed_at timestamptz not null default now(), primary key(user_id,lesson_id));
create table public.attempts (id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users on delete cascade, assessment_id uuid not null references assessments on delete cascade, score int not null, passed boolean not null, created_at timestamptz not null default now());
create table public.posts (id uuid primary key default gen_random_uuid(), user_id uuid not null references profiles on delete cascade, title text not null check(length(title) between 1 and 200), body text not null check(length(body) between 1 and 5000), category text not null default 'Discussion', created_at timestamptz not null default now());
create table public.comments (id uuid primary key default gen_random_uuid(), user_id uuid not null references profiles on delete cascade, post_id uuid references posts on delete cascade, lesson_id uuid references lessons on delete cascade, body text not null check(length(body) between 1 and 3000), created_at timestamptz not null default now(), check(num_nonnulls(post_id,lesson_id)=1));
create table public.likes (user_id uuid not null references auth.users on delete cascade, post_id uuid not null references posts on delete cascade, primary key(user_id,post_id));
create table public.orders (id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users on delete cascade, course_id uuid not null references courses on delete restrict, gateway_order_id text unique not null, gateway_payment_id text unique, amount int not null check(amount>0), status text not null default 'created' check(status in ('created','paid')), created_at timestamptz not null default now());
create function public.has_course(cid uuid) returns boolean language sql stable security definer set search_path=public as $$select auth.uid() is not null and (is_admin() or exists(select 1 from enrollments where user_id=auth.uid() and course_id=cid))$$;
create function public.can_open_lesson(lid uuid) returns boolean language sql stable security definer set search_path=public as $$select exists(select 1 from lessons l where l.id=lid and (is_admin() or (has_course(l.course_id) and not exists(select 1 from lessons p where p.course_id=l.course_id and p.position<l.position and (not exists(select 1 from progress x where x.lesson_id=p.id and x.user_id=auth.uid()) or exists(select 1 from assessments a where a.lesson_id=p.id and not exists(select 1 from attempts t where t.assessment_id=a.id and t.user_id=auth.uid() and t.passed)))))))$$;
create function public.enroll_free(cid uuid) returns void language plpgsql security definer set search_path=public as $$begin if auth.uid() is null or not exists(select 1 from courses where id=cid and published and price=0) then raise exception 'Free course not available'; end if; insert into enrollments values(auth.uid(),cid,now()) on conflict do nothing; end$$;
create function public.complete_lesson(lid uuid) returns void language plpgsql security definer set search_path=public as $$begin if auth.uid() is null or not can_open_lesson(lid) then raise exception 'Lesson locked'; end if; insert into progress(user_id,lesson_id) values(auth.uid(),lid) on conflict do nothing; end$$;
create function public.assessment_outline(cid uuid) returns table(id uuid,lesson_id uuid,title text,pass_percent int) language sql stable security definer set search_path=public as $$select a.id,a.lesson_id,a.title,a.pass_percent from assessments a join lessons l on l.id=a.lesson_id where l.course_id=cid and has_course(cid)$$;
create function public.get_assessment(aid uuid) returns jsonb language plpgsql stable security definer set search_path=public as $$declare a assessments; begin select * into a from assessments where id=aid; if not found or not can_open_lesson(a.lesson_id) or (not is_admin() and not exists(select 1 from progress where lesson_id=a.lesson_id and user_id=auth.uid())) then raise exception 'Complete the lesson first'; end if; return jsonb_build_object('id',a.id,'title',a.title,'pass_percent',a.pass_percent,'questions',(select coalesce(jsonb_agg(q.value-'answer' order by q.ordinality),'[]'::jsonb) from jsonb_array_elements(a.questions) with ordinality q(value,ordinality))); end$$;
create function public.submit_assessment(aid uuid, answers jsonb) returns jsonb language plpgsql security definer set search_path=public as $$declare a assessments; q jsonb; n int; correct int:=0; i int:=0; s int; p boolean; begin perform get_assessment(aid); select * into a from assessments where id=aid; n:=jsonb_array_length(a.questions); if n=0 or jsonb_typeof(answers)<>'array' or jsonb_array_length(answers)<>n then raise exception 'Answer every question'; end if; for q in select value from jsonb_array_elements(a.questions) loop if jsonb_typeof(answers->i)<>'number' then raise exception 'Invalid answer'; end if; if answers->i=q->'answer' then correct:=correct+1; end if; i:=i+1; end loop; s:=round(100.0*correct/n); p:=s>=a.pass_percent; insert into attempts(user_id,assessment_id,score,passed) values(auth.uid(),aid,s,p); return jsonb_build_object('score',s,'passed',p); end$$;
-- Client cannot directly mutate enrollments, progress, attempts or orders (except admin enrollment management).
alter table profiles enable row level security; alter table admins enable row level security; alter table settings enable row level security; alter table courses enable row level security; alter table lessons enable row level security; alter table assessments enable row level security; alter table enrollments enable row level security; alter table progress enable row level security; alter table attempts enable row level security; alter table posts enable row level security; alter table comments enable row level security; alter table likes enable row level security; alter table orders enable row level security;
create policy profiles_read on profiles for select to authenticated using(true);
create policy profiles_self_update on profiles for update to authenticated using(id=auth.uid()) with check(id=auth.uid());
create policy admins_read on admins for select to authenticated using(user_id=auth.uid() or is_admin());
create policy settings_read on settings for select using(true);
create policy settings_admin on settings for all to authenticated using(is_admin()) with check(is_admin());
create policy courses_read on courses for select using(published or has_course(id));
create policy courses_admin on courses for all to authenticated using(is_admin()) with check(is_admin());
create policy lessons_read on lessons for select to authenticated using(has_course(course_id));
create policy lessons_admin on lessons for all to authenticated using(is_admin()) with check(is_admin());
create policy assessments_admin on assessments for all to authenticated using(is_admin()) with check(is_admin());
create policy enrollments_read on enrollments for select to authenticated using(user_id=auth.uid() or is_admin());
create policy enrollments_admin on enrollments for all to authenticated using(is_admin()) with check(is_admin());
create policy progress_read on progress for select to authenticated using(user_id=auth.uid() or is_admin());
create policy attempts_read on attempts for select to authenticated using(user_id=auth.uid() or is_admin());
create policy posts_read on posts for select to authenticated using(true);
create policy posts_create on posts for insert to authenticated with check(user_id=auth.uid());
create policy posts_update on posts for update to authenticated using(user_id=auth.uid() or is_admin()) with check(user_id=auth.uid() or is_admin());
create policy posts_delete on posts for delete to authenticated using(user_id=auth.uid() or is_admin());
create policy comments_read on comments for select to authenticated using(post_id is not null or can_open_lesson(lesson_id) or is_admin());
create policy comments_create on comments for insert to authenticated with check(user_id=auth.uid() and (post_id is not null or can_open_lesson(lesson_id)));
create policy comments_delete on comments for delete to authenticated using(user_id=auth.uid() or is_admin());
create policy likes_read on likes for select to authenticated using(true);
create policy likes_create on likes for insert to authenticated with check(user_id=auth.uid());
create policy likes_delete on likes for delete to authenticated using(user_id=auth.uid() or is_admin());
create policy orders_read on orders for select to authenticated using(user_id=auth.uid() or is_admin());
-- Explicit grants for projects with tightened default privileges.
grant usage on schema public to anon,authenticated;
grant select on settings,courses to anon;
grant select,insert,update,delete on all tables in schema public to authenticated;
revoke insert,update,delete on admins,progress,attempts,orders from authenticated;
revoke update on profiles from authenticated; grant update(name) on profiles to authenticated;
revoke all on function handle_new_user() from public,anon,authenticated;
revoke all on function enroll_free(uuid),complete_lesson(uuid),assessment_outline(uuid),get_assessment(uuid),submit_assessment(uuid,jsonb) from public,anon;
grant execute on function enroll_free(uuid),complete_lesson(uuid),assessment_outline(uuid),get_assessment(uuid),submit_assessment(uuid,jsonb) to authenticated;
-- Videos are private. Object names must be <course UUID>/<lesson UUID>/<file>.
insert into storage.buckets(id,name,public) values('course-videos','course-videos',false) on conflict(id) do update set public=false;
create policy videos_admin on storage.objects for all to authenticated using(bucket_id='course-videos' and public.is_admin()) with check(bucket_id='course-videos' and public.is_admin());
create function public.can_read_video(path text) returns boolean language sql stable security definer set search_path=public as $$select exists(select 1 from lessons l where l.video_path=path and can_open_lesson(l.id))$$;
create policy videos_students on storage.objects for select to authenticated using(bucket_id='course-videos' and public.can_read_video(name));
-- After signing up, run separately with your actual admin email:
-- insert into public.admins(user_id) select id from auth.users where email='you@example.com' on conflict do nothing;
-- Payment finalization is atomic and callable only by the service role.
create function public.finalize_payment(gateway_id text,payment_id text,paid_amount int) returns void language plpgsql security definer set search_path=public as $$declare o orders; begin select * into o from orders where gateway_order_id=gateway_id for update; if not found or o.amount<>paid_amount then raise exception 'Order mismatch'; end if; if o.status='paid' and o.gateway_payment_id<>payment_id then raise exception 'Order already paid'; end if; update orders set status='paid',gateway_payment_id=payment_id where id=o.id; insert into enrollments(user_id,course_id) values(o.user_id,o.course_id) on conflict do nothing; end$$;
revoke all on function finalize_payment(text,text,int) from public,anon,authenticated;
grant execute on function finalize_payment(text,text,int) to service_role;
-- Reserve announcement posting to admins.
drop policy posts_create on posts;
create policy posts_create on posts for insert to authenticated with check(user_id=auth.uid() and (category<>'Announcements' or is_admin()));
drop policy posts_update on posts;
create policy posts_update on posts for update to authenticated using(user_id=auth.uid() or is_admin()) with check((user_id=auth.uid() or is_admin()) and (category<>'Announcements' or is_admin()));
