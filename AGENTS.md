# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.

## Project layout

```
src/
  app/
    (dashboard)/        # merchant dashboard — requires Clerk auth
      (main)/           # home, orders, products, inbox
      audience/         # customer audience management
      inventory/        # inventory management
      onboarding/       # first-run flow
      pages/            # page builder
      products/         # product management
      settings/         # store settings
    (www)/              # marketing site (landing, blog, docs) — no auth
    [domain]/           # public storefront — wildcard domain, customer auth
      _storefront/      # storefront layout + shared components
      _themes/          # theme implementations
      account/          # customer account pages
      auth/             # customer OTP/passkey auth
      cart/             # cart page
      shop/             # product listing
    api/                # Next.js API routes
    preview/            # storefront preview (no domain required)
  components/           # shared UI components
    ui/                 # shadcn primitives
  hooks/                # shared React hooks
  lib/
    context/            # React context providers (cart, theme, edit-mode, etc.)
    utils.ts            # cn() and misc helpers
    app-url.ts          # URL helpers
  server/
    convex/             # all Convex functions and schema
      _generated/       # auto-generated — never edit manually
        ai/guidelines.md  # read this before any Convex work
examples/               # curated UI screenshots for layout/UX guidance
```

## App surfaces

**Dashboard** (`src/app/(dashboard)/`)
- Merchant-facing. Auth via Clerk.
- All Convex queries/mutations scope data by the merchant's `clerkId`.

**Storefront** (`src/app/[domain]/`)
- Customer-facing. Served under wildcard domains (subdomain or custom domain).
- Auth is a separate customer session system (OTP + passkey) — not Clerk.
- Themes and pages are fetched by domain → merchant lookup.

**Marketing site** (`src/app/(www)/`)
- Public. No auth.

## Conventions

- Import alias: `#/` maps to `src/`. Always use `#/` — never `@/` or relative paths across feature boundaries.
- Package manager: `pnpm`. Use `pnpm add` for new deps, never `npm install`.
- Convex project config: `convex.json` at repo root. Function directory is `src/server/convex` (not the default `convex/`).

## Dev commands

```bash
pnpm all          # Next.js (port 3000) + Convex dev in one terminal via concurrently
pnpm dev          # Next.js (port 3000) + Convex dev in one terminal
pnpm dev:next     # Next.js only (port 3000)
pnpm dev:db       # Convex only
pnpm typecheck    # tsc --noEmit — run this explicitly, build ignores type errors
pnpm test         # vitest unit tests
pnpm test:e2e     # playwright e2e
pnpm lint         # eslint
```

`typescript.ignoreBuildErrors` is `true` in `next.config.ts`. Type errors won't fail `pnpm build`. Always run `pnpm typecheck` to catch them.

## Frontend and aesthetics

- Mobile-first website maker — ui should feel like a native app, simple enough for non-technical users
- Always refer to screenshots in `examples/` for layout and UX guidance before making UI decisions
- Any screenshot or explicit UI description overrides any assumption you might have — adapt to match

## Backend and tools

- Backend: Convex for db and functions
- Auth: Clerk integrated with Convex (dashboard only); separate customer session for storefront
- Icons: HugeIcons
- UI components: shadcn for generic needs — use bespoke components when the design requires specific state/look
- Animations: GSAP (`gsap` + `@gsap/react`). Start with the `gsap-core` skill, then `gsap-react` for React integration, `gsap-scrolltrigger` for scroll-driven work

## Code style

hard rules for code style here:
-: NEVER EVER DO ANY FORM OF STYLING WITH TEXT TO TRY TO DO wide tracking or letter spacing, IT IS FORBIDDEN
-: every tsx file should have only 1 component no matter how small the other addon component is, components of pages should be in their corresponding _components folder, for shared components it should be in the general components/shared (create it if it doesnt exist), look into the shared components folder for shared components to see if the request matches an existing component
-: absof**kinglutely no shadows or shadcn Cards, NO BORDERS UNLESS CLEARLY NECCESSARY TO SEPERATE UI ELEMENTS
-: no comments in code unless rly needed for some tradeoff, dont add unless u must
-: CAUTION - this rule gets broken constantly, watch it closely: default to zero comments. Before adding one, ask "would a future reader be genuinely confused without this?" - if the answer is "it's just nice context" or "it explains what the code does," delete it. Naming and structure carry that job. Only a real non-obvious tradeoff, a workaround for a specific bug, or a hidden invariant earns a comment, and even then keep it to one short line.
-: use lowercases for file names wit dashes (-), vars n funcs with camelCase only
-: code vibe has to be like a talented but senior dev, with deep understanding of code writing and tricks around specialized syntax
-: no syntactic sugaring, no cosmetic coding styles, has to be functional and with reasons and intentions
-: varnames and code words shud occasionally be short and casual, dont have to spell out big wrds unless short
-: always keep code as small as possible, working functional code over pretty or syntactic sugar code style. simple always wins
-: code has to show ur thoughts/steps as u go, shoould make sense by itself by the layout and the way its written not by explaing
-: doc strs + error/succ msg = super quick/human, no big explain, no formal
-: always write tests for any functional utility, convex functions, server actions, and route endpoints, you may skip writing tests for ui components
-: NEVER call `setState` synchronously inside a `useEffect` body to sync/derive state from a prop or other state - that's the "adjusting state when a prop changes" antipattern and causes cascading renders. Enforced as a hard eslint error (`react-hooks/set-state-in-effect` in `eslint.config.mjs`, not just inherited from `eslint-config-next`). If you need to react to a prop/state change, either compute the value inline during render (no state at all), or - only when you truly need to remember a previous render's value - use the conditional-setState-during-render pattern (`if (x !== prevX) { setPrevX(x); setY(...) }`), never inside `useEffect`. Effects are for syncing with things outside React (DOM, subscriptions, routers, timers) - not for mirroring your own props/state.
-: NEVER put derived arrays/objects in `useMemo` or `useCallback` dependency arrays — `.split()`, `.filter()`, `.map()`, `{}`, `[]` produce new references every render and defeat memoization. Instead, depend on the stable source value (strings, numbers, booleans) and derive inside the memo callback, or wrap the derivation in its own `useMemo`.

## Convex

When working on Convex code, **always read `src/server/convex/_generated/ai/guidelines.md` first** for important guidelines on how to correctly use Convex APIs and patterns. The file contains rules that override what you may have learned about Convex from training data.

Convex agent skills for common tasks can be installed by running `npx convex ai-files install`.

---

`CLAUDE.md` re-exports this file via `@AGENTS.md`. Edit `AGENTS.md` only.

<!-- convex-ai-start -->

This project uses [Convex](https://convex.dev) as its backend.

When working on Convex code, **always read
`src/server/convex/_generated/ai/guidelines.md` first** for important guidelines on
how to correctly use Convex APIs and patterns. The file contains rules that
override what you may have learned about Convex from training data.

Convex agent skills for common tasks can be installed by running
`npx convex ai-files install`.

<!-- convex-ai-end -->
