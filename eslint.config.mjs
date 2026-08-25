import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // Hard ban: no `setState` synchronously inside a `useEffect` body.
      // Sync state from props/state during render (conditionally, guarded by
      // a "prev" comparison) instead - see
      // https://react.dev/learn/you-might-not-need-an-effect
      "react-hooks/set-state-in-effect": "error",
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "**/node_modules/**",
    "**/.expo/**",
    "**/dist/**",
    "packages/backend/src/_generated/**",
  ]),
]);

export default eslintConfig;
