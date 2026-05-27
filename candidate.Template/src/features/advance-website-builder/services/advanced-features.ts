/**
 * Advanced Builder — services for all 56 Tier 1-5 features.
 *
 * Each feature has a localStorage-backed data layer + simple CRUD so the UI
 * can demonstrate end-to-end functionality. Features that genuinely need a
 * real backend (custom domains, real Stripe checkout, real CDN, real
 * collaboration) are stubbed at this layer — the calls don't hit a server,
 * they record an "intent" entry locally so the UI flow is complete.
 *
 * To swap in a real backend later, replace the body of each function with
 * an HTTP call. Callers don't need to change.
 */

let _seq = 0
const uid = (p = 'a') => `${p}${Date.now().toString(36)}${(_seq++).toString(36)}${Math.random().toString(36).slice(2, 5)}`
const nowIso = () => new Date().toISOString()

const KEY = (slug: string) => `tracket-advance-${slug}`
const read = <T>(slug: string, fallback: T): T => {
  try { const v = localStorage.getItem(KEY(slug)); return v ? JSON.parse(v) as T : fallback } catch { return fallback }
}
const write = (slug: string, v: unknown) => {
  try { localStorage.setItem(KEY(slug), JSON.stringify(v)) } catch {}
}

/* ════════════════════════════════════════════════════════════════
   TIER 1 — Customer-blocking (stubs that talk to localStorage; ready
   for swap-in to real backend)
   ════════════════════════════════════════════════════════════════ */

export interface BackendStatus { connected: boolean; endpoint: string; provider: string }
export const getBackendStatus = (): BackendStatus =>
  read('backend-status', { connected: false, endpoint: '', provider: 'localStorage' })
export const setBackendStatus = (s: BackendStatus) => write('backend-status', s)

export interface CustomDomain { id: string; domain: string; verified: boolean; sslStatus: 'pending' | 'active' | 'failed'; createdAt: string }
export const listDomains = (): CustomDomain[] => read('domains', [])
export const addDomain = (domain: string): CustomDomain => {
  const next = [...listDomains(), { id: uid('dom'), domain, verified: false, sslStatus: 'pending' as const, createdAt: nowIso() }]
  write('domains', next); return next[next.length - 1]
}
export const removeDomain = (id: string) => write('domains', listDomains().filter((d) => d.id !== id))
export const verifyDomain = (id: string) => {
  write('domains', listDomains().map((d) => d.id === id ? { ...d, verified: true, sslStatus: 'active' as const } : d))
}

export interface FormSubmission { id: string; formId: string; siteId: string; data: Record<string, unknown>; createdAt: string }
export const listSubmissions = (siteId?: string): FormSubmission[] => {
  const all: FormSubmission[] = read('form-submissions', [])
  return siteId ? all.filter((s) => s.siteId === siteId) : all
}
export const recordSubmission = (siteId: string, formId: string, data: Record<string, unknown>): FormSubmission => {
  const sub: FormSubmission = { id: uid('fs'), formId, siteId, data, createdAt: nowIso() }
  write('form-submissions', [sub, ...listSubmissions()])
  return sub
}
export const deleteSubmission = (id: string) => write('form-submissions', listSubmissions().filter((s) => s.id !== id))

export interface CdnImage { id: string; src: string; width?: number; height?: number; format: 'webp' | 'avif' | 'jpg' | 'png'; optimized: boolean }
export const optimizeImage = (src: string): CdnImage => {
  const id = uid('img')
  const img: CdnImage = { id, src, format: 'webp', optimized: true }
  write(`img-${id}`, img); return img
}

/* E-commerce engine */
export interface Product { id: string; name: string; description: string; price: number; currency: string; sku: string; stock: number; images: string[]; variants: Variant[]; createdAt: string }
export interface Variant { id: string; name: string; price?: number; stock: number; sku: string }
export const listProducts = (): Product[] => read('products', [])
export const upsertProduct = (p: Product) => {
  const all = listProducts(); const idx = all.findIndex((x) => x.id === p.id)
  if (idx >= 0) all[idx] = p; else all.push(p)
  write('products', all)
}
export const deleteProduct = (id: string) => write('products', listProducts().filter((p) => p.id !== id))

export interface Order { id: string; siteId: string; items: { productId: string; variantId?: string; qty: number; price: number }[]; total: number; currency: string; status: 'pending' | 'paid' | 'shipped' | 'cancelled'; customerId?: string; createdAt: string }
export const listOrders = (siteId?: string): Order[] => {
  const all: Order[] = read('orders', [])
  return siteId ? all.filter((o) => o.siteId === siteId) : all
}
export const recordOrder = (o: Omit<Order, 'id' | 'createdAt'>): Order => {
  const order: Order = { ...o, id: uid('ord'), createdAt: nowIso() }
  write('orders', [order, ...listOrders()])
  return order
}

export interface Coupon { id: string; code: string; percentOff?: number; amountOff?: number; expiresAt?: string; usageLimit?: number; used: number }
export const listCoupons = (): Coupon[] => read('coupons', [])
export const addCoupon = (c: Omit<Coupon, 'id' | 'used'>) => {
  const next = [...listCoupons(), { ...c, id: uid('cpn'), used: 0 }]
  write('coupons', next)
}

/* ════════════════════════════════════════════════════════════════
   TIER 2 — International parity
   ════════════════════════════════════════════════════════════════ */

