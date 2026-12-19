import { defineConfig } from "@playwright/test";
const baseURL = "http://localhost:3419";
export default defineConfig({
  testMatch: "**/*.spec.ts",
  use: { baseURL, channel: process.env.PW_CHANNEL },
  webServer: {
    command: "node tests/site-server.mjs",
    url: baseURL,
    env: {
      PORT: "3419",
      APP_URL: baseURL,
      NODE_ENV: "test",
      ADMIN_PASSWORD: "test-only",
      MONGODB_URI: "mongodb://127.0.0.1/portfolio_test",
      CV_PATH: "missing.pdf",
    },
  },
});
