-- carikes schema: tables, checks, indexes and views from docs/TECH-PLAN.md §3.
-- RLS is switched on for every table here, with no policies yet, so nothing is
-- reachable through the Data API until T-14 adds the policies.

create function public.set_updated_at() returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Content -------------------------------------------------------------------

create table public.subjects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  levels text[] not null check (cardinality(levels) > 0 and levels <@ array['SMP', 'SMA']),
  smp_group text check (smp_group in ('IPA', 'IPS')),
  is_sma_elective boolean not null default false,
  color text not null,
  icon text not null,
  sort_order int not null default 0
);

create table public.chapters (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references public.subjects (id),
  level text not null check (level in ('SMP', 'SMA')),
  grade int not null,
  title text not null check (title <> ''),
  -- Chapter number in the Buku Siswa (for SMP IPA/IPS: in the one mixed book).
  sort_order int not null check (sort_order > 0),
  check ((level = 'SMP' and grade between 7 and 9) or (level = 'SMA' and grade between 10 and 12)),
  unique (subject_id, grade, sort_order)
);
create index chapters_subject_grade on public.chapters (subject_id, grade);

create table public.mistake_types (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references public.subjects (id),
  code text not null,
  label_id text not null,
  hint_rule text not null,
  unique (subject_id, code)
);

-- Users ---------------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nickname text not null check (char_length(nickname) between 2 and 30 and nickname = btrim(nickname)),
  level text not null check (level in ('SMP', 'SMA')),
  grade int not null,
  elective_subject_ids uuid[] not null default '{}',
  role text not null default 'student' check (role in ('student', 'admin')),
  parent_email text not null check (parent_email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  parent_token uuid not null default gen_random_uuid() unique,
  consent_at timestamptz not null,
  parent_notified_at timestamptz,
  created_at timestamptz not null default now(),
  check ((level = 'SMP' and grade between 7 and 9) or (level = 'SMA' and grade between 10 and 12)),
  -- PRD F-02: grade 11-12 picks at least one elective.
  check (grade < 11 or cardinality(elective_subject_ids) > 0)
);

-- Bank items ----------------------------------------------------------------

