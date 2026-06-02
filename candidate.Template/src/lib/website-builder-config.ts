/**
 * Website Builder — shared configuration module.
 * Persists the full project (settings, theme, elements, pages) in localStorage.
 * Used by the admin Website Builder editor and the public /website preview route.
 */

/* ── Re-export the element type so the public page can render it ── */

export interface WebElement {
  id: string
  type: string
  tag?: string
  content?: string
  src?: string
  href?: string
  alt?: string
  children?: WebElement[]
  backgroundColor?: string
  backgroundGradient?: string
  textColor?: string
  padding?: string
  paddingTop?: string
  paddingRight?: string
  paddingBottom?: string
  paddingLeft?: string
  margin?: string
  marginTop?: string
  marginRight?: string
  marginBottom?: string
  marginLeft?: string
  borderRadius?: string
  borderWidth?: string
  borderColor?: string
  borderStyle?: string
  boxShadow?: string
  opacity?: number
  fontSize?: string
  fontWeight?: string
  letterSpacing?: string
  lineHeight?: string
  textAlign?: 'left' | 'center' | 'right'
  textTransform?: 'none' | 'uppercase' | 'lowercase' | 'capitalize'
  width?: string
  height?: string
  minHeight?: string
  maxWidth?: string
  gap?: string
  columns: number
  display?: 'block' | 'flex' | 'grid'
  flexDirection?: 'row' | 'column'
  justifyContent?: string
  alignItems?: string
  gridCols?: number
  hidden?: boolean
  locked?: boolean
  buttonVariant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive'
  buttonSize?: 'sm' | 'md' | 'lg'
  target?: '_blank' | '_self'
  objectFit?: 'cover' | 'contain' | 'fill' | 'none'
  backgroundImage?: string
  overlay?: boolean
  overlayColor?: string
  overlayOpacity?: number
  stickyNav?: boolean
  htmlId?: string
  cssClass?: string
  animation?: 'none' | 'fadeIn' | 'slideUp' | 'slideLeft' | 'scaleIn' | 'bounce'
  className?: string
}

export interface SiteSettings {
  name: string
  pageTitle: string
  metaDescription: string
  favicon: string
  canvasWidth: 'full' | '1440' | '1200' | '1024'
  pages: { id: string; name: string; slug: string }[]
  activePageId: string
}

export interface SiteTheme {
  primaryColor: string
  secondaryColor: string
  bgColor: string
  textColor: string
  accentColor: string
  mutedColor: string
  fontFamily: string
  headingFont: string
  baseFontSize: number
  borderRadius: number
  shadowStyle: 'none' | 'subtle' | 'medium' | 'strong'
  spacing: 'compact' | 'comfortable' | 'spacious'
}

export interface CustomComponent {
  id: string
  name: string
  icon: string // icon key from ICON_MAP
  description: string
  element: WebElement // the saved element tree (with children)
  createdAt: string
}

export interface WebsiteProject {
  settings: SiteSettings
  theme: SiteTheme
  elements: WebElement[] // backward compat — legacy single-page elements
  pages_data: Record<string, WebElement[]> // per-page elements keyed by page id
  customComponents: CustomComponent[]
  publishedAt: string | null
  updatedAt: string
  createdAt: string
  version: number
}

/* ── Storage keys ── */
const DRAFT_KEY = 'tracket-website-builder-draft'
const PUBLISHED_KEY = 'tracket-website-builder-published'

/* ── Defaults ── */
export const DEFAULT_SETTINGS: SiteSettings = {
  name: 'My Website',
  pageTitle: 'My Website',
  metaDescription: '',
  favicon: '',
  canvasWidth: '1200',
  pages: [
    { id: 'page-home', name: 'Home', slug: '/' },
  ],
  activePageId: 'page-home',
}

export const DEFAULT_THEME: SiteTheme = {
  primaryColor: '#3b82f6',
  secondaryColor: '#6b7280',
  bgColor: '#ffffff',
  textColor: '#111827',
  accentColor: '#10b981',
  mutedColor: '#f3f4f6',
  fontFamily: 'Inter',
  headingFont: 'Inter',
  baseFontSize: 16,
  borderRadius: 8,
  shadowStyle: 'subtle',
  spacing: 'comfortable',
}

/* ── Save / Load / Publish ── */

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
    // storage full or unavailable
  }
}

