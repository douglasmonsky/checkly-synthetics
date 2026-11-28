import * as path from 'node:path'
import { CheckGroupV2, Frequency } from 'checkly/constructs'
import { createApiChecksFromJson } from './create-api-checks'

// Group 2: the API checks generated from users.json.
export const apiGroup = new CheckGroupV2('api-checks', {
  name: 'API checks',
  tags: ['api'],
  frequency: Frequency.EVERY_10M,
})

createApiChecksFromJson({
  jsonFile: path.join(__dirname, 'users.json'),
  listKey: 'users',
  group: apiGroup,
  // The token itself is not in this repo. Store it once with:
  //   npx checkly env add USER_API_TOKEN --secret
  tokenVariable: 'USER_API_TOKEN',
})
