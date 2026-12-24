#!/usr/bin/env bash
# Checks the public DNS records Resend needs to send mail for the domain.
# Asks the domain's own name servers, so a cached old answer cannot mislead.
set -euo pipefail

domain=${1:?usage: $0 domain}
ns=$(dig +short NS "$domain" @1.1.1.1 | head -1)
if [ -z "$ns" ]; then
  echo "::warning title=Domain belum aktif::$domain belum punya name server."
  exit 0
fi
echo "Name server: $ns"
look() {
  local got
  got=$(dig +short "$1" "$2.$domain" "@$ns" | tr -d '" ')
  if [[ "$got" == $3 ]]; then
    echo "OK    $1 $2"
  else
    echo "::warning title=DNS $2 belum benar::$1 $2 berisi '${got:-kosong}'"
  fi
}
look TXT resend._domainkey 'p=MIG*IDAQAB'
look CNAME rsend 'rsend-apne1.forge.rmta.net.'
look CNAME send 'send.forge.rmta.net.'
