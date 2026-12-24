#!/usr/bin/env bash
# One-time setup: copy the Supabase "Session pooler" URL (password filled in), then run this.
# Saves it privately, runs the first backup, and opens the database in TablePlus.
set -euo pipefail
URL="$(pbpaste | tr -d '\n\r ')"
case "$URL" in
  postgres://*|postgresql://*) ;;
  *) echo "Clipboard doesn't hold a postgres:// URL. Copy it from Supabase → Connect → Session pooler."; exit 1 ;;
esac
if [[ "$URL" == *"[YOUR-PASSWORD]"* ]]; then echo "Replace [YOUR-PASSWORD] with your database password first."; exit 1; fi
if [[ "$URL" == *":6543/"* ]]; then echo "That's the Transaction pooler (6543). Use Session pooler (5432) instead."; exit 1; fi

mkdir -p "$HOME/.config/luggageshare" && chmod 700 "$HOME/.config/luggageshare"
( umask 077; printf '%s' "$URL" > "$HOME/.config/luggageshare/db-url" )
echo "Saved connection (private file, not shown)."

PSQL=/Applications/Postgres.app/Contents/Versions/latest/bin/psql
"$PSQL" "$URL" -Atc "select 'connected, users table rows: ' || count(*) from users" || { echo "Could not connect — check the password."; exit 1; }

"$(dirname "$0")/db-backup.sh"

# Keep the live API in sync, or a password reset takes the API down (happened 2026-11-19).
# Serverless Prisma needs the transaction pooler (6543) with pgbouncer mode.
API_URL="${URL/:5432\//:6543/}"
SEP='?'; [[ "$API_URL" == *\?* ]] && SEP='&'
API_URL="${API_URL}${SEP}pgbouncer=true&connection_limit=1"
echo "Updating DATABASE_URL on Vercel (luggageshare-api) and redeploying…"
(
  cd "$(dirname "$0")/../apps/api"
  # --force overwrites in place, so a failure can't leave production without a DATABASE_URL.
  printf '%s' "$API_URL" | npx --yes vercel@latest env add DATABASE_URL production --force >/dev/null
  npx --yes vercel@latest deploy --prod --yes >/dev/null 2>&1
)
for i in 1 2 3; do
  code=$(curl -s -m 40 -o /dev/null -w '%{http_code}' "https://luggageshare-api.vercel.app/api/v1/flights?limit=1")
  [ "$code" = 200 ] && break
done
[ "$code" = 200 ] && echo "API is up with the new password." || echo "WARNING: API returned $code after redeploy — check Vercel logs."

# TablePlus opens postgres:// URLs directly; sslmode=require for Supabase.
SEP='?'; [[ "$URL" == *\?* ]] && SEP='&'
open -a TablePlus "${URL}${SEP}sslmode=require&statusColor=007F3D&env=production&name=LuggageShare%20(production)"
echo "TablePlus opened. Press Cmd+S there to save the connection."
pbcopy < /dev/null   # clear the password from the clipboard