export function loadDraft(): WebsiteProject | null {
  try {
    const stored = localStorage.getItem(DRAFT_KEY)
    if (stored) {
      const parsed = JSON.parse(stored)
      const settings = { ...DEFAULT_SETTINGS, ...parsed.settings }
      // Migrate: if old format with single elements array, move to pages_data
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
    }
  } catch {}
  return null
}

export function publishSite(project: WebsiteProject): { url: string; publishedAt: string } {
  const publishedAt = new Date().toISOString()
  const published: WebsiteProject = {
    ...project,
    publishedAt,
    version: (project.version || 0) + 1,
  }

  // Save to published storage
  localStorage.setItem(PUBLISHED_KEY, JSON.stringify(published))

  // Also update the draft with the published timestamp
  saveDraft({ ...published })

  const slug = project.settings.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  const url = `/website/${slug}`

  return { url, publishedAt }
}

export function loadPublished(): WebsiteProject | null {
  try {
    const stored = localStorage.getItem(PUBLISHED_KEY)
    if (stored) {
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
    }
  } catch {}
  return null
}

export function unpublishSite(): void {
  localStorage.removeItem(PUBLISHED_KEY)
  const draft = loadDraft()
  if (draft) saveDraft({ ...draft, publishedAt: null })
}

export function hasDraft(): boolean {
  return !!localStorage.getItem(DRAFT_KEY)
}

export function hasPublished(): boolean {
  return !!localStorage.getItem(PUBLISHED_KEY)
}

export function clearDraft(): void {
  localStorage.removeItem(DRAFT_KEY)
}

/* ── Custom Components ── */
const CUSTOM_COMPONENTS_KEY = 'tracket-website-custom-components'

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

/* ── React Code Generator ── */
function indent(code: string, level: number): string {
  return code.split('\n').map((line) => '  '.repeat(level) + line).join('\n')
}

