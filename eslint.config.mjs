import { defineConfig, globalIgnores } from "eslint/config";
import nextPlugin from "@next/eslint-plugin-next";
import reactPlugin from "eslint-plugin-react";
import hooksPlugin from "eslint-plugin-react-hooks";
import babelParser from "@babel/eslint-parser";

// eslint-config-next is out until typescript-eslint supports the TS7
// compiler API (upstream typescript-eslint#10940) - the preset hard-requires
// it at import. This mirrors its non-TS rulesets directly. tsc --noEmit is
// the type gate meanwhile; rewire to the preset once that lands.
const eslintConfig = defineConfig([
  nextPlugin.configs["core-web-vitals"],
  reactPlugin.configs.flat.recommended,

  hooksPlugin.configs.flat["recommended-latest"],
  {
    files: ["**/*.{ts,mts,cts}"],
    languageOptions: {
      parser: babelParser,
      parserOptions: {
        requireConfigFile: false,
        babelOptions: {
          presets: ["@babel/preset-typescript"],
        },
      },
    },
  },
  {
    files: ["**/*.tsx"],
    languageOptions: {
      parser: babelParser,
      parserOptions: {
        requireConfigFile: false,
        babelOptions: {
          presets: ["@babel/preset-typescript"],
          plugins: ["@babel/plugin-syntax-jsx"],
        },
      },
    },
  },
  {
    settings: {
      react: { version: "19.2" },
    },
    rules: {
      "react/react-in-jsx-scope": "off",
      "react/jsx-uses-react": "off",
      "react/no-unknown-property": "off",
      "react/prop-types": "off",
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
    "**/.next/**",
    "**/*.tsbuildinfo",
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
