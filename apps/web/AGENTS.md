## read this first
- show locally cached media nearly instantly on app start—target only a minimal perceptible delay.
- structure your queries from the server to send all data needed for dynamic UI in one roundtrip, starting in parallel with graphics layer setup. For large media, use an optimized, modern transfer protocol.
- leverage isr ssr and all goodness of next, before writing any single componet make that decision and choice only fall back to client side comps if there is absolute need for client side handled interaction even at that do not sacrifice components that could be broken down and moved to the server without a larger component with unneccessary parts being on the client
- be very greedy about speed and perf
- be very greedy about simple smooth responsive ui with easiest less stressful user experience


<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->


## Code style and structure

- Keep every module responsible for one piece of functionality.
- Each `.tsx` file contains one component. Put extracted route components in a nearby `_components` directory and check `src/components/shared` before creating a shared component.
- Use lowercase, dash-separated filenames. Use camelCase for variables and functions.
- Do not add comments unless they document a hidden invariant, real trade-off, or necessary workaround. Names and structure should explain normal code.
- Do not use fake letter-spacing, shadows, or shadcn Cards. Use borders only when they materially separate UI.
- Prefer the smallest functional implementation. Avoid cosmetic abstractions, cleverness, and duplicate logic.
- Keep copy and error messages short and human.

## Verification

- Write tests for functional utilities, Convex functions, Server Actions, and API routes. UI-only components may skip tests unless behavior is complex or regression-prone.
- Use the narrowest useful checks while iterating, then run the relevant full checks before handoff: `pnpm lint`, `pnpm typecheck`, `pnpm test`, and `pnpm build` as appropriate.
- Do not claim success from a passing typecheck alone when the change affects runtime behavior.

## Convex

This project uses Convex. When working in `src/convex/`, first read `src/convex/_generated/ai/guidelines.md`; its guidance overrides prior Convex knowledge. Keep authorization and ownership checks on the server, and test Convex functions with the repository's existing test setup.

## Git

- Preserve unrelated user changes. Never reset, clean, or overwrite work without explicit approval.
- all commits must be granular 3-4 files max per commits, verify `git config --list` and `gh auth status`; report the configured username and email before committing.
- Keep commit messages under 600 characters and DO NOT add `Co-authored-by` trailers.
- Always communicate in English.