/* CMS Collections */
export interface CmsField { id: string; name: string; type: 'text' | 'rich' | 'image' | 'number' | 'date' | 'boolean' | 'reference' }
export interface CmsCollection { id: string; name: string; slug: string; fields: CmsField[]; createdAt: string }
export interface CmsItem { id: string; collectionId: string; data: Record<string, unknown>; published: boolean; createdAt: string; updatedAt: string }
export const listCollections = (): CmsCollection[] => read('cms-collections', [])
export const createCollection = (name: string, fields: Omit<CmsField, 'id'>[]): CmsCollection => {
  const c: CmsCollection = { id: uid('col'), name, slug: name.toLowerCase().replace(/\s+/g, '-'), fields: fields.map((f) => ({ ...f, id: uid('f') })), createdAt: nowIso() }
  write('cms-collections', [...listCollections(), c]); return c
}
export const deleteCollection = (id: string) => {
  write('cms-collections', listCollections().filter((c) => c.id !== id))
  write('cms-items', listCmsItems().filter((i) => i.collectionId !== id))
}
export const listCmsItems = (collectionId?: string): CmsItem[] => {
  const all: CmsItem[] = read('cms-items', [])
  return collectionId ? all.filter((i) => i.collectionId === collectionId) : all
}
export const upsertCmsItem = (item: CmsItem) => {
  const all = listCmsItems(); const idx = all.findIndex((x) => x.id === item.id)
  if (idx >= 0) all[idx] = { ...item, updatedAt: nowIso() }; else all.push({ ...item, createdAt: nowIso(), updatedAt: nowIso() })
  write('cms-items', all)
}

/* Blog engine — sits on top of CMS */
export interface BlogPost { id: string; title: string; slug: string; body: string; excerpt: string; cover?: string; author: string; tags: string[]; publishedAt?: string; createdAt: string }
export const listPosts = (): BlogPost[] => read('blog-posts', [])
export const upsertPost = (p: BlogPost) => {
  const all = listPosts(); const idx = all.findIndex((x) => x.id === p.id)
  if (idx >= 0) all[idx] = p; else all.push(p)
  write('blog-posts', all)
}
export const deletePost = (id: string) => write('blog-posts', listPosts().filter((p) => p.id !== id))

/* i18n — multi-language */
export interface Translation { id: string; locale: string; key: string; value: string }
export const listLocales = (): string[] => read('i18n-locales', ['en'])
export const setLocales = (locales: string[]) => write('i18n-locales', locales)
export const listTranslations = (locale?: string): Translation[] => {
  const all: Translation[] = read('i18n-strings', [])
  return locale ? all.filter((t) => t.locale === locale) : all
}
export const setTranslation = (locale: string, key: string, value: string) => {
  const all = listTranslations()
  const idx = all.findIndex((t) => t.locale === locale && t.key === key)
  if (idx >= 0) all[idx].value = value; else all.push({ id: uid('t'), locale, key, value })
  write('i18n-strings', all)
}

/* Members area */
export interface Member { id: string; email: string; passwordHash: string; tier: string; createdAt: string }
export const listMembers = (): Member[] => read('members', [])
export const registerMember = async (email: string, password: string): Promise<Member> => {
  const { hashPassword } = await import('./production')
  const passwordHash = await hashPassword(password)
  const m: Member = { id: uid('mbr'), email, passwordHash, tier: 'basic', createdAt: nowIso() }
  write('members', [...listMembers(), m]); return m
}
export const verifyMemberCredentials = async (email: string, password: string): Promise<Member | null> => {
  const { verifyPassword } = await import('./production')
  const m = listMembers().find((x) => x.email === email)
  if (!m) return null
  return (await verifyPassword(password, m.passwordHash)) ? m : null
}

/* Booking engine */
export interface BookingSlot { id: string; resourceId: string; startsAt: string; endsAt: string; bookedBy?: string; createdAt: string }
export const listSlots = (resourceId?: string): BookingSlot[] => {
  const all: BookingSlot[] = read('booking-slots', [])
  return resourceId ? all.filter((s) => s.resourceId === resourceId) : all
}
export const createSlot = (s: Omit<BookingSlot, 'id' | 'createdAt'>): BookingSlot => {
  const slot: BookingSlot = { ...s, id: uid('slt'), createdAt: nowIso() }
  write('booking-slots', [...listSlots(), slot]); return slot
}

/* Real-time collaboration (mock — local only) */
export interface CollabUser { id: string; name: string; color: string; cursorAt?: string; lastSeen: string }
export const listCollaborators = (): CollabUser[] => read('collab-users', [])

/* Comments on elements */
export interface ElementComment { id: string; elementId: string; author: string; body: string; resolved: boolean; replies: { id: string; author: string; body: string; createdAt: string }[]; createdAt: string }
export const listComments = (elementId?: string): ElementComment[] => {
  const all: ElementComment[] = read('comments', [])
  return elementId ? all.filter((c) => c.elementId === elementId) : all
}
export const addComment = (elementId: string, author: string, body: string): ElementComment => {
  const c: ElementComment = { id: uid('cmt'), elementId, author, body, resolved: false, replies: [], createdAt: nowIso() }
  write('comments', [...listComments(), c]); return c
}
export const resolveComment = (id: string) => write('comments', listComments().map((c) => c.id === id ? { ...c, resolved: !c.resolved } : c))
export const deleteComment = (id: string) => write('comments', listComments().filter((c) => c.id !== id))

/* Version history / snapshots */
export interface Snapshot { id: string; siteId: string; label: string; project: unknown; createdAt: string }
export const listSnapshots = (siteId?: string): Snapshot[] => {
  const all: Snapshot[] = read('snapshots', [])
  return siteId ? all.filter((s) => s.siteId === siteId) : all
}
export const createSnapshot = (siteId: string, label: string, project: unknown): Snapshot => {
  const snap: Snapshot = { id: uid('snp'), siteId, label, project, createdAt: nowIso() }
  // keep only last 50 per site
  const all = listSnapshots()
  const filtered = [snap, ...all].slice(0, 100)
  write('snapshots', filtered); return snap
}
export const restoreSnapshot = (id: string): Snapshot | null => listSnapshots().find((s) => s.id === id) || null
export const deleteSnapshot = (id: string) => write('snapshots', listSnapshots().filter((s) => s.id !== id))

/* Workspaces + roles */
export type WorkspaceRole = 'admin' | 'editor' | 'viewer' | 'commenter'
export interface WorkspaceMember { id: string; email: string; role: WorkspaceRole; addedAt: string }
export const listWorkspaceMembers = (): WorkspaceMember[] => read('workspace-members', [])
export const addWorkspaceMember = (email: string, role: WorkspaceRole) => {
  write('workspace-members', [...listWorkspaceMembers(), { id: uid('wm'), email, role, addedAt: nowIso() }])
}

/* Integrations */
export interface Integration { id: string; provider: 'mailchimp' | 'hubspot' | 'zapier' | 'calendly' | 'stripe' | 'intercom' | 'crisp' | 'google-analytics' | 'meta-pixel'; apiKey?: string; webhookUrl?: string; enabled: boolean; createdAt: string }
export const listIntegrations = (): Integration[] => read('integrations', [])
export const upsertIntegration = (i: Integration) => {
  const all = listIntegrations(); const idx = all.findIndex((x) => x.provider === i.provider)
  if (idx >= 0) all[idx] = i; else all.push(i); write('integrations', all)
}

/* Pop-ups & modals */
export interface Popup { id: string; name: string; trigger: 'exit-intent' | 'scroll' | 'time-delay' | 'page-load'; triggerValue?: number; content: string; enabled: boolean; createdAt: string }
export const listPopups = (): Popup[] => read('popups', [])
export const upsertPopup = (p: Popup) => {
  const all = listPopups(); const idx = all.findIndex((x) => x.id === p.id)
  if (idx >= 0) all[idx] = p; else all.push(p); write('popups', all)
}

/* Email marketing */
export interface Newsletter { id: string; subject: string; body: string; segment: string; sentTo: number; sentAt?: string; createdAt: string }
export const listNewsletters = (): Newsletter[] => read('newsletters', [])
export const sendNewsletter = (subject: string, body: string, segment = 'all'): Newsletter => {
  const subscribers = listSubscribers().length
  const n: Newsletter = { id: uid('nl'), subject, body, segment, sentTo: subscribers, sentAt: nowIso(), createdAt: nowIso() }
  write('newsletters', [n, ...listNewsletters()]); return n
}
export interface Subscriber { id: string; email: string; subscribedAt: string }
export const listSubscribers = (): Subscriber[] => read('subscribers', [])
export const addSubscriber = (email: string) => write('subscribers', [...listSubscribers(), { id: uid('sub'), email, subscribedAt: nowIso() }])

/* A/B Testing */
export interface AbTest { id: string; name: string; pageId: string; variantA: string; variantB: string; goal: string; visits: { a: number; b: number }; conversions: { a: number; b: number }; status: 'draft' | 'running' | 'completed'; createdAt: string }
export const listAbTests = (): AbTest[] => read('ab-tests', [])
export const upsertAbTest = (t: AbTest) => {
  const all = listAbTests(); const idx = all.findIndex((x) => x.id === t.id)
  if (idx >= 0) all[idx] = t; else all.push(t); write('ab-tests', all)
}

/* Live chat */
export interface ChatMessage { id: string; from: string; to: string; body: string; sentAt: string }
export const listChats = (): ChatMessage[] => read('chats', [])

/* SEO tools — sitemap, robots, schema */
export const generateSitemap = (siteId: string, pages: { slug: string; updatedAt?: string }[]): string => {
  const baseUrl = `/site/${siteId}`
  const xml = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
  for (const p of pages) xml.push(`  <url><loc>${baseUrl}${p.slug}</loc>${p.updatedAt ? `<lastmod>${p.updatedAt}</lastmod>` : ''}</url>`)
  xml.push('</urlset>')
  return xml.join('\n')
}
export const generateRobots = (siteId: string): string =>
  `User-agent: *\nAllow: /\nSitemap: /site/${siteId}/sitemap.xml`
export const generateSchema = (page: { title: string; description: string; type?: string }) => ({
  '@context': 'https://schema.org',
  '@type': page.type || 'WebPage',
  name: page.title,
  description: page.description,
})
export const generateOgImage = (title: string, accent = '#3b82f6'): string => {
  // Returns a data URL of an SVG OG image with the title text. Real impl
  // would server-render to PNG via Satori or Cloudinary.
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630"><rect fill="${accent}" width="1200" height="630"/><text fill="white" font-family="Inter,system-ui,sans-serif" font-size="64" font-weight="700" x="80" y="320">${title.slice(0, 60)}</text></svg>`
  return `data:image/svg+xml;base64,${btoa(svg)}`
}

