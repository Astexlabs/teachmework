#!/usr/bin/env bash
# copy deployment env vars between two convex deployments. values are never printed.
#   bash scripts/copy-convex-env.sh .env.selfhosted .env.selfhosted.dev
set -euo pipefail
cd "$(dirname "$0")/.."

SRC="${1:?usage: copy-convex-env.sh <src-env-file> <dst-env-file>}"
DST="${2:?usage: copy-convex-env.sh <src-env-file> <dst-env-file>}"

for f in "$SRC" "$DST"; do [ -f "$f" ] || { echo "missing $f"; exit 1; }; done

# names only from the source, then fetch+set each one
names=$(pnpm exec convex env list --env-file "$SRC" 2>/dev/null | grep -oE '^[A-Z_0-9]+' || true)
[ -n "$names" ] || { echo "no env vars found on source"; exit 1; }

for v in $names; do
  val=$(pnpm exec convex env get "$v" --env-file "$SRC" 2>/dev/null | tail -1 || true)
  if [ -z "$val" ]; then echo "    skip $v (empty)"; continue; fi
  pnpm exec convex env set "$v" "$val" --env-file "$DST" >/dev/null
  echo "    set $v"
done
