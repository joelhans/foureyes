import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { deriveKeys, fromBase64Url, initSync, SyncDoc, SyncedLog, SyncServer } from '@stet/sync'
import type { Note, Point } from '@stet/core'
import type { DiscussionMessage } from '@stet/ai'
import { flatten, identityOf, listSynced, mergeRecordings, openSync, peekSynced, reviveSynced, stampMessages, unflatten, type OpenedSync, type SyncedState } from './sync.js'
import { newSecret, toBase64Url } from '@stet/sync'
import type { Session } from './sessionStore.js'
import type { PrFile } from './github.js'

// Two computers in one test: each has its own data folder and settings store, switched by `on`.
const machines = { a: new Map<string, string>(), b: new Map<string, string>(), c: new Map<string, string>() }
let on: keyof typeof machines = 'a'
vi.mock('../platform/index.js', () => ({
  platform: {
    store: {
      get: async (k: string) => machines[on].get(`store:${k}`) ?? null,
      set: async (k: string, v: string) => void machines[on].set(`store:${k}`, v),
      delete: async (k: string) => void machines[on].delete(`store:${k}`),
    },
    files: {
      dataDir: async () => '/data',
      mkdir: async () => {},
      exists: async (p: string) => machines[on].has(p),
      read: async (p: string) => machines[on].get(p)!,
      write: async (p: string, t: string) => void machines[on].set(p, t),
    },
  },
}))

beforeAll(() => initSync())

const note = (id: string, quote: string): Note => ({ id, kind: 'clarity', severity: 'medium', quote, body: `About ${quote}`, status: 'open', anchor: null }) as unknown as Note
const point = (id: string, status: Point['status'] = 'open'): Point => ({ id, text: `Point ${id}`, status, spots: [] })
const msg = (role: DiscussionMessage['role'], text: string, at: string): DiscussionMessage => ({ role, text, at, id: `${role}-${at}` })

function session(over: Partial<Session> = {}): Session {
  return {
    notes: [note('n2', 'second'), note('n1', 'first')],
    discussions: { talk: [msg('writer', 'Is the opening too slow?', '2026-12-19T10:00:00.000Z'), msg('reader', 'Start at the bug.', '2026-12-19T10:00:05.000Z')] },
    depth: 'shape',
    passes: [{ id: 'p1', focus: '', createdAt: '2026-12-19T09:00:00.000Z', points: [point('c'), point('a'), point('b')] }],
    activePass: 'p1',
    read: { 'shape:p1': '[]' },
    drafts: [],
    draft: 1,
    answers: [],
    pane: { open: true },
    ...over,
  }
}

describe('flatten and unflatten', () => {
  it('give back the session, with notes and points in their order', () => {
    const s = session({ cardOpen: true })
    expect(unflatten(flatten({ session: s, brief: null, pr: null, record: true }))).toEqual({ session: s, brief: null, pr: null, record: true })
  })

  it('keep both machines’ work when each changed the session apart', () => {
    const start = flatten({ session: session(), brief: null, pr: null, record: false })
    const a = SyncDoc.create()
    a.write({}, start)
    const b = SyncDoc.load(a.save())
    const base = session()
    // Laptop: replies in the talk and closes point a. Linux box, at the same time: replies too, and Foureyes raised a note.
    const onA = session({
      discussions: { talk: [...base.discussions.talk!, msg('writer', 'Cut the history?', '2026-12-19T11:00:00.000Z')] },
      passes: [{ ...base.passes[0]!, points: [point('c'), point('a', 'done'), point('b')] }],
    })
    const onB = session({
      notes: [...base.notes, note('n3', 'third')],
      discussions: { talk: [...base.discussions.talk!, msg('writer', 'What about the ending?', '2026-12-19T10:30:00.000Z')] },
    })
    a.write(start, flatten({ session: onA, brief: null, pr: null, record: false }))
    b.write(start, flatten({ session: onB, brief: null, pr: null, record: false }))
    a.apply(b.save())
    b.apply(a.save())
    const merged = unflatten(a.entities()).session!
    expect(unflatten(b.entities()).session).toEqual(merged)
    expect(merged.discussions.talk!.map((m) => m.text)).toEqual(['Is the opening too slow?', 'Start at the bug.', 'What about the ending?', 'Cut the history?'])
    expect(merged.notes.map((n) => n.id)).toEqual(['n2', 'n1', 'n3'])
    expect(merged.passes[0]!.points.map((p) => `${p.id}:${p.status}`)).toEqual(['c:open', 'a:done', 'b:open'])
  })
})

