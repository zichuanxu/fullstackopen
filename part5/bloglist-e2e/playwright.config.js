const { defineConfig, devices } = require('@playwright/test')

module.exports = defineConfig({
  testDir: './tests',
  // the tests share one database, so they cannot run at the same time
  fullyParallel: false,
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'on-first-retry',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  // starts the backend in test mode and the frontend, unless they are already running
  webServer: [
    {
      command: 'npm run start:test',
      cwd: '../../part4/bloglist',
      url: 'http://localhost:3003/api/blogs',
      reuseExistingServer: !process.env.CI,
    },
    {
      command: 'npm run dev -- --strictPort',
      cwd: '../bloglist-frontend',
      url: 'http://localhost:5173',
      reuseExistingServer: !process.env.CI,
    },
  ],
})
