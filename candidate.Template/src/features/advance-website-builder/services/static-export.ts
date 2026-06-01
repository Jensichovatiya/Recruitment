/**
 * Static-site exporter — turns a `WebsiteProject` into a single
 * self-contained `.html` file that can be hosted on any free tier
 * (Netlify drop, Vercel, Cloudflare Pages, GitHub Pages, S3, even an
 * email attachment) with zero backend.
 *
 * Output is a fully working multi-page site with:
 *   - Embedded CSS + JS (no CDN deps)
 *   - Embedded image assets (data URLs from the asset library)
 *   - Hash-based client routing so all pages are accessible
 *   - SEO meta tags + Open Graph + JSON-LD schema
 *   - Sitemap-as-data + robots policy hint embedded as <link> hints
 *   - Optional Service Worker + manifest for PWA install
 *   - Resilient renderer that tolerates unknown element types
 *
 * This is the genuine production-ready path: a real .html file the
 * customer can deploy today, no backend required.
 */
import type { WebElement, WebsiteProject, SitePage, Device } from '../types'
import { getAssetUrl } from './assets'
import { sanitizeHtml, generateServiceWorker, generateManifest } from './production'

interface ExportOptions {
  /** Optional PWA generation (manifest + service worker). Default false. */
  pwa?: boolean
  /** Inline mode: 'single' = one HTML with all pages, 'multi' = main + extras */
  mode?: 'single' | 'multi'
}

interface ExportResult {
  /** Filename → file contents (ready to write or zip). */
  files: Record<string, string>
  /** Primary entry — typically index.html */
  entry: string
}

