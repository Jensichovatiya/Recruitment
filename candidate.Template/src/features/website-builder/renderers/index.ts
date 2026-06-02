/**
 * Pure rendering primitives — turn a `WebElement` tree into JSX.
 *
 * - extras:  the modern + e-commerce component renderer (used by both the
 *            in-builder LiveElement preview and the public site renderer)
 *
 * Renderers are deliberately decoupled from editor chrome (selection rings,
 * drag handles, etc.). They take an element + theme + optional device and
 * produce visual output identical between the editor preview and the
 * deployed site.
 */
export * from './extras'

