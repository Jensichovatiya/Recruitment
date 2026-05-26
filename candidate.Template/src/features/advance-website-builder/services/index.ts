/**
 * Side-effecting services — persistence, asset upload, clipboard, AI.
 *
 * - drafts:     legacy single-site save/load + custom-component bank
 * - sites:      multi-site CRUD (preferred for new code)
 * - assets:     uploaded image / blob storage
 * - clipboard:  module-level element clipboard with subscribe pattern
 * - ai:         AI text-suggestion gateway (swap in real provider via window.__websiteAi)
 * - code-export: project → React + TypeScript source generator
 *
 * All persistence currently uses localStorage. The API surface is intentionally
 * small so the storage backend can swap to a server-side store without touching
 * any caller.
 */
export * from './drafts'
export * from './sites'
export * from './assets'
export * from './clipboard'
export * from './ai'
export * from './code-export'
export * from './advanced-features'
export * from './production'
export * from './static-export'

