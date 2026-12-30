import { ViewPlugin } from '@codemirror/view'

/**
 * Taking focus never scrolls the draft. Safari 26's engine scrolls to the
 * cursor even with `preventScroll`, so a click on a draft scrolled away from
 * its cursor jumped back there and selected everything in between. CodeMirror
 * works around it only where the user agent names Safari's version, which
 * the app's own window on macOS does not.
 */
export const steadyFocus = ViewPlugin.define(({ contentDOM }) => {
  contentDOM.focus = (options) => {
    const was: [Element, number, number][] = []
    for (let el: Element | null = contentDOM; el; el = el.parentElement) was.push([el, el.scrollLeft, el.scrollTop])
    HTMLElement.prototype.focus.call(contentDOM, options)
    for (const [el, left, top] of was) {
      if (el.scrollLeft !== left) el.scrollLeft = left
      if (el.scrollTop !== top) el.scrollTop = top
    }
  }
  return {}
})
