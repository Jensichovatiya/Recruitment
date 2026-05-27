/**
 * Draft + published persistence (legacy single-site path).
 *
 * Multi-site users should prefer `services/sites.ts`. These functions are
 * kept for backward compatibility with older saved data and the
 * "/website" preview route that doesn't have a site slug.
 *
 * Storage migration:
 *   tracket-website-builder-draft     → current/legacy single-site draft
 *   tracket-website-builder-published → current/legacy published snapshot
 */
import type { WebElement, WebsiteProject, CustomComponent } from '../types'
import { DEFAULT_SETTINGS, DEFAULT_THEME } from '../data/theme-presets'

const DRAFT_KEY = 'tracket-website-builder-draft'
const PUBLISHED_KEY = 'tracket-website-builder-published'
const CUSTOM_COMPONENTS_KEY = 'tracket-website-custom-components'

/* ── Save / load — drafts ──────────────────────────────────────────── */

export function saveDraft(project: Omit<WebsiteProject, 'createdAt'>): void {
  try {
    const existing = loadDraft()
    const data: WebsiteProject = {
      ...project,
      createdAt: existing?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    localStorage.setItem(DRAFT_KEY, JSON.stringify(data))
  } catch {
    /* storage full or unavailable */
  }
}

export function loadDraft(): WebsiteProject | null {
  try {
    const stored = localStorage.getItem(DRAFT_KEY)
    if (!stored) return null
    const parsed = JSON.parse(stored)
    const settings = { ...DEFAULT_SETTINGS, ...parsed.settings }
    // Migrate older single-page drafts into pages_data
    let pages_data: Record<string, WebElement[]> = parsed.pages_data || {}
    if (!parsed.pages_data && parsed.elements?.length) {
      pages_data = { [settings.activePageId || 'page-home']: parsed.elements }
    }
    return {
      settings,
      theme: { ...DEFAULT_THEME, ...parsed.theme },
      elements: parsed.elements || [],
      pages_data,
      customComponents: parsed.customComponents || [],
      publishedAt: parsed.publishedAt || null,
      updatedAt: parsed.updatedAt || new Date().toISOString(),
      createdAt: parsed.createdAt || new Date().toISOString(),
      version: parsed.version || 1,
    }
  } catch { return null }
}

export function hasDraft(): boolean {
  return !!localStorage.getItem(DRAFT_KEY)
}

export function clearDraft(): void {
  localStorage.removeItem(DRAFT_KEY)
}

/* ── Publish ───────────────────────────────────────────────────────── */

export function publishSite(project: WebsiteProject): { url: string; publishedAt: string } {
  const publishedAt = new Date().toISOString()
  const published: WebsiteProject = {
    ...project,
    publishedAt,
    version: (project.version || 0) + 1,
  }
  localStorage.setItem(PUBLISHED_KEY, JSON.stringify(published))
  saveDraft({ ...published })
  const slug = project.settings.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  return { url: `/website/${slug}`, publishedAt }
}

export function loadPublished(): WebsiteProject | null {
  try {
    const stored = localStorage.getItem(PUBLISHED_KEY)
    if (!stored) return null
    const parsed = JSON.parse(stored)
    const settings = { ...DEFAULT_SETTINGS, ...parsed.settings }
    let pages_data: Record<string, WebElement[]> = parsed.pages_data || {}
    if (!parsed.pages_data && parsed.elements?.length) {
      pages_data = { [settings.activePageId || 'page-home']: parsed.elements }
    }
    return {
      settings,
      theme: { ...DEFAULT_THEME, ...parsed.theme },
      elements: parsed.elements || [],
      pages_data,
      customComponents: parsed.customComponents || [],
      publishedAt: parsed.publishedAt || null,
      updatedAt: parsed.updatedAt || new Date().toISOString(),
      createdAt: parsed.createdAt || new Date().toISOString(),
      version: parsed.version || 1,
    }
  } catch { return null }
}

export function hasPublished(): boolean {
  return !!localStorage.getItem(PUBLISHED_KEY)
}

export function unpublishSite(): void {
  localStorage.removeItem(PUBLISHED_KEY)
  const draft = loadDraft()
  if (draft) saveDraft({ ...draft, publishedAt: null })
}

/* ── Custom components (saved element subtrees) ────────────────────── */

export function saveCustomComponents(components: CustomComponent[]): void {
  try { localStorage.setItem(CUSTOM_COMPONENTS_KEY, JSON.stringify(components)) } catch {}
}

export function loadCustomComponents(): CustomComponent[] {
  try {
    const stored = localStorage.getItem(CUSTOM_COMPONENTS_KEY)
    if (stored) return JSON.parse(stored)
  } catch {}
  return []
}

