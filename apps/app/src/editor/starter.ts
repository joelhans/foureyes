import { Compartment, type Extension } from '@codemirror/state'
import { Decoration, EditorView, WidgetType } from '@codemirror/view'
import { platform } from '../platform/index.js'
import { STARTER_URL } from '../lib/sample.js'

/** Says whose first draft the sample is, above its first line. It scrolls with the draft and is never part of its text. */
class StarterWidget extends WidgetType {
  eq() {
    return true
  }
  toDOM() {
    const el = document.createElement('div')
    el.className = 'stet-starter'
    const box = el.appendChild(document.createElement('div'))
    box.setAttribute('role', 'note')
    const link = document.createElement('a')
    link.href = STARTER_URL
    link.textContent = 'Read the finished version'
    link.onclick = (e) => {
      e.preventDefault()
      void platform.openURL(STARTER_URL)
    }
    box.append('This is the real first draft of “Give more than you take” by Joel Hans, who makes Foureyes. Change anything you like. ', link)
    return el
  }
}

// Position 0 stays put through every edit, so the set never needs mapping.
const shown: Extension = EditorView.decorations.of(Decoration.set(Decoration.widget({ widget: new StarterWidget(), block: true, side: -1 }).range(0)))
const callout = new Compartment()

export const starterCallout = (on: boolean): Extension => [
  callout.of(on ? shown : []),
  EditorView.baseTheme({
    // Padding, not margin: CodeMirror does not count a block's margins in its height.
    '.stet-starter': { padding: '0 6px 28px' },
    '.stet-starter > div': {
      padding: '12px 16px',
      borderRadius: '12px',
      background: 'var(--color-accent-soft)',
      color: 'var(--color-fg)',
      fontFamily: 'var(--font-sans)',
      fontSize: '14px',
      lineHeight: '1.5',
    },
    '.stet-starter a': { color: 'var(--color-accent-deep)', fontWeight: '600', cursor: 'pointer', whiteSpace: 'nowrap' },
  }),
]

export function setStarterCallout(view: EditorView, on: boolean) {
  if ((callout.get(view.state) === shown) !== on) view.dispatch({ effects: callout.reconfigure(on ? shown : []) })
}
