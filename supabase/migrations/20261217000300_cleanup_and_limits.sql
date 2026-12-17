-- T-28: rate limit log for the public parent delete link, the daily photo
-- cleanup, and its schedule.

-- Service role only (RLS on, no policies). Keys hold a hashed IP, never the raw one.
create table public.request_log (
  id uuid primary key default gen_random_uuid(),
  key text not null,
  created_at timestamptz not null default now()
);
create index request_log_key_created on public.request_log (key, created_at);
alter table public.request_log enable row level security;

-- Photos older than `days`, with or without a session (a photo refused by a
-- limit has none). Storage's own schema is not exposed to the API, so the
-- cleanup function asks through this.
create function public.old_photo_paths(days int) returns setof text
language sql stable security definer
set search_path = ''
as $$
  select name from storage.objects
  where bucket_id = 'homework-photos'
    and created_at < now() - make_interval(days => days)
  order by created_at
  limit 1000
$$;
revoke execute on function public.old_photo_paths(int) from public, anon, authenticated;
grant execute on function public.old_photo_paths(int) to service_role;

-- Daily at 03:00 WIB (20:00 UTC). The project URL and the secret live in
-- Vault (docs/LANGKAH-PEMILIK.md); until they exist the call just fails.
create extension if not exists pg_cron with schema pg_catalog;
create extension if not exists pg_net with schema extensions;

select cron.schedule(
  'cleanup-photos',
  '0 20 * * *',
  $$
  select net.http_post(
    url := (select decrypted_secret from vault.decrypted_secrets where name = 'project_url')
      || '/functions/v1/cleanup-photos',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-cron-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'cron_secret')
    ),
    body := '{}'::jsonb
  )
  $$
);
