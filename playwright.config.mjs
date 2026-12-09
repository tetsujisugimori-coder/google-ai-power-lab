import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  testMatch: "**/*.spec.mjs",
  timeout: 18000,
  workers: 2,
  reporter: "line",
  use: { baseURL: "http://127.0.0.1:4173" },
  webServer: {
    command: "python3 -m http.server 4173 --bind 127.0.0.1 --directory portal",
    url: "http://127.0.0.1:4173",
    timeout: 12000
  },
  projects: [
    {
      name: "chromium",
      use: {
        browserName: "chromium",
        launchOptions: process.env.LAB_CHROMIUM_EXECUTABLE
          ? { executablePath: process.env.LAB_CHROMIUM_EXECUTABLE, args: ["--no-sandbox", "--disable-dev-shm-usage"] }
          : {}
      }
    },
    { name: "webkit", use: { browserName: "webkit" } }
  ]
});
