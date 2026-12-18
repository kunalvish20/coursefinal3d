-- CourseFlow Community: public 2-post preview + paid-enrollment access
-- Apply AFTER existing schema and 2026-12-18 migrations. No existing data removed.
alter table public.posts add column if not exists image_path text;
alter table public.posts drop constraint if exists posts_body_check;
alter table public.posts add constraint posts_body_check
check(length(body)<=5000 and (length(trim(body))>0 or image_path is not null));
create index if not exists idx_posts_community_created on public.posts(created_at desc);
create index if not exists idx_enrollments_community on public.enrollments(user_id,course_id);

create or replace function public.has_community_access()
returns boolean language sql stable security definer set search_path=public
as $$
  select auth.uid() is not null and
    (public.is_admin() or exists(
      select 1 from public.enrollments e
      join public.courses c on c.id=e.course_id
      where e.user_id=auth.uid() and c.price>0
    ));
$$;
revoke all on function public.has_community_access() from public;
grant execute on function public.has_community_access() to authenticated;

-- Intentionally leaks only TWO recent text-only cards, never private image URLs.
create or replace function public.community_preview()
returns table(id uuid,title text,body text,category text,created_at timestamptz,author_name text)
language sql stable security definer set search_path=public as $$
 select p.id,p.title,left(p.body,650),p.category,p.created_at,
        coalesce(nullif(pr.name,''),'Community member') as author_name
 from public.posts p
 left join public.profiles pr on pr.id=p.user_id
 order by p.created_at desc,p.id desc
 limit 2;
$$;
revoke all on function public.community_preview() from public;
grant execute on function public.community_preview() to anon,authenticated;

drop policy if exists posts_read on public.posts;
create policy posts_read on public.posts for select to authenticated
using(public.has_community_access());

drop policy if exists posts_create on public.posts;
create policy posts_create on public.posts for insert to authenticated
with check(user_id=auth.uid() and public.has_community_access());

drop policy if exists posts_update on public.posts;
create policy posts_update on public.posts for update to authenticated
using((user_id=auth.uid() and public.has_community_access()) or public.is_admin())
with check((user_id=auth.uid() and public.has_community_access()) or public.is_admin());

drop policy if exists posts_delete on public.posts;
create policy posts_delete on public.posts for delete to authenticated
using((user_id=auth.uid() and public.has_community_access()) or public.is_admin());

drop policy if exists comments_read on public.comments;
create policy comments_read on public.comments for select to authenticated
using((post_id is not null and public.has_community_access())
   or (lesson_id is not null and (public.can_open_lesson(lesson_id) or public.is_admin())));

drop policy if exists comments_create on public.comments;
create policy comments_create on public.comments for insert to authenticated
with check(user_id=auth.uid() and
 ((post_id is not null and public.has_community_access())
  or (lesson_id is not null and public.can_open_lesson(lesson_id))));

drop policy if exists likes_read on public.likes;
create policy likes_read on public.likes for select to authenticated
using(public.has_community_access());
drop policy if exists likes_create on public.likes;
create policy likes_create on public.likes for insert to authenticated
with check(user_id=auth.uid() and public.has_community_access());
drop policy if exists likes_delete on public.likes;
create policy likes_delete on public.likes for delete to authenticated
using(user_id=auth.uid() and public.has_community_access());

-- Private image bucket; signed URLs only after server RLS checks.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('community-images','community-images',false,5242880,array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public=false,file_size_limit=5242880,
 allowed_mime_types=array['image/jpeg','image/png','image/webp'];

drop policy if exists community_images_insert on storage.objects;
create policy community_images_insert on storage.objects for insert to authenticated
with check(bucket_id='community-images' and public.has_community_access()
 and (storage.foldername(name))[1]=auth.uid()::text);
drop policy if exists community_images_select on storage.objects;
create policy community_images_select on storage.objects for select to authenticated
using(bucket_id='community-images' and public.has_community_access()
 and exists(select 1 from public.posts p where p.image_path=name));
drop policy if exists community_images_delete on storage.objects;
create policy community_images_delete on storage.objects for delete to authenticated
using(bucket_id='community-images' and
 (public.is_admin() or (storage.foldername(name))[1]=auth.uid()::text));
-- Prevent a post from attaching a foreign uploader's image.
create or replace function public.community_validate_image_path()
returns trigger language plpgsql as $$
begin
 if new.image_path is not null and
    split_part(new.image_path,'/',1)<>new.user_id::text then
   raise exception 'Image must belong to post author';
 end if;
 return new;
end; $$;
drop trigger if exists community_image_path_guard on public.posts;
create trigger community_image_path_guard before insert or update of image_path on public.posts
for each row execute function public.community_validate_image_path();
