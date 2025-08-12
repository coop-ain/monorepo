import { defineConfig, devices } from '@playwright/test';
import { nxE2EPreset } from '@nx/playwright/preset';
import { defineBddConfig } from 'playwright-bdd';

const baseURL = process.env['BASE_URL'] || (process.env['NODE_ENV'] === 'test' ? 'http://localhost:4444' : 'http://localhost:4200');

const testDir = defineBddConfig({
  paths: ['src/features/*.feature'],
  require: ['src/steps/*.ts'],
});

export default defineConfig({
  ...nxE2EPreset(__filename, { testDir }),
  use: {
    baseURL,
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
  ],
});