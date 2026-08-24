#!/usr/bin/env bash
# moves this project off convex cloud onto the self-hosted backend.
# reads cloud creds from .env.local, self-hosted creds from .env.selfhosted.
# env var values go cloud -> self-hosted directly and are never printed.
set -euo pipefail
cd "$(dirname "$0")/.."

SH=.env.selfhosted
SNAP="${SNAP:-/tmp/convex-cutover-$(date -u +%Y%m%dT%H%M%SZ).zip}"

[ -f "$SH" ] || { echo "missing $SH"; exit 1; }
[ -f .env.local ] || { echo "missing .env.local (needed to reach convex cloud)"; exit 1; }

cvx_sh() { pnpm exec convex "$@" --env-file "$SH"; }

# env vars go first: the deploy validates auth.config.ts against the target's
# env, so CLERK_JWT_ISSUER_DOMAIN has to be there before we push.
echo "==> 1/4 copy deployment env vars"
for v in CLERK_JWT_ISSUER_DOMAIN FIREWORKS_API_KEY GEMINI_API_KEY LESSON_MODEL \
         OPENROUTER_API_KEY VAPID_PRIVATE_KEY VAPID_PUBLIC_KEY VAPID_SUBJECT; do
  val=$(pnpm exec convex env get "$v" 2>/dev/null | tail -1 || true)
  if [ -z "$val" ]; then echo "    skip $v (unset on cloud)"; continue; fi
  cvx_sh env set "$v" "$val" >/dev/null
  echo "    set $v"
done

echo "==> 2/4 push functions + schema to self-hosted"
cvx_sh deploy -y

echo "==> 3/4 snapshot cloud -> $SNAP"
pnpm exec convex export --path "$SNAP"

echo "==> 4/4 import into self-hosted (replaces all tables)"
cvx_sh import --replace-all -y "$SNAP"

echo
echo "==> verify"
cvx_sh env list | cut -d= -f1 | sed 's/^/    env: /'
echo "    snapshot kept at $SNAP"
echo
echo "next: point vercel at the self-hosted deployment, then redeploy."
