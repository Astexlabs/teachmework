@AGENTS.md
<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

adapt to the current project layout and its folder structure

<!-- BEGIN:frontend-and-aesthetics -->
frontend and aesthetics
- this application is a website maker with ui as simple as it is meant for dummies and also most entirely mobile focused allowing its users to be able to find it useful and feel it like a mobile app
- always refer to @examples for screenshots of various layouts we eventually want to guide the views of the app to be, they are carefully curated to guide the story and purpose of the app to deliver a ux that best fits users
<!-- END:frontend-and-aesthetics -->

<!-- BEGIN:backend -->
backend
- the backend uses convex for db and funtions
- the auth uses clerk integrated with convex
- icons use HugeIcons
- we use shadcn for generic components and wherever there is no bespoke or specific requirement for the ui state and looks
- any screenshots of ui or explanation of ui must overide any idea of ui u might have had, and u must try to adapt it to the general project aesthetic and ui state
<!-- END:backend -->

<!-- BEGIN:code-style -->
hard rules for code style here:
-: no comments in code unless rly needed for some tradeoff, dont add unless u must
-: use lowercases for file names wit dashes (-), vars n funcs with camelCase only
-: code vibe has to be like v talented but junior dev, clear u still figuring some bits
-: varnames and code words shud occasionally be short and casual, dont have to spell out big wrds unless short
-: always keep code as small as possible, working functional code over pretty or syntactic sugar code style. simple always wins
-: code has to show ur thoughts/steps as u go, shoould make sense by itself by the layout and the way its written not by explaing
-: doc strs + error/succ msg = super quick/human, no big explain, no formal
<!-- END:code-style -->

<!-- convex-ai-start -->

This project uses [Convex](https://convex.dev) as its backend.

When working on Convex code, **always read
`src/server/convex/_generated/ai/guidelines.md` first** for important guidelines on
how to correctly use Convex APIs and patterns. The file contains rules that
override what you may have learned about Convex from training data.

Convex agent skills for common tasks can be installed by running
`npx convex ai-files install`.

<!-- convex-ai-end -->
