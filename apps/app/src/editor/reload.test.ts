import { describe, expect, it } from 'vitest'
import { EditorState, type Transaction } from '@codemirror/state'
import { history, redo, undo } from '@codemirror/commands'
import { minimalChanges, prBase, prBaseHistory } from './reload.js'
import type { PrFile } from '../lib/github.js'

const pr = (sha: string, base: string): PrFile => ({
  url: 'u', number: 1, title: 't', owner: 'o', repo: 'r', branch: 'b', path: 'p.md', sha, base,
})

describe('prBase', () => {
  it('moves the base back with an undone merge and forward again on redo', () => {
    const before = pr('old', 'base text\n')
    const after = pr('new', 'theirs text\n')
    let state = EditorState.create({ doc: 'mine text\n', extensions: [history(), prBaseHistory] })
    state = state.update({ changes: { from: 0, to: state.doc.length, insert: 'merged text\n' }, effects: prBase.of({ before, after }) }).state

    const bases = (tr: Transaction) => tr.effects.filter((e) => e.is(prBase)).map((e) => e.value.after.sha)
    let last: Transaction | null = null
    const dispatch = (tr: Transaction) => {
      last = tr
      state = tr.state
    }
    undo({ state, dispatch })
    expect(state.doc.toString()).toBe('mine text\n')
    expect(bases(last!)).toEqual(['old'])
    redo({ state, dispatch })
    expect(state.doc.toString()).toBe('merged text\n')
    expect(bases(last!)).toEqual(['new'])
  })
})

describe('minimalChanges', () => {
  it.each([
    ['in other paragraphs', 'One start.\n\nThe middle stays.\n\nLast end.\n', 'One new start.\n\nThe middle stays.\n\nLast ending.\n'],
    ['in the same paragraph', 'One start. The middle stays. Last end.\n', 'One new start. The middle stays. Last ending.\n'],
  ])('keeps the cursor where it was between two edits %s', (_where, mine, theirs) => {
    const state = EditorState.create({ doc: mine, selection: { anchor: mine.indexOf('stays') } })
    const next = state.update({ changes: minimalChanges(mine, theirs) }).state
    expect(next.doc.toString()).toBe(theirs)
    expect(next.selection.main.head).toBe(theirs.indexOf('stays'))
  })
})
