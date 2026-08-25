import path from "node:path";
import { defineConfig } from "vitest/config";

const src = (ws: string) => ({
  find: "#",
  replacement: path.resolve(__dirname, ws, "src"),
});

const setup = path.resolve(__dirname, "vitest.setup.ts");

export default defineConfig({
  test: {
    projects: [
      {
        name: "web",
        root: "apps/web",
        test: {
          include: ["src/**/*.test.{ts,tsx}"],
          environment: "jsdom",
          globals: true,
          setupFiles: [setup],
        },
        resolve: { alias: [src("apps/web")] },
      },
      {
        name: "core",
        root: "packages/core",
        test: {
          include: ["src/**/*.test.{ts,tsx}"],
          globals: true,
          setupFiles: [setup],
        },
        resolve: { alias: [src("packages/core")] },
      },
      {
        name: "backend",
        root: "packages/backend",
        test: {
          include: ["src/**/*.test.{ts,tsx}"],
          globals: true,
          setupFiles: [setup],
        },
        resolve: { alias: [src("packages/backend")] },
      },
      {
        name: "mobile",
        root: "apps/mobile",
        test: {
          include: ["src/**/*.test.{ts,tsx}"],
          globals: true,
          setupFiles: [setup],
        },
        resolve: { alias: [src("apps/mobile")] },
      },
    ],
  },
});
