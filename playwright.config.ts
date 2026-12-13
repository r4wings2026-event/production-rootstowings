import { defineConfig, devices } from '@playwright/test';
export default defineConfig({
  testDir:'./tests/e2e', timeout:45000, expect:{timeout:12000}, workers:1,
  outputDir:'.hallmark/audit/playwright-artifacts',
  reporter:[['list'],['json',{outputFile:'.hallmark/audit/playwright-results.json'}],['html',{outputFolder:'.hallmark/audit/playwright-report',open:'never'}]],
  use:{baseURL:'http://127.0.0.1:3100',headless:true,trace:'retain-on-failure',screenshot:'only-on-failure'},
  projects:[
    {name:'chromium',use:{...devices['Desktop Chrome'],launchOptions:{args:['--disable-extensions','--no-first-run','--no-default-browser-check']}}},
    {name:'firefox',use:{...devices['Desktop Firefox']}},
    {name:'webkit',use:{...devices['Desktop Safari']}},
  ],
});
