/**
 * Website Builder — multi-site data layer.
 *
 * A "site" is a complete `WebsiteProject` with its own id, name, and slug.
 * Each site lives at its own localStorage key so you can have many sites
 * (Wix-style) instead of one global draft.
 *
 *   tracket-advance-sites-index    → array of { id, name, slug, ... } summaries
 *   tracket-advance-site-<id>      → full WebsiteProject
 *   tracket-advance-site-pub-<id>  → published snapshot of that site
 *
 * Templates remain in their own per-template slots (`tracket-advance-template-*`)
 * and are now treated as *factories*: clicking "Use Template" calls `createSite`
 * which clones the template's seed into a new persistent site.
 */
import type { WebElement, WebsiteProject } from '../types'
import { DEFAULT_SETTINGS, DEFAULT_THEME } from '../data/theme-presets'
import { resolveTemplateProject } from '../data/templates'

/* ── Types ──────────────────────────────────────────────────────────── */

export interface SiteSummary {
  id: string
  name: string
  slug: string
  templateId?: string | null
  thumbnailColor?: string
  pageCount: number
  publishedAt: string | null
  updatedAt: string
  createdAt: string
}

/* ── Storage keys ──────────────────────────────────────────────────── */

const INDEX_KEY = 'tracket-advance-sites-index'
const SITE_PREFIX = 'tracket-advance-site-'
const PUB_PREFIX = 'tracket-advance-site-pub-'

const siteKey = (id: string) => `${SITE_PREFIX}${id}`
const pubKey = (id: string) => `${PUB_PREFIX}${id}`

/* ── Helpers ───────────────────────────────────────────────────────── */

let _seq = 0
const uid = (p = 's') => `${p}${Date.now().toString(36)}${(_seq++).toString(36)}${Math.random().toString(36).slice(2, 6)}`

function slugify(s: string): string {
  return (s || 'site').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'site'
}

function nowIso(): string { return new Date().toISOString() }

/* ── Index management ──────────────────────────────────────────────── */

export function listSites(): SiteSummary[] {
  try {
    const stored = localStorage.getItem(INDEX_KEY)
    if (!stored) return []
    const parsed = JSON.parse(stored)
    if (!Array.isArray(parsed)) return []
    return parsed
  } catch { return [] }
}

function saveIndex(items: SiteSummary[]): void {
  try { localStorage.setItem(INDEX_KEY, JSON.stringify(items)) } catch {}
}

function uniqueSlug(base: string, ignoreId?: string): string {
  const all = listSites()
  const taken = new Set(all.filter((s) => s.id !== ignoreId).map((s) => s.slug))
  if (!taken.has(base)) return base
  let n = 2
  while (taken.has(`${base}-${n}`)) n++
  return `${base}-${n}`
}

function summarize(site: WebsiteProject, id: string, templateId?: string | null, thumbnailColor?: string): SiteSummary {
  return {
    id, name: site.settings.name, slug: slugify(site.settings.name),
    templateId: templateId ?? null, thumbnailColor,
    pageCount: site.settings.pages.length,
    publishedAt: site.publishedAt,
    updatedAt: site.updatedAt,
    createdAt: site.createdAt,
  }
}

function deepCloneElements(els: WebElement[]): WebElement[] {
  return els.map((e) => ({ ...e, id: uid('w'), children: e.children ? deepCloneElements(e.children) : undefined }))
}

/* ── CRUD ──────────────────────────────────────────────────────────── */

/**
 * Get a site's full project.
 */
export function getSite(id: string): WebsiteProject | null {
  try {
    const stored = localStorage.getItem(siteKey(id))
    if (!stored) return null
    const parsed = JSON.parse(stored)
    return {
      settings: { ...DEFAULT_SETTINGS, ...parsed.settings },
      theme: { ...DEFAULT_THEME, ...parsed.theme },
      elements: parsed.elements || [],
      pages_data: parsed.pages_data || {},
      customComponents: parsed.customComponents || [],
      publishedAt: parsed.publishedAt || null,
      updatedAt: parsed.updatedAt || nowIso(),
      createdAt: parsed.createdAt || nowIso(),
      version: parsed.version || 1,
    }
  } catch { return null }
}

/**
 * Persist a site (creates or updates) and refresh the index.
 */
export function saveSite(id: string, project: Omit<WebsiteProject, 'createdAt'> & { createdAt?: string }, opts?: { templateId?: string | null; thumbnailColor?: string }): void {
  try {
    const existingRaw = localStorage.getItem(siteKey(id))
    const existing = existingRaw ? (JSON.parse(existingRaw) as WebsiteProject) : null
    const data: WebsiteProject = {
      ...project,
      createdAt: project.createdAt || existing?.createdAt || nowIso(),
      updatedAt: nowIso(),
    }
    localStorage.setItem(siteKey(id), JSON.stringify(data))

    const index = listSites()
    const idx = index.findIndex((s) => s.id === id)
    const summary = summarize(data, id, opts?.templateId, opts?.thumbnailColor)
    summary.slug = uniqueSlug(summary.slug, id)
    if (idx >= 0) {
      const prev = index[idx]
      index[idx] = { ...prev, ...summary, templateId: prev.templateId, thumbnailColor: prev.thumbnailColor ?? summary.thumbnailColor }
    } else {
      index.unshift(summary)
    }
    saveIndex(index)
  } catch {}
}

/**
 * Create a new site, optionally seeded from a template.
 * Returns the site id.
 */
