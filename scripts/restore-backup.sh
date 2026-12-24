#!/usr/bin/env bash
# Loads a decrypted weekly backup into a NEW Supabase project (docs/OPERASIONAL.md).
# The Database workflow must have run there first: it creates the tables.
# Usage: DB_URL='postgresql://...' scripts/restore-backup.sh carikes.sql
set -euo pipefail

file=${1:?usage: DB_URL=... $0 file.sql}
users=$(psql "$DB_URL" -v ON_ERROR_STOP=1 -Atc 'select count(*) from auth.users')
if [ "$users" != 0 ]; then
  echo "Stopped: this database already has $users accounts. Restore only into a new project." >&2
  exit 1
fi
psql "$DB_URL" -v ON_ERROR_STOP=1 -q --single-transaction \
  -c 'truncate public.subjects, public.mistake_types, public.chapters, public.items cascade' \
  -f "$file" >/dev/null
psql "$DB_URL" -Atc "select 'accounts: ' || (select count(*) from auth.users) || ', questions: ' || (select count(*) from public.items) || ', answers: ' || (select count(*) from public.attempts)"
