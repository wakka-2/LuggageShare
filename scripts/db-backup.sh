#!/usr/bin/env bash
# Dumps the production Supabase database to ~/Backups/LuggageShare/luggageshare-YYYY-MM-DD.sql.gz
# and keeps the newest $KEEP files. The connection string lives in ~/.config/luggageshare/db-url
# (chmod 600) — use Supabase "Connect" → Session pooler (port 5432); the transaction pooler (6543) breaks pg_dump.
# Restore: gunzip -c <file> | psql "<connection string>"
set -euo pipefail
umask 077  # backups contain user data
export PATH="/opt/homebrew/opt/libpq/bin:/usr/local/opt/libpq/bin:/Applications/Postgres.app/Contents/Versions/latest/bin:$PATH"
URL_FILE="$HOME/.config/luggageshare/db-url"
DIR="$HOME/Backups/LuggageShare"
KEEP="${KEEP:-8}"
LOG="$DIR/backup.log"

mkdir -p "$DIR"
[ -s "$URL_FILE" ] || { echo "$(date '+%F %T') missing $URL_FILE" | tee -a "$LOG"; exit 1; }
command -v pg_dump >/dev/null || { echo "$(date '+%F %T') pg_dump not installed (brew install libpq)" | tee -a "$LOG"; exit 1; }

# launchd often fires as the Mac wakes, before the network is up: wait up to 10 minutes.
HOST="$(sed -E 's#.*@([^:/?]+).*#\1#' "$URL_FILE")"
for _ in $(seq 60); do
  nc -z -w 5 "$HOST" 5432 >/dev/null 2>&1 && break
  sleep 10
done

OUT="$DIR/luggageshare-$(date +%F).sql.gz"
TMP="$OUT.partial"
# --no-owner/--no-privileges: restorable into any Postgres; exclude Supabase-managed schemas we don't own.
if pg_dump "$(cat "$URL_FILE")" --no-owner --no-privileges \
     --exclude-schema='auth|storage|realtime|supabase_*|extensions|graphql*|pgsodium*|vault|net|cron' \
   | gzip > "$TMP" && [ -s "$TMP" ] && gzip -t "$TMP"; then
  mv "$TMP" "$OUT"
  echo "$(date '+%F %T') ok $(du -h "$OUT" | cut -f1) $OUT" | tee -a "$LOG"
else
  rm -f "$TMP"
  echo "$(date '+%F %T') FAILED" | tee -a "$LOG"
  exit 1
fi

# Keep only the newest $KEEP backups.
ls -1t "$DIR"/luggageshare-*.sql.gz 2>/dev/null | tail -n +"$((KEEP + 1))" | while read -r old; do rm -f "$old"; done
