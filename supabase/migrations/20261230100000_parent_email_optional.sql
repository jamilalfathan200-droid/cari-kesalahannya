-- The app no longer asks for a parent email (T-72, the owner's decision).
-- parent_token stays: delete links in emails already sent keep working.
alter table public.profiles alter column parent_email drop not null;