describe('stampMessages', () => {
  it('names an old thread the same on every machine and keeps its order', () => {
    const old = { talk: [{ role: 'writer' as const, text: 'One' }, { role: 'reader' as const, text: 'Two' }, { role: 'writer' as const, text: 'One' }] }
    const here = stampMessages(old, Date.parse('2026-12-19T10:00:00Z'))
    const there = stampMessages(old, Date.parse('2026-12-20T08:00:00Z'))
    expect(here.talk!.map((m) => m.id)).toEqual(there.talk!.map((m) => m.id))
    expect(new Set(here.talk!.map((m) => m.id)).size).toBe(3)
    const at = here.talk!.map((m) => m.at!)
    expect([...at].sort()).toEqual(at)
    expect(stampMessages(here)).toBe(here)
  })
})

describe('mergeRecordings', () => {
  it('keeps each sitting whole, in the order the sittings began', () => {
    const line = (type: string, at: string, run: string) => JSON.stringify({ type, at, run })
    const chunk = (m: string, lines: string[]) => JSON.stringify({ m, lines: lines.join('\n') + '\n' })
    const out = mergeRecordings([
      chunk('mac', [line('header', '2026-12-19T09:00Z', 'm1'), line('draft', '2026-12-19T09:01Z', 'm1')]),
      chunk('linux', [line('header', '2026-12-19T09:30Z', 'l1'), line('writer', '2026-12-19T09:31Z', 'l1')]),
      // The Mac was still open: its sitting goes on after the Linux box began.
      chunk('mac', [line('call', '2026-12-19T09:40Z', 'm1')]),
    ])!
    expect(out.trim().split('\n').map((l) => JSON.parse(l).run)).toEqual(['m1', 'm1', 'm1', 'l1', 'l1'])
  })
})

