import { defineConfig } from "vitest/config";

// Separate from vite.config.ts so tests don't run the library build plugins (dts, tailwind).
export default defineConfig({
  test: {
    environment: "jsdom",
    include: ["lib/**/*.test.{ts,tsx}"],
    setupFiles: ["./vitest.setup.ts"],
    // Locally, leave half the cores free so parallel checkouts don't starve each
    // other. CI keeps Vitest's default. Override with VITEST_MAX_WORKERS.
    maxWorkers: process.env.CI ? undefined : "50%",
  },
});
