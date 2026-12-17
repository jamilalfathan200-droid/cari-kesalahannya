-- Schema checks (T-13). Run against a local database after `supabase db reset`:
--   psql "postgresql://postgres:postgres@127.0.0.1:54322/postgres" -v ON_ERROR_STOP=1 -f supabase/tests/schema.sql
-- Everything runs in one transaction and is rolled back. Any failed check stops with an error.

begin;

-- Start from empty content tables; seed.sql filled them.
truncate public.subjects, public.chapters, public.mistake_types, public.items cascade;

create function pg_temp.rejects(sql text, label text) returns void language plpgsql as $$
begin
  begin
    execute sql;
  exception when check_violation or not_null_violation or foreign_key_violation or unique_violation then
    return;
  end;
  raise exception 'not rejected: %', label;
end;
$$;

insert into public.subjects (id, slug, name, levels, smp_group, is_sma_elective, color, icon)
values ('00000000-0000-0000-0000-00000000000a', 'matematika', 'Matematika', '{SMP,SMA}', null, false, 'subject-matematika', 'math');
insert into public.chapters (id, subject_id, level, grade, title, sort_order)
values ('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-00000000000a', 'SMP', 8, 'Teorema Pythagoras', 2);
insert into public.mistake_types (id, subject_id, code, label_id, hint_rule)
values ('00000000-0000-0000-0000-0000000000d1', '00000000-0000-0000-0000-00000000000a', 'sign_change', 'Lupa ganti tanda', 'Cek tanda saat pindah ruas.');

-- A valid tap item, then broken variants of it.
create temp table good as select
  '00000000-0000-0000-0000-0000000000c1'::uuid chapter_id, 'step_error'::text item_type, 'math'::text check_method, 1 difficulty,
  'Selesaikan 2x + 3 = 7.'::text prompt, '["2x = 7 + 3", "x = 5"]'::jsonb segments, 0 wrong_index, '2x = 7 - 3'::text correct_segment,
  '["2x = 7 - 3", "2x = 3 - 7", "2x = 7 + 3"]'::jsonb fix_options, null::int[] correct_order,
  '00000000-0000-0000-0000-0000000000d1'::uuid mistake_type_id, 'h1'::text hint_1, 'h2'::text hint_2, 'e'::text explanation, 'human'::text created_by;

insert into public.items (chapter_id, item_type, check_method, difficulty, prompt, segments, wrong_index, correct_segment, fix_options, correct_order, mistake_type_id, hint_1, hint_2, explanation, created_by)
select chapter_id, item_type, check_method, difficulty, prompt, segments, wrong_index, correct_segment, fix_options, correct_order, mistake_type_id, hint_1, hint_2, explanation, created_by from good;

-- Rebuild the good row with one column swapped for a bad value; the insert must fail.
create function pg_temp.item_with(col text, val text, label text) returns void language plpgsql as $$
declare cols text := 'chapter_id, item_type, check_method, difficulty, prompt, segments, wrong_index, correct_segment, fix_options, correct_order, mistake_type_id, hint_1, hint_2, explanation, created_by';
begin
  perform pg_temp.rejects(format(
    'insert into public.items (%s) select %s from good',
    cols, replace(cols, col, val || ' as ' || col)), label);
end;
$$;

