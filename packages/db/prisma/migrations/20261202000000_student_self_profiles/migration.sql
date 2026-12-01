CREATE POLICY "students_self_profile_update" ON "students" FOR UPDATE TO authenticated
  USING (student_id = public.my_student_id())
  WITH CHECK (student_id = public.my_student_id());

-- Self-service profile edits must never change the account identity or group.
CREATE OR REPLACE FUNCTION public.guard_student_self_profile_update() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF public.app_role() = 'student' AND (
    NEW.student_id IS DISTINCT FROM OLD.student_id OR
    NEW.full_name IS DISTINCT FROM OLD.full_name OR
    NEW.email IS DISTINCT FROM OLD.email OR
    NEW.group_id IS DISTINCT FROM OLD.group_id
  ) THEN
    RAISE EXCEPTION 'Students may only update their contact profile fields.';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER "students_guard_self_profile_update"
  BEFORE UPDATE ON "students"
  FOR EACH ROW EXECUTE FUNCTION public.guard_student_self_profile_update();
