import { defineConfig } from "@playwright/test";
import { existsSync } from "node:fs";
const chrome = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
export default defineConfig({
  testDir: "tests/e2e",
  outputDir: "build/qa/test-results",
  timeout: 180000,
  expect: { timeout: 15000 },
  use: {
    baseURL: "http://127.0.0.1:5173",
    headless: true,
    launchOptions: {
      executablePath:
        process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE ??
        (existsSync(chrome) ? chrome : undefined),
      // Headless macOS can report a running AudioContext while its hardware sink stalls.
      // Chrome's silent output keeps the native Web Audio clock running in real time.
      args: [
        "--autoplay-policy=no-user-gesture-required",
        "--disable-audio-output",
      ],
    },
    screenshot: "only-on-failure",
  },
  webServer: {
    command: "npm run dev",
    url: "http://127.0.0.1:5173",
    reuseExistingServer: !process.env.CI,
  },
  workers: 1,
});
