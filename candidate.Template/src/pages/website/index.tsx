/**
 * Public Website Preview Page
 * Renders the published website from localStorage.
 * Route: /website or /website/:slug
 */
import React from 'react'
import {
  type WebElement, type SiteTheme, type WebsiteProject,
  loadPublished, isExtraType, renderExtra, loadPublishedSiteBySlug,
  getAssetUrl, loadGoogleFont,
} from '@/features/website-builder'
import {
  Star, Zap, Heart, Shield, Users, CheckCircle2, ArrowRight, Mail, Phone,
  MapPin, Globe, Search, Play, Lock, Palette, Layout, ImageIcon,
} from 'lucide-react'
import { Link, useParams } from 'react-router-dom'

/* ── Icon resolver (same as builder) ── */
const ICON_MAP: Record<string, React.ComponentType<{ className?: string; style?: React.CSSProperties }>> = {
  star: Star, zap: Zap, heart: Heart, shield: Shield, users: Users,
  check: CheckCircle2, arrow: ArrowRight, mail: Mail, phone: Phone,
  map: MapPin, globe: Globe, search: Search, play: Play,
  lock: Lock, palette: Palette, layout: Layout,
}

function ResolveIcon({ name, style }: { name: string; style?: React.CSSProperties }) {
  const Icon = ICON_MAP[name] || Star
  return <Icon style={style} />
}

/* ── Live Element Renderer ── */
type Device = 'desktop' | 'tablet' | 'mobile'
function responsiveCols(cols: number, device: Device | undefined): number {
  const c = Math.max(1, Math.min(12, cols || 12))
  if (device === 'mobile') return 12
  if (device === 'tablet') return Math.max(c, 6)
  return c
}

