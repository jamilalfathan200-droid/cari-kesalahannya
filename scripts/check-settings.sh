#!/usr/bin/env bash
# Reads `supabase secrets list --output json` on stdin and names the Edge
# Function secrets that are not set yet. Never prints a value.
set -euo pipefail

names=$(jq -er '.[].name')
missing=0
need() {
  grep -qx "$1" <<<"$names" && return
  missing=$((missing + 1))
  echo "::warning title=$1 belum ada::$2"
}
need CLOUDFLARE_ACCOUNT_ID 'Foto PR dan petunjuk AI tidak jalan (LANGKAH-PEMILIK langkah 5).'
need CLOUDFLARE_API_TOKEN 'Foto PR dan petunjuk AI tidak jalan (LANGKAH-PEMILIK langkah 5).'
need AI_ENABLED 'Tombol darurat AI belum dibuat (langkah 5).'
need CRON_SECRET 'Foto PR lama TIDAK terhapus otomatis (langkah 6E).'
need RESEND_API_KEY 'Email ke orang tua tidak terkirim (langkah 6D).'
need EMAIL_FROM 'Email ke orang tua tidak terkirim (langkah 6D).'
need SITE_URL 'Link di email orang tua tidak bisa dibuat (langkah 6D).'
echo "$missing dari 7 pengaturan belum ada."
