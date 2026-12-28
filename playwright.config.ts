import { defineConfig } from "@playwright/test";

const PORT = 3187;

export default defineConfig({
  testDir: "e2e",
  // The tests share one server and its in-memory data, so they run one at a time.
  workers: 1,
  forbidOnly: true,
  use: { baseURL: `http://localhost:${PORT}`, trace: "retain-on-failure" },
  webServer: {
    command: `npm run build && npm run start -- -p ${PORT}`,
    url: `http://localhost:${PORT}/sign-in`,
    env: { SIMULATOR: "off" },
    // Always a new server, so every run starts with fresh data.
    reuseExistingServer: false,
    timeout: 180_000,
  },
});
