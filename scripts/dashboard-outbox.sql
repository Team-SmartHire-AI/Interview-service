-- Install on the Interview database as its owner. Coalesce changes per candidate.
BEGIN;
CREATE TABLE IF NOT EXISTS public.dashboard_outbox (
 candidate_id uuid PRIMARY KEY,
 version bigint NOT NULL DEFAULT 1,
 event_id uuid NOT NULL DEFAULT gen_random_uuid(),
 pending boolean NOT NULL DEFAULT true
);
CREATE INDEX IF NOT EXISTS dashboard_pending ON public.dashboard_outbox(candidate_id) WHERE pending;
CREATE OR REPLACE FUNCTION public.queue_dashboard_change() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog AS $$
DECLARE
 old_owner uuid;
 new_owner uuid;
BEGIN
 IF TG_TABLE_NAME = 'interviews' THEN
  IF TG_OP <> 'INSERT' THEN old_owner := OLD.candidate_id; END IF;
  IF TG_OP <> 'DELETE' THEN new_owner := NEW.candidate_id; END IF;
 ELSE
  IF TG_OP <> 'INSERT' THEN SELECT candidate_id INTO old_owner FROM public.interviews WHERE id=OLD.interview_id; END IF;
  IF TG_OP <> 'DELETE' THEN SELECT candidate_id INTO new_owner FROM public.interviews WHERE id=NEW.interview_id; END IF;
 END IF;
 INSERT INTO public.dashboard_outbox AS o(candidate_id)
 SELECT DISTINCT owner_id FROM unnest(ARRAY[old_owner,new_owner]) AS owner_id WHERE owner_id IS NOT NULL ORDER BY owner_id
 ON CONFLICT(candidate_id) DO UPDATE SET version=o.version+1,event_id=gen_random_uuid(),pending=true;
 RETURN NULL;
END;
$$;
REVOKE ALL ON FUNCTION public.queue_dashboard_change() FROM PUBLIC;
CREATE OR REPLACE TRIGGER dashboard_interview_change AFTER INSERT OR UPDATE OR DELETE ON public.interviews
FOR EACH ROW EXECUTE FUNCTION public.queue_dashboard_change();
CREATE OR REPLACE TRIGGER dashboard_schedule_change AFTER INSERT OR UPDATE OR DELETE ON public.interview_schedules
FOR EACH ROW EXECUTE FUNCTION public.queue_dashboard_change();
COMMIT;
