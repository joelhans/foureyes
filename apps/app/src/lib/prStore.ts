import { platform } from '../platform/index.js'
import type { PrFile } from './github.js'

/**
 * Working copies of files pulled from GitHub, and what each one was
 * pulled from. A working copy is an ordinary file in the app's data folder,
 * so Save, Recent, the notes and the brief treat it like any other; this
 * record is what lets it be committed back. Desktop only.
 */
const key = (path: string) => `pr:${path}`

export async function loadPrFile(path: string): Promise<PrFile | null> {
  const raw = await platform.store.get(key(path))
  return raw ? (JSON.parse(raw) as PrFile) : null
}

export async function savePrFile(path: string, file: PrFile): Promise<void> {
  await platform.store.set(key(path), JSON.stringify(file))
}

/** A branch and a PR pointing at it share the same copy. Keep old PR paths in place: sessions are keyed by path. */
export async function workingCopyPath(file: Pick<PrFile, 'owner' | 'repo' | 'branch' | 'path'>): Promise<string> {
  const dir = (await platform.files!.dataDir()).replace(/[\\/]$/, '')
  const repo = `${file.owner}/${file.repo}`.toLowerCase()
  if (`${repo}/${file.path}`.split('/').some(part => !part || /^\.+$/.test(part) || /[\\:\x00-\x1f]/.test(part))) {
    throw new Error('This GitHub path cannot be saved locally.')
  }
  const prefix = key(`${dir}/pulls/`)
  for (const k of await platform.store.keys()) {
    if (!k.startsWith(prefix) || !k.endsWith(`/${file.path}`)) continue
    const path = k.slice(key('').length)
    const old = await loadPrFile(path)
    if (old && old.branch === file.branch && old.path === file.path && `${old.owner}/${old.repo}`.toLowerCase() === repo) return path
  }
  // Branch names can include slashes and differ only by case, even on a case-insensitive disk.
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(file.branch))
  const id = Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, '0')).join('')
  return `${dir}/branches/${repo}/${id}/${file.path}`
}

export async function forgetPrFile(path: string): Promise<void> {
  await platform.store.delete(key(path))
}
