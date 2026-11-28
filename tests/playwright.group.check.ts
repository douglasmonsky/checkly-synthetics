import { CheckGroupV2, Frequency } from 'checkly/constructs'

// Group 1: every Playwright test in this folder.
//
// Nothing below lists a test by name. On `npx checkly deploy` the CLI turns every
// spec file that matches a pattern into a check in this group:
//
//   tests/browser/**/*.spec.ts    -> Browser check    (tests that drive a page)
//   tests/multistep/**/*.spec.ts  -> Multistep check  (tests that only make API requests)
//
// To add a check, drop a new .spec.ts file into one of the two folders and deploy.
export const playwrightGroup = new CheckGroupV2('playwright-checks', {
  name: 'Playwright checks',
  tags: ['playwright'],
  browserChecks: {
    testMatch: 'browser/**/*.spec.ts',
    frequency: Frequency.EVERY_30M,
  },
  multiStepChecks: {
    testMatch: 'multistep/**/*.spec.ts',
    frequency: Frequency.EVERY_30M,
  },
})