create table public.items (
  id uuid primary key default gen_random_uuid(),
  chapter_id uuid not null references public.chapters (id),
  item_type text not null check (item_type in ('step_error', 'sentence_error', 'order_error', 'code_error', 'multiple_choice')),
  check_method text not null check (check_method in ('math', 'choice', 'accepted_list', 'order')),
  difficulty int not null check (difficulty between 1 and 3),
  prompt text not null check (char_length(prompt) between 5 and 500),
  segments jsonb not null check (jsonb_typeof(segments) = 'array' and jsonb_array_length(segments) between 1 and 8),
  wrong_index int,
  correct_segment text,
  accepted_answers text[] not null default '{}',
  fix_options jsonb check (jsonb_typeof(fix_options) = 'array' and jsonb_array_length(fix_options) = 3),
  correct_order int[],
  final_answer text check (char_length(final_answer) <= 100),
  mistake_type_id uuid not null references public.mistake_types (id),
  hint_1 text not null check (hint_1 <> ''),
  hint_2 text not null check (hint_2 <> ''),
  explanation text not null check (explanation <> ''),
  status text not null default 'draft' check (status in ('draft', 'approved', 'rejected')),
  created_by text not null check (created_by in ('human', 'ai')),
  reviewed_by uuid references public.profiles (id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Shapes per type (TECH-PLAN §2.2); src/lib/schemas/item.ts checks the rest.
  check (
    case item_type
      when 'order_error' then
        check_method = 'order' and correct_order is not null
        and cardinality(correct_order) = jsonb_array_length(segments)
        and jsonb_array_length(segments) >= 3
        and wrong_index is null and correct_segment is null and fix_options is null
      when 'multiple_choice' then
        check_method = 'choice' and jsonb_array_length(segments) = 1
        and correct_segment is not null and fix_options is not null
        and wrong_index is null and correct_order is null
      else
        check_method in ('math', 'accepted_list', 'choice')
        and (check_method <> 'math' or item_type = 'step_error')
        and jsonb_array_length(segments) >= 2
        and wrong_index is not null
        and wrong_index >= 0 and wrong_index < jsonb_array_length(segments)
        and correct_segment is not null and fix_options is not null
        and correct_order is null
    end
  ),
  check (fix_options is null or fix_options ? correct_segment)
);
create index items_chapter_status on public.items (chapter_id, status, difficulty);
create index items_mistake_type_status on public.items (mistake_type_id, status);
create trigger items_updated_at before update on public.items
  for each row execute function public.set_updated_at();

-- Photo tutoring ------------------------------------------------------------

create table public.photo_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  subject_id uuid not null references public.subjects (id),
  -- Set to null when the photo is deleted after 7 days.
  image_path text,
  transcription jsonb,
  confirmed_segments jsonb,
  ai_result jsonb,
  hint_level int not null default 0 check (hint_level between 0 and 3),
  check_step_count int not null default 0 check (check_step_count >= 0),
  needs_review boolean not null default false,
  status text not null default 'reading' check (status in ('reading', 'confirming', 'tutoring', 'solved', 'stepping_stones', 'rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index photo_sessions_user on public.photo_sessions (user_id, created_at desc);
create trigger photo_sessions_updated_at before update on public.photo_sessions
  for each row execute function public.set_updated_at();

create table public.attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  item_id uuid references public.items (id),
  source text not null check (source in ('bank', 'photo', 'stepping_stone')),
  subject_id uuid not null references public.subjects (id),
  chapter_id uuid references public.chapters (id),
  photo_session_id uuid references public.photo_sessions (id) on delete set null,
  stepping_stone_set_id uuid,
  found_mistake boolean not null,
  wrong_taps int not null default 0 check (wrong_taps >= 0),
  fix_correct boolean not null,
  final_correct boolean,
  mistake_type_id uuid references public.mistake_types (id),
  created_at timestamptz not null default now(),
  check (source <> 'bank' or item_id is not null)
);
create index attempts_user_created on public.attempts (user_id, created_at desc);
create index attempts_user_subject_mistake on public.attempts (user_id, subject_id, mistake_type_id);

create table public.stepping_stone_sets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  subject_id uuid not null references public.subjects (id),
  source_attempt_id uuid references public.attempts (id) on delete set null,
  photo_session_id uuid references public.photo_sessions (id) on delete set null,
  steps jsonb not null check (jsonb_typeof(steps) = 'array' and jsonb_array_length(steps) between 2 and 4),
  current_step int not null default 0 check (current_step >= 0),
  completed boolean not null default false,
  created_at timestamptz not null default now()
);
create index stepping_stone_sets_user on public.stepping_stone_sets (user_id, created_at desc);

alter table public.attempts
  add foreign key (stepping_stone_set_id) references public.stepping_stone_sets (id) on delete set null;

-- AI bookkeeping ------------------------------------------------------------

create table public.ai_usage (
  id uuid primary key default gen_random_uuid(),
  -- Kept (as null) after an account is deleted, so the monthly budget still counts it.
  user_id uuid references public.profiles (id) on delete set null,
  function_name text not null,
  created_at timestamptz not null default now()
);
create index ai_usage_user_function on public.ai_usage (user_id, function_name, created_at);
create index ai_usage_created on public.ai_usage (created_at);

create table public.ai_reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  ref_table text not null check (ref_table in ('items', 'photo_sessions', 'stepping_stone_sets')),
  ref_id uuid not null,
  note text check (char_length(note) <= 500),
  created_at timestamptz not null default now()
);

-- Views (security invoker: they see only what the caller's RLS allows) ------

create view public.chapter_stats with (security_invoker = true) as
select c.id as chapter_id,
  (count(i.id) filter (where i.status = 'approved'))::int as approved_count
from public.chapters c
left join public.items i on i.chapter_id = c.id
group by c.id;

-- The student's own top mistakes: last 30 days, any part of the attempt wrong.
create view public.my_mistake_profile with (security_invoker = true) as
select a.subject_id, a.mistake_type_id, count(*)::int as mistakes
from public.attempts a
where a.user_id = auth.uid()
  and a.created_at > now() - interval '30 days'
  and a.mistake_type_id is not null
  and (not a.found_mistake or not a.fix_correct or a.final_correct = false)
group by a.subject_id, a.mistake_type_id;

-- RLS on, no policies yet (T-14) --------------------------------------------

alter table public.subjects enable row level security;
alter table public.chapters enable row level security;
alter table public.mistake_types enable row level security;
alter table public.profiles enable row level security;
alter table public.items enable row level security;
alter table public.photo_sessions enable row level security;
alter table public.attempts enable row level security;
alter table public.stepping_stone_sets enable row level security;
alter table public.ai_usage enable row level security;
alter table public.ai_reports enable row level security;
