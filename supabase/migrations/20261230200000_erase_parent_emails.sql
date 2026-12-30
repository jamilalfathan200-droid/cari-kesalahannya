-- Erases the parent addresses collected before T-72 (the owner's decision, T-74).
-- The empty column stays: weekly backups made before this day still name it,
-- and without it they could not be restored.
update public.profiles set parent_email = null where parent_email is not null;

do $$
begin
  if exists (select from public.profiles where parent_email is not null) then
    raise exception 'parent addresses are still stored';
  end if;
end;
$$;
