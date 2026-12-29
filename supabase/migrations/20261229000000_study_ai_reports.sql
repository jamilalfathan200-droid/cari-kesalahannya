-- Reports on "Rangkum halaman buku" and "Tanya tutor" (T-66, T-67). Neither
-- feature stores what the AI wrote, so the report points at the subject or the
-- chapter and carries the reported text itself.
alter table public.ai_reports drop constraint ai_reports_ref_table_check;
alter table public.ai_reports add constraint ai_reports_ref_table_check
  check (ref_table in ('items', 'photo_sessions', 'stepping_stone_sets', 'subjects', 'chapters'));
alter table public.ai_reports add column excerpt text
  check (char_length(excerpt) <= 2000);
