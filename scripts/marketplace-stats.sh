#!/usr/bin/env bash
# Prints marketplace counts and what changed since the last run.
# - Totals (users, all listings/flights) from GET /api/v1/stats, token in ~/.config/luggageshare/stats-token
# - "Live" = what visitors see (active, future-dated) from the public listings/flights endpoints
# State lives in claudedocs/market/marketplace-stats.json.
set -euo pipefail
API="${LUGGAGESHARE_API:-https://luggageshare-api.vercel.app/api/v1}"
TOKEN_FILE="$HOME/.config/luggageshare/stats-token"
STATE="$(cd "$(dirname "$0")/.." && pwd)/claudedocs/market/marketplace-stats.json"

S="{}"
if [ -s "$TOKEN_FILE" ]; then
  S="$(curl -sf -m 30 -H "Authorization: Bearer $(cat "$TOKEN_FILE")" "$API/stats")" || { echo "stats endpoint failed: $API/stats"; exit 1; }
fi
L="$(curl -sf -m 30 "$API/listings?limit=5&page=1")" || { echo "API unreachable: $API"; exit 1; }
F="$(curl -sf -m 30 "$API/flights?limit=5&page=1")" || { echo "API unreachable: $API"; exit 1; }

node - "$STATE" "$S" "$L" "$F" <<'EOF'
const fs = require('fs');
const [state, S, L, F] = process.argv.slice(2);
const body = (raw) => { const j = JSON.parse(raw); return j.data ?? j; };
const stats = body(S);
const live = (raw) => { const b = body(raw); return { total: b.meta?.total ?? 0, items: b.data ?? [] }; };
const now = {
  realUsers: stats.realUsers, users: stats.users, listings: stats.listings, flights: stats.flights,
  liveListings: live(L).total, liveFlights: live(F).total,
};
let prev = {};
try { prev = JSON.parse(fs.readFileSync(state, 'utf8')); } catch {}
const label = { realUsers: 'REAL users (test accounts excluded)', users: 'all accounts', listings: 'listings (all)', flights: 'flights (all)', liveListings: 'live listings on site', liveFlights: 'live flights on site' };
for (const k of Object.keys(label)) {
  if (now[k] === undefined) { console.log(`${label[k]}: n/a (no stats token)`); continue; }
  const d = prev[k] === undefined ? 0 : now[k] - prev[k];
  console.log(`${label[k]}: ${now[k]} (${d >= 0 ? '+' : ''}${d} since last check)`);
}
if (stats.users !== undefined) console.log(`new accounts: ${stats.users24h} in 24h, ${stats.users7d} in 7d`);
const since = prev.checkedAt ? new Date(prev.checkedAt) : null;
for (const u of stats.recent ?? []) {
  if (since && new Date(u.createdAt) <= since) continue;
  console.log(`  ${since ? 'NEW ' : ''}signup ${u.createdAt.slice(0, 16)} ${u.test ? 'TEST' : 'REAL'} via ${u.provider} @${u.emailDomain} (${u.nameInitial}…) listings:${u.listings} flights:${u.flights}`);
}
const route = (x) => [x.departureCity, x.arrivalCity].filter(Boolean).join(' → ');
for (const [k, raw] of [['liveListings', L], ['liveFlights', F]]) {
  const d = prev[k] === undefined ? 0 : now[k] - prev[k];
  if (d > 0) live(raw).items.slice(0, d).forEach((x) => console.log(`  new ${k}: ${route(x) || x.id} ${(x.departureDate ?? '').slice(0, 10)}`));
}
fs.writeFileSync(state, JSON.stringify({ ...now, checkedAt: new Date().toISOString() }, null, 2));
EOF
