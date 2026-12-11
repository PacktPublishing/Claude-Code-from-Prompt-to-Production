import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    globals: true,
    environment: "node",
    include: ["src/**/*.test.ts"],
    // No API tests exist yet after the Chapter 7 rewrite
    passWithNoTests: true,
  },
});
