-- Row level security (docs/TECH-PLAN.md §3, T-14). RLS itself was switched on in
-- the schema migration; this adds who may read and write what.
-- Students reach only their own rows; admins manage content; nobody can make
-- themselves admin. Edge Functions use the service role, which bypasses RLS.

create function public.is_admin() returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;
revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- profiles ------------------------------------------------------------------

create policy "profiles: read own, admin reads all" on public.profiles
  for select to authenticated using (id = auth.uid() or public.is_admin());
create policy "profiles: create own as student" on public.profiles
  for insert to authenticated
  with check (id = auth.uid() and role = 'student' and parent_notified_at is null);
create policy "profiles: update own" on public.profiles
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

-- Students may edit their own row, but never role, parent_token or
-- parent_notified_at. The dashboard SQL editor (postgres) and Edge Functions
-- (service_role) are not the authenticated role, so admins are promoted there.
create function public.protect_profile_columns() returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if current_user = 'authenticated' and not public.is_admin() and (
    new.role is distinct from old.role
    or new.parent_token is distinct from old.parent_token
    or new.parent_notified_at is distinct from old.parent_notified_at
    or new.consent_at is distinct from old.consent_at
  ) then
    raise exception 'protected profile column' using errcode = '42501';
  end if;
  return new;
end;
$$;
create trigger profiles_protect_columns before update on public.profiles
  for each row execute function public.protect_profile_columns();

-- Content: everyone signed in reads, admins write ---------------------------

create policy "subjects: read" on public.subjects for select to authenticated using (true);
create policy "subjects: admin insert" on public.subjects for insert to authenticated with check (public.is_admin());
create policy "subjects: admin update" on public.subjects for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "subjects: admin delete" on public.subjects for delete to authenticated using (public.is_admin());

create policy "chapters: read" on public.chapters for select to authenticated using (true);
create policy "chapters: admin insert" on public.chapters for insert to authenticated with check (public.is_admin());
create policy "chapters: admin update" on public.chapters for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "chapters: admin delete" on public.chapters for delete to authenticated using (public.is_admin());

create policy "mistake_types: read" on public.mistake_types for select to authenticated using (true);
create policy "mistake_types: admin insert" on public.mistake_types for insert to authenticated with check (public.is_admin());
create policy "mistake_types: admin update" on public.mistake_types for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "mistake_types: admin delete" on public.mistake_types for delete to authenticated using (public.is_admin());

-- Students see approved items only; drafts and rejected items are admin-only.
create policy "items: read approved, admin reads all" on public.items
  for select to authenticated using (status = 'approved' or public.is_admin());
create policy "items: admin insert" on public.items for insert to authenticated with check (public.is_admin());
create policy "items: admin update" on public.items for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "items: admin delete" on public.items for delete to authenticated using (public.is_admin());

-- Student data --------------------------------------------------------------

-- No update or delete: history is removed only by deleting the account.
create policy "attempts: read own" on public.attempts
  for select to authenticated using (user_id = auth.uid());
create policy "attempts: add own" on public.attempts
  for insert to authenticated with check (user_id = auth.uid());

-- Written only by Edge Functions.
create policy "photo_sessions: read own" on public.photo_sessions
  for select to authenticated using (user_id = auth.uid());

create policy "stepping_stone_sets: read own" on public.stepping_stone_sets
  for select to authenticated using (user_id = auth.uid());
create policy "stepping_stone_sets: progress own" on public.stepping_stone_sets
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Students move through their stairs; the steps themselves stay as the AI made them.
create function public.guard_stepping_stone_columns() returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if current_user = 'authenticated' and (
    new.user_id is distinct from old.user_id
    or new.subject_id is distinct from old.subject_id
    or new.source_attempt_id is distinct from old.source_attempt_id
    or new.photo_session_id is distinct from old.photo_session_id
    or new.steps is distinct from old.steps
    or new.created_at is distinct from old.created_at
  ) then
    raise exception 'only current_step and completed can change' using errcode = '42501';
  end if;
  return new;
end;
$$;
create trigger stepping_stone_sets_guard before update on public.stepping_stone_sets
  for each row execute function public.guard_stepping_stone_columns();

-- ai_usage: service role only, so no policies.

create policy "ai_reports: add own" on public.ai_reports
  for insert to authenticated with check (user_id = auth.uid());
create policy "ai_reports: admin reads" on public.ai_reports
  for select to authenticated using (public.is_admin());

-- Storage: homework photos ----------------------------------------------------

-- Private, 2 MB, JPEG only. Students upload into their own folder; nobody but
-- the service role reads them back (admins cannot view photos).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('homework-photos', 'homework-photos', false, 2097152, array['image/jpeg']);

create policy "homework-photos: upload own folder" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'homework-photos' and (storage.foldername(name))[1] = auth.uid()::text);
