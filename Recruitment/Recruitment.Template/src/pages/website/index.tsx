/**
 * Public Website Preview Page
 * Renders the published website from localStorage.
 * Route: /website or /website/:slug
 */
import React from 'react'
import { loadPublished, type WebElement, type SiteTheme } from '@/lib/website-builder-config'
import {
  Star, Zap, Heart, Shield, Users, CheckCircle2, ArrowRight, Mail, Phone,
  MapPin, Globe, Search, Play, Lock, Palette, Layout, ImageIcon,
} from 'lucide-react'
import { Link } from 'react-router-dom'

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
function LiveElement({ el, theme }: { el: WebElement; theme: SiteTheme }) {
  if (el.hidden) return null
  const t = el.type
  const pad = el.padding || `${el.paddingTop || '0'} ${el.paddingRight || '0'} ${el.paddingBottom || '0'} ${el.paddingLeft || '0'}`
  const mar = el.margin || `${el.marginTop || '0'} ${el.marginRight || '0'} ${el.marginBottom || '0'} ${el.marginLeft || '0'}`
  const baseStyle: React.CSSProperties = {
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
  }

  // Layout
  if (t === 'section') return <section style={{ ...baseStyle, backgroundImage: el.backgroundImage ? `url(${el.backgroundImage})` : el.backgroundGradient, backgroundSize: 'cover', backgroundPosition: 'center', position: 'relative' }}>{el.overlay && <div style={{ position: 'absolute', inset: 0, backgroundColor: el.overlayColor || '#000', opacity: el.overlayOpacity || 0.5, borderRadius: el.borderRadius }} />}<div style={{ position: 'relative', zIndex: 1 }}>{el.children?.map((c) => <LiveElement key={c.id} el={c} theme={theme} />)}</div></section>
  if (t === 'container') return <div style={{ ...baseStyle, marginLeft: 'auto', marginRight: 'auto' }}>{el.children?.map((c) => <LiveElement key={c.id} el={c} theme={theme} />)}</div>
  if (t === 'row') return <div style={{ ...baseStyle, display: 'flex', flexDirection: 'row', gap: el.gap, alignItems: el.alignItems, justifyContent: el.justifyContent, flexWrap: 'wrap' }}>{el.children?.map((c) => <LiveElement key={c.id} el={c} theme={theme} />)}</div>
  if (t === 'column') return <div style={{ ...baseStyle, display: 'flex', flexDirection: 'column', gap: el.gap, flex: 1, minWidth: 0 }}>{el.children?.map((c) => <LiveElement key={c.id} el={c} theme={theme} />)}</div>
  if (t === 'grid') return <div style={{ ...baseStyle, display: 'grid', gridTemplateColumns: `repeat(${el.gridCols || 2}, 1fr)`, gap: el.gap }}>{el.children?.map((c) => <LiveElement key={c.id} el={c} theme={theme} />)}</div>

  // Composites
  if (t === 'navbar') return <nav style={{ ...baseStyle, display: 'flex', alignItems: 'center', gap: el.gap || '24px', borderBottom: '1px solid rgba(0,0,0,0.06)', ...(el.stickyNav ? { position: 'sticky' as const, top: 0, zIndex: 50, backdropFilter: 'blur(12px)', backgroundColor: `${el.backgroundColor || '#ffffff'}ee` } : {}) }}>{el.children?.map((c) => <LiveElement key={c.id} el={c} theme={theme} />)}<div style={{ flex: 1 }} /></nav>
  if (t === 'hero') return <div style={{ ...baseStyle, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: el.gap || '24px' }}>{el.children?.map((c) => <LiveElement key={c.id} el={c} theme={theme} />)}</div>
  if (t === 'card') return <div style={{ ...baseStyle, overflow: 'hidden', display: 'flex', flexDirection: 'column', gap: el.gap || '12px' }}>{el.children?.map((c) => <div key={c.id} style={{ padding: c.type === 'image' ? 0 : `0 ${el.padding ? '0' : '20px'}` }}><LiveElement el={c} theme={theme} /></div>)}<div style={{ height: el.padding ? '0' : '20px' }} /></div>
  if (t === 'feature') return <div style={{ ...baseStyle, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: el.gap || '12px' }}>{el.children?.map((c) => <LiveElement key={c.id} el={c} theme={theme} />)}</div>
  if (t === 'testimonial') return <div style={{ ...baseStyle, display: 'flex', flexDirection: 'column', gap: el.gap || '8px' }}>{el.children?.map((c) => <LiveElement key={c.id} el={c} theme={theme} />)}</div>
  if (t === 'cta') return <div style={{ ...baseStyle, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: el.gap || '24px' }}>{el.children?.map((c) => <LiveElement key={c.id} el={c} theme={theme} />)}</div>
  if (t === 'footer') return <footer style={{ ...baseStyle, display: 'flex', alignItems: 'center', gap: el.gap || '24px', flexWrap: 'wrap' }}>{el.children?.map((c) => <LiveElement key={c.id} el={c} theme={theme} />)}</footer>
  if (t === 'pricing-card') return <div style={{ ...baseStyle, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: el.gap || '12px' }}>{el.children?.map((c) => <LiveElement key={c.id} el={c} theme={theme} />)}</div>
  if (t === 'stats') return <div style={{ ...baseStyle, display: 'grid', gridTemplateColumns: `repeat(${el.gridCols || 4}, 1fr)`, gap: el.gap || '24px', textAlign: 'center' }}>{el.children?.map((c) => <LiveElement key={c.id} el={c} theme={theme} />)}</div>
  if (t === 'gallery') return <div style={{ ...baseStyle, display: 'grid', gridTemplateColumns: `repeat(${el.gridCols || 3}, 1fr)`, gap: el.gap || '16px' }}>{el.children?.map((c) => <LiveElement key={c.id} el={c} theme={theme} />)}</div>
  if (t === 'faq') return <div style={{ ...baseStyle, display: 'flex', flexDirection: 'column', gap: el.gap || '16px' }}>{el.children?.map((c) => <LiveElement key={c.id} el={c} theme={theme} />)}</div>
  if (t === 'logo-cloud') return <div style={{ ...baseStyle, display: 'flex', flexDirection: 'column', gap: el.gap || '16px' }}>{el.children?.map((c) => <LiveElement key={c.id} el={c} theme={theme} />)}</div>
  if (t === 'team') return <div style={{ ...baseStyle, display: 'flex', flexDirection: 'column', gap: el.gap || '16px' }}>{el.children?.map((c) => <LiveElement key={c.id} el={c} theme={theme} />)}</div>

  if (t === 'contact-form') {
    return (
      <div style={baseStyle}>
        {el.children?.map((c) => <LiveElement key={c.id} el={c} theme={theme} />)}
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
    if (!el.src) return <div style={{ ...baseStyle, height: el.height || '200px', background: 'linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><ImageIcon style={{ width: '40px', height: '40px', opacity: 0.2 }} /></div>
    return <img src={el.src} alt={el.alt} style={{ ...baseStyle, width: '100%', height: el.height, objectFit: el.objectFit }} />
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
  const project = loadPublished()

  if (!project) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: 'Inter, system-ui, sans-serif', color: '#6b7280', textAlign: 'center', padding: '24px' }}>
        <Globe style={{ width: '64px', height: '64px', opacity: 0.15, marginBottom: '24px' }} />
        <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#111827', marginBottom: '8px' }}>No Website Published</h1>
        <p style={{ fontSize: '15px', maxWidth: '400px', lineHeight: '1.6' }}>This site hasn't been published yet. Go to the website builder to create and publish your site.</p>
        <Link to="/recruitment/website-builder" style={{ marginTop: '24px', display: 'inline-flex', alignItems: 'center', gap: '8px', backgroundColor: '#3b82f6', color: '#fff', padding: '10px 24px', borderRadius: '8px', fontSize: '14px', fontWeight: 600, textDecoration: 'none' }}>
          Open Builder
        </Link>
      </div>
    )
  }

  const { settings, theme, elements } = project

  return (
    <>
      {/* SEO Head */}
      <title>{settings.pageTitle || settings.name}</title>
      <meta name="description" content={settings.metaDescription} />
      {settings.favicon && <link rel="icon" href={settings.favicon} />}

      {/* Page body */}
      <div style={{ minHeight: '100vh', fontFamily: `${theme.fontFamily}, system-ui, sans-serif`, fontSize: `${theme.baseFontSize}px`, color: theme.textColor, backgroundColor: theme.bgColor }}>
        {elements.map((el) => (
          <LiveElement key={el.id} el={el as WebElement} theme={theme} />
        ))}
      </div>
    </>
  )
}
