# teachmework

pnpm monorepo: a Next.js web app + PWA, an Expo React Native app (skeleton),
shared domain packages, and a Convex backend.

```
apps/web       Next.js 16 site + dashboard + PWA
apps/mobile    Expo SDK 57 app (pings the backend)
packages/core  pure domain logic (lessons, learner, tutor) - no react/next/dom
packages/backend  Convex functions + schema + AI agent helper
```

## Dev

```bash
pnpm install
ln -s ../../.env.local apps/web/.env.local   # canonical env lives at repo root
pnpm dev          # web :3000 + convex dev
pnpm dev:mobile   # expo dev server (set EXPO_PUBLIC_CONVEX_URL)
```

`convex.json` sits at the repo root with `functions: packages/backend/src`; run
the convex CLI from the repo root. Deploys go through Vercel (`vercel.json`)
which pushes convex functions then builds `apps/web`.
