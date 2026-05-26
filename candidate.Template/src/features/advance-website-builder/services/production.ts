/**
 * Production-grade services — real implementations (not stubs) for the
 * advanced builder. Configurable via env vars or runtime overrides so the
 * same code runs against localStorage in dev and a real backend in prod.
 *
 *   Env vars (Vite):
 *     VITE_API_URL          — base URL of your Recruitment.API or any
 *                             REST endpoint that implements the contract
 *     VITE_FORM_WEBHOOK_URL — fallback webhook URL for form submissions
 *     VITE_LLM_URL          — LLM gateway (OpenAI/Anthropic-compatible)
 *     VITE_LLM_KEY          — API key for the LLM gateway
 *
 *   Runtime overrides (set on `window` for one-off testing):
 *     window.__TRACKET_API__
 *     window.__TRACKET_LLM__
 */

declare global {
  interface Window {
    __TRACKET_API__?: string
    __TRACKET_LLM__?: { url: string; key?: string }
    __TRACKET_FORM_WEBHOOK__?: string
  }
}

const env = (import.meta as any).env || {}
const cfg = {
  api:        () => (typeof window !== 'undefined' && window.__TRACKET_API__) || env.VITE_API_URL || '',
  llmUrl:     () => (typeof window !== 'undefined' && window.__TRACKET_LLM__?.url) || env.VITE_LLM_URL || '',
  llmKey:     () => (typeof window !== 'undefined' && window.__TRACKET_LLM__?.key) || env.VITE_LLM_KEY || '',
  formHook:   () => (typeof window !== 'undefined' && window.__TRACKET_FORM_WEBHOOK__) || env.VITE_FORM_WEBHOOK_URL || '',
}

/* ── HTML sanitization (DOMParser-based — no external dep) ─────── */

const SAFE_TAGS = new Set([
  'a','abbr','b','blockquote','br','code','div','em','figure','figcaption','h1','h2','h3','h4','h5','h6',
  'hr','i','img','li','mark','ol','p','pre','section','small','span','strong','sub','sup','table','tbody',
  'td','tfoot','th','thead','tr','u','ul',
])
const SAFE_ATTRS = new Set(['href', 'src', 'alt', 'title', 'class', 'id', 'colspan', 'rowspan', 'target', 'rel'])
const URL_ATTRS = new Set(['href', 'src'])

/**
 * Sanitize untrusted HTML by parsing with DOMParser and stripping any
 * tag/attribute not in the allowlist. Used to render the `html` element
 * type safely. Replaces a need for DOMPurify dependency.
 */
export function sanitizeHtml(input: string): string {
  if (!input || typeof input !== 'string') return ''
  const doc = new DOMParser().parseFromString(`<div>${input}</div>`, 'text/html')
  const root = doc.body.firstElementChild
  if (!root) return ''
  scrub(root)
  return root.innerHTML
}

function scrub(node: Element) {
  const children = Array.from(node.children)
  for (const child of children) {
    const tag = child.tagName.toLowerCase()
    if (!SAFE_TAGS.has(tag)) {
      child.remove()
      continue
    }
    // Strip unsafe attributes
    for (const attr of Array.from(child.attributes)) {
      const name = attr.name.toLowerCase()
      if (!SAFE_ATTRS.has(name) || name.startsWith('on')) {
        child.removeAttribute(attr.name)
      } else if (URL_ATTRS.has(name)) {
        const v = (attr.value || '').trim().toLowerCase()
        if (v.startsWith('javascript:') || v.startsWith('data:text/html')) {
          child.removeAttribute(attr.name)
        }
      }
    }
    scrub(child)
  }
}

/* ── Password hashing — Web Crypto PBKDF2 ───────────────────────── */

/**
 * Hash a password using PBKDF2-SHA-256 with 100,000 iterations + a
 * random 16-byte salt. Output is a base64 string of `salt|hash`.
 *
 * NOTE: Server-side bcrypt/argon2 is still preferred. This is a real
 * cryptographic hash — orders of magnitude better than `btoa()` — but
 * client-side hashing has limits (anyone can read the salted hash from
 * localStorage). Use only for prototypes / single-user / B2B-licensed
 * deployments. Real multi-tenant SaaS needs server-side hashing.
 */
