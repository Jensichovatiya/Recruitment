/**
 * Website Builder — element clipboard.
 * Holds a deep-cloned copy of the most recently cut/copied element so
 * the user can paste it elsewhere on the canvas. Stored in module state
 * (not React) so it survives any component remount but resets on reload.
 */
import type { WebElement } from '../types'

let clipboard: WebElement | null = null
const subs = new Set<() => void>()

let _seq = 0
const uid = () => `w${Date.now().toString(36)}${(_seq++).toString(36)}${Math.random().toString(36).slice(2, 6)}`

export function deepClone(el: WebElement): WebElement {
  return {
    ...el,
    id: uid(),
    children: el.children ? el.children.map(deepClone) : undefined,
  }
}

export function setClipboard(el: WebElement | null): void {
  clipboard = el ? deepClone(el) : null
  subs.forEach((s) => s())
}

export function getClipboard(): WebElement | null {
  return clipboard ? deepClone(clipboard) : null
}

export function hasClipboard(): boolean {
  return clipboard !== null
}

export function subscribeClipboard(cb: () => void): () => void {
  subs.add(cb)
  return () => { subs.delete(cb) }
}