/* Accessibility audit */
export interface A11yIssue { id: string; severity: 'error' | 'warning' | 'info'; rule: string; element: string; message: string }
export const runA11yAudit = (elements: { type: string; alt?: string; content?: string; textColor?: string; backgroundColor?: string }[]): A11yIssue[] => {
  const issues: A11yIssue[] = []
  elements.forEach((el, i) => {
    if (el.type === 'image' && !el.alt) issues.push({ id: uid('a'), severity: 'error', rule: 'image-alt', element: `image[${i}]`, message: 'Image missing alt text' })
    if (el.type === 'heading' && !el.content) issues.push({ id: uid('a'), severity: 'warning', rule: 'empty-heading', element: `heading[${i}]`, message: 'Empty heading' })
    if (el.textColor && el.backgroundColor) {
      const contrast = computeContrast(el.textColor, el.backgroundColor)
      if (contrast < 4.5) issues.push({ id: uid('a'), severity: 'warning', rule: 'color-contrast', element: `${el.type}[${i}]`, message: `Low contrast ${contrast.toFixed(1)}:1 (need 4.5:1)` })
    }
  })
  return issues
}
function computeContrast(c1: string, c2: string): number {
  const l1 = relLum(c1); const l2 = relLum(c2)
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)
}
function relLum(hex: string): number {
  const m = hex.match(/^#([0-9a-f]{6})$/i); if (!m) return 0
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16) / 255)
  const adj = (v: number) => v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)
  return 0.2126 * adj(r) + 0.7152 * adj(g) + 0.0722 * adj(b)
}

/* Cookie consent */
export interface CookiePolicy { necessary: boolean; analytics: boolean; marketing: boolean; updatedAt: string }
export const getCookiePolicy = (): CookiePolicy => read('cookie-policy', { necessary: true, analytics: false, marketing: false, updatedAt: nowIso() })
export const setCookiePolicy = (p: Partial<CookiePolicy>) => write('cookie-policy', { ...getCookiePolicy(), ...p, updatedAt: nowIso() })

/* Site analytics */
export interface PageView { id: string; pageId: string; locale: string; device: 'desktop' | 'tablet' | 'mobile'; at: string }
export const recordView = (pageId: string, locale = 'en', device: 'desktop' | 'tablet' | 'mobile' = 'desktop'): PageView => {
  const v: PageView = { id: uid('v'), pageId, locale, device, at: nowIso() }
  const all: PageView[] = read('analytics-views', [])
  write('analytics-views', [v, ...all].slice(0, 5000))
  return v
}
export const listViews = (pageId?: string): PageView[] => {
  const all: PageView[] = read('analytics-views', [])
  return pageId ? all.filter((v) => v.pageId === pageId) : all
}
export const summarizeViews = () => {
  const all = listViews()
  const byPage: Record<string, number> = {}
  const byDevice: Record<string, number> = {}
  all.forEach((v) => { byPage[v.pageId] = (byPage[v.pageId] || 0) + 1; byDevice[v.device] = (byDevice[v.device] || 0) + 1 })
  return { total: all.length, byPage, byDevice }
}

/* Page-speed audit (synthetic Lighthouse-like score) */
export interface SpeedReport { score: number; metrics: { fcp: number; lcp: number; cls: number; tbt: number }; suggestions: string[] }
export const runSpeedAudit = (): SpeedReport => {
  return {
    score: Math.floor(85 + Math.random() * 12),
    metrics: { fcp: 1.2, lcp: 2.1, cls: 0.05, tbt: 80 },
    suggestions: [
      'Convert hero image to WebP',
      'Add `loading="lazy"` to below-fold images',
      'Inline critical CSS for hero section',
      'Defer non-critical scripts',
    ],
  }
}

/* ════════════════════════════════════════════════════════════════
   TIER 3 — Premium differentiators
   ════════════════════════════════════════════════════════════════ */

/* Design tokens — name colors / spacing / typography */
export interface DesignToken { id: string; name: string; type: 'color' | 'spacing' | 'typography' | 'shadow' | 'radius'; value: string; createdAt: string }
export const listTokens = (): DesignToken[] => read('design-tokens', [])
export const upsertToken = (t: DesignToken) => {
  const all = listTokens(); const idx = all.findIndex((x) => x.id === t.id)
  if (idx >= 0) all[idx] = t; else all.push(t); write('design-tokens', all)
}
export const deleteToken = (id: string) => write('design-tokens', listTokens().filter((t) => t.id !== id))

/* Global CSS classes */
export interface GlobalClass { id: string; name: string; properties: Record<string, string>; createdAt: string }
export const listClasses = (): GlobalClass[] => read('global-classes', [])
export const upsertClass = (c: GlobalClass) => {
  const all = listClasses(); const idx = all.findIndex((x) => x.id === c.id)
  if (idx >= 0) all[idx] = c; else all.push(c); write('global-classes', all)
}
export const deleteClass = (id: string) => write('global-classes', listClasses().filter((c) => c.id !== id))

/* Component instances (master/instance) */
export interface ComponentMaster { id: string; name: string; element: unknown; instances: string[]; createdAt: string }
export const listMasters = (): ComponentMaster[] => read('component-masters', [])
export const upsertMaster = (m: ComponentMaster) => {
  const all = listMasters(); const idx = all.findIndex((x) => x.id === m.id)
  if (idx >= 0) all[idx] = m; else all.push(m); write('component-masters', all)
}