function useViewportDevice(): Device {
  const [device, setDevice] = React.useState<Device>(() => {
    if (typeof window === 'undefined') return 'desktop'
    const w = window.innerWidth
    return w < 640 ? 'mobile' : w < 1024 ? 'tablet' : 'desktop'
  })
  React.useEffect(() => {
    const onResize = () => {
      const w = window.innerWidth
      setDevice(w < 640 ? 'mobile' : w < 1024 ? 'tablet' : 'desktop')
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])
  return device
}

function applyResponsive(el: WebElement, device: Device | undefined): WebElement {
  if (!device || device === 'desktop') return el
  const override = device === 'mobile' ? el.mobile : el.tablet
  if (!override) return el
  return { ...el, ...(override as Partial<WebElement>) }
}

function LiveElement({ el: rawEl, theme, device }: { el: WebElement; theme: SiteTheme; device?: Device }) {
  if (rawEl.hidden) return null
  const el = applyResponsive(rawEl, device)
  const t = el.type
  // Column span — same model as editor canvas, with responsive collapse
  // matching the editor's mobile/tablet rules.
  const colSpan = `span ${responsiveCols(el.columns || 12, device)}`
  const pad = el.padding || `${el.paddingTop || '0'} ${el.paddingRight || '0'} ${el.paddingBottom || '0'} ${el.paddingLeft || '0'}`
  const mar = el.margin || `${el.marginTop || '0'} ${el.marginRight || '0'} ${el.marginBottom || '0'} ${el.marginLeft || '0'}`
  const baseStyle: React.CSSProperties = {
    gridColumn: colSpan,
    backgroundColor: el.backgroundGradient ? undefined : el.backgroundColor,
    backgroundImage: el.backgroundGradient || undefined,
    color: el.textColor,
    padding: pad !== '0 0 0 0' ? pad : el.padding,
    margin: mar !== '0 0 0 0' ? mar : el.margin,
    borderRadius: el.borderRadius || `${theme.borderRadius}px`,
    fontSize: el.fontSize,
    fontWeight: el.fontWeight as any,
    textAlign: el.textAlign,
    letterSpacing: el.letterSpacing,
    lineHeight: el.lineHeight,
    textTransform: el.textTransform as any,
    maxWidth: el.maxWidth,
    width: el.width,
    height: (t === 'spacer') ? el.height : undefined,
    minHeight: el.minHeight,
    opacity: el.opacity,
    border: el.borderWidth ? `${el.borderWidth} ${el.borderStyle || 'solid'} ${el.borderColor || '#e5e7eb'}` : undefined,
    boxShadow: el.boxShadow,
    whiteSpace: (t === 'heading' || t === 'paragraph') ? 'pre-line' : undefined,
    gap: el.gap,
  }
  /* Layout grid for containers that hold sibling children with varying
     column widths (mirrors the editor canvas's 12-col grid). */
  const ROW_GRID: React.CSSProperties = {
    display: 'grid',
    gridTemplateColumns: 'repeat(12, 1fr)',
    gap: el.gap || '16px',
    alignItems: el.alignItems as any,
  }

  // Extras path — modern + e-commerce types
  if (isExtraType(t)) {
    const rendered = renderExtra({ el, theme, baseStyle, renderChild: (c) => <LiveElement el={c} theme={theme} device={device} /> })
    if (rendered) return <>{rendered}</>
  }

  // Layout
  if (t === 'section') return <section style={{ ...baseStyle, backgroundImage: el.backgroundImage ? `url(${el.backgroundImage})` : el.backgroundGradient, backgroundSize: 'cover', backgroundPosition: 'center', position: 'relative' }}>{el.overlay && <div style={{ position: 'absolute', inset: 0, backgroundColor: el.overlayColor || '#000', opacity: el.overlayOpacity || 0.5, borderRadius: el.borderRadius }} />}<div style={{ position: 'relative', zIndex: 1, ...ROW_GRID }}>{el.children?.map((c) => <LiveElement key={c.id} el={c} theme={theme} device={device} />)}</div></section>
  if (t === 'container') return <div style={{ ...baseStyle, marginLeft: 'auto', marginRight: 'auto', ...ROW_GRID }}>{el.children?.map((c) => <LiveElement key={c.id} el={c} theme={theme} device={device} />)}</div>
  if (t === 'row') return <div style={{ ...baseStyle, ...ROW_GRID, justifyContent: el.justifyContent }}>{el.children?.map((c) => <LiveElement key={c.id} el={c} theme={theme} device={device} />)}</div>
  if (t === 'column') return <div style={{ ...baseStyle, display: 'flex', flexDirection: 'column', gap: el.gap, flex: 1, minWidth: 0 }}>{el.children?.map((c) => <LiveElement key={c.id} el={c} theme={theme} device={device} />)}</div>
  if (t === 'grid') return <div style={{ ...baseStyle, ...ROW_GRID, gap: el.gap || ROW_GRID.gap }}>{el.children?.map((c) => <LiveElement key={c.id} el={c} theme={theme} device={device} />)}</div>

  // Composites
  if (t === 'navbar') return <nav style={{ ...baseStyle, display: 'flex', alignItems: 'center', gap: el.gap || '24px', borderBottom: '1px solid rgba(0,0,0,0.06)', ...(el.stickyNav ? { position: 'sticky' as const, top: 0, zIndex: 50, backdropFilter: 'blur(12px)', backgroundColor: `${el.backgroundColor || '#ffffff'}ee` } : {}) }}>{el.children?.map((c) => <LiveElement key={c.id} el={c} theme={theme} device={device} />)}<div style={{ flex: 1 }} /></nav>
  if (t === 'hero') return <div style={{ ...baseStyle, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: el.gap || '24px' }}>{el.children?.map((c) => <LiveElement key={c.id} el={c} theme={theme} device={device} />)}</div>
  if (t === 'card') return <div style={{ ...baseStyle, overflow: 'hidden', display: 'flex', flexDirection: 'column', gap: el.gap || '12px' }}>{el.children?.map((c) => <div key={c.id} style={{ padding: c.type === 'image' ? 0 : `0 ${el.padding ? '0' : '20px'}` }}><LiveElement el={c} theme={theme} device={device} /></div>)}<div style={{ height: el.padding ? '0' : '20px' }} /></div>
  if (t === 'feature') return <div style={{ ...baseStyle, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: el.gap || '12px' }}>{el.children?.map((c) => <LiveElement key={c.id} el={c} theme={theme} device={device} />)}</div>
  if (t === 'testimonial') return <div style={{ ...baseStyle, display: 'flex', flexDirection: 'column', gap: el.gap || '8px' }}>{el.children?.map((c) => <LiveElement key={c.id} el={c} theme={theme} device={device} />)}</div>
  if (t === 'cta') return <div style={{ ...baseStyle, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: el.gap || '24px' }}>{el.children?.map((c) => <LiveElement key={c.id} el={c} theme={theme} device={device} />)}</div>
  if (t === 'footer') return <footer style={{ ...baseStyle, display: 'flex', alignItems: 'center', gap: el.gap || '24px', flexWrap: 'wrap' }}>{el.children?.map((c) => <LiveElement key={c.id} el={c} theme={theme} device={device} />)}</footer>
  if (t === 'pricing-card') return <div style={{ ...baseStyle, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: el.gap || '12px' }}>{el.children?.map((c) => <LiveElement key={c.id} el={c} theme={theme} device={device} />)}</div>
  if (t === 'stats') return <div style={{ ...baseStyle, display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: el.gap || '24px', textAlign: 'center' }}>{el.children?.map((c) => <LiveElement key={c.id} el={c} theme={theme} device={device} />)}</div>
  if (t === 'gallery') return <div style={{ ...baseStyle, display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: el.gap || '16px' }}>{el.children?.map((c) => <LiveElement key={c.id} el={c} theme={theme} device={device} />)}</div>
  if (t === 'faq') return <div style={{ ...baseStyle, display: 'flex', flexDirection: 'column', gap: el.gap || '16px' }}>{el.children?.map((c) => <LiveElement key={c.id} el={c} theme={theme} device={device} />)}</div>
  if (t === 'logo-cloud') return <div style={{ ...baseStyle, display: 'flex', flexDirection: 'column', gap: el.gap || '16px' }}>{el.children?.map((c) => <LiveElement key={c.id} el={c} theme={theme} device={device} />)}</div>
  if (t === 'team') return <div style={{ ...baseStyle, display: 'flex', flexDirection: 'column', gap: el.gap || '16px' }}>{el.children?.map((c) => <LiveElement key={c.id} el={c} theme={theme} device={device} />)}</div>

  if (t === 'contact-form') {
    return (
      <div style={baseStyle}>
        {el.children?.map((c) => <LiveElement key={c.id} el={c} theme={theme} device={device} />)}
        <form onSubmit={(e) => { e.preventDefault(); alert('Thank you! Your message has been received.') }} style={{ marginTop: '24px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div><label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>Name</label><input required style={{ width: '100%', height: '44px', borderRadius: `${theme.borderRadius}px`, border: '1px solid #d1d5db', padding: '0 14px', fontSize: '14px' }} /></div>
            <div><label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>Email</label><input required type="email" style={{ width: '100%', height: '44px', borderRadius: `${theme.borderRadius}px`, border: '1px solid #d1d5db', padding: '0 14px', fontSize: '14px' }} /></div>
          </div>
          <div style={{ marginTop: '16px' }}><label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>Subject</label><input style={{ width: '100%', height: '44px', borderRadius: `${theme.borderRadius}px`, border: '1px solid #d1d5db', padding: '0 14px', fontSize: '14px' }} /></div>
          <div style={{ marginTop: '16px' }}><label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>Message</label><textarea required style={{ width: '100%', height: '120px', borderRadius: `${theme.borderRadius}px`, border: '1px solid #d1d5db', padding: '12px 14px', resize: 'none', fontSize: '14px' }} /></div>
          <button type="submit" style={{ marginTop: '20px', backgroundColor: theme.primaryColor, color: '#fff', borderRadius: `${theme.borderRadius}px`, padding: '12px 28px', fontSize: '14px', fontWeight: 600, border: 'none', cursor: 'pointer', boxShadow: `0 4px 12px ${theme.primaryColor}33` }}>Send Message</button>
        </form>
      </div>
    )
  }

  // Content elements
  if (t === 'heading') { const Tag = (el.tag as keyof JSX.IntrinsicElements) || 'h2'; return <Tag style={{ ...baseStyle, fontFamily: theme.headingFont }}>{el.content || ''}</Tag> }
  if (t === 'paragraph') return <p style={{ ...baseStyle, lineHeight: el.lineHeight || '1.7' }}>{el.content || ''}</p>
  if (t === 'image') {
    const resolvedSrc = getAssetUrl(el.src)
    if (!resolvedSrc) return <div style={{ ...baseStyle, height: el.height || '200px', background: 'linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><ImageIcon style={{ width: '40px', height: '40px', opacity: 0.2 }} /></div>
    return <img src={resolvedSrc} alt={el.alt} style={{ ...baseStyle, width: '100%', height: el.height, objectFit: el.objectFit, objectPosition: el.objectPosition || 'center' }} />
  }
  if (t === 'button') {
    const bg = el.buttonVariant === 'primary' ? theme.primaryColor : el.buttonVariant === 'secondary' ? theme.mutedColor : el.buttonVariant === 'destructive' ? '#dc2626' : 'transparent'
    const color = el.buttonVariant === 'primary' || el.buttonVariant === 'destructive' ? '#fff' : theme.textColor
    const pad2 = el.buttonSize === 'lg' ? '14px 36px' : el.buttonSize === 'sm' ? '8px 16px' : '10px 24px'
    return <div style={{ textAlign: el.textAlign }}><a href={el.href || '#'} target={el.target} style={{ display: 'inline-block', backgroundColor: bg, color, padding: pad2, borderRadius: `${theme.borderRadius}px`, border: el.buttonVariant === 'outline' ? `2px solid ${theme.textColor}22` : 'none', fontWeight: 600, fontSize: el.buttonSize === 'lg' ? '16px' : '14px', cursor: 'pointer', textDecoration: 'none', boxShadow: el.buttonVariant === 'primary' ? `0 4px 12px ${theme.primaryColor}33` : 'none' }}>{el.content || 'Button'}</a></div>
  }
  if (t === 'link') return <a href={el.href || '#'} target={el.target} style={{ ...baseStyle, color: el.textColor || theme.primaryColor, textDecoration: 'none', fontWeight: el.fontWeight as any || '500' }}>{el.content || 'Link'}</a>
  if (t === 'icon') return <div style={{ textAlign: el.textAlign }}><ResolveIcon name={el.content || 'star'} style={{ width: el.fontSize || '24px', height: el.fontSize || '24px', color: el.textColor || theme.primaryColor, display: 'inline-block' }} /></div>
  if (t === 'divider') return <hr style={{ border: 'none', borderTop: `1px solid ${el.borderColor || '#e5e7eb'}`, margin: '16px 0' }} />
  if (t === 'spacer') return <div style={{ height: el.height || '48px' }} />
  if (t === 'video' && el.src) return <div style={{ height: el.height, borderRadius: el.borderRadius }} className="overflow-hidden"><iframe src={el.src} style={{ width: '100%', height: '100%', border: 0 }} allowFullScreen /></div>
  if (t === 'map' && el.src) return <div style={{ height: el.height, borderRadius: el.borderRadius }} className="overflow-hidden"><iframe src={el.src} style={{ width: '100%', height: '100%', border: 0 }} /></div>
  if (t === 'list') {
    const items = (el.content || '').split('\n').filter(Boolean)
    return <ul style={{ ...baseStyle, paddingLeft: 0, listStyle: 'none' }}>{items.map((item, i) => <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', marginBottom: '8px' }}><CheckCircle2 style={{ width: '18px', height: '18px', color: theme.primaryColor, flexShrink: 0, marginTop: '2px' }} /><span>{item}</span></li>)}</ul>
  }
  if (t === 'quote') return <blockquote style={{ ...baseStyle, borderLeft: `3px solid ${theme.primaryColor}`, paddingLeft: '20px', fontStyle: 'italic', color: '#4b5563' }}>{el.content}</blockquote>
  if (t === 'html') return <div dangerouslySetInnerHTML={{ __html: el.content || '' }} />

  return null
}

/* ── Main Public Page ── */
export default function WebsitePublicPage() {
  const device = useViewportDevice()
  const { siteSlug, pageSlug } = useParams<{ siteSlug?: string; pageSlug?: string }>()

  // Multi-site routing: /site/:siteSlug[/:pageSlug] resolves to a stored site
  // Falls back to the legacy global "published" project for /website
  const project: WebsiteProject | null = React.useMemo(() => {
    if (siteSlug) return loadPublishedSiteBySlug(siteSlug)
    return loadPublished()
  }, [siteSlug])

  if (!project) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: 'Inter, system-ui, sans-serif', color: '#6b7280', textAlign: 'center', padding: '24px' }}>
        <Globe style={{ width: '64px', height: '64px', opacity: 0.15, marginBottom: '24px' }} />
        <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#111827', marginBottom: '8px' }}>
          {siteSlug ? 'Site not found' : 'No Website Published'}
        </h1>
        <p style={{ fontSize: '15px', maxWidth: '400px', lineHeight: '1.6' }}>
          {siteSlug ? `No published site at "${siteSlug}". The site may have been unpublished, renamed, or never published.` : "This site hasn't been published yet. Go to the website builder to create and publish your site."}
        </p>
        <Link to="/recruitment/website-sites" style={{ marginTop: '24px', display: 'inline-flex', alignItems: 'center', gap: '8px', backgroundColor: '#3b82f6', color: '#fff', padding: '10px 24px', borderRadius: '8px', fontSize: '14px', fontWeight: 600, textDecoration: 'none' }}>
          Open Sites
        </Link>
      </div>
    )
  }

  const { settings, theme, pages_data } = project

  // Load Google Fonts referenced by the published theme
  React.useEffect(() => {
    if (theme.fontFamily) loadGoogleFont(theme.fontFamily)
    if (theme.headingFont) loadGoogleFont(theme.headingFont)
  }, [theme.fontFamily, theme.headingFont])

  // Resolve which page to render. /site/:siteSlug uses the active page (home);
  // /site/:siteSlug/:pageSlug looks up by slug.
  const activePage = React.useMemo(() => {
    if (pageSlug) {
      const found = settings.pages.find((p) => p.slug.replace(/^\/+/, '') === pageSlug)
      if (found) return found
    }
    return settings.pages.find((p) => p.id === settings.activePageId) || settings.pages[0]
  }, [settings.pages, settings.activePageId, pageSlug])

  const elements = (pages_data && activePage ? pages_data[activePage.id] : undefined) || project.elements || []

  // Build a simple nav from non-hidden pages for multi-page sites
  const navPages = settings.pages.filter((p) => !p.hidden)
  const showNav = siteSlug && navPages.length > 1

  // Resolve per-page SEO with fallbacks to site-level
  const docTitle = activePage?.title || settings.pageTitle || settings.name
  const docDesc = activePage?.description || settings.metaDescription
  const ogImage = getAssetUrl(activePage?.ogImage || '')

  return (
    <>
      {/* SEO Head */}
      <title>{docTitle}</title>
      <meta name="description" content={docDesc} />
      <meta property="og:title" content={docTitle} />
      <meta property="og:description" content={docDesc} />
      {ogImage && <meta property="og:image" content={ogImage} />}
      {settings.favicon && <link rel="icon" href={getAssetUrl(settings.favicon) || settings.favicon} />}

      {/* Site nav for multi-page mode */}
      {showNav && activePage && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: '16px',
          padding: '10px 24px', borderBottom: '1px solid rgba(0,0,0,0.06)',
          backgroundColor: theme.bgColor, fontSize: '13px',
          fontFamily: `${theme.fontFamily}, system-ui, sans-serif`, color: theme.textColor,
          position: 'sticky', top: 0, zIndex: 50, backdropFilter: 'blur(12px)',
        }}>
          <span style={{ fontWeight: 700, fontSize: '14px', marginRight: '12px' }}>{settings.name}</span>
          {navPages.map((p) => {
            const slugClean = p.slug.replace(/^\/+/, '') || ''
            const href = slugClean ? `/site/${siteSlug}/${slugClean}` : `/site/${siteSlug}`
            const isActive = p.id === activePage.id
            return (
              <Link key={p.id} to={href} style={{
                color: isActive ? theme.primaryColor : theme.textColor,
                opacity: isActive ? 1 : 0.7,
                fontWeight: isActive ? 600 : 500,
                textDecoration: 'none',
              }}>{p.name}</Link>
            )
          })}
        </div>
      )}

      {/* Page body — top-level uses a 12-col grid so element.columns controls width */}
      <div style={{ minHeight: '100vh', fontFamily: `${theme.fontFamily}, system-ui, sans-serif`, fontSize: `${theme.baseFontSize}px`, color: theme.textColor, backgroundColor: theme.bgColor }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: device === 'mobile' ? '8px' : '16px' }}>
          {elements.map((el) => (
            <LiveElement key={el.id} el={el as WebElement} theme={theme} device={device} />
          ))}
        </div>
      </div>
    </>
  )
}

