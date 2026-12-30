-- RLS checks (T-14). Run after `supabase db reset --local`:
--   psql "postgresql://postgres:postgres@127.0.0.1:54322/postgres" -v ON_ERROR_STOP=1 -f supabase/tests/rls.sql
-- One transaction, rolled back. Each check raises an error when it fails.

begin;

-- Start from empty content tables; the seed filled them.
truncate public.subjects, public.chapters, public.mistake_types, public.items cascade;

-- Fixtures, as postgres (bypasses RLS).
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000a1', 'a@example.com'),
  ('00000000-0000-0000-0000-0000000000b2', 'b@example.com'),
  ('00000000-0000-0000-0000-0000000000ad', 'admin@example.com');
insert into public.profiles (id, nickname, level, grade, parent_email, consent_at, role) values
  ('00000000-0000-0000-0000-0000000000a1', 'Ayu', 'SMP', 8, 'ortu-a@example.com', now(), 'student'),
  ('00000000-0000-0000-0000-0000000000b2', 'Bayu', 'SMP', 8, 'ortu-b@example.com', now(), 'student'),
  ('00000000-0000-0000-0000-0000000000ad', 'Guru', 'SMA', 10, 'guru@example.com', now(), 'admin');
insert into public.subjects (id, slug, name, levels, color, icon)
values ('00000000-0000-0000-0000-00000000000a', 'matematika', 'Matematika', '{SMP,SMA}', 'subject-matematika', 'math');
insert into public.chapters (id, subject_id, level, grade, title, sort_order)
values ('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-00000000000a', 'SMP', 8, 'Bab', 1);
insert into public.mistake_types (id, subject_id, code, label_id, hint_rule)
values ('00000000-0000-0000-0000-0000000000d1', '00000000-0000-0000-0000-00000000000a', 'other', 'Kesalahan lain', '-');
insert into public.items (id, chapter_id, item_type, check_method, difficulty, prompt, segments, wrong_index, correct_segment, fix_options, mistake_type_id, hint_1, hint_2, explanation, status, created_by)
select id::uuid, '00000000-0000-0000-0000-0000000000c1', 'step_error', 'math', 1, 'Hitung 1 + 1.', '["1 + 1 = 3", "jadi 3"]', 0, '1 + 1 = 2',
  '["1 + 1 = 2", "1 + 1 = 1", "1 + 1 = 3"]', '00000000-0000-0000-0000-0000000000d1', 'h1', 'h2', 'e', status, 'human'
from (values ('00000000-0000-0000-0000-0000000000e1', 'approved'), ('00000000-0000-0000-0000-0000000000e2', 'draft')) v(id, status);
insert into public.attempts (user_id, item_id, source, subject_id, found_mistake, fix_correct)
values ('00000000-0000-0000-0000-0000000000b2', '00000000-0000-0000-0000-0000000000e1', 'bank', '00000000-0000-0000-0000-00000000000a', true, true);
insert into public.photo_sessions (id, user_id, subject_id)
values ('00000000-0000-0000-0000-0000000000f2', '00000000-0000-0000-0000-0000000000b2', '00000000-0000-0000-0000-00000000000a');
insert into public.stepping_stone_sets (id, user_id, subject_id, steps)
values ('00000000-0000-0000-0000-0000000000f3', '00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-00000000000a', '[{}, {}]');
insert into public.ai_reports (user_id, ref_table, ref_id)
values ('00000000-0000-0000-0000-0000000000b2', 'items', '00000000-0000-0000-0000-0000000000e1');

create function pg_temp.as_user(uid text) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, true);
$$;
create function pg_temp.expect(ok boolean, label text) returns void language plpgsql as $$
begin
  if not coalesce(ok, false) then raise exception 'RLS check failed: %', label; end if;
  raise notice 'ok: %', label;
end;
$$;
create function pg_temp.denied(sql text, label text) returns void language plpgsql as $$
begin
  begin
    execute sql;
  exception when insufficient_privilege or check_violation then
    raise notice 'ok: %', label;
    return;
  end;
  raise exception 'RLS check failed (allowed): %', label;
end;
$$;
grant execute on function pg_temp.as_user(text), pg_temp.expect(boolean, text), pg_temp.denied(text, text) to anon, authenticated;

