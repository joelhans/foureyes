import { Annotation, StateEffect } from '@codemirror/state'
import type { EditorView } from '@codemirror/view'
import { invertedEffects } from '@codemirror/commands'
import type { PrFile } from '../lib/github.js'
import type { Note } from '@stet/core'
import { notesField, setNotes } from './notes.js'
import { reanchor } from '../lib/sessionStore.js'
import { diff } from '../lib/merge.js'

/** Where the change came from: the file on disk, or Foureyes Sync bringing in what another computer did, as opposed to the writer typing. */
export type Outside = 'disk' | 'sync'

/** Marks a transaction that brings the editor up to date with the file on disk or another computer, as opposed to the writer typing. */
export const fromDisk = Annotation.define<Outside>()

/**
 * The PR's branch version the working copy counts from changed along with the
 * text (Merge, Take theirs). It rides in the same undo step, so ⌘Z puts the
 * old base back with the old text and the next commit cannot overwrite the
 * branch's changes the writer just undid; redo moves it forward again.
 */
export const prBase = StateEffect.define<{ before: PrFile; after: PrFile }>()

export const prBaseHistory = invertedEffects.of((tr) =>
  tr.effects.filter((e) => e.is(prBase)).map((e) => prBase.of({ before: e.value.after, after: e.value.before })),
)

/**
 * Replaces the document with `text`, touching only the spans that differ so
 * the cursor, scroll position, and undo history around them survive. The notes
 * are re-anchored to the new text rather than mapped through the change: a
 * note whose quote is gone goes stale, as it would on reopening the file.
 */
export function replaceDoc(view: EditorView, text: string, base?: { before: PrFile; after: PrFile }, from: Outside = 'disk'): void {
  const doc = view.state.doc.toString()
  if (doc === text) return
  const notes: Note[] = view.state.field(notesField).notes
  view.dispatch({
    changes: minimalChanges(doc, text),
    effects: base ? [setNotes.of(reanchor(text, notes)), prBase.of(base)] : setNotes.of(reanchor(text, notes)),
    annotations: fromDisk.of(from),
  })
}

interface Change {
  from: number
  to: number
  insert: string
}

/**
 * What turns `from` into `to`, each place that differs on its own: changed
 * lines, the changed words in them, and only the letters that differ in those.
 * One replacement around them all would take the text between two far edits,
 * and the cursor and the lines on screen with it.
 */
export function minimalChanges(from: string, to: string): Change[] {
  return changed(from, to, /(?<=\n)/).flatMap((line) =>
    changed(from.slice(line.from, line.to), line.insert, /(?<=\s)(?=\S)|(?<=\S)(?=\s)/).map((word) => {
      const was = from.slice(line.from + word.from, line.from + word.to)
      let start = 0
      const max = Math.min(was.length, word.insert.length)
      while (start < max && was[start] === word.insert[start]) start++
      let end = 0
      while (end < max - start && was[was.length - 1 - end] === word.insert[word.insert.length - 1 - end]) end++
      return { from: line.from + word.from + start, to: line.from + word.to - end, insert: word.insert.slice(start, word.insert.length - end) }
    }),
  )
}

/** The stretches of `from` that differ in `to`, compared a token at a time. */
function changed(from: string, to: string, between: RegExp): Change[] {
  const tokens = from.split(between)
  const starts = [0]
  for (const t of tokens) starts.push(starts.at(-1)! + t.length)
  return diff(tokens, to.split(between)).map((h) => ({ from: starts[h.start]!, to: starts[h.end]!, insert: h.insert.join('') }))
}