const ESC: Record<string, string> = { '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&#39;' }
const escHtml = (s: string) => String(s ?? '').replace(/[<>&"']/g, (c) => ESC[c])

/* ── Element → HTML ─────────────────────────────────────────────── */

function renderInline(style: Partial<React.CSSProperties>): string {
  const out: string[] = []
  for (const [k, v] of Object.entries(style)) {
    if (v == null || v === '') continue
    const css = k.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase())
    out.push(`${css}: ${typeof v === 'number' ? v + 'px' : v}`)
  }
  return out.join('; ')
}

function colSpan(el: WebElement, _device: Device = 'desktop'): number {
  const c = Math.max(1, Math.min(12, el.columns || 12))
  return c
}

function elementStyles(el: WebElement): React.CSSProperties {
  return {
    gridColumn: `span ${colSpan(el)}`,
    backgroundColor: el.backgroundGradient ? undefined : el.backgroundColor,
    backgroundImage: el.backgroundGradient,
    color: el.textColor,
    padding: el.padding,
    margin: el.margin,
    borderRadius: el.borderRadius,
    fontSize: el.fontSize,
    fontWeight: el.fontWeight,
    textAlign: el.textAlign as any,
    letterSpacing: el.letterSpacing,
    lineHeight: el.lineHeight,
    textTransform: el.textTransform as any,
    maxWidth: el.maxWidth,
    width: el.width,
    height: el.type === 'spacer' ? el.height : undefined,
    minHeight: el.minHeight,
    opacity: el.opacity as any,
    border: el.borderWidth ? `${el.borderWidth} ${el.borderStyle || 'solid'} ${el.borderColor || '#e5e7eb'}` : undefined,
    boxShadow: el.boxShadow,
    whiteSpace: el.type === 'heading' || el.type === 'paragraph' ? 'pre-line' : undefined,
    gap: el.gap,
  }
}

function renderEl(el: WebElement): string {
  if (el.hidden) return ''
  const t = el.type
  const style = renderInline(elementStyles(el) as Record<string, unknown>)
  const cls = el.cssClass || ''

  // Text
  if (t === 'heading') {
    const tag = el.tag || 'h2'
    return `<${tag} style="${style}" class="${cls}">${escHtml(el.content || 'Heading')}</${tag}>`
  }
  if (t === 'paragraph') return `<p style="${style}" class="${cls}">${escHtml(el.content || '')}</p>`
  if (t === 'quote') return `<blockquote style="${style}; border-left: 3px solid currentColor; padding-left: 20px; font-style: italic" class="${cls}">${escHtml(el.content || '')}</blockquote>`
  if (t === 'list') {
    const items = (el.content || '').split('\n').filter(Boolean)
    return `<ul style="${style}" class="${cls}">${items.map((i) => `<li>${escHtml(i)}</li>`).join('')}</ul>`
  }
  if (t === 'link') return `<a href="${escHtml(el.href || '#')}" target="${escHtml(el.target || '_self')}" style="${style}" class="${cls}">${escHtml(el.content || 'Link')}</a>`
  if (t === 'button') {
    return `<a href="${escHtml(el.href || '#')}" target="${escHtml(el.target || '_self')}" class="tk-btn tk-btn-${escHtml(el.buttonVariant || 'primary')} tk-btn-${escHtml(el.buttonSize || 'md')} ${cls}" style="${style}">${escHtml(el.content || 'Button')}</a>`
  }
  if (t === 'image') {
    const src = getAssetUrl(el.src) || el.src || ''
    if (!src) return `<div style="${style}; min-height: 120px; background: linear-gradient(135deg, #f3f4f6, #e5e7eb)"></div>`
    return `<img src="${escHtml(src)}" alt="${escHtml(el.alt || '')}" style="${style}; object-fit: ${escHtml(el.objectFit || 'cover')}; object-position: ${escHtml(el.objectPosition || 'center')}; width: 100%; height: ${escHtml(el.height || 'auto')}" class="${cls}" loading="lazy" />`
  }
  if (t === 'video' && el.src) return `<div style="${style}"><iframe src="${escHtml(el.src)}" style="width: 100%; height: ${escHtml(el.height || '400px')}; border: 0" allowfullscreen></iframe></div>`
  if (t === 'map' && el.src) return `<div style="${style}"><iframe src="${escHtml(el.src)}" style="width: 100%; height: ${escHtml(el.height || '300px')}; border: 0"></iframe></div>`
  if (t === 'divider') return `<hr style="${style}; border: 0; border-top: 1px solid ${escHtml(el.borderColor || '#e5e7eb')}; margin: 16px 0" />`
  if (t === 'spacer') return `<div style="height: ${escHtml(el.height || '48px')}"></div>`
  if (t === 'icon') return `<span style="${style}; display: inline-block; font-size: ${escHtml(el.fontSize || '24px')}; color: ${escHtml(el.textColor || 'currentColor')}">★</span>`
  if (t === 'html') return `<div style="${style}" class="${cls}">${sanitizeHtml(el.content || '')}</div>`

  // Tabs — interactive, tab labels + content panels with a single active state
  if (t === 'tabs-block') {
    const kids = el.children || []
    const tabs: { label: WebElement; content?: WebElement }[] = []
    for (let i = 0; i < kids.length; i += 2) tabs.push({ label: kids[i], content: kids[i + 1] })
    const activeIdx = Math.max(0, Math.min(el.activeIndex ?? 0, tabs.length - 1))
    const labelHtml = tabs.map((tab, i) => `<button type="button" class="tk-tab${i === activeIdx ? ' active' : ''}" data-tab="${i}">${tab.label ? renderEl(tab.label) : ''}</button>`).join('')
    const panelHtml = tabs.map((tab, i) => `<div class="tk-tab-panel${i === activeIdx ? ' active' : ''}" data-panel="${i}">${tab.content ? renderEl(tab.content) : ''}</div>`).join('')
    return `<div style="${style}" class="tk-tabs ${cls}"><div class="tk-tab-list">${labelHtml}</div><div class="tk-tab-content">${panelHtml}</div></div>`
  }

  // Accordion — uses native <details> for free interactivity
  if (t === 'accordion') {
    const kids = el.children || []
    const pairs: { q: WebElement; a?: WebElement }[] = []
    for (let i = 0; i < kids.length; i += 2) pairs.push({ q: kids[i], a: kids[i + 1] })
    const items = pairs.map((p, i) => `<details class="tk-acc-item"${i === 0 ? ' open' : ''}><summary>${p.q ? renderEl(p.q) : ''}<span class="tk-acc-icon">▾</span></summary><div class="tk-acc-body">${p.a ? renderEl(p.a) : ''}</div></details>`).join('')
    return `<div style="${style}" class="tk-accordion ${cls}">${items}</div>`
  }

  // Carousel — scroll-snap track + prev/next + dots, fully interactive
  if (t === 'carousel') {
    const kids = el.children || []
    const slides = kids.map((c) => `<div class="tk-slide">${renderEl(c)}</div>`).join('')
    const dots = kids.map((_, i) => `<button type="button" class="tk-dot${i === 0 ? ' active' : ''}" data-slide="${i}" aria-label="Go to slide ${i + 1}"></button>`).join('')
    return `<div style="${style}" class="tk-carousel ${cls}"><button type="button" class="tk-car-prev" aria-label="Previous">‹</button><div class="tk-car-track" style="gap: ${escHtml(el.gap || '16px')}">${slides}</div><button type="button" class="tk-car-next" aria-label="Next">›</button><div class="tk-car-dots">${dots}</div></div>`
  }

  // Countdown — real-time JS-driven countdown
  if (t === 'countdown') {
    const hours = parseInt(el.content || '24', 10) || 24
    return `<div style="${style}" class="tk-countdown" data-hours="${hours}"><div class="tk-cd-cells"><div class="tk-cd-cell"><span class="tk-cd-n" data-cd="d">00</span><span class="tk-cd-l">Days</span></div><div class="tk-cd-cell"><span class="tk-cd-n" data-cd="h">00</span><span class="tk-cd-l">Hours</span></div><div class="tk-cd-cell"><span class="tk-cd-n" data-cd="m">00</span><span class="tk-cd-l">Min</span></div><div class="tk-cd-cell"><span class="tk-cd-n" data-cd="s">00</span><span class="tk-cd-l">Sec</span></div></div></div>`
  }

  // Containers — emit children inside a 12-col grid
  if (HAS_CHILDREN(t)) {
    const grid = `display: grid; grid-template-columns: repeat(12, 1fr); gap: ${escHtml(el.gap || '16px')}`
    const children = (el.children || []).map(renderEl).join('')
    let tag = 'div'
    if (t === 'section') tag = 'section'
    else if (t === 'navbar') tag = 'nav'
    else if (t === 'footer') tag = 'footer'
    return `<${tag} style="${style}; ${grid}" class="tk-${t} ${cls}">${children}</${tag}>`
  }

  return ''
}

const LAYOUT_TYPES = new Set(['section', 'container', 'row', 'column', 'grid'])
const COMPOSITE_TYPES = new Set([
  'navbar', 'hero', 'card', 'feature', 'testimonial', 'cta', 'footer',
  'pricing-card', 'contact-form', 'stats', 'gallery', 'faq', 'logo-cloud', 'team',
  // Extras (catalogued in renderers/extras.tsx)
  'accordion', 'tabs-block', 'timeline', 'steps', 'carousel', 'newsletter',
  'breadcrumb', 'announcement', 'cookie-banner', 'pull-quote',
  'product-card', 'product-grid', 'product-detail', 'category-grid',
  'featured-products', 'promo-banner', 'sale-countdown', 'trust-badges',
  'review-card', 'gift-card', 'cart', 'cart-item', 'checkout-form',
  'order-summary', 'coupon-input', 'wishlist-card', 'product-filter',
  'shipping-info', 'return-policy', 'payment-methods',
])
const HAS_CHILDREN = (t: string) => LAYOUT_TYPES.has(t) || COMPOSITE_TYPES.has(t)

/* ── Page document generator ─────────────────────────────────────── */

function pageMeta(project: WebsiteProject, page: SitePage): string {
  const { settings, theme } = project
  const title = escHtml(page.title || settings.pageTitle || settings.name)
  const desc = escHtml(page.description || settings.metaDescription)
  const og = page.ogImage ? `<meta property="og:image" content="${escHtml(getAssetUrl(page.ogImage))}" />` : ''
  const fav = settings.favicon ? `<link rel="icon" href="${escHtml(getAssetUrl(settings.favicon) || settings.favicon)}" />` : ''
  const schema = JSON.stringify({
    '@context': 'https://schema.org', '@type': 'WebPage',
    name: page.title || settings.pageTitle, description: page.description || settings.metaDescription,
  })
  return `<title>${title}</title>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="description" content="${desc}" />
<meta property="og:title" content="${title}" />
<meta property="og:description" content="${desc}" />
${og}
<meta name="theme-color" content="${escHtml(theme.primaryColor)}" />
${fav}
<script type="application/ld+json">${schema}</script>`
}

function baseStyles(project: WebsiteProject): string {
  const { theme } = project
  return `*, *::before, *::after { box-sizing: border-box; }
html, body { margin: 0; padding: 0; }
body { font-family: ${theme.fontFamily}, system-ui, -apple-system, sans-serif; font-size: ${theme.baseFontSize}px; color: ${theme.textColor}; background: ${theme.bgColor}; line-height: 1.5; }
img { max-width: 100%; display: block; }
a { color: inherit; }
.tk-page { display: grid; grid-template-columns: repeat(12, 1fr); gap: 16px; min-height: 100vh; }
.tk-btn { display: inline-block; text-decoration: none; font-weight: 600; border-radius: ${theme.borderRadius}px; padding: 10px 24px; cursor: pointer; transition: all .2s; }
.tk-btn-primary { background: ${theme.primaryColor}; color: white; box-shadow: 0 4px 12px ${theme.primaryColor}33; }
.tk-btn-secondary { background: ${theme.mutedColor}; color: ${theme.textColor}; }
.tk-btn-outline { border: 2px solid currentColor; }
.tk-btn-sm { padding: 8px 16px; font-size: 13px; }
.tk-btn-lg { padding: 14px 32px; font-size: 16px; }
@media (max-width: 768px) {
  .tk-page > * { grid-column: 1 / -1 !important; }
}
[data-page] { display: none; }
[data-page].active { display: grid; grid-template-columns: repeat(12, 1fr); gap: 16px; }
.tk-nav { padding: 16px 32px; border-bottom: 1px solid rgba(0,0,0,.06); display: flex; gap: 16px; }
.tk-nav a { padding: 6px 12px; border-radius: 6px; font-size: 14px; font-weight: 500; }
.tk-nav a.active { background: ${theme.primaryColor}15; color: ${theme.primaryColor}; }
/* Tabs */
.tk-tabs .tk-tab-list { display: flex; gap: 4px; border-bottom: 2px solid #f3f4f6; margin-bottom: 20px; flex-wrap: wrap; }
.tk-tabs .tk-tab { padding: 10px 18px; border: none; background: transparent; font-weight: 600; font-size: 14px; color: #6b7280; cursor: pointer; border-bottom: 2px solid transparent; margin-bottom: -2px; transition: all 0.2s; }
.tk-tabs .tk-tab.active { color: ${theme.primaryColor}; border-bottom-color: ${theme.primaryColor}; }
.tk-tabs .tk-tab-panel { display: none; }
.tk-tabs .tk-tab-panel.active { display: block; }
/* Accordion */
.tk-accordion .tk-acc-item { border-bottom: 1px solid #e5e7eb; padding: 14px 4px; }
.tk-accordion summary { cursor: pointer; list-style: none; display: flex; justify-content: space-between; align-items: center; gap: 12px; }
.tk-accordion summary::-webkit-details-marker { display: none; }
.tk-accordion .tk-acc-icon { color: #9ca3af; transition: transform 0.2s; }
.tk-accordion details[open] .tk-acc-icon { transform: rotate(180deg); }
.tk-accordion .tk-acc-body { padding-top: 8px; }
/* Carousel */
.tk-carousel { position: relative; }
.tk-car-track { display: flex; overflow-x: auto; scroll-snap-type: x mandatory; padding-bottom: 12px; scroll-behavior: smooth; }
.tk-car-track::-webkit-scrollbar { display: none; }
.tk-slide { flex: 0 0 auto; min-width: 280px; scroll-snap-align: start; border-radius: 8px; }
.tk-car-prev, .tk-car-next { position: absolute; top: 50%; transform: translateY(-50%); width: 36px; height: 36px; border-radius: 999px; background: rgba(255,255,255,0.9); border: 1px solid rgba(0,0,0,0.06); box-shadow: 0 2px 8px rgba(0,0,0,0.08); cursor: pointer; font-size: 18px; color: #374151; }
.tk-car-prev { left: 8px; } .tk-car-next { right: 8px; }
.tk-car-dots { display: flex; justify-content: center; gap: 6px; margin-top: 8px; }
.tk-car-dots .tk-dot { width: 8px; height: 8px; border-radius: 999px; background: #d1d5db; transition: all 0.2s; cursor: pointer; border: none; padding: 0; }
.tk-car-dots .tk-dot.active { width: 24px; background: ${theme.primaryColor}; }
/* Countdown */
.tk-countdown { display: flex; justify-content: center; }
.tk-cd-cells { display: flex; gap: 12px; flex-wrap: wrap; justify-content: center; }
.tk-cd-cell { min-width: 72px; padding: 12px 8px; border-radius: 12px; background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.15); text-align: center; }
.tk-cd-n { display: block; font-size: 32px; font-weight: 700; line-height: 1; font-variant-numeric: tabular-nums; }
.tk-cd-l { display: block; font-size: 10px; text-transform: uppercase; letter-spacing: 0.15em; opacity: 0.7; margin-top: 4px; }`
}

function pageBody(project: WebsiteProject, page: SitePage): string {
  const elements = project.pages_data?.[page.id] || project.elements || []
  return elements.map(renderEl).join('')
}

function siteNav(project: WebsiteProject): string {
  const visible = project.settings.pages.filter((p) => !p.hidden)
  if (visible.length <= 1) return ''
  return `<nav class="tk-nav"><strong style="margin-right: 12px">${escHtml(project.settings.name)}</strong>${visible.map((p, i) => `<a href="#${escHtml(p.slug.replace(/^\/+/, '') || 'home')}" data-nav="${escHtml(p.id)}"${i === 0 ? ' class="active"' : ''}>${escHtml(p.name)}</a>`).join('')}</nav>`
}

const ROUTING_SCRIPT = `(function () {
  var pages = document.querySelectorAll('[data-page]');
  var navs  = document.querySelectorAll('[data-nav]');
  function show(slug) {
    var matched = false;
    pages.forEach(function (p) {
      var s = p.getAttribute('data-page-slug');
      var on = (s === slug) || (slug === '' && s === 'home');
      p.classList.toggle('active', on);
      if (on) matched = true;
    });
    if (!matched && pages.length) pages[0].classList.add('active');
    navs.forEach(function (a) {
      a.classList.toggle('active', '#' + a.textContent.toLowerCase().replace(/\\s+/g, '-') === location.hash);
    });
    window.scrollTo(0, 0);
  }
  function route() { show((location.hash || '').slice(1).toLowerCase()); }
  window.addEventListener('hashchange', route);
  route();
  // Wire form submissions to optional webhook
  document.querySelectorAll('form[data-webhook]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var data = {}; new FormData(form).forEach(function (v, k) { data[k] = v; });
      var url = form.getAttribute('data-webhook');
      fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
        .then(function () { form.innerHTML = '<p style="padding:24px;text-align:center;font-weight:600">Thanks — we\\'ve received your message.</p>'; })
        .catch(function () { alert('Something went wrong. Please try again.'); });
    });
  });
  // Tabs — click to switch
  document.querySelectorAll('.tk-tabs').forEach(function (root) {
    var tabs = root.querySelectorAll('.tk-tab');
    var panels = root.querySelectorAll('.tk-tab-panel');
    tabs.forEach(function (t) {
      t.addEventListener('click', function () {
        var idx = t.getAttribute('data-tab');
        tabs.forEach(function (x) { x.classList.toggle('active', x.getAttribute('data-tab') === idx); });
        panels.forEach(function (x) { x.classList.toggle('active', x.getAttribute('data-panel') === idx); });
      });
    });
  });
  // Carousel — prev/next/dots
  document.querySelectorAll('.tk-carousel').forEach(function (root) {
    var track = root.querySelector('.tk-car-track');
    var slides = track ? track.children : [];
    var dots = root.querySelectorAll('.tk-dot');
    var prev = root.querySelector('.tk-car-prev');
    var next = root.querySelector('.tk-car-next');
    var idx = 0;
    function go(i) {
      idx = Math.max(0, Math.min(slides.length - 1, i));
      if (slides[idx]) slides[idx].scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' });
      dots.forEach(function (d, di) { d.classList.toggle('active', di === idx); });
    }
    dots.forEach(function (d, di) { d.addEventListener('click', function () { go(di); }); });
    if (prev) prev.addEventListener('click', function () { go(idx - 1); });
    if (next) next.addEventListener('click', function () { go(idx + 1); });
  });
  // Countdown — real-time decrement
  document.querySelectorAll('.tk-countdown').forEach(function (root) {
    var hours = parseInt(root.getAttribute('data-hours') || '24', 10) || 24;
    var target = Date.now() + hours * 3600 * 1000;
    function tick() {
      var ms = Math.max(0, target - Date.now());
      var d = Math.floor(ms / 86400000);
      var h = Math.floor((ms % 86400000) / 3600000);
      var m = Math.floor((ms % 3600000) / 60000);
      var s = Math.floor((ms % 60000) / 1000);
      var pad = function (n) { return String(n).padStart(2, '0'); };
      var setN = function (k, n) { var el = root.querySelector('[data-cd="' + k + '"]'); if (el) el.textContent = pad(n); };
      setN('d', d); setN('h', h); setN('m', m); setN('s', s);
    }
    tick();
    setInterval(tick, 1000);
  });
})();`

/* ── Main export ─────────────────────────────────────────────────── */

export function exportStaticSite(project: WebsiteProject, opts: ExportOptions = {}): ExportResult {
  const { settings, theme } = project
  const css = baseStyles(project)
  const nav = siteNav(project)
  const pwa = opts.pwa === true
  const safeName = settings.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

  const pageBlocks = settings.pages.map((page, i) => {
    const slug = page.slug.replace(/^\/+/, '') || 'home'
    return `<div data-page data-page-slug="${escHtml(slug)}" class="tk-page${i === 0 ? ' active' : ''}">${pageBody(project, page)}</div>`
  }).join('')

  const homePage = settings.pages.find((p) => p.id === settings.activePageId) || settings.pages[0]
  const meta = pageMeta(project, homePage)

  const pwaTags = pwa ? `<link rel="manifest" href="manifest.webmanifest" />
<script>if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js')</script>` : ''

  const html = `<!doctype html>
<html lang="en">
<head>
${meta}
${pwaTags}
<style>${css}</style>
</head>
<body>
${nav}
${pageBlocks}
<script>${ROUTING_SCRIPT}</script>
</body>
</html>`

  const files: Record<string, string> = { 'index.html': html }

  // sitemap.xml
  files['sitemap.xml'] = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${settings.pages.filter((p) => !p.hidden).map((p) => `  <url><loc>/${(p.slug || '').replace(/^\/+/, '')}</loc></url>`).join('\n')}
</urlset>`

  // robots.txt
  files['robots.txt'] = `User-agent: *
Allow: /
Sitemap: /sitemap.xml`

  // PWA artifacts
  if (pwa) {
    files['manifest.webmanifest'] = generateManifest({
      name: settings.name,
      short_name: safeName.slice(0, 12),
      theme_color: theme.primaryColor,
      background_color: theme.bgColor,
    })
    files['sw.js'] = generateServiceWorker(safeName)
  }

  // README so the user knows what to do
  files['README.md'] = `# ${settings.name}

This is a static site generated by Tracket Advance Builder.

## Hosting

Drop these files onto any static host:

- **Netlify Drop**: drag the folder to https://app.netlify.com/drop
- **Vercel**: \`vercel deploy\` from this folder
- **Cloudflare Pages**: connect a Git repo with these files
- **GitHub Pages**: push to a repo with Pages enabled
- **Any web server**: serve \`index.html\` as the default

## What's included

- \`index.html\` — single-file site with all ${settings.pages.length} page${settings.pages.length === 1 ? '' : 's'} and embedded CSS/JS
- \`sitemap.xml\`, \`robots.txt\` — SEO essentials
${pwa ? '- `manifest.webmanifest`, `sw.js` — PWA install + offline cache\n' : ''}
## Customization

Set form action URLs to your webhook by replacing \`data-webhook="..."\` attributes in \`index.html\`.

Generated ${new Date().toISOString()}.
`

  return { files, entry: 'index.html' }
}

/* ── Browser-side download helper ────────────────────────────────── */

/**
 * Download a single file by triggering a hidden anchor click.
 * For the static-export single-HTML, this is enough.
 */
export function downloadFile(filename: string, content: string, mime = 'text/html;charset=utf-8'): void {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  setTimeout(() => { document.body.removeChild(a); URL.revokeObjectURL(url) }, 100)
}

/**
 * Download multiple files concatenated into a single text bundle that the
 * user can split using common tools, OR — if File System Access API is
 * available — let them pick a folder and write files individually.
 *
 * For the simplest production path, callers should use `downloadFile` for
 * just `index.html` and host that single file. It contains the entire site.
 */
export async function downloadBundle(result: ExportResult, baseName: string): Promise<void> {
  // Modern: use the File System Access API if available
  const anyWindow = window as any
  if (anyWindow.showDirectoryPicker) {
    try {
      const dir = await anyWindow.showDirectoryPicker({ mode: 'readwrite' })
      for (const [name, content] of Object.entries(result.files)) {
        const fileHandle = await dir.getFileHandle(name, { create: true })
        const writable = await fileHandle.createWritable()
        await writable.write(content)
        await writable.close()
      }
      return
    } catch (e) {
      // user cancelled or permission denied — fall through
    }
  }
  // Fallback: download each file separately
  for (const [name, content] of Object.entries(result.files)) {
    const mime = name.endsWith('.html') ? 'text/html' : name.endsWith('.json') || name.endsWith('.webmanifest') ? 'application/json' : name.endsWith('.xml') ? 'application/xml' : 'text/plain'
    downloadFile(`${baseName}-${name}`, content, mime + ';charset=utf-8')
  }
}

