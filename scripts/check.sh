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
step "site build (static export)"
# Into dist/, so a running `pnpm dev` (.next) is not disturbed; deployments build into out/
# (wrangler.jsonc).
rm -rf dist
SITE_DIR=dist pnpm build
step "site export complete"
# Every registry item is served at /r/{name}.json and has its docs page; every block its embed.
missing=0
for name in $(node -p "require('./registry.json').items.map((i) => i.name).join(' ')"); do
  for file in "dist/r/$name.json" "dist/docs/components/$name.html"; do
    [ -f "$file" ] || { echo "missing: $file"; missing=1; }
  done
done
for block in blocks/*.tsx; do
  name="$(basename "$block" .tsx)"
  case "$name" in mock | app-data) continue ;; esac
  [ -f "dist/blocks/$name/embed.html" ] || { echo "missing: dist/blocks/$name/embed.html"; missing=1; }
done
# What the assets-only Worker (wrangler.jsonc) needs: the 404 page, the header rules, and
# Cloudflare's asset limits (20 000 files, 25 MiB each) that opngw applies too.
for file in dist/404.html dist/_headers; do
  [ -f "$file" ] || { echo "missing: $file"; missing=1; }
done
files="$(find dist -type f | wc -l | tr -d ' ')"
[ "$files" -le 20000 ] || { echo "missing: room for $files assets (at most 20000)"; missing=1; }
large="$(find dist -type f -size +25M)"
[ -z "$large" ] || { echo "missing: assets under 25 MiB: $large"; missing=1; }
[ "$missing" = 0 ] || exit 1
rm -rf dist

printf '\n\033[1;32mAll gates green.\033[0m\n'