select pg_temp.item_with('wrong_index', 'null::int', 'tap item without wrong_index');
select pg_temp.item_with('wrong_index', '2', 'wrong_index past the last segment');
select pg_temp.item_with('item_type', '''sentence_error''', 'math check on a sentence item');
select pg_temp.item_with('item_type', '''order_error''', 'order item without correct_order');
select pg_temp.item_with('fix_options', '''["a", "b", "c"]''::jsonb', 'fix_options without the correct segment');
select pg_temp.item_with('fix_options', '''["2x = 7 - 3", "b"]''::jsonb', 'fix_options with 2 entries');
select pg_temp.item_with('difficulty', '4', 'difficulty 4');
select pg_temp.item_with('hint_1', '''''', 'empty hint');
select pg_temp.item_with('segments', '''["satu"]''::jsonb', 'tap item with one segment');

-- Chapters and profiles.
select pg_temp.rejects($$insert into public.chapters (subject_id, level, grade, title, sort_order)
  values ('00000000-0000-0000-0000-00000000000a', 'SMP', 10, 'x', 9)$$, 'SMP chapter in grade 10');
select pg_temp.rejects($$insert into public.chapters (subject_id, level, grade, title, sort_order)
  values ('00000000-0000-0000-0000-00000000000a', 'SMP', 8, 'Dua kali', 2)$$, 'two chapters with the same number');

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000a1', 'a@example.com'),
  ('00000000-0000-0000-0000-0000000000b2', 'b@example.com');
insert into public.profiles (id, nickname, level, grade, parent_email, consent_at)
values ('00000000-0000-0000-0000-0000000000a1', 'Dian', 'SMP', 8, 'ortu@example.com', now());

select pg_temp.rejects($$insert into public.profiles (id, nickname, level, grade, parent_email, consent_at)
  values ('00000000-0000-0000-0000-0000000000b2', 'Bayu', 'SMP', 10, 'ortu@example.com', now())$$, 'SMP in grade 10');
select pg_temp.rejects($$insert into public.profiles (id, nickname, level, grade, parent_email, consent_at)
  values ('00000000-0000-0000-0000-0000000000b2', 'Bayu', 'SMA', 11, 'ortu@example.com', now())$$, 'grade 11 without an elective');
select pg_temp.rejects($$insert into public.profiles (id, nickname, level, grade, parent_email, consent_at)
  values ('00000000-0000-0000-0000-0000000000b2', 'B', 'SMA', 10, 'ortu@example.com', now())$$, 'one-letter nickname');
select pg_temp.rejects($$insert into public.profiles (id, nickname, level, grade, parent_email, consent_at)
  values ('00000000-0000-0000-0000-0000000000b2', 'Bayu', 'SMA', 10, 'bukan-email', now())$$, 'bad parent email');
select pg_temp.rejects($$insert into public.profiles (id, nickname, level, grade, parent_email, consent_at)
  values ('00000000-0000-0000-0000-0000000000b2', 'Bayu', 'SMA', 10, 'ortu@example.com', null)$$, 'no consent time');

-- Views and the delete cascade.
insert into public.attempts (user_id, item_id, source, subject_id, chapter_id, found_mistake, fix_correct, mistake_type_id)
select '00000000-0000-0000-0000-0000000000a1', id, 'bank', '00000000-0000-0000-0000-00000000000a', chapter_id, false, true, mistake_type_id
from public.items;
select pg_temp.rejects($$insert into public.attempts (user_id, source, subject_id, found_mistake, fix_correct)
  values ('00000000-0000-0000-0000-0000000000a1', 'bank', '00000000-0000-0000-0000-00000000000a', true, true)$$, 'bank attempt without an item');

do $$
begin
  if (select approved_count from public.chapter_stats) <> 0 then
    raise exception 'chapter_stats counted a draft item';
  end if;
  perform set_config('request.jwt.claims', '{"sub": "00000000-0000-0000-0000-0000000000a1"}', true);
  if (select mistakes from public.my_mistake_profile) <> 1 then
    raise exception 'my_mistake_profile missed the wrong attempt';
  end if;
  perform set_config('request.jwt.claims', '{"sub": "00000000-0000-0000-0000-0000000000b2"}', true);
  if exists (select from public.my_mistake_profile) then
    raise exception 'my_mistake_profile showed another user''s mistakes';
  end if;
  delete from auth.users where id = '00000000-0000-0000-0000-0000000000a1';
  if exists (select from public.attempts) or exists (select from public.profiles) then
    raise exception 'deleting the auth user left data behind';
  end if;
end;
$$;

select 'schema checks passed' as result;
rollback;