export async function hashPassword(password: string): Promise<string> {
  const enc = new TextEncoder()
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const keyMat = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' },
    keyMat, 256,
  )
  const out = new Uint8Array(salt.length + bits.byteLength)
  out.set(salt, 0); out.set(new Uint8Array(bits), salt.length)
  return btoa(String.fromCharCode(...out))
}

export async function verifyPassword(password: string, encoded: string): Promise<boolean> {
  try {
    const decoded = Uint8Array.from(atob(encoded), (c) => c.charCodeAt(0))
    const salt = decoded.slice(0, 16)
    const expected = decoded.slice(16)
    const keyMat = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits'])
    const bits = await crypto.subtle.deriveBits(
      { name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' },
      keyMat, 256,
    )
    const actual = new Uint8Array(bits)
    if (actual.length !== expected.length) return false
    let diff = 0
    for (let i = 0; i < actual.length; i++) diff |= actual[i] ^ expected[i]
    return diff === 0
  } catch { return false }
}

/* ── Real form submission webhook firing ────────────────────────── */

export interface WebhookSubmitOptions {
  /** Override the global webhook URL for this submission */
  url?: string
  /** Extra headers (e.g. auth) */
  headers?: Record<string, string>
}

/**
 * POST a form submission to a configured webhook. Returns ok=true if the
 * webhook accepted (2xx). Falls back to localStorage if no URL is configured.
 */
export async function submitFormToWebhook(
  siteId: string,
  formId: string,
  data: Record<string, unknown>,
  opts: WebhookSubmitOptions = {},
): Promise<{ ok: boolean; status?: number; error?: string }> {
  const url = opts.url || cfg.formHook()
  if (!url) {
    // Fallback: persist locally via the existing inbox
    try {
      const all = JSON.parse(localStorage.getItem('tracket-advance-form-submissions') || '[]')
      all.unshift({ id: 'fs' + Date.now(), formId, siteId, data, createdAt: new Date().toISOString() })
      localStorage.setItem('tracket-advance-form-submissions', JSON.stringify(all))
      return { ok: true, status: 200 }
    } catch {
      return { ok: false, error: 'No webhook configured and localStorage failed' }
    }
  }
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...opts.headers },
      body: JSON.stringify({ siteId, formId, data, ts: Date.now() }),
    })
    return { ok: res.ok, status: res.status }
  } catch (e) {
    return { ok: false, error: (e as Error).message }
  }
}

/* ── Real AI gateway — OpenAI/Anthropic-compatible ──────────────── */

export interface AiCompletionArgs {
  prompt: string
  system?: string
  /** Max output tokens. Default 256. */
  maxTokens?: number
  /** Temperature 0..1. Default 0.7. */
  temperature?: number
}

/**
 * Real LLM completion via the configured gateway. Defaults to OpenAI's
 * /v1/chat/completions shape, which Anthropic Messages API can also be
 * proxied to. Returns the assistant message text or throws on error.
 *
 * If no gateway is configured, throws an "AI gateway not configured" error
 * — callers should fall back to the local heuristic stubs in ai.ts.
 */
export async function aiComplete(args: AiCompletionArgs): Promise<string> {
  const url = cfg.llmUrl()
  const key = cfg.llmKey()
  if (!url) throw new Error('AI gateway not configured. Set VITE_LLM_URL or window.__TRACKET_LLM__.')
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(key ? { Authorization: `Bearer ${key}` } : {}),
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [
        ...(args.system ? [{ role: 'system', content: args.system }] : []),
        { role: 'user', content: args.prompt },
      ],
      max_tokens: args.maxTokens ?? 256,
      temperature: args.temperature ?? 0.7,
    }),
  })
  if (!res.ok) throw new Error(`AI gateway returned ${res.status}`)
  const json = await res.json()
  // OpenAI / many providers shape: choices[0].message.content
  return json.choices?.[0]?.message?.content || json.content?.[0]?.text || ''
}

/** True when the AI gateway is configured (for showing a "real AI" badge). */
export const isAiConfigured = () => !!cfg.llmUrl()

