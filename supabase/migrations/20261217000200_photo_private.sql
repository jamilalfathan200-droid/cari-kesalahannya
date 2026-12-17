-- Photo tutoring keeps hints 2-3, the right fix and the final answer
-- server-side (TECH-PLAN §5), even from a student reading their own row.
-- `revealed` holds what the student has already been shown; Edge Functions
-- write it. ai_result and image_path are readable by the service role only.
alter table public.photo_sessions
  add column revealed jsonb not null default '{}'::jsonb;

revoke select on public.photo_sessions from anon, authenticated;
grant select (
  id, user_id, subject_id, transcription, confirmed_segments, hint_level,
  check_step_count, needs_review, status, revealed, created_at, updated_at
) on public.photo_sessions to authenticated;