-- Anonymous visitors read nothing.
set local role anon;
select pg_temp.as_user(null);
select pg_temp.denied('select count(*) from public.subjects', 'anon reads no subjects');
select pg_temp.denied('select count(*) from public.items', 'anon reads no items');
select pg_temp.denied('select count(*) from public.profiles', 'anon reads no profiles');

-- Student A.
set local role authenticated;
select pg_temp.as_user('00000000-0000-0000-0000-0000000000a1');
select pg_temp.expect((select count(*) from public.attempts) = 0, 'student A cannot read B''s attempts');
select pg_temp.expect((select count(id) from public.photo_sessions) = 0, 'student A cannot read B''s photo sessions');
select pg_temp.expect((select count(*) from public.profiles) = 1, 'student A reads only own profile');
select pg_temp.expect((select count(*) from public.items) = 1, 'student reads approved items only');
select pg_temp.expect(not exists (select from public.items where status = 'draft'), 'student cannot read draft items');
select pg_temp.expect((select count(*) from public.ai_reports) = 0, 'student cannot read reports');
select pg_temp.expect((select count(*) from public.chapter_stats) = 1, 'student reads chapter_stats');
select pg_temp.denied($$update public.profiles set role = 'admin' where id = '00000000-0000-0000-0000-0000000000a1'$$, 'student cannot make themselves admin');
select pg_temp.denied($$update public.profiles set parent_token = gen_random_uuid() where id = '00000000-0000-0000-0000-0000000000a1'$$, 'student cannot change the parent token');
select pg_temp.denied($$update public.profiles set study_ai_notice_at = now() where id = '00000000-0000-0000-0000-0000000000a1'$$, 'student cannot open the study tools without the notice to parents');
update public.profiles set nickname = 'Ayu S' where id = '00000000-0000-0000-0000-0000000000a1';
select pg_temp.expect((select nickname from public.profiles) = 'Ayu S', 'student edits own nickname');
update public.profiles set nickname = 'Diretas' where id = '00000000-0000-0000-0000-0000000000b2';
reset role;
select pg_temp.expect((select nickname from public.profiles where id = '00000000-0000-0000-0000-0000000000b2') = 'Bayu', 'student cannot edit another profile');
set local role authenticated;
select pg_temp.as_user('00000000-0000-0000-0000-0000000000a1');
select pg_temp.denied($$insert into public.items (chapter_id, item_type, check_method, difficulty, prompt, segments, wrong_index, correct_segment, fix_options, mistake_type_id, hint_1, hint_2, explanation, created_by)
  select chapter_id, item_type, check_method, difficulty, prompt, segments, wrong_index, correct_segment, fix_options, mistake_type_id, hint_1, hint_2, explanation, created_by from public.items limit 1$$, 'non-admin cannot insert items');
select pg_temp.denied($$insert into public.attempts (user_id, item_id, source, subject_id, found_mistake, fix_correct)
  values ('00000000-0000-0000-0000-0000000000b2', '00000000-0000-0000-0000-0000000000e1', 'bank', '00000000-0000-0000-0000-00000000000a', true, true)$$, 'student cannot write attempts for someone else');
insert into public.attempts (user_id, item_id, source, subject_id, found_mistake, fix_correct)
values ('00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-0000000000e1', 'bank', '00000000-0000-0000-0000-00000000000a', false, true);
select pg_temp.expect((select count(*) from public.attempts) = 1, 'student saves own attempt');
select pg_temp.denied($$insert into public.photo_sessions (user_id, subject_id) values ('00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-00000000000a')$$, 'student cannot create photo sessions directly');
update public.stepping_stone_sets set current_step = 1 where id = '00000000-0000-0000-0000-0000000000f3';
select pg_temp.expect((select current_step from public.stepping_stone_sets) = 1, 'student moves up own stairs');
select pg_temp.denied($$update public.stepping_stone_sets set steps = '[{}, {}, {}]' where id = '00000000-0000-0000-0000-0000000000f3'$$, 'student cannot rewrite the steps');
select pg_temp.denied($$insert into public.ai_reports (user_id, ref_table, ref_id) values ('00000000-0000-0000-0000-0000000000b2', 'items', gen_random_uuid())$$, 'student cannot report as someone else');
insert into public.ai_reports (user_id, ref_table, ref_id, note) values ('00000000-0000-0000-0000-0000000000a1', 'items', '00000000-0000-0000-0000-0000000000e1', 'salah');
insert into public.ai_reports (user_id, ref_table, ref_id, excerpt) values ('00000000-0000-0000-0000-0000000000a1', 'chapters', '00000000-0000-0000-0000-0000000000c1', 'Tulisan AI');
select pg_temp.expect((select count(excerpt) from public.ai_reports) = 0, 'student cannot read reported AI text back');
select pg_temp.denied($$insert into public.ai_usage (function_name) values ('read-photo')$$, 'student cannot write ai_usage');
select pg_temp.denied($$insert into public.profiles (id, nickname, level, grade, parent_email, consent_at, role)
  values ('00000000-0000-0000-0000-0000000000a1', 'X', 'SMP', 8, 'x@example.com', now(), 'admin')$$, 'nobody signs up as admin');