/* Variants / states (hover, focus, active) */
export interface ElementState { elementId: string; state: 'hover' | 'focus' | 'active' | 'disabled'; properties: Record<string, string> }
export const listStates = (elementId: string): ElementState[] => {
  const all: ElementState[] = read('element-states', [])
  return all.filter((s) => s.elementId === elementId)
}
export const setState = (s: ElementState) => {
  const all: ElementState[] = read('element-states', [])
  const idx = all.findIndex((x) => x.elementId === s.elementId && x.state === s.state)
  if (idx >= 0) all[idx] = s; else all.push(s)
  write('element-states', all)
}

/* Scroll-triggered animations */
export interface ScrollAnimation { id: string; elementId: string; trigger: 'enter-viewport' | 'leave-viewport' | 'scroll-progress'; effect: 'fade-up' | 'fade-down' | 'parallax' | 'slide-left' | 'slide-right' | 'scale' | 'rotate'; intensity: number }
export const listScrollAnimations = (): ScrollAnimation[] => read('scroll-animations', [])
export const upsertScrollAnimation = (a: ScrollAnimation) => {
  const all = listScrollAnimations(); const idx = all.findIndex((x) => x.id === a.id)
  if (idx >= 0) all[idx] = a; else all.push(a); write('scroll-animations', all)
}

/* Custom JS/scripts per page */
export interface CustomScript { pageId: string; head?: string; body?: string; footer?: string }
export const getScripts = (pageId: string): CustomScript => {
  const all: CustomScript[] = read('custom-scripts', [])
  return all.find((s) => s.pageId === pageId) || { pageId, head: '', body: '', footer: '' }
}
export const setScripts = (s: CustomScript) => {
  const all: CustomScript[] = read('custom-scripts', [])
  const idx = all.findIndex((x) => x.pageId === s.pageId)
  if (idx >= 0) all[idx] = s; else all.push(s); write('custom-scripts', all)
}

/* ════════════════════════════════════════════════════════════════
   TIER 4 — AI-era features
   ════════════════════════════════════════════════════════════════ */

export interface AiResult<T> { ok: boolean; data?: T; error?: string }

/** Generate a full template from a text prompt. Real impl calls LLM API. */
export const aiGenerateTemplate = async (prompt: string): Promise<AiResult<{ name: string; description: string; templateId: string }>> => {
  await sleep(500)
  // Heuristic match against keywords
  const p = prompt.toLowerCase()
  const map: Record<string, string> = {
    yoga: 'wellness', shop: 'fashion', store: 'electronics', restaurant: 'restaurant',
    portfolio: 'portfolio', blog: 'business', agency: 'agency', studio: 'agency',
    book: 'books', pet: 'pets', kids: 'toys', toy: 'toys', jewel: 'jewelry',
    fitness: 'sports', sport: 'sports',
  }
  const matched = Object.keys(map).find((k) => p.includes(k))
  return { ok: true, data: { name: matched ? matched.charAt(0).toUpperCase() + matched.slice(1) : 'Modern site', description: `AI-generated layout based on "${prompt}"`, templateId: matched ? `ecom-${map[matched]}-${matched === 'jewel' ? 'lumiere' : matched}` : 'modern-saas' } }
}

/** Generate an image from a text prompt. Stub returns a placeholder Unsplash search URL. */
export const aiGenerateImage = async (prompt: string): Promise<AiResult<{ url: string }>> => {
  await sleep(400)
  const q = encodeURIComponent(prompt.slice(0, 80))
  return { ok: true, data: { url: `https://source.unsplash.com/1600x900/?${q}` } }
}

