import { defineConfig, devices } from '@playwright/test'

import { getAbsoluteURL } from './lib'

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: [
    ['list'],
    ['html', { open: process.env.CI ? 'never' : 'on-failure' }],
    ...(process.env.GITHUB_ACTIONS ? ([['github', {}]] as const) : [])
  ],
  use: {
    baseURL: getAbsoluteURL('/'),
    trace: 'retain-on-failure',
    locale: 'en-US'
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1440, height: 900 }
      }
    },
    {
      name: 'firefox',
      use: {
        ...devices['Desktop Firefox'],
        viewport: { width: 1440, height: 900 }
      }
    },
    {
      name: 'webkit',
      use: {
        ...devices['Desktop Safari'],
        viewport: { width: 1440, height: 900 }
      }
    },
    {
      name: 'Mobile Chrome',
      use: { ...devices['Pixel 5'] }
    },
    {
      name: 'Mobile Safari',
      use: { ...devices['iPhone 12'] }
    }
  ],
  webServer: {
    command: process.env.CI_SKIP_BUILD
      ? 'npm run start'
      : 'npm run build && npm run start',
    url: getAbsoluteURL('/'),
    timeout: 120 * 1000,
    reuseExistingServer: !process.env.CI
  }
})
