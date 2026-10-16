# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `apps/web/node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.

**Marketing site** (`apps/web/src/app/(www)/`)
- Public. No auth.

## Repo layout (pnpm workspace)

```
apps/web       @teachmework/web      Next.js site + dashboard + PWA bits
apps/mobile    @teachmework/mobile   Expo RN app (skeleton; pings the backend)
packages/core    @teachmework/core    pure domain logic: lessons/* (validators,
                                     grading, prompts, math), learner/, tutor/
packages/backend @teachmework/backend convex functions + schema + AI agent helper
```

- `packages/core` must stay framework-free: no react, no next, no dom. It is consumed by web, mobile, and the backend alike.
- `packages/backend` exports `@teachmework/backend/api` (the generated api) and `@teachmework/backend/data-model` (`Doc`/`Id` types) for clients.
- Packages are consumed as source (exports map → `.ts`); Next transpiles them via `transpilePackages`, Metro compiles them natively. No build step per package.

## Conventions

- Import alias `#/` maps to that **app's** `src/` (web + mobile only). Inside packages never use `#/` — self-reference by package name (`@teachmework/core/...`) or relative within a feature folder. Across workspaces always import by package name, never relative paths.
- Package manager: `pnpm`, never `npm` or `yarn`. `pnpm add` for new deps, never
  `npm install` — an `npm install` writes a `package-lock.json` alongside our
  `pnpm-lock.yaml` and the two drift.
- To run a binary from `node_modules`, use `pnpm exec <bin>`, not `npx` and not
  `pnpx`. `npx` may reach past the lockfile, and `pnpx` is an alias for
  `pnpm dlx`, which installs into a temporary environment and ignores the
  lockfile entirely — so both can run a different version from the one we pin.
  This matters most in CI: `vercel.json` builds with `pnpm exec convex deploy`.
- Convex project config: `convex.json` at repo root. Function directory is `packages/backend/src` (not the default `convex/`). Run the CLI from the repo root.
- Env: canonical `.env.local` lives at repo root (gitignored). `apps/web/.env.local` is a symlink to it — recreate after a fresh clone if Next can't find env vars. Mobile uses `EXPO_PUBLIC_CONVEX_URL` (Expo inlines `EXPO_PUBLIC_*` at build time).

## Dev commands

```bash
pnpm dev          # web (port 3000) + Convex dev in one terminal via concurrently
pnpm dev:web      # Next.js only (port 3000)
pnpm dev:db       # Convex only
pnpm dev:mobile   # Expo dev server
pnpm typecheck    # tsc --noEmit in every workspace — run explicitly, build ignores type errors
pnpm test         # vitest across all workspaces (projects: web/core/backend/mobile)
pnpm test:e2e     # playwright e2e
pnpm lint         # eslint
pnpm probe:lesson # hit buildLesson from the CLI (backend package)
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


Single-context repo. `CONTEXT.md` and `docs/adr/` are created lazily by `/domain-modeling`. See `docs/agents/domain.md`.
Git and commits
- anytime you are asked to make granular commits
- verify the account with `git config --list` and `gh auth status` and report back exactly the username and email
- for every commit message you must not add any suffix message as in "co-authored by..." this could be added automatically by your tools, so for every commit you must verify this doesnt get added automatically and correct it if it is and remove it
- you must follow this at all times, no time should this be skipped even for a single commit⏎


File paths

- Always list the exact path of every file you edit.
- Give the path relative to the repo root, in backticks. Start from the root.
- Use `apps/mobile/app/home.tsx`, not `home.tsx`.
- Use `packages/backend/convex/orders.ts`, not `convex/orders.ts`.
- List every touched file, including new, renamed, and deleted files.
- Never summarize a change without its path.
