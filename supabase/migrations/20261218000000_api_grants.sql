-- New Supabase projects no longer grant table privileges to the API roles by
-- default, so signed-in users got "permission denied" before RLS even ran.
-- Grant them explicitly; RLS policies (all `to authenticated`) still decide
-- which rows. anon gets nothing: no policy is written for it, and revoking
-- here keeps the local stack (which still has the old grants) the same.
revoke all on all tables in schema public from anon;
revoke all on all sequences in schema public from anon;
alter default privileges in schema public revoke all on tables from anon;
alter default privileges in schema public revoke all on sequences from anon;

grant usage on schema public to authenticated, service_role;
grant select, insert, update, delete on all tables in schema public to authenticated, service_role;
grant usage, select on all sequences in schema public to authenticated, service_role;

alter default privileges in schema public
  grant select, insert, update, delete on tables to authenticated, service_role;
alter default privileges in schema public
  grant usage, select on sequences to authenticated, service_role;

-- Re-apply the photo_sessions column limit (20261217000200): the table-wide
-- grant above would otherwise expose ai_result and image_path.
revoke select on public.photo_sessions from authenticated;
grant select (
  id, user_id, subject_id, transcription, confirmed_segments, hint_level,
  check_step_count, needs_review, status, revealed, created_at, updated_at
) on public.photo_sessions to authenticated;
