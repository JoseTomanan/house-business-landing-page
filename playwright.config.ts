import { defineConfig } from "@playwright/test";

const baseURL = "http://localhost:3109";

export default defineConfig({
  testDir: "./tests",
  testMatch: "**/*.spec.ts",
  use: { baseURL },
  webServer: {
    command: "npm run dev -- --port 3109",
    env: { NEXT_PUBLIC_STAGED_AVAILABILITY: process.env.NEXT_PUBLIC_STAGED_AVAILABILITY ?? "true" },
    url: baseURL,
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
