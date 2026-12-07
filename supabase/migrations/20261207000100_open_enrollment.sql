create function public.enroll_in_course(target_course_id uuid)
returns boolean
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  if (select auth.uid()) is null then
    return false;
  end if;

  if not exists (
    select 1
    from public.courses
    where id = target_course_id
      and is_published
  ) then
    return false;
  end if;

  insert into public.enrollments (course_id, student_id)
  values (target_course_id, (select auth.uid()))
  on conflict do nothing;

  return true;
end;
$$;

revoke execute on function public.enroll_in_course(uuid) from anon;

drop function public.enroll_with_key(uuid, text);
drop function public.course_enrollment_key(uuid);
drop function public.regenerate_enrollment_key(uuid);

alter table public.courses drop column enrollment_key;

drop function public.generate_enrollment_key();
