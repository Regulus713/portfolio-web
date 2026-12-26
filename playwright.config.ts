import { defineConfig, devices } from "@playwright/test";

const port = 3100;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  use: { baseURL: `http://localhost:${port}`, trace: "retain-on-failure" },
  projects: [
    { name: "chromium", use: devices["Desktop Chrome"], grepInvert: /@touch/ },
    { name: "firefox", use: devices["Desktop Firefox"], grepInvert: /@touch/ },
    { name: "webkit", use: devices["Desktop Safari"], grepInvert: /@touch/ },
    { name: "mobile-chrome", use: devices["Pixel 7"], grep: /@touch/ },
    { name: "mobile-safari", use: devices["iPhone 15"], grep: /@touch/ },
  ],
  webServer: {
    command: `npm run build && npm run start -- -p ${port}`,
    url: `http://localhost:${port}`,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
    // fake contacts, so the tests never depend on real ones
    env: { CONTACT_PHONE: "555-010-0199", CONTACT_EMAIL: "test@example.com" },
  },
});
