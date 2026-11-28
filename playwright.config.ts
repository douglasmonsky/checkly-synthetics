import { defineConfig, devices } from '@playwright/test';

// Only used when you run the tests on your own machine with `npm run test:local`.
// Checkly runs each spec file in its own managed runtime and does not read this file.
export default defineConfig({
  testDir: './tests',
  timeout: 60_000,
  reporter: 'list',
  use: {
    ...devices['Desktop Chrome'],
    trace: 'retain-on-failure',
  },
});
