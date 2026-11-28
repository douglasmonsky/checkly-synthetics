import { defineConfig } from 'checkly'
import { AlertEscalationBuilder, Frequency, RetryStrategyBuilder } from 'checkly/constructs'
import { emailChannel } from './alert-channels'

export default defineConfig({
  projectName: 'Synthetics',
  // Checkly uses this id to recognise the project between deploys. Changing it creates a new project.
  logicalId: 'synthetics',
  repoUrl: 'https://github.com/douglasmonsky/checkly-synthetics',
  checks: {
    // Any file ending in .check.ts defines Checkly resources (groups, API checks).
    checkMatch: '**/*.check.ts',
    runtimeId: '2026.04',
    locations: ['eu-central-1', 'us-east-1'],
    frequency: Frequency.EVERY_10M,
    tags: ['cli'],
    // A failed run is retried once, straight away, from the other location. Only if the
    // retry fails too does the check count as failed, so one network blip sends no email.
    retryStrategy: RetryStrategyBuilder.singleRetry({ baseBackoffSeconds: 0, sameRegion: false }),
    // Alert on the first failed run (after its retry), rather than waiting for several in a row.
    alertEscalationPolicy: AlertEscalationBuilder.runBasedEscalation(1),
    // Every check in the project alerts this channel when it fails and when it recovers.
    alertChannels: [emailChannel],
  },
  cli: {
    // Where `npx checkly test` runs the checks.
    runLocation: 'eu-central-1',
  },
})
