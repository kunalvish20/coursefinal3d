-- CourseFlow Frame.io hosted-share integration (apply AFTER 202612180002_core_hardening.sql).
-- Retains old Mux columns for backwards compatibility, but disables their use in LMS UI.
BEGIN;
ALTER TABLE public.lessons ADD COLUMN IF NOT EXISTS frameio_ready boolean NOT NULL DEFAULT false;
CREATE TABLE IF NOT EXISTS public.frameio_lesson_links (
 lesson_id uuid PRIMARY KEY REFERENCES public.lessons(id) ON DELETE CASCADE,
 share_url text NOT NULL CHECK(length(share_url) BETWEEN 18 AND 2048 AND share_url ~ '^https://'),
 updated_at timestamptz NOT NULL DEFAULT now(),
 updated_by uuid REFERENCES auth.users(id)
);
ALTER TABLE public.frameio_lesson_links ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.frameio_lesson_links FROM anon,authenticated;
-- Never store Frame.io share URLs on public.lessons: enrolled students may SELECT those rows.
-- The isolated share table is only read through frameio-link Edge Function, after server authorization.
CREATE TABLE IF NOT EXISTS public.frameio_view_opens (
 user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 lesson_id uuid NOT NULL REFERENCES public.lessons(id) ON DELETE CASCADE,
 opened_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(user_id,lesson_id)
);
ALTER TABLE public.frameio_view_opens ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.frameio_view_opens FROM anon,authenticated;

-- Prevent ordinary client writes from claiming that an unlinked lesson has a video.
CREATE OR REPLACE FUNCTION public.guard_frameio_ready() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$
BEGIN
 IF current_user <> 'service_role' THEN
   IF TG_OP='INSERT' THEN NEW.frameio_ready:=false;
   ELSE NEW.frameio_ready:=OLD.frameio_ready; END IF;
 END IF;
 RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS guard_frameio_ready_change ON public.lessons;
CREATE TRIGGER guard_frameio_ready_change BEFORE INSERT OR UPDATE ON public.lessons FOR EACH ROW EXECUTE FUNCTION public.guard_frameio_ready();

CREATE OR REPLACE FUNCTION public.frameio_user_can_open(who uuid,lid uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT who IS NOT NULL AND EXISTS (
  SELECT 1 FROM public.lessons l JOIN public.courses c ON c.id=l.course_id
  WHERE l.id=lid AND l.frameio_ready AND c.published
   AND EXISTS(SELECT 1 FROM public.frameio_lesson_links f WHERE f.lesson_id=l.id)
   AND EXISTS(SELECT 1 FROM public.enrollments e WHERE e.course_id=l.course_id AND e.user_id=who)
   AND NOT EXISTS (
     SELECT 1 FROM public.lessons p JOIN public.subtopics pt ON pt.id=p.subtopic_id JOIN public.chapters pc ON pc.id=pt.chapter_id
     JOIN public.subtopics t ON t.id=l.subtopic_id JOIN public.chapters ch ON ch.id=t.chapter_id
     WHERE p.course_id=l.course_id
      AND (pc.position,pc.id,pt.position,pt.id,p.position,p.id)<(ch.position,ch.id,t.position,t.id,l.position,l.id)
      AND (NOT EXISTS(SELECT 1 FROM public.progress x WHERE x.lesson_id=p.id AND x.user_id=who)
       OR EXISTS(SELECT 1 FROM public.assessments a WHERE a.lesson_id=p.id AND NOT EXISTS(SELECT 1 FROM public.attempts z WHERE z.assessment_id=a.id AND z.user_id=who AND z.passed)))
   )
 );
$$;
REVOKE ALL ON FUNCTION public.frameio_user_can_open(uuid,uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.frameio_user_can_open(uuid,uuid) TO service_role;

CREATE OR REPLACE FUNCTION public.frameio_register_open(who uuid,lid uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF NOT public.frameio_user_can_open(who,lid) THEN RAISE EXCEPTION 'Not enrolled or lesson locked'; END IF;
 INSERT INTO public.frameio_view_opens(user_id,lesson_id,opened_at) VALUES(who,lid,now())
 ON CONFLICT(user_id,lesson_id) DO UPDATE SET opened_at=excluded.opened_at;
END $$;
REVOKE ALL ON FUNCTION public.frameio_register_open(uuid,uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.frameio_register_open(uuid,uuid) TO service_role;

-- Local minimum elapsed gate (NOT Frame.io watch telemetry). Session time alone can be gamed.
CREATE OR REPLACE FUNCTION public.complete_lesson(lid uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE l public.lessons;
BEGIN
 IF auth.uid() IS NULL OR NOT public.can_open_lesson(lid) THEN RAISE EXCEPTION 'Lesson locked or not enrolled'; END IF;
 SELECT * INTO l FROM public.lessons WHERE id=lid;
 IF NOT public.is_admin() THEN
  IF NOT l.frameio_ready OR NOT EXISTS(SELECT 1 FROM public.frameio_lesson_links f WHERE f.lesson_id=lid) THEN
   RAISE EXCEPTION 'Frame.io video link is unavailable';
  END IF;
  IF NOT EXISTS(SELECT 1 FROM public.frameio_view_opens s WHERE s.user_id=auth.uid() AND s.lesson_id=lid
       AND s.opened_at <=now()-make_interval(secs=>greatest(30,l.duration*54))) THEN
   RAISE EXCEPTION 'Allow enough time to watch the lesson before completing it';
  END IF;
 END IF;
 INSERT INTO public.progress(user_id,lesson_id) VALUES(auth.uid(),lid) ON CONFLICT DO NOTHING;
END $$;
REVOKE ALL ON FUNCTION public.complete_lesson(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.complete_lesson(uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.validate_course_publish() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$
BEGIN
 IF TG_OP='INSERT' THEN
  IF new.published THEN RAISE EXCEPTION 'Create a draft and attach Frame.io video links first';END IF;
  RETURN new;
 END IF;
 IF new.published AND NOT coalesce(old.published,false) THEN
  IF NOT EXISTS(SELECT 1 FROM public.lessons WHERE course_id=new.id) THEN RAISE EXCEPTION 'Add lessons before publishing';END IF;
  IF EXISTS (SELECT 1 FROM public.lessons l WHERE l.course_id=new.id AND
    (NOT l.frameio_ready OR NOT EXISTS(SELECT 1 FROM public.frameio_lesson_links f WHERE f.lesson_id=l.id))) THEN
   RAISE EXCEPTION 'All lessons need Frame.io share links before publishing';
  END IF;
 END IF;
 RETURN new;
END $$;
DROP TRIGGER IF EXISTS guard_course_publish ON public.courses;
CREATE TRIGGER guard_course_publish BEFORE INSERT OR UPDATE ON public.courses FOR EACH ROW EXECUTE FUNCTION public.validate_course_publish();
COMMIT;