/* ── Real A/B testing — sessionStorage variant assignment ───────── */

export type ABVariant = 'a' | 'b'

/**
 * Assign a stable A/B variant for the current visitor session.
 * Same testId → same variant for the lifetime of the session.
 */
export function getABVariant(testId: string): ABVariant {
  const key = `ab-${testId}`
  let v = sessionStorage.getItem(key) as ABVariant | null
  if (v === 'a' || v === 'b') return v
  v = Math.random() < 0.5 ? 'a' : 'b'
  sessionStorage.setItem(key, v)
  // Record the visit
  const k = `tracket-advance-ab-${testId}`
  const stats = JSON.parse(localStorage.getItem(k) || '{"a":{"v":0,"c":0},"b":{"v":0,"c":0}}')
  stats[v].v += 1
  localStorage.setItem(k, JSON.stringify(stats))
  return v
}

/**
 * Record a conversion for the current visitor's variant.
 * Two-proportion z-test gives statistical significance.
 */
export function recordABConversion(testId: string): void {
  const v = sessionStorage.getItem(`ab-${testId}`) as ABVariant | null
  if (!v) return
  const k = `tracket-advance-ab-${testId}`
  const stats = JSON.parse(localStorage.getItem(k) || '{"a":{"v":0,"c":0},"b":{"v":0,"c":0}}')
  stats[v].c += 1
  localStorage.setItem(k, JSON.stringify(stats))
}

export interface ABStats {
  a: { visits: number; conversions: number; rate: number }
  b: { visits: number; conversions: number; rate: number }
  /** Z-score of the difference. |z| > 1.96 ≈ 95% significance, > 2.58 ≈ 99%. */
  zScore: number
  /** "A wins", "B wins", or "Inconclusive" */
  verdict: string
  significant: boolean
}

export function getABStats(testId: string): ABStats {
  const k = `tracket-advance-ab-${testId}`
  const stats = JSON.parse(localStorage.getItem(k) || '{"a":{"v":0,"c":0},"b":{"v":0,"c":0}}')
  const a = { visits: stats.a.v, conversions: stats.a.c, rate: stats.a.v ? stats.a.c / stats.a.v : 0 }
  const b = { visits: stats.b.v, conversions: stats.b.c, rate: stats.b.v ? stats.b.c / stats.b.v : 0 }
  const pa = a.rate, pb = b.rate
  const na = a.visits, nb = b.visits
  // Pooled standard error
  const pPool = (a.conversions + b.conversions) / Math.max(1, na + nb)
  const se = Math.sqrt(pPool * (1 - pPool) * (1 / Math.max(1, na) + 1 / Math.max(1, nb)))
  const z = se ? (pa - pb) / se : 0
  const significant = Math.abs(z) > 1.96
  let verdict = 'Inconclusive'
  if (significant) verdict = pa > pb ? 'A wins' : 'B wins'
  return { a, b, zScore: z, verdict, significant }
}

/* ── Real PWA artifacts (for export) ────────────────────────────── */

export function generateServiceWorker(siteName: string): string {
  return `// Auto-generated service worker for ${siteName}
const CACHE = '${siteName.toLowerCase().replace(/[^a-z0-9]/g, '-')}-v1'
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.add('/')))
  self.skipWaiting()
})
self.addEventListener('activate', (e) => { e.waitUntil(self.clients.claim()) })
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return
  e.respondWith(
    caches.match(e.request).then((hit) => hit || fetch(e.request).then((res) => {
      const copy = res.clone()
      caches.open(CACHE).then((c) => c.put(e.request, copy))
      return res
    }).catch(() => caches.match('/')))
  )
})
`
}

export function generateManifest(opts: { name: string; short_name?: string; theme_color: string; background_color: string; start_url?: string }): string {
  return JSON.stringify({
    name: opts.name,
    short_name: opts.short_name || opts.name.slice(0, 12),
    start_url: opts.start_url || '/',
    display: 'standalone',
    theme_color: opts.theme_color,
    background_color: opts.background_color,
    icons: [],
  }, null, 2)
}

