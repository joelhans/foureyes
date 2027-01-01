import { platform } from '../platform/index.js'
import starter from './give-more-than-you-take.md?raw'

/**
 * The draft "Try it on a sample draft" opens: Joel's own first draft of a post
 * he later finished, word for word, typos and all. Nothing in it is invented,
 * and it has no brief, so the reader works out what it is for as it would with
 * any draft. On desktop it is an ordinary file in the app's data folder, so it
 * keeps its notes and passes like any other.
 */
export const SAMPLE_NAME = 'give-more-than-you-take.md'
export const SAMPLE_TEXT = starter
export const STARTER_URL = 'https://joelhans.com/blog/give-more-than-you-take/'

/** The sample is not the writer's own work: it never joins Open Recent, so the welcome screen keeps coming back until a real draft has been opened or saved. Older versions wrote theirs under the other names. */
export const isSample = (path: string): boolean => /[\\/]sample[\\/](give-more-than-you-take|(foureyes|stet)-sample)\.md$/.test(path)

/**
 * Where the sample lives on desktop, written the first time it is asked for.
 * A sample the writer has already worked on is left as it is. Null in the
 * browser build, which opens it as an unsaved draft.
 */
export async function samplePath(): Promise<string | null> {
  const files = platform.files
  if (!files) return null
  const dir = `${(await files.dataDir()).replace(/[\\/]$/, '')}/sample`
  const path = `${dir}/${SAMPLE_NAME}`
  if (!(await files.exists(path))) {
    await files.mkdir(dir)
    await files.write(path, SAMPLE_TEXT)
  }
  return path
}