function elToJsx(el: WebElement, level: number = 1): string {
  const pad = '  '.repeat(level)
  const t = el.type
  const styles: string[] = []

  if (el.backgroundColor) styles.push(`backgroundColor: '${el.backgroundColor}'`)
  if (el.backgroundGradient) styles.push(`backgroundImage: '${el.backgroundGradient}'`)
  if (el.textColor) styles.push(`color: '${el.textColor}'`)
  if (el.padding) styles.push(`padding: '${el.padding}'`)
  if (el.margin) styles.push(`margin: '${el.margin}'`)
  if (el.borderRadius) styles.push(`borderRadius: '${el.borderRadius}'`)
  if (el.fontSize) styles.push(`fontSize: '${el.fontSize}'`)
  if (el.fontWeight) styles.push(`fontWeight: '${el.fontWeight}'`)
  if (el.textAlign) styles.push(`textAlign: '${el.textAlign}'`)
  if (el.letterSpacing) styles.push(`letterSpacing: '${el.letterSpacing}'`)
  if (el.lineHeight) styles.push(`lineHeight: '${el.lineHeight}'`)
  if (el.maxWidth) styles.push(`maxWidth: '${el.maxWidth}'`)
  if (el.gap) styles.push(`gap: '${el.gap}'`)
  if (el.boxShadow) styles.push(`boxShadow: '${el.boxShadow}'`)
  if (el.opacity && el.opacity !== 1) styles.push(`opacity: ${el.opacity}`)
  if (el.borderWidth) styles.push(`border: '${el.borderWidth} ${el.borderStyle || 'solid'} ${el.borderColor || '#e5e7eb'}'`)

  const styleStr = styles.length ? ` style={{ ${styles.join(', ')} }}` : ''
  const childrenJsx = el.children?.map((c) => elToJsx(c, level + 1)).join('\n') || ''

  if (t === 'heading') {
    const tag = el.tag || 'h2'
    return `${pad}<${tag}${styleStr}>${el.content || ''}</${tag}>`
  }
  if (t === 'paragraph') return `${pad}<p${styleStr}>${el.content || ''}</p>`
  if (t === 'image') return el.src ? `${pad}<img src="${el.src}" alt="${el.alt || ''}"${styleStr} className="w-full" />` : `${pad}{/* Image placeholder */}`
  if (t === 'button') {
    const cls = el.buttonVariant === 'primary' ? 'bg-blue-600 text-white' : el.buttonVariant === 'secondary' ? 'bg-gray-200 text-gray-800' : el.buttonVariant === 'outline' ? 'border-2 border-gray-300' : 'bg-transparent'
    const size = el.buttonSize === 'lg' ? 'px-8 py-3 text-base' : el.buttonSize === 'sm' ? 'px-4 py-2 text-sm' : 'px-6 py-2.5 text-sm'
    return `${pad}<a href="${el.href || '#'}" className="${cls} ${size} rounded-lg font-semibold inline-block"${styleStr}>${el.content || 'Button'}</a>`
  }
  if (t === 'link') return `${pad}<a href="${el.href || '#'}" className="text-blue-600 hover:underline font-medium"${styleStr}>${el.content || 'Link'}</a>`
  if (t === 'divider') return `${pad}<hr className="border-gray-200 my-4" />`
  if (t === 'spacer') return `${pad}<div style={{ height: '${el.height || '48px'}' }} />`
  if (t === 'list') {
    const items = (el.content || '').split('\n').filter(Boolean)
    return `${pad}<ul className="space-y-2"${styleStr}>\n${items.map((item) => `${pad}  <li className="flex items-center gap-2"><span className="text-blue-500">✓</span> ${item}</li>`).join('\n')}\n${pad}</ul>`
  }
  if (t === 'quote') return `${pad}<blockquote className="border-l-4 border-blue-500 pl-5 italic text-gray-600"${styleStr}>${el.content || ''}</blockquote>`

  // Layout & composite
  const tagMap: Record<string, string> = { section: 'section', navbar: 'nav', footer: 'footer' }
  const htmlTag = tagMap[t] || 'div'
  const layoutStyles: string[] = [...styles]

  if (['row', 'navbar', 'cta', 'footer'].includes(t)) { layoutStyles.push("display: 'flex'", "alignItems: 'center'", "flexWrap: 'wrap'") }
  else if (['hero', 'feature', 'column', 'pricing-card', 'testimonial'].includes(t)) { layoutStyles.push("display: 'flex'", "flexDirection: 'column'") }
  else if (['grid', 'stats', 'gallery'].includes(t)) { layoutStyles.push(`display: 'grid'`, `gridTemplateColumns: 'repeat(${el.gridCols || 2}, 1fr)'`) }

  if (['hero', 'feature'].includes(t)) layoutStyles.push("alignItems: 'center'")

  const lsStr = layoutStyles.length ? ` style={{ ${layoutStyles.join(', ')} }}` : ''

  if (childrenJsx) {
    return `${pad}<${htmlTag}${lsStr}>\n${childrenJsx}\n${pad}</${htmlTag}>`
  }
  return `${pad}<${htmlTag}${lsStr} />`
}

export function generateReactCode(project: WebsiteProject): string {
  const { settings, theme } = project
  // Collect all pages
  const pagesData = project.pages_data || {}
  const pages = settings.pages || [{ id: 'page-home', name: 'Home', slug: '/' }]

  let code = `import React from 'react'\n\n`

  // Generate a component for each page
  for (const page of pages) {
    const els = pagesData[page.id] || project.elements || []
    const compName = page.name.replace(/[^a-zA-Z0-9]/g, '') + 'Page'
    code += `export function ${compName}() {\n`
    code += `  return (\n`
    code += `    <div style={{ fontFamily: '${theme.fontFamily}, system-ui, sans-serif', fontSize: '${theme.baseFontSize}px', color: '${theme.textColor}', backgroundColor: '${theme.bgColor}' }}>\n`
    for (const el of els) {
      code += elToJsx(el as WebElement, 3) + '\n'
    }
    code += `    </div>\n`
    code += `  )\n`
    code += `}\n\n`
  }

  // Default export for single-page sites
  if (pages.length === 1) {
    const compName = pages[0].name.replace(/[^a-zA-Z0-9]/g, '') + 'Page'
    code += `export default ${compName}\n`
  } else {
    code += `// Multi-page routing example:\n`
    code += `// import { BrowserRouter, Routes, Route } from 'react-router-dom'\n`
    code += `// <Routes>\n`
    for (const page of pages) {
      const compName = page.name.replace(/[^a-zA-Z0-9]/g, '') + 'Page'
      code += `//   <Route path="${page.slug}" element={<${compName} />} />\n`
    }
    code += `// </Routes>\n`
  }

  return code
}