export function createSite(opts: {
  name?: string
  fromTemplateId?: string | null
  thumbnailColor?: string
}): string {
  const id = uid('site')
  let project: WebsiteProject

  if (opts.fromTemplateId) {
    const seed = resolveTemplateProject(opts.fromTemplateId)
    if (seed) {
      const cloned: WebsiteProject = {
        settings: { ...seed.settings, name: opts.name || seed.settings.name },
        theme: { ...seed.theme },
        elements: deepCloneElements(seed.elements),
        pages_data: Object.fromEntries(
          Object.entries(seed.pages_data || {}).map(([k, v]) => [k, deepCloneElements(v as WebElement[])]),
        ),
        customComponents: [...(seed.customComponents || [])],
        publishedAt: null,
        updatedAt: nowIso(),
        createdAt: nowIso(),
        version: 1,
      }
      project = cloned
    } else {
      project = freshProject(opts.name)
    }
  } else {
    project = freshProject(opts.name)
  }

  saveSite(id, project, { templateId: opts.fromTemplateId ?? null, thumbnailColor: opts.thumbnailColor })
  return id
}

function freshProject(name?: string): WebsiteProject {
  const pageId = 'page-home'
  return {
    settings: {
      ...DEFAULT_SETTINGS,
      name: name || 'Untitled Site',
      pageTitle: name || 'Untitled Site',
      pages: [{ id: pageId, name: 'Home', slug: '/' }],
      activePageId: pageId,
    },
    theme: { ...DEFAULT_THEME },
    elements: [],
    pages_data: { [pageId]: [] },
    customComponents: [],
    publishedAt: null,
    updatedAt: nowIso(),
    createdAt: nowIso(),
    version: 1,
  }
}

/**
 * Duplicate a site (creates a new id with same content).
 */
export function duplicateSite(id: string, newName?: string): string | null {
  const project = getSite(id)
  if (!project) return null
  const newId = uid('site')
  const clone: WebsiteProject = {
    ...project,
    settings: { ...project.settings, name: newName || `${project.settings.name} (copy)` },
    elements: deepCloneElements(project.elements),
    pages_data: Object.fromEntries(
      Object.entries(project.pages_data).map(([k, v]) => [k, deepCloneElements(v as WebElement[])]),
    ),
    customComponents: [...project.customComponents],
    publishedAt: null,
    createdAt: nowIso(),
    updatedAt: nowIso(),
  }
  const index = listSites()
  const orig = index.find((s) => s.id === id)
  saveSite(newId, clone, { templateId: orig?.templateId ?? null, thumbnailColor: orig?.thumbnailColor })
  return newId
}

/**
 * Rename a site (updates settings.name + index slug).
 */
export function renameSite(id: string, newName: string): void {
  const project = getSite(id)
  if (!project) return
  const renamed: WebsiteProject = {
    ...project,
    settings: { ...project.settings, name: newName },
  }
  const index = listSites()
  const orig = index.find((s) => s.id === id)
  saveSite(id, renamed, { templateId: orig?.templateId ?? null, thumbnailColor: orig?.thumbnailColor })
}

/**
 * Delete a site and its published snapshot.
 */
export function deleteSite(id: string): void {
  try {
    localStorage.removeItem(siteKey(id))
    localStorage.removeItem(pubKey(id))
    saveIndex(listSites().filter((s) => s.id !== id))
  } catch {}
}

/* ── Publish ───────────────────────────────────────────────────────── */

export function publishSiteById(id: string): { url: string; publishedAt: string } | null {
  const project = getSite(id)
  if (!project) return null
  const publishedAt = nowIso()
  const published: WebsiteProject = {
    ...project,
    publishedAt,
    version: (project.version || 0) + 1,
  }
  try {
    localStorage.setItem(pubKey(id), JSON.stringify(published))
  } catch {}
  // Update the draft to record publishedAt
  saveSite(id, published)
  const slug = listSites().find((s) => s.id === id)?.slug || slugify(project.settings.name)
  return { url: `/site/${slug}`, publishedAt }
}

export function loadPublishedSiteById(id: string): WebsiteProject | null {
  try {
    const stored = localStorage.getItem(pubKey(id))
    if (!stored) return null
    const parsed = JSON.parse(stored)
    return {
      settings: { ...DEFAULT_SETTINGS, ...parsed.settings },
      theme: { ...DEFAULT_THEME, ...parsed.theme },
      elements: parsed.elements || [],
      pages_data: parsed.pages_data || {},
      customComponents: parsed.customComponents || [],
      publishedAt: parsed.publishedAt || null,
      updatedAt: parsed.updatedAt || nowIso(),
      createdAt: parsed.createdAt || nowIso(),
      version: parsed.version || 1,
    }
  } catch { return null }
}

export function loadPublishedSiteBySlug(slug: string): WebsiteProject | null {
  const summary = listSites().find((s) => s.slug === slug)
  if (!summary) return null
  return loadPublishedSiteById(summary.id)
}

export function getSiteSummaryById(id: string): SiteSummary | null {
  return listSites().find((s) => s.id === id) || null
}

export function getSiteSummaryBySlug(slug: string): SiteSummary | null {
  return listSites().find((s) => s.slug === slug) || null
}

export function unpublishSiteById(id: string): void {
  try {
    localStorage.removeItem(pubKey(id))
    const project = getSite(id)
    if (project) saveSite(id, { ...project, publishedAt: null })
  } catch {}
}

