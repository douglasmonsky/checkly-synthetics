import * as fs from 'node:fs'
import { ApiCheck, AssertionBuilder, CheckGroupV2 } from 'checkly/constructs'

/** One entry in the JSON file. */
export interface ProfileEntry {
  id: number
  name: string
  profile_url: string
}

export interface ApiChecksFromJsonOptions {
  /** Absolute path to the JSON file. */
  jsonFile: string
  /**
   * The key in the file that holds the list, for example "users". It also prefixes each
   * check's logical id ("users-42"), so use a different key for each file.
   */
  listKey: string
  /** The group the generated checks join. */
  group: CheckGroupV2
  /**
   * Name of the Checkly secret that holds the bearer token. Only the name is used here;
   * the value is stored in Checkly and filled in when a check runs.
   */
  tokenVariable: string
}

// Response-time limits for every generated check, in milliseconds. These are Checkly's
// defaults, written out so there is one obvious place to change them. 30000 is the maximum.
const DEGRADED_RESPONSE_TIME = 5000
const MAX_RESPONSE_TIME = 20000

/**
 * Creates one API check per entry in a JSON file.
 *
 * Each check calls the entry's `profile_url` with a bearer token and passes when:
 *   - the status code is 200
 *   - the `id` in the response equals the `id` in the file
 *   - the `name` in the response equals the `name` in the file
 *
 * Call it once per file. Adding, changing or removing an entry in the file adds,
 * updates or removes its check on the next `npx checkly deploy`.
 */
export function createApiChecksFromJson(options: ApiChecksFromJsonOptions): ApiCheck[] {
  const { jsonFile, listKey, group, tokenVariable } = options
  const entries = readEntries(jsonFile, listKey)

  return entries.map(
    (entry) =>
      // The logical id comes from the entry's own id, not its position in the file,
      // so reordering the file never recreates a check or loses its history.
      new ApiCheck(`${listKey}-${entry.id}`, {
        name: `${entry.name} profile (id ${entry.id})`,
        group,
        degradedResponseTime: DEGRADED_RESPONSE_TIME,
        maxResponseTime: MAX_RESPONSE_TIME,
        request: {
          method: 'GET',
          url: entry.profile_url,
          headers: [{ key: 'Authorization', value: `Bearer {{${tokenVariable}}}` }],
          assertions: [
            AssertionBuilder.statusCode().equals(200),
            AssertionBuilder.jsonBody('$.id').equals(entry.id),
            AssertionBuilder.jsonBody('$.name').equals(entry.name),
          ],
        },
      }),
  )
}

/** Reads and checks the file, so a typo fails the deploy with a clear message instead of creating a broken check. */
function readEntries(jsonFile: string, listKey: string): ProfileEntry[] {
  let parsed: unknown
  try {
    parsed = JSON.parse(fs.readFileSync(jsonFile, 'utf8'))
  } catch (error) {
    throw new Error(`Could not read ${jsonFile}: ${(error as Error).message}`)
  }

  const list = (parsed as Record<string, unknown> | null)?.[listKey]
  if (!Array.isArray(list)) {
    throw new Error(`${jsonFile}: expected a "${listKey}" list at the top level.`)
  }

  const seen = new Set<number>()
  list.forEach((entry: Partial<ProfileEntry> | null, index) => {
    const where = `${jsonFile}: ${listKey}[${index}]`
    if (typeof entry?.id !== 'number') throw new Error(`${where} needs a numeric "id".`)
    if (typeof entry.name !== 'string' || entry.name === '') throw new Error(`${where} needs a "name".`)
    if (typeof entry.profile_url !== 'string' || !URL.canParse(entry.profile_url)) {
      throw new Error(`${where} needs a valid "profile_url".`)
    }
    if (seen.has(entry.id)) throw new Error(`${where} repeats id ${entry.id}. Each id must appear once.`)
    seen.add(entry.id)
  })

  return list as ProfileEntry[]
}
