import { defineConfig } from "@playwright/test";
import base from "./playwright.config";

const origin = "http://127.0.0.1:3421";

export default defineConfig({
  ...base,
  testDir: "./screenshots",
  outputDir: "./test-results/screenshots",
  use: {
    ...base.use,
    baseURL: origin,
  },
  webServer: {
    command: "npm run start -- --hostname 127.0.0.1 --port 3421",
    url: origin,
    reuseExistingServer: false,
    timeout: 30_000,
  },
});