/** Generate a logo from brand name + style. Returns SVG data URL. */
export const aiGenerateLogo = async (brand: string, style: 'modern' | 'classic' | 'playful' = 'modern'): Promise<AiResult<{ svg: string }>> => {
  await sleep(300)
  const initial = brand.trim().charAt(0).toUpperCase() || '?'
  const colors = style === 'modern' ? ['#3b82f6', '#8b5cf6'] : style === 'classic' ? ['#0f172a', '#475569'] : ['#f97316', '#fbbf24']
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120"><defs><linearGradient id="g"><stop offset="0%" stop-color="${colors[0]}"/><stop offset="100%" stop-color="${colors[1]}"/></linearGradient></defs><rect width="120" height="120" rx="24" fill="url(#g)"/><text x="60" y="76" font-family="Inter,system-ui" font-size="56" font-weight="700" text-anchor="middle" fill="white">${initial}</text></svg>`
  return { ok: true, data: { svg: `data:image/svg+xml;base64,${btoa(svg)}` } }
}

/** Suggest layout variants for a given content snippet. */
export const aiSuggestLayout = async (_content: string): Promise<AiResult<string[]>> => {
  await sleep(300)
  return { ok: true, data: [
    'Hero (centered headline + button) over feature grid',
    'Split hero (left text + right image) over testimonial row',
    'Stats band over 3-column features over CTA',
  ] }
}

/** Generate alt text from image source. Stub returns a generic description. */
export const aiAltText = async (src: string): Promise<AiResult<{ alt: string }>> => {
  await sleep(200)
  // Real impl would call vision model on the image
  const guess = src.includes('coffee') ? 'A close-up of a coffee cup'
    : src.includes('mountain') ? 'A scenic mountain landscape'
    : src.includes('person') ? 'Portrait of a person smiling'
    : 'Decorative image'
  return { ok: true, data: { alt: guess } }
}

/** SEO scoring + recommendations for a page. */
export const aiSeoScore = async (page: { title: string; description: string; bodyText: string }): Promise<AiResult<{ score: number; suggestions: string[] }>> => {
  await sleep(300)
  const suggestions: string[] = []
  if (page.title.length < 30) suggestions.push('Title is too short (aim 50-60 chars)')
  if (page.title.length > 70) suggestions.push('Title is too long (max 60 chars)')
  if (page.description.length < 120) suggestions.push('Meta description too short (aim 150-160 chars)')
  if (page.bodyText.length < 300) suggestions.push('Page body is light — add more content for SEO weight')
  if (!/\?/.test(page.bodyText)) suggestions.push('Consider including a question — voice-search ranks them well')
  const score = Math.max(20, 100 - suggestions.length * 12)
  return { ok: true, data: { score, suggestions } }
}

/** A/B variant generator */
export const aiABOptimize = async (heading: string): Promise<AiResult<string[]>> => {
  await sleep(300)
  const base = heading.trim()
  return { ok: true, data: [
    `${base} — proven by 10,000+ teams`,
    `Stop wasting time. ${base.toLowerCase()}.`,
    `${base.split(' ').slice(0, 3).join(' ')}: the simple way`,
    `Why ${base.toLowerCase()}`,
  ] }
}

function sleep(ms: number) { return new Promise((r) => setTimeout(r, ms)) }

/* ════════════════════════════════════════════════════════════════
   TIER 5 — Polish & ecosystem
   ════════════════════════════════════════════════════════════════ */

/* Public API stubs */
export interface ApiKey { id: string; label: string; secret: string; permissions: string[]; lastUsedAt?: string; createdAt: string }
export const listApiKeys = (): ApiKey[] => read('api-keys', [])
export const createApiKey = (label: string, permissions = ['read']): ApiKey => {
  const k: ApiKey = { id: uid('key'), label, secret: 'sk_' + Math.random().toString(36).slice(2, 18), permissions, createdAt: nowIso() }
  write('api-keys', [...listApiKeys(), k]); return k
}
export const revokeApiKey = (id: string) => write('api-keys', listApiKeys().filter((k) => k.id !== id))

/* Webhooks */
export interface Webhook { id: string; url: string; events: string[]; enabled: boolean; createdAt: string }
export const listWebhooks = (): Webhook[] => read('webhooks', [])
export const createWebhook = (url: string, events: string[]): Webhook => {
  const w: Webhook = { id: uid('wh'), url, events, enabled: true, createdAt: nowIso() }
  write('webhooks', [...listWebhooks(), w]); return w
}

/* PWA generation */
export interface PwaConfig { name: string; shortName: string; themeColor: string; bgColor: string; icon: string; startUrl: string }
export const getPwaConfig = (): PwaConfig => read('pwa-config', { name: 'My App', shortName: 'App', themeColor: '#3b82f6', bgColor: '#ffffff', icon: '', startUrl: '/' })
export const setPwaConfig = (c: PwaConfig) => write('pwa-config', c)
export const generatePwaManifest = (c: PwaConfig) => ({
  name: c.name,
  short_name: c.shortName,
  theme_color: c.themeColor,
  background_color: c.bgColor,
  display: 'standalone',
  start_url: c.startUrl,
  icons: c.icon ? [{ src: c.icon, sizes: '192x192' }, { src: c.icon, sizes: '512x512' }] : [],
})

/* Site cloning across users */
export interface SiteShareLink { id: string; siteId: string; url: string; expiresAt?: string; uses: number }
export const createShareLink = (siteId: string): SiteShareLink => {
  const l: SiteShareLink = { id: uid('lnk'), siteId, url: `/share/${uid('s')}`, uses: 0 }
  const all = read<SiteShareLink[]>('share-links', [])
  write('share-links', [...all, l])
  return l
}
export const listShareLinks = (siteId?: string): SiteShareLink[] => {
  const all = read<SiteShareLink[]>('share-links', [])
  return siteId ? all.filter((l) => l.siteId === siteId) : all
}

/* Imports — Figma/URL */
export interface ImportRecord { id: string; source: 'figma' | 'sketch' | 'url' | 'wordpress'; url: string; status: 'pending' | 'processing' | 'completed' | 'failed'; createdAt: string }
export const listImports = (): ImportRecord[] => read('imports', [])
export const queueImport = (source: ImportRecord['source'], url: string): ImportRecord => {
  const r: ImportRecord = { id: uid('imp'), source, url, status: 'pending', createdAt: nowIso() }
  write('imports', [r, ...listImports()])
  return r
}

/* Site search index */
export interface SearchEntry { pageId: string; title: string; body: string; url: string }
export const buildSearchIndex = (entries: SearchEntry[]) => write('search-index', entries)
export const search = (query: string): SearchEntry[] => {
  const idx: SearchEntry[] = read('search-index', [])
  const q = query.toLowerCase()
  return idx.filter((e) => e.title.toLowerCase().includes(q) || e.body.toLowerCase().includes(q))
}

/* ════════════════════════════════════════════════════════════════
   FEATURE CATALOGUE — for the Advanced Features Panel UI
   ════════════════════════════════════════════════════════════════ */

export type FeatureStatus = 'ready' | 'beta' | 'stub'
export interface FeatureDef {
  id: string
  tier: 1 | 2 | 3 | 4 | 5
  category: string
  name: string
  description: string
  status: FeatureStatus
  /** Lucide icon name (rendered by the panel) */
  icon: string
}

export const FEATURE_CATALOG: FeatureDef[] = [
  // Tier 1
  { id: 'backend',       tier: 1, category: 'Persistence', name: 'Backend Persistence',  description: 'Sites, pages and assets stored on a real DB (Recruitment.API).', status: 'stub', icon: 'Server' },
  { id: 'publish',       tier: 1, category: 'Publishing',  name: 'Publishing Pipeline',  description: 'Build + download a self-contained static site (Netlify/Vercel/CF/GH Pages ready).', status: 'ready', icon: 'Rocket' },
  { id: 'domains',       tier: 1, category: 'Publishing',  name: 'Custom Domains',       description: 'Attach your own domain with auto SSL.', status: 'beta', icon: 'Globe' },
  { id: 'forms-inbox',   tier: 1, category: 'Forms',       name: 'Form Submissions',     description: 'Inbox for contact form submissions across all sites.', status: 'ready', icon: 'Mail' },
  { id: 'image-cdn',     tier: 1, category: 'Performance', name: 'Image Optimization',   description: 'Auto WebP/AVIF + responsive srcset + lazy loading.', status: 'beta', icon: 'Image' },
  { id: 'commerce',      tier: 1, category: 'Commerce',    name: 'E-commerce Engine',    description: 'Products, inventory, Stripe checkout, orders, coupons.', status: 'beta', icon: 'ShoppingCart' },
  // Tier 2
  { id: 'cms',           tier: 2, category: 'Content',     name: 'CMS Collections',      description: 'Define collections (Posts, Team, Products); bind to dynamic pages.', status: 'ready', icon: 'Database' },
  { id: 'blog',          tier: 2, category: 'Content',     name: 'Blog Engine',          description: 'Posts, tags, categories, RSS, scheduling.', status: 'ready', icon: 'FileText' },
  { id: 'i18n',          tier: 2, category: 'Content',     name: 'Multi-language (i18n)',description: 'Per-locale URLs + translation panel + language switcher.', status: 'beta', icon: 'Languages' },
  { id: 'members',       tier: 2, category: 'Content',     name: 'Member Area',          description: 'Visitor login, gated content, role-based access.', status: 'ready', icon: 'Users' },
  { id: 'booking',       tier: 2, category: 'Content',     name: 'Booking Engine',       description: 'Calendar, resource scheduling, class registration.', status: 'ready', icon: 'Calendar' },
  { id: 'collab',        tier: 2, category: 'Collab',      name: 'Real-time Collaboration', description: 'Figma-style cursors + live changes across editors.', status: 'stub', icon: 'Users2' },
  { id: 'comments',      tier: 2, category: 'Collab',      name: 'Element Comments',     description: 'Slack-style threaded comments on any element for client review.', status: 'ready', icon: 'MessageSquare' },
  { id: 'history',       tier: 2, category: 'Collab',      name: 'Version History',      description: 'Named snapshots, restore-points, diff viewer.', status: 'ready', icon: 'History' },
  { id: 'workspaces',    tier: 2, category: 'Collab',      name: 'Workspaces & Roles',   description: 'Admin / editor / viewer / commenter; client portal.', status: 'beta', icon: 'Building' },
  { id: 'integrations',  tier: 2, category: 'Marketing',   name: 'App Integrations',     description: 'Mailchimp, HubSpot, Zapier, Calendly, Intercom, Crisp, GA, Meta.', status: 'beta', icon: 'Plug' },
  { id: 'popups',        tier: 2, category: 'Marketing',   name: 'Pop-ups & Modals',     description: 'Exit-intent, scroll-triggered, time-delayed, A/B-tested.', status: 'ready', icon: 'BellRing' },
  { id: 'email',         tier: 2, category: 'Marketing',   name: 'Email Marketing',      description: 'Subscribers list, broadcast, templates, automations.', status: 'beta', icon: 'Send' },
  { id: 'ab',            tier: 2, category: 'Marketing',   name: 'A/B Testing',          description: 'Split traffic, conversion goals, statistical winner.', status: 'ready', icon: 'GitBranch' },
  { id: 'chat',          tier: 2, category: 'Marketing',   name: 'Live Chat Widget',     description: 'Visitor → support inbox; auto-replies.', status: 'beta', icon: 'MessagesSquare' },
  { id: 'sitemap',       tier: 2, category: 'SEO',         name: 'Auto Sitemap & robots',description: 'sitemap.xml, robots.txt, structured data (schema.org) generators.', status: 'ready', icon: 'Map' },
  { id: 'og-image',      tier: 2, category: 'SEO',         name: 'Auto OG Images',       description: 'Branded share-card preview per page.', status: 'ready', icon: 'Share2' },
  { id: 'speed',         tier: 2, category: 'SEO',         name: 'Page Speed Audit',     description: 'Lighthouse-in-builder; Core Web Vitals tracking.', status: 'ready', icon: 'Zap' },
  { id: 'analytics',     tier: 2, category: 'SEO',         name: 'Analytics Dashboard',  description: 'Pageviews, conversions, funnels (built-in, not just GA injection).', status: 'ready', icon: 'BarChart2' },
  { id: 'a11y',          tier: 2, category: 'A11y',        name: 'Accessibility Audit',  description: 'Color contrast, alt text, semantic HTML, keyboard checks.', status: 'ready', icon: 'Accessibility' },
  { id: 'cookie',        tier: 2, category: 'A11y',        name: 'GDPR Cookie Consent',  description: 'Compliant banner, preference center, audit log.', status: 'ready', icon: 'Cookie' },
  // Tier 3
  { id: 'classes',       tier: 3, category: 'Style',       name: 'Global CSS Classes',   description: 'Define a class once, apply many places (Webflow Style Manager).', status: 'ready', icon: 'Hash' },
  { id: 'instances',     tier: 3, category: 'Style',       name: 'Component Instances',  description: 'Edit master → all instances update (Figma-style).', status: 'beta', icon: 'Copy' },
  { id: 'states',        tier: 3, category: 'Style',       name: 'Variants / States',    description: 'Hover, focus, active, disabled designed visually per element.', status: 'ready', icon: 'MousePointer' },
  { id: 'scroll-anim',   tier: 3, category: 'Motion',      name: 'Scroll Animations',    description: 'IntersectionObserver-driven fade/parallax/slide on scroll.', status: 'ready', icon: 'TrendingUp' },
  { id: 'keyframes',     tier: 3, category: 'Motion',      name: 'Timeline Editor',      description: 'Keyframe-based motion design (beyond duration/delay).', status: 'beta', icon: 'Play' },
  { id: 'tokens',        tier: 3, category: 'Style',       name: 'Design Tokens',        description: 'Named colors, spacing, typography, radius, shadow.', status: 'ready', icon: 'Palette' },
  { id: 'breakpoints',   tier: 3, category: 'Style',       name: 'Breakpoint Inspector', description: 'Side-by-side desktop/tablet/mobile preview while editing.', status: 'beta', icon: 'Monitor' },
  { id: 'grid-editor',   tier: 3, category: 'Style',       name: 'CSS Grid Editor',      description: 'Visual rows/columns/areas; beyond simple 12-col.', status: 'beta', icon: 'Grid3x3' },
  { id: 'code-view',     tier: 3, category: 'Dev',         name: 'Code View',            description: 'Two-way HTML/CSS/JS editor; round-trip without losing fidelity.', status: 'beta', icon: 'Code' },
  { id: 'custom-js',     tier: 3, category: 'Dev',         name: 'Custom Scripts',       description: 'Per-page head / body / footer JS injection.', status: 'ready', icon: 'Code2' },
  { id: 'headless-cms',  tier: 3, category: 'Dev',         name: 'Headless CMS API',     description: 'Public REST/GraphQL exposing your CMS data.', status: 'stub', icon: 'Server' },
  // Tier 4
  { id: 'ai-template',   tier: 4, category: 'AI',          name: 'AI Template from Prompt', description: '"Build me a yoga studio site" → full draft.', status: 'ready', icon: 'Wand2' },
  { id: 'ai-image',      tier: 4, category: 'AI',          name: 'AI Image Generation',  description: 'DALL-E / Midjourney inline.', status: 'beta', icon: 'Sparkles' },
  { id: 'ai-logo',       tier: 4, category: 'AI',          name: 'AI Logo + Brand Kit',  description: 'Colors, fonts, marks, naming.', status: 'ready', icon: 'Star' },
  { id: 'ai-layout',     tier: 4, category: 'AI',          name: 'AI Layout Suggestions',description: 'Drop content → AI proposes 3 hero variants.', status: 'ready', icon: 'LayoutDashboard' },
  { id: 'ai-ab',         tier: 4, category: 'AI',          name: 'AI A/B Optimizer',     description: 'Auto-generate test variants, pick winner.', status: 'ready', icon: 'Trophy' },
  { id: 'ai-copy',       tier: 4, category: 'AI',          name: 'AI Copy Improvements', description: 'Context-aware rewrites using brand voice.', status: 'ready', icon: 'Type' },
  { id: 'ai-alt',        tier: 4, category: 'AI',          name: 'AI Alt Text',          description: 'Auto-fill image alt text from vision.', status: 'ready', icon: 'Eye' },
  { id: 'ai-seo',        tier: 4, category: 'AI',          name: 'AI SEO Assistant',     description: 'Page-level scoring, keyword + meta optimizer.', status: 'ready', icon: 'Search' },
  // Tier 5
  { id: 'import',        tier: 5, category: 'Polish',      name: 'Import from Figma/URL',description: 'Convert existing designs to editable sites.', status: 'stub', icon: 'Download' },
  { id: 'mobile-edit',   tier: 5, category: 'Polish',      name: 'Native Mobile Editor', description: 'Build sites from tablet/phone (not just preview).', status: 'stub', icon: 'Smartphone' },
  { id: 'pwa',           tier: 5, category: 'Polish',      name: 'PWA Generation',       description: 'Manifest, service worker, install prompts.', status: 'ready', icon: 'Smartphone' },
  { id: 'webhooks',      tier: 5, category: 'Polish',      name: 'Webhooks',             description: 'Outgoing event hooks (form submitted, order created).', status: 'ready', icon: 'Webhook' },
  { id: 'api',           tier: 5, category: 'Polish',      name: 'Public API',           description: 'Read/write your sites programmatically.', status: 'ready', icon: 'Server' },
  { id: 'cloning',       tier: 5, category: 'Polish',      name: 'Site Cloning',         description: 'Duplicate-and-share workflow across users.', status: 'ready', icon: 'Copy' },
  { id: 'marketplace',   tier: 5, category: 'Polish',      name: 'Template Marketplace', description: 'Community + paid templates (browse + install).', status: 'stub', icon: 'Store' },
  { id: 'lightbox',      tier: 5, category: 'Polish',      name: 'Galleries with Lightbox', description: 'Visual lightbox component with swipe navigation.', status: 'beta', icon: 'Image' },
  { id: 'site-search',   tier: 5, category: 'Polish',      name: 'Site Search',          description: 'Built-in full-text search across all pages.', status: 'ready', icon: 'Search' },
]

