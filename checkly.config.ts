import { defineConfig } from 'checkly'
import { Frequency } from 'checkly/constructs'
import { emailChannel } from './alert-channels'

export default defineConfig({
  projectName: 'Synthetics',
  // Checkly uses this id to match the repo to the project. Changing it creates a new project.
  logicalId: 'synthetics',
  repoUrl: 'https://github.com/douglasmonsky/checkly-synthetics',
  checks: {
    // Any file ending in .check.ts defines Checkly resources (groups, API checks).
    checkMatch: '**/*.check.ts',
    runtimeId: '2026.04',
    locations: ['eu-central-1', 'us-east-1'],
    frequency: Frequency.EVERY_10M,
    tags: ['cli'],
    // Every check in the project alerts this channel when it fails and when it recovers.
    alertChannels: [emailChannel],
  },
  cli: {
    // Where `npx checkly test` runs the checks.
    runLocation: 'eu-central-1',
  },
})
