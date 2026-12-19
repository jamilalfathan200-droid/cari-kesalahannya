-- T-38: a photo session either checks the student's work ('check') or guides
-- them through the question step by step ('guide'). Students may read the mode.
alter table public.photo_sessions
  add column mode text not null default 'check' check (mode in ('check', 'guide'));

grant select (mode) on public.photo_sessions to authenticated;