describe('openSync', () => {
  // The sync server's API, in memory.
  const chunks: { doc: string; seq: number; data: string }[] = []
  let wake: (() => void)[] = []
  const server = async (url: string | URL | Request, init?: RequestInit) => {
    const u = new URL(String(url))
    const doc = u.pathname.split('/')[3]!
    if (u.pathname.endsWith('/revive')) return Response.json({ ok: true })
    if (init?.method === 'POST') {
      chunks.push({ doc, seq: chunks.length + 1, data: JSON.parse(String(init.body)).data })
      for (const w of wake.splice(0)) w()
      return Response.json({ seq: chunks.length, count: chunks.filter((c) => c.doc === doc).length })
    }
    const after = Number(u.searchParams.get('after'))
    let found = chunks.filter((c) => c.doc === doc && c.seq > after)
    // A long poll with nothing new waits, as the real server does, for a push or the machine closing.
    if (!found.length && Number(u.searchParams.get('wait')) > 0) {
      await new Promise<void>((r) => {
        wake.push(r)
        init?.signal?.addEventListener('abort', () => r())
      })
      if (init?.signal?.aborted) throw new DOMException('aborted', 'AbortError')
      found = chunks.filter((c) => c.doc === doc && c.seq > after)
    }
    return Response.json({ chunks: found, count: 0 })
  }
  const opened: OpenedSync[] = []
  afterEach(async () => {
    await Promise.all(opened.splice(0).map((o) => o.close()))
    vi.unstubAllGlobals()
    wake = []
  })

  const setup = { url: 'https://sync.test', token: 'token-token-token', secret: toBase64Url(newSecret()) }
  const pr: PrFile = { url: 'https://github.com/joel/site/pull/7', number: 7, title: 'Why Foureyes', owner: 'joel', repo: 'site', branch: 'why-stet', path: 'posts/why-stet.md', sha: 'abc', base: 'Opening.\n\nMiddle.\n\nEnd.\n' }
  const hooks = { current: () => ({ state: null, text: null }), remote: () => {}, onStatus: () => {} }

  async function open(machine: 'a' | 'b' | 'c', local: SyncedState & { pr: PrFile }, text: string) {
    on = machine
    const o = (await openSync(setup, local, text, hooks))!
    opened.push(o)
    await o.close()
    opened.pop()
    return o
  }

  it('repairs missing recording entries in order, even if a successful upload lost its response', async () => {
    const file = { ...pr, path: 'posts/recording.md' }
    const log = await SyncedLog.for(new SyncServer(setup.url, setup.token), await deriveKeys(fromBase64Url(setup.secret)), identityOf(file))
    let loseResponse = false
    vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
      const response = await server(url, init)
      if (loseResponse && init?.method === 'POST' && url.endsWith(log.id)) {
        loseResponse = false
        throw new Error('Disconnected after upload')
      }
      return response
    })
    on = 'a'
    const local = { session: null, brief: null, pr: file, record: true }
    const a = (await openSync(setup, local, '', hooks))!
    opened.push(a)
    const line = (type: string, h: string) => JSON.stringify({ type, at: '2026-12-30T17:00:00Z', h }) + '\n'
    const header = line('header', '1'), edits = line('edits', '3'), copy = line('copy', '4')
    // The app stopped mid-write once, so the next line landed on the end of half a line.
    const torn = '{"type":"dra' + line('draft', '2')
    a.record(torn + copy)
    await a.recording(null)
    loseResponse = true
    const history = header + torn + edits + copy
    const next = line('header', '5')
    a.record(next, history)
    await a.recording(null)
    await a.close()
    opened.pop()
    expect(loseResponse).toBe(false)
    const b = await open('b', local, '')
    expect(await b.recording(null)).toBe(header + edits + copy + next)
    const sent = (await log.read()).map((c) => JSON.parse(c).lines).join('')
    expect(sent.length).toBe((history + next).length)
  })

  it('does not restore old local recordings on Sync again, including on a second computer', async () => {
    vi.stubGlobal('fetch', server)
    const file = { ...pr, path: 'posts/revived.md' }
    await reviveSynced(setup, identityOf(file))
    const local = { session: null, brief: null, pr: file, record: true }
    const old = '{"type":"header","h":"removed"}\n'
    let expected = ''
    for (const m of ['a', 'b'] as const) {
      on = m
      const current = (await openSync(setup, local, '', hooks))!
      opened.push(current)
      const fresh = JSON.stringify({ type: 'header', h: m }) + '\n'
      current.record(fresh, old)
      expected += fresh
      await current.close()
      opened.pop()
    }
    expect(await (await open('c', local, '')).recording(null)).toBe(expected)
  })

  it('keeps one live copy when the app opens a file twice at once, so its own edits never come back as another machine’s', async () => {
    vi.stubGlobal('fetch', vi.fn(server))
    on = 'a'
    const heard = [0, 0]
    const twice = [0, 1].map((i) =>
      openSync(setup, { session: session(), brief: null, pr: { ...pr, path: 'posts/twice.md' }, record: false }, 'Opening.\n', {
        ...hooks,
        current: () => ({ state: null, text: null }),
        remote: () => void heard[i]!++,
      }),
    )
    const [first, second] = (await Promise.all(twice)) as OpenedSync[]
    opened.push(second!)
    second!.write({ session: session(), brief: null, pr, record: false }, 'Opening, typed here.\n')
    await new Promise((r) => setTimeout(r, 2500))
    expect(heard).toEqual([0, 0])
    expect(first!.status()).toBeDefined()
  })

  it('opens on a second machine with the first one’s uncommitted edits and session, and merges its own', async () => {
    vi.stubGlobal('fetch', vi.fn(server))
    const laptop = await open('a', { session: session(), brief: null, pr, record: true }, 'Opening, rewritten on the laptop.\n\nMiddle.\n\nEnd.\n')
    expect(laptop.text).toBe('Opening, rewritten on the laptop.\n\nMiddle.\n\nEnd.\n')

    // The Linux box pulled the PR fresh, but had a note and an edit of its own from before sync was on.
    const mine = session({ notes: [note('linux', 'End')], passes: [], discussions: {} })
    const linux = await open('b', { session: mine, brief: null, pr, record: false }, 'Opening.\n\nMiddle.\n\nEnd, from Linux.\n')
    expect(linux.text).toBe('Opening, rewritten on the laptop.\n\nMiddle.\n\nEnd, from Linux.\n')
    expect(linux.state.session!.notes.map((n) => n.id).sort()).toEqual(['linux', 'n1', 'n2'])
    expect(linux.state.session!.discussions.talk).toHaveLength(2)
    expect(linux.state.record).toBe(true)

    // Back on the laptop: its copy catches up with what the Linux box added.
    const again = await open('a', { session: null, brief: null, pr, record: false }, 'stale text on disk')
    expect(again.text).toBe('Opening, rewritten on the laptop.\n\nMiddle.\n\nEnd, from Linux.\n')
    expect(again.state.session!.notes.map((n) => n.id).sort()).toEqual(['linux', 'n1', 'n2'])

    // A third computer has nothing of it yet: the list names it, and opening it from there gets the text and the PR record.
    on = 'c'
    const listed = (await listSynced(setup)).filter((e) => e.pr.path === pr.path)
    expect(listed.map((e) => e.identity)).toEqual(['github.com/joel/site@why-stet:posts/why-stet.md'])
    expect(listed[0]!.pr).toEqual({ url: pr.url, number: 7, title: 'Why Foureyes', owner: 'joel', repo: 'site', branch: 'why-stet', path: 'posts/why-stet.md' })
    const held = await peekSynced(setup, listed[0]!.identity)
    expect(held.text).toBe('Opening, rewritten on the laptop.\n\nMiddle.\n\nEnd, from Linux.\n')
    expect(held.pr).toEqual(pr)

    // Opened there from its branch rather than the PR, it is still the same synced file.
    const viaBranch: PrFile = { ...pr, number: undefined, url: 'https://github.com/Joel/Site/tree/why-stet', title: 'Joel/Site', owner: 'Joel', repo: 'Site' }
    const branch = await open('c', { session: null, brief: null, pr: viaBranch, record: false }, held.text!)
    expect(branch.text).toBe(held.text)
    expect(branch.state.session!.notes.map((n) => n.id).sort()).toEqual(['linux', 'n1', 'n2'])
  })
})