-- Storage: own folder only.
insert into storage.objects (bucket_id, name, owner_id) values ('homework-photos', '00000000-0000-0000-0000-0000000000a1/s1.jpg', '00000000-0000-0000-0000-0000000000a1');
select pg_temp.denied($$insert into storage.objects (bucket_id, name) values ('homework-photos', '00000000-0000-0000-0000-0000000000b2/s1.jpg')$$, 'student cannot upload into another folder');
select pg_temp.expect((select count(*) from storage.objects) = 0, 'student cannot read photos back, even own');

-- A brand-new user creates a student profile.
reset role;
insert into auth.users (id, email) values ('00000000-0000-0000-0000-0000000000c3', 'c@example.com');
set local role authenticated;
select pg_temp.as_user('00000000-0000-0000-0000-0000000000c3');
select pg_temp.denied($$insert into public.profiles (id, nickname, level, grade, parent_email, consent_at, study_ai_notice_at)
  values ('00000000-0000-0000-0000-0000000000c3', 'Citra', 'SMA', 10, 'ortu-c@example.com', now(), now())$$, 'nobody signs up with the notice already sent');
insert into public.profiles (id, nickname, level, grade, parent_email, consent_at)
values ('00000000-0000-0000-0000-0000000000c3', 'Citra', 'SMA', 10, 'ortu-c@example.com', now());
select pg_temp.expect((select role from public.profiles) = 'student', 'new user creates own student profile');

-- Service-role-only helpers for T-28.
select pg_temp.expect((select count(*) from public.request_log) = 0, 'student cannot read the rate limit log');
select pg_temp.denied($$insert into public.request_log (key) values ('x')$$, 'student cannot write the rate limit log');
select pg_temp.denied($$select public.old_photo_paths(7)$$, 'student cannot list stored photos');

-- Student B reads their photo session, but not what the AI keeps back.
set local role authenticated;
select pg_temp.as_user('00000000-0000-0000-0000-0000000000b2');
select pg_temp.expect((select count(id) from public.photo_sessions where revealed = '{}') = 1, 'student reads own photo session');
select pg_temp.expect((select count(id) from public.photo_sessions where mode = 'check') = 1, 'student reads the photo session mode');
select pg_temp.denied($$select ai_result from public.photo_sessions$$, 'student cannot read hidden hints and answers');
select pg_temp.denied($$select image_path from public.photo_sessions$$, 'student cannot read the photo path');

-- Admin.
select pg_temp.as_user('00000000-0000-0000-0000-0000000000ad');
select pg_temp.expect((select count(*) from public.items) = 2, 'admin reads drafts');
select pg_temp.expect((select count(*) from public.ai_reports) = 3, 'admin reads reports');
select pg_temp.expect((select count(*) from public.attempts) = 0, 'admin does not read student attempts');
select pg_temp.expect((select count(*) from storage.objects) = 0, 'admin cannot view photos');
update public.items set status = 'approved', reviewed_by = auth.uid(), reviewed_at = now() where id = '00000000-0000-0000-0000-0000000000e2';
select pg_temp.expect((select count(*) from public.items where status = 'approved') = 2, 'admin approves a draft');

reset role;
select 'rls checks passed' as result;
rollback;
