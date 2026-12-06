#!/usr/bin/env bash
# All quality gates of opngw-ui. There is deliberately no CI: run this before every push.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"
step() { printf '\n\033[1;34m==> %s\033[0m\n' "$*"; }

step "dependencies"
pnpm install --frozen-lockfile
step "format"
pnpm exec prettier --check "**/*.{ts,tsx}"
step "lint"
pnpm lint
step "site data"
# lib/generated/site-data.json and public/src, which the pages and the typecheck read.
node scripts/site-data.mjs
step "typecheck"
# The route types (PageProps) live in .next/types; a fresh checkout has none yet.
pnpm exec next typegen >/dev/null
pnpm typecheck
step "registry:build"
pnpm registry:build
step "registry up to date"
# The built JSON in public/r is committed (it is what ui.opngw.com serves): it must match the
# sources in registry/ and registry.json.
if ! git diff --quiet -- public/r || [ -n "$(git ls-files --others --exclude-standard -- public/r)" ]; then
  git status --short -- public/r
  printf '\033[1;31mpublic/r is stale: commit the output of pnpm registry:build.\033[0m\n'
  exit 1
fi
step "site build (OpenNext worker)"
# `next build` (after scripts/site-data.mjs), then the worker in .open-next. It writes .next: do
# not run the gates next to `pnpm dev` of the same checkout.
export WRANGLER_SEND_METRICS=false NEXT_TELEMETRY_DISABLED=1
rm -rf .open-next .wrangler
pnpm build:worker
step "worker bundle and assets"
# What opngw packs (the `wrangler` preset): the worker as Wrangler's dry-run deploy bundles it,
# and the static assets. Only real assets belong there: no rendered page.
BUNDLE="$(mktemp -d)"
pnpm exec wrangler deploy --dry-run --outdir "$BUNDLE" >/dev/null
rm -f "$BUNDLE"/*.map "$BUNDLE"/README.md
ASSETS=.open-next/assets
missing=0
for file in "$BUNDLE/worker.js" "$ASSETS/_headers" "$ASSETS/r/registry.json"; do
  [ -f "$file" ] || { echo "missing: $file"; missing=1; }
done
# Every registry item is served at /r/{name}.json; every other file a code tab loads at /src
# (components/site/source-block).
for name in $(node -p "require('./registry.json').items.map((i) => i.name).join(' ')"); do
  [ -f "$ASSETS/r/$name.json" ] || { echo "missing: $ASSETS/r/$name.json"; missing=1; }
done
for file in $(node -p "const r = new Set(require('./registry.json').items.flatMap((i) => i.files.map((f) => f.path))); require('./lib/generated/site-data.json').sources.filter((f) => !r.has(f)).join(' ')"); do
  [ -f "$ASSETS/src/$file.txt" ] || { echo "missing: $ASSETS/src/$file.txt"; missing=1; }
done
html="$(find "$ASSETS" -name '*.html' | head -5)"
[ -z "$html" ] || { echo "missing: assets without rendered pages ($html)"; missing=1; }
# Cloudflare's asset limits (20 000 files, 25 MiB each), which opngw applies too.
files="$(find "$ASSETS" -type f | wc -l | tr -d ' ')"
[ "$files" -le 20000 ] || { echo "missing: room for $files assets (at most 20000)"; missing=1; }
large="$(find "$ASSETS" "$BUNDLE" -type f -size +25M)"
[ -z "$large" ] || { echo "missing: files under 25 MiB: $large"; missing=1; }
# The size budget: about 20% above worker and assets after the move to OpenNext. The static export
# once grew past 1 GB, and an isolate bundle of that size took down a runner.
budget_mb=70
size() { node -e 'const fs = require("fs"); let s = 0; for (const e of fs.readdirSync(process.argv[1], { recursive: true, withFileTypes: true })) if (e.isFile()) s += fs.statSync(`${e.parentPath}/${e.name}`).size; console.log(s)' "$1"; }
worker="$(size "$BUNDLE")"
assets="$(size "$ASSETS")"
total=$((worker + assets))
[ "$total" -le $((budget_mb * 1000000)) ] || { echo "missing: worker and assets within ${budget_mb} MB (they have $((total / 1000000)) MB)"; missing=1; }
step "size: worker $((worker / 1000000)) MB, assets $((assets / 1000000)) MB in $files files (budget ${budget_mb} MB)"
rm -rf "$BUNDLE"
[ "$missing" = 0 ] || exit 1

step "worker in workerd (wrangler dev)"
PORT="${CHECK_PORT:-$(node -e 'const s = require("net").createServer().listen(0, () => { console.log(s.address().port); s.close() })')}"
LOG="$(mktemp)"
pnpm exec wrangler dev --port "$PORT" --ip 127.0.0.1 --show-interactive-dev-session=false \
  >"$LOG" 2>&1 &
WRANGLER=$!
trap 'kill "$WRANGLER" 2>/dev/null || true' EXIT
BASE="http://127.0.0.1:$PORT"
for _ in $(seq 1 120); do
  curl -fsS "$BASE/r/registry.json" >/dev/null 2>&1 && break
  kill -0 "$WRANGLER" 2>/dev/null || { cat "$LOG"; echo "missing: wrangler dev exited"; exit 1; }
  sleep 1
done
expect() { # expect <path> <status> [grep pattern of headers+body]
  local out code
  out="$(curl -sS -D - "$BASE$1")" || { echo "missing: an answer for $1"; tail -50 "$LOG"; exit 1; }
  code="$(printf '%s' "$out" | head -1 | awk '{print $2}')"
  [ "$code" = "$2" ] || { echo "missing: $1 answers $code, expected $2"; tail -50 "$LOG"; exit 1; }
  if [ -n "${3:-}" ] && ! printf '%s' "$out" | grep -qiE "$3"; then
    echo "missing: $1 has no match for $3"; exit 1
  fi
}
expect / 200 '@opngw/ui'
expect /docs/installation 200 'shadcn'
expect /docs/native/button 200 'React Native'
expect /r/registry.json 200 'access-control-allow-origin: \*'
expect /r/registry.json 200 'cache-control: public, max-age=300'
expect /src/blocks/console-shell.tsx.txt 200 'export default'
expect /docs/components/does-not-exist 404
expect /blocks/mock/embed 404
expect /does-not-exist 404
# Every item's docs page and every block (page and embed) render in the worker.
pages="$(node -p "require('./registry.json').items.map((i) => '/docs/components/' + i.name).join(' ')")"
for block in blocks/*.tsx; do
  name="$(basename "$block" .tsx)"
  case "$name" in mock | app-data) continue ;; esac
  pages="$pages /blocks/$name /blocks/$name/embed"
done
pages="$(printf '%s\n' $pages)"
failed="$(printf '%s\n' "$pages" | xargs -P 4 -I{} sh -c 'code=$(curl -s -o /dev/null -w "%{http_code}" "$0{}"); [ "$code" = 200 ] || echo "{} $code"' "$BASE")"
[ -z "$failed" ] || { echo "missing: pages that render:"; echo "$failed" | head -20; tail -50 "$LOG"; exit 1; }
echo "rendered $(printf '%s\n' "$pages" | wc -l | tr -d ' ') pages in workerd"
kill "$WRANGLER" 2>/dev/null || true
rm -f "$LOG"
step "cleanup"
rm -rf .open-next .wrangler

printf '\n\033[1;32mAll gates green.\033[0m\n'
