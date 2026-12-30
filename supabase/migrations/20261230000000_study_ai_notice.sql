-- When the parent was told about "Rangkum materi" and "Tanya tutor" (T-68).
-- Privasi promises that notice before a change applies, so an account without
-- it cannot use them. Set only by Edge Functions (notify-parent, announce-study-ai).
alter table public.profiles add column study_ai_notice_at timestamptz;

create or replace function public.protect_profile_columns() returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if current_user = 'authenticated' and not public.is_admin() and (
    new.role is distinct from old.role
    or new.parent_token is distinct from old.parent_token
    or new.parent_notified_at is distinct from old.parent_notified_at
    or new.study_ai_notice_at is distinct from old.study_ai_notice_at
    or new.consent_at is distinct from old.consent_at
  ) then
    raise exception 'protected profile column' using errcode = '42501';
  end if;
  return new;
end;
$$;

drop policy "profiles: create own as student" on public.profiles;
create policy "profiles: create own as student" on public.profiles
  for insert to authenticated
  with check (
    id = auth.uid() and role = 'student'
    and parent_notified_at is null and study_ai_notice_at is null
  );
