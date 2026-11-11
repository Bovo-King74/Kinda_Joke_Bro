import { defineConfig } from '@playwright/test';
export default defineConfig({
 testDir:'./tests/e2e',fullyParallel:false,workers:1,timeout:120000,
 expect:{timeout:10000},
 use:{baseURL:'http://127.0.0.1:5173',viewport:{width:1440,height:960},headless:true,
  ...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE?{launchOptions:{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE}}:process.env.CI?{}:{channel:'chrome'}),
  trace:'retain-on-failure',screenshot:'only-on-failure'},
 webServer:{command:'npm run dev -- --port 5173 --strictPort',url:'http://127.0.0.1:5173',reuseExistingServer:!process.env.CI},
});
