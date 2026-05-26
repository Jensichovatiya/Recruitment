/**
 * Website Builder — built-in sample templates.
 * Each template seeds the builder with a complete starter site.
 * The user's edits for a given template are persisted under
 * a template-specific localStorage key, so multiple templates
 * can be edited independently.
 */
import type { WebElement, SiteSettings, SiteTheme, CustomComponent, WebsiteProject } from '../types'
import { DEFAULT_SETTINGS, DEFAULT_THEME } from './theme-presets'
import { ECOMMERCE_TEMPLATES } from './ecommerce-templates'

export interface WebsiteTemplate {
  id: string
  name: string
  description: string
  category: 'business' | 'agency' | 'portfolio' | 'ecommerce' | 'recruitment' | 'restaurant'
  accent: string
  settings: SiteSettings
  theme: SiteTheme
  elements: WebElement[]
}

let _seq = 0
const uid = (p = 'w') => `${p}${Date.now()}-${(_seq++).toString(36)}-${Math.random().toString(36).slice(2, 6)}`

const homeSettings = (name: string, title: string, desc: string): SiteSettings => ({
  ...DEFAULT_SETTINGS,
  name, pageTitle: title, metaDescription: desc,
  pages: [{ id: 'page-home', name: 'Home', slug: '/' }],
  activePageId: 'page-home',
})

/* ── 1. Modern SaaS ─────────────────────────────────────────────────── */
const SAAS_THEME: SiteTheme = {
  ...DEFAULT_THEME,
  primaryColor: '#3b82f6', accentColor: '#8b5cf6',
  bgColor: '#ffffff', textColor: '#0f172a',
  mutedColor: '#f1f5f9',
  fontFamily: 'Inter', headingFont: 'Inter',
  borderRadius: 12,
}
const SAAS_ELEMENTS: WebElement[] = [
  {
    id: uid('nav'), type: 'navbar', columns: 12,
    backgroundColor: '#ffffff', padding: '16px 32px', gap: '24px', stickyNav: true,
    children: [
      { id: uid(), type: 'heading', tag: 'span', content: 'Nimbus', columns: 3, fontWeight: 'bold', fontSize: '22px', letterSpacing: '-0.03em' },
      { id: uid(), type: 'link', content: 'Features', href: '#features', columns: 1, fontSize: '14px', fontWeight: '500' },
      { id: uid(), type: 'link', content: 'Pricing', href: '#pricing', columns: 1, fontSize: '14px', fontWeight: '500' },
      { id: uid(), type: 'link', content: 'Docs', href: '#', columns: 1, fontSize: '14px', fontWeight: '500' },
      { id: uid(), type: 'button', content: 'Start Free', buttonVariant: 'primary', buttonSize: 'sm', columns: 2 },
    ],
  },
  {
    id: uid('hero'), type: 'hero', columns: 12,
    backgroundGradient: 'linear-gradient(180deg, #eef4ff 0%, #ffffff 100%)', padding: '96px 24px',
    children: [
      { id: uid(), type: 'paragraph', content: 'NEW · AI POWERED', columns: 12, textAlign: 'center', fontSize: '12px', fontWeight: 'bold', textColor: '#3b82f6', letterSpacing: '0.2em', textTransform: 'uppercase' },
      { id: uid(), type: 'heading', tag: 'h1', content: 'Ship products\nat the speed of thought', columns: 12, textAlign: 'center', fontSize: '60px', fontWeight: 'bold', letterSpacing: '-0.03em', lineHeight: '1.05' },
      { id: uid(), type: 'paragraph', content: 'The collaborative platform engineering teams use to plan,\nbuild, and ship modern software.', columns: 12, textAlign: 'center', fontSize: '18px', textColor: '#64748b', lineHeight: '1.6' },
      { id: uid(), type: 'button', content: 'Start Free Trial', buttonVariant: 'primary', buttonSize: 'lg', columns: 12, textAlign: 'center' },
    ],
  },
  { id: uid('sp'), type: 'spacer', columns: 12, height: '64px' },
  {
    id: uid('feat'), type: 'feature', columns: 4, padding: '32px', borderRadius: '16px', backgroundColor: '#f8fafc',
    children: [
      { id: uid(), type: 'icon', content: 'zap', columns: 12, textAlign: 'center', fontSize: '28px', textColor: '#3b82f6' },
      { id: uid(), type: 'heading', tag: 'h3', content: 'Lightning Fast', columns: 12, textAlign: 'center', fontSize: '18px', fontWeight: 'bold' },
      { id: uid(), type: 'paragraph', content: 'Sub-second page loads on every plan.', columns: 12, textAlign: 'center', fontSize: '14px', textColor: '#64748b' },
    ],
  },
  {
    id: uid('feat'), type: 'feature', columns: 4, padding: '32px', borderRadius: '16px', backgroundColor: '#f8fafc',
    children: [
      { id: uid(), type: 'icon', content: 'shield', columns: 12, textAlign: 'center', fontSize: '28px', textColor: '#10b981' },
      { id: uid(), type: 'heading', tag: 'h3', content: 'Enterprise Security', columns: 12, textAlign: 'center', fontSize: '18px', fontWeight: 'bold' },
      { id: uid(), type: 'paragraph', content: 'SOC 2, SSO, and full audit logs.', columns: 12, textAlign: 'center', fontSize: '14px', textColor: '#64748b' },
    ],
  },
  {
    id: uid('feat'), type: 'feature', columns: 4, padding: '32px', borderRadius: '16px', backgroundColor: '#f8fafc',
    children: [
      { id: uid(), type: 'icon', content: 'users', columns: 12, textAlign: 'center', fontSize: '28px', textColor: '#8b5cf6' },
      { id: uid(), type: 'heading', tag: 'h3', content: 'Built for Teams', columns: 12, textAlign: 'center', fontSize: '18px', fontWeight: 'bold' },
      { id: uid(), type: 'paragraph', content: 'Comments, mentions, and shared workspaces.', columns: 12, textAlign: 'center', fontSize: '14px', textColor: '#64748b' },
    ],
  },
  { id: uid('sp'), type: 'spacer', columns: 12, height: '64px' },
  {
    id: uid('cta'), type: 'cta', columns: 12,
    backgroundGradient: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
    padding: '48px 40px', borderRadius: '20px', boxShadow: '0 20px 60px rgba(59,130,246,0.25)',
    children: [
      { id: uid(), type: 'heading', tag: 'h2', content: 'Ready to ship?', columns: 8, fontSize: '32px', fontWeight: 'bold', textColor: '#ffffff', letterSpacing: '-0.02em' },
      { id: uid(), type: 'button', content: 'Get Started', buttonVariant: 'secondary', buttonSize: 'lg', columns: 4, textAlign: 'right' },
    ],
  },
  { id: uid('sp'), type: 'spacer', columns: 12, height: '48px' },
  {
    id: uid('footer'), type: 'footer', columns: 12,
    backgroundColor: '#0f172a', textColor: '#ffffff', padding: '40px 32px', gap: '24px',
    children: [
      { id: uid(), type: 'heading', tag: 'span', content: 'Nimbus', columns: 3, fontWeight: 'bold', fontSize: '18px' },
      { id: uid(), type: 'paragraph', content: '© 2026 Nimbus Inc.', columns: 3, fontSize: '13px', textColor: '#94a3b8' },
      { id: uid(), type: 'link', content: 'Privacy', href: '#', columns: 2, fontSize: '13px' },
      { id: uid(), type: 'link', content: 'Terms', href: '#', columns: 2, fontSize: '13px' },
      { id: uid(), type: 'link', content: 'Contact', href: '#', columns: 2, fontSize: '13px' },
    ],
  },
]

/* ── 2. Creative Agency ─────────────────────────────────────────────── */
const AGENCY_THEME: SiteTheme = {
  ...DEFAULT_THEME,
  primaryColor: '#f97316', accentColor: '#fb923c',
  bgColor: '#0a0a0a', textColor: '#fafafa', mutedColor: '#171717',
  fontFamily: 'Inter', headingFont: 'Inter', borderRadius: 4,
}
const AGENCY_ELEMENTS: WebElement[] = [
  {
    id: uid('nav'), type: 'navbar', columns: 12,
    backgroundColor: '#0a0a0a', textColor: '#fafafa', padding: '20px 40px', gap: '32px', stickyNav: true,
    children: [
      { id: uid(), type: 'heading', tag: 'span', content: 'STUDIO/9', columns: 3, fontWeight: 'bold', fontSize: '20px', letterSpacing: '0.05em' },
      { id: uid(), type: 'link', content: 'Work', href: '#', columns: 1, fontSize: '14px', textColor: '#fafafa' },
      { id: uid(), type: 'link', content: 'About', href: '#', columns: 1, fontSize: '14px', textColor: '#fafafa' },
      { id: uid(), type: 'link', content: 'Journal', href: '#', columns: 1, fontSize: '14px', textColor: '#fafafa' },
      { id: uid(), type: 'button', content: 'Get in touch', buttonVariant: 'primary', buttonSize: 'sm', columns: 3 },
    ],
  },
  {
    id: uid('hero'), type: 'hero', columns: 12,
    backgroundColor: '#0a0a0a', padding: '120px 32px',
    children: [
      { id: uid(), type: 'paragraph', content: '— A CREATIVE STUDIO', columns: 12, textAlign: 'left', fontSize: '13px', fontWeight: 'bold', textColor: '#f97316', letterSpacing: '0.3em' },
      { id: uid(), type: 'heading', tag: 'h1', content: 'Bold ideas\nfor brave brands.', columns: 12, textAlign: 'left', fontSize: '88px', fontWeight: 'bold', letterSpacing: '-0.04em', lineHeight: '0.95', textColor: '#fafafa' },
      { id: uid(), type: 'paragraph', content: 'We design identity systems and digital experiences\nfor companies that want to be remembered.', columns: 12, textAlign: 'left', fontSize: '20px', textColor: '#a3a3a3', lineHeight: '1.5' },
      { id: uid(), type: 'button', content: 'View our work →', buttonVariant: 'outline', buttonSize: 'lg', columns: 12, textAlign: 'left' },
    ],
  },
  { id: uid('sp'), type: 'spacer', columns: 12, height: '80px' },
  {
    id: uid('stats'), type: 'stats', columns: 12, gridCols: 3,
    backgroundColor: '#171717', padding: '64px 40px', gap: '32px',
    children: [
      { id: uid(), type: 'heading', tag: 'h2', content: '12+', columns: 4, textAlign: 'center', fontSize: '56px', fontWeight: 'bold', textColor: '#f97316' },
      { id: uid(), type: 'heading', tag: 'h2', content: '90+', columns: 4, textAlign: 'center', fontSize: '56px', fontWeight: 'bold', textColor: '#f97316' },
      { id: uid(), type: 'heading', tag: 'h2', content: '40', columns: 4, textAlign: 'center', fontSize: '56px', fontWeight: 'bold', textColor: '#f97316' },
    ],
  },
  { id: uid('sp'), type: 'spacer', columns: 12, height: '64px' },
  {
    id: uid('cta'), type: 'cta', columns: 12,
    backgroundColor: '#f97316', padding: '64px 40px',
    children: [
      { id: uid(), type: 'heading', tag: 'h2', content: "Let's make\nsomething great.", columns: 8, fontSize: '48px', fontWeight: 'bold', textColor: '#0a0a0a', letterSpacing: '-0.03em' },
      { id: uid(), type: 'button', content: 'Start a project', buttonVariant: 'secondary', buttonSize: 'lg', columns: 4, textAlign: 'right' },
    ],
  },
  {
    id: uid('footer'), type: 'footer', columns: 12,
    backgroundColor: '#0a0a0a', textColor: '#fafafa', padding: '48px 40px', gap: '24px',
    children: [
      { id: uid(), type: 'heading', tag: 'span', content: 'STUDIO/9', columns: 4, fontWeight: 'bold', fontSize: '16px' },
      { id: uid(), type: 'paragraph', content: 'hello@studio9.co', columns: 4, fontSize: '13px', textColor: '#a3a3a3' },
      { id: uid(), type: 'paragraph', content: '© 2026 STUDIO/9', columns: 4, fontSize: '13px', textColor: '#a3a3a3', textAlign: 'right' },
    ],
  },
]

/* ── 3. Restaurant ──────────────────────────────────────────────────── */
const RESTAURANT_THEME: SiteTheme = {
  ...DEFAULT_THEME,
  primaryColor: '#b91c1c', accentColor: '#dc2626',
  bgColor: '#fef7ed', textColor: '#451a03', mutedColor: '#fed7aa',
  fontFamily: 'Georgia', headingFont: 'Georgia', borderRadius: 4,
}
const RESTAURANT_ELEMENTS: WebElement[] = [
  {
    id: uid('nav'), type: 'navbar', columns: 12,
    backgroundColor: '#fef7ed', padding: '20px 40px', gap: '24px', stickyNav: true,
    children: [
      { id: uid(), type: 'heading', tag: 'span', content: 'Bella Cucina', columns: 4, fontWeight: 'bold', fontSize: '24px', textColor: '#b91c1c' },
      { id: uid(), type: 'link', content: 'Menu', href: '#', columns: 1, fontSize: '15px' },
      { id: uid(), type: 'link', content: 'About', href: '#', columns: 1, fontSize: '15px' },
      { id: uid(), type: 'link', content: 'Contact', href: '#', columns: 1, fontSize: '15px' },
      { id: uid(), type: 'button', content: 'Reserve', buttonVariant: 'primary', buttonSize: 'sm', columns: 2 },
    ],
  },
  {
    id: uid('hero'), type: 'hero', columns: 12,
    backgroundColor: '#fef7ed', padding: '96px 32px',
    children: [
      { id: uid(), type: 'paragraph', content: 'AUTHENTIC ITALIAN · SINCE 1987', columns: 12, textAlign: 'center', fontSize: '13px', fontWeight: 'bold', textColor: '#b91c1c', letterSpacing: '0.3em' },
      { id: uid(), type: 'heading', tag: 'h1', content: 'A taste of\nNapoli at home.', columns: 12, textAlign: 'center', fontSize: '72px', fontWeight: 'bold', letterSpacing: '-0.02em', lineHeight: '1.1' },
      { id: uid(), type: 'paragraph', content: 'Hand-tossed sourdough, slow-cooked sauces,\nand recipes passed down four generations.', columns: 12, textAlign: 'center', fontSize: '18px', textColor: '#78350f', lineHeight: '1.6' },
      { id: uid(), type: 'button', content: 'Reserve a Table', buttonVariant: 'primary', buttonSize: 'lg', columns: 12, textAlign: 'center' },
    ],
  },
  { id: uid('sp'), type: 'spacer', columns: 12, height: '64px' },
  {
    id: uid('grid'), type: 'grid', columns: 12, gridCols: 3, gap: '24px', padding: '0 32px',
    children: [
      {
        id: uid(), type: 'card', columns: 4, padding: '24px', borderRadius: '8px', backgroundColor: '#ffffff', boxShadow: '0 4px 12px rgba(180,83,9,0.1)',
        children: [
          { id: uid(), type: 'heading', tag: 'h3', content: 'Pasta', columns: 12, fontSize: '22px', fontWeight: 'bold', textColor: '#b91c1c' },
          { id: uid(), type: 'paragraph', content: 'Fresh hand-rolled pasta, made daily in our kitchen.', columns: 12, fontSize: '14px', textColor: '#78350f' },
        ],
      },
      {
        id: uid(), type: 'card', columns: 4, padding: '24px', borderRadius: '8px', backgroundColor: '#ffffff', boxShadow: '0 4px 12px rgba(180,83,9,0.1)',
        children: [
          { id: uid(), type: 'heading', tag: 'h3', content: 'Pizza', columns: 12, fontSize: '22px', fontWeight: 'bold', textColor: '#b91c1c' },
          { id: uid(), type: 'paragraph', content: 'Wood-fired Neapolitan pizza with imported San Marzano.', columns: 12, fontSize: '14px', textColor: '#78350f' },
        ],
      },
      {
        id: uid(), type: 'card', columns: 4, padding: '24px', borderRadius: '8px', backgroundColor: '#ffffff', boxShadow: '0 4px 12px rgba(180,83,9,0.1)',
        children: [
          { id: uid(), type: 'heading', tag: 'h3', content: 'Dolci', columns: 12, fontSize: '22px', fontWeight: 'bold', textColor: '#b91c1c' },
          { id: uid(), type: 'paragraph', content: 'Tiramisu, panna cotta, and house-made gelato.', columns: 12, fontSize: '14px', textColor: '#78350f' },
        ],
      },
    ],
  },
  { id: uid('sp'), type: 'spacer', columns: 12, height: '64px' },
  {
    id: uid('footer'), type: 'footer', columns: 12,
    backgroundColor: '#451a03', textColor: '#fef7ed', padding: '48px 40px', gap: '24px',
    children: [
      { id: uid(), type: 'heading', tag: 'span', content: 'Bella Cucina', columns: 4, fontWeight: 'bold', fontSize: '18px' },
      { id: uid(), type: 'paragraph', content: '12 Via Roma, Mumbai · +91 99999 12345', columns: 8, fontSize: '13px', textColor: '#fed7aa', textAlign: 'right' },
    ],
  },
]

/* ── 4. Portfolio ───────────────────────────────────────────────────── */
const PORTFOLIO_THEME: SiteTheme = {
  ...DEFAULT_THEME,
  primaryColor: '#0f172a', accentColor: '#475569',
  bgColor: '#ffffff', textColor: '#0f172a', mutedColor: '#f8fafc',
  fontFamily: 'Inter', headingFont: 'Inter', borderRadius: 0,
}
const PORTFOLIO_ELEMENTS: WebElement[] = [
  {
    id: uid('nav'), type: 'navbar', columns: 12,
    backgroundColor: '#ffffff', padding: '24px 40px', gap: '24px', stickyNav: true,
    children: [
      { id: uid(), type: 'heading', tag: 'span', content: 'Alex Morgan', columns: 6, fontWeight: 'bold', fontSize: '18px' },
      { id: uid(), type: 'link', content: 'Work', href: '#', columns: 2, fontSize: '14px', textAlign: 'right' },
      { id: uid(), type: 'link', content: 'About', href: '#', columns: 2, fontSize: '14px', textAlign: 'right' },
      { id: uid(), type: 'link', content: 'Contact', href: '#', columns: 2, fontSize: '14px', textAlign: 'right' },
    ],
  },
  {
    id: uid('hero'), type: 'hero', columns: 12,
    padding: '120px 40px',
    children: [
      { id: uid(), type: 'paragraph', content: 'PRODUCT DESIGNER · BRAND', columns: 12, textAlign: 'left', fontSize: '13px', fontWeight: 'bold', textColor: '#475569', letterSpacing: '0.2em' },
      { id: uid(), type: 'heading', tag: 'h1', content: 'I design clear,\nintentional products.', columns: 12, textAlign: 'left', fontSize: '72px', fontWeight: 'bold', letterSpacing: '-0.04em', lineHeight: '1.05' },
      { id: uid(), type: 'paragraph', content: 'Currently designing at Acme. Previously: Stripe, Vercel.\nBased in Bangalore.', columns: 12, textAlign: 'left', fontSize: '18px', textColor: '#475569', lineHeight: '1.6' },
    ],
  },
  { id: uid('sp'), type: 'spacer', columns: 12, height: '80px' },
  {
    id: uid('sec'), type: 'section', columns: 12, padding: '64px 40px',
    children: [
      { id: uid(), type: 'paragraph', content: 'SELECTED WORK', columns: 12, fontSize: '12px', fontWeight: 'bold', textColor: '#475569', letterSpacing: '0.3em' },
      { id: uid(), type: 'spacer', columns: 12, height: '24px' },
      {
        id: uid(), type: 'grid', columns: 12, gridCols: 2, gap: '24px',
        children: [
          {
            id: uid(), type: 'card', columns: 6, padding: '32px', backgroundColor: '#f8fafc',
            children: [
              { id: uid(), type: 'heading', tag: 'h3', content: 'Acme Banking', columns: 12, fontSize: '24px', fontWeight: 'bold' },
              { id: uid(), type: 'paragraph', content: 'Mobile redesign · 2025', columns: 12, fontSize: '14px', textColor: '#475569' },
            ],
          },
          {
            id: uid(), type: 'card', columns: 6, padding: '32px', backgroundColor: '#f8fafc',
            children: [
              { id: uid(), type: 'heading', tag: 'h3', content: 'Helio CRM', columns: 12, fontSize: '24px', fontWeight: 'bold' },
              { id: uid(), type: 'paragraph', content: 'Identity system · 2024', columns: 12, fontSize: '14px', textColor: '#475569' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: uid('footer'), type: 'footer', columns: 12,
    padding: '48px 40px', gap: '24px',
    children: [
      { id: uid(), type: 'paragraph', content: '© 2026 Alex Morgan', columns: 6, fontSize: '13px', textColor: '#475569' },
      { id: uid(), type: 'link', content: 'Twitter ↗', href: '#', columns: 2, fontSize: '13px', textAlign: 'right' },
      { id: uid(), type: 'link', content: 'LinkedIn ↗', href: '#', columns: 2, fontSize: '13px', textAlign: 'right' },
      { id: uid(), type: 'link', content: 'Email ↗', href: '#', columns: 2, fontSize: '13px', textAlign: 'right' },
    ],
  },
]

/* ── 5. E-commerce ──────────────────────────────────────────────────── */
const ECOM_THEME: SiteTheme = {
  ...DEFAULT_THEME,
  primaryColor: '#7c3aed', accentColor: '#a78bfa',
  bgColor: '#faf5ff', textColor: '#1e1b4b', mutedColor: '#ede9fe',
  fontFamily: 'Inter', headingFont: 'Inter', borderRadius: 16,
}
const ECOM_ELEMENTS: WebElement[] = [
  {
    id: uid('nav'), type: 'navbar', columns: 12,
    backgroundColor: '#ffffff', padding: '16px 32px', gap: '24px', stickyNav: true,
    children: [
      { id: uid(), type: 'heading', tag: 'span', content: 'Lumen', columns: 3, fontWeight: 'bold', fontSize: '22px', textColor: '#7c3aed' },
      { id: uid(), type: 'link', content: 'Shop', href: '#', columns: 1, fontSize: '14px' },
      { id: uid(), type: 'link', content: 'Collections', href: '#', columns: 2, fontSize: '14px' },
      { id: uid(), type: 'link', content: 'About', href: '#', columns: 1, fontSize: '14px' },
      { id: uid(), type: 'button', content: 'Cart (0)', buttonVariant: 'primary', buttonSize: 'sm', columns: 2 },
    ],
  },
  {
    id: uid('hero'), type: 'hero', columns: 12,
    backgroundGradient: 'linear-gradient(180deg, #ede9fe 0%, #faf5ff 100%)', padding: '96px 32px',
    children: [
      { id: uid(), type: 'paragraph', content: 'NEW SUMMER 2026 COLLECTION', columns: 12, textAlign: 'center', fontSize: '12px', fontWeight: 'bold', textColor: '#7c3aed', letterSpacing: '0.3em' },
      { id: uid(), type: 'heading', tag: 'h1', content: 'Soft tones,\nbold statements.', columns: 12, textAlign: 'center', fontSize: '64px', fontWeight: 'bold', letterSpacing: '-0.03em', lineHeight: '1.05' },
      { id: uid(), type: 'paragraph', content: 'Sustainable apparel for the curious mind.', columns: 12, textAlign: 'center', fontSize: '18px', textColor: '#5b21b6', lineHeight: '1.6' },
      { id: uid(), type: 'button', content: 'Shop the collection', buttonVariant: 'primary', buttonSize: 'lg', columns: 12, textAlign: 'center' },
    ],
  },
  { id: uid('sp'), type: 'spacer', columns: 12, height: '64px' },
  {
    id: uid('grid'), type: 'grid', columns: 12, gridCols: 3, gap: '24px', padding: '0 32px',
    children: [
      {
        id: uid(), type: 'card', columns: 4, padding: '0', borderRadius: '16px', backgroundColor: '#ffffff', boxShadow: '0 8px 24px rgba(124,58,237,0.08)',
        children: [
          { id: uid(), type: 'image', columns: 12, height: '240px', src: '', backgroundColor: '#ede9fe' },
          { id: uid(), type: 'heading', tag: 'h3', content: 'Linen Tee · Sage', columns: 12, fontSize: '16px', fontWeight: '600', padding: '16px 20px 0' },
          { id: uid(), type: 'paragraph', content: '₹2,400', columns: 12, fontSize: '14px', textColor: '#7c3aed', fontWeight: 'bold', padding: '0 20px 16px' },
        ],
      },
      {
        id: uid(), type: 'card', columns: 4, padding: '0', borderRadius: '16px', backgroundColor: '#ffffff', boxShadow: '0 8px 24px rgba(124,58,237,0.08)',
        children: [
          { id: uid(), type: 'image', columns: 12, height: '240px', src: '', backgroundColor: '#fce7f3' },
          { id: uid(), type: 'heading', tag: 'h3', content: 'Wide-Leg Pants', columns: 12, fontSize: '16px', fontWeight: '600', padding: '16px 20px 0' },
          { id: uid(), type: 'paragraph', content: '₹4,200', columns: 12, fontSize: '14px', textColor: '#7c3aed', fontWeight: 'bold', padding: '0 20px 16px' },
        ],
      },
      {
        id: uid(), type: 'card', columns: 4, padding: '0', borderRadius: '16px', backgroundColor: '#ffffff', boxShadow: '0 8px 24px rgba(124,58,237,0.08)',
        children: [
          { id: uid(), type: 'image', columns: 12, height: '240px', src: '', backgroundColor: '#dbeafe' },
          { id: uid(), type: 'heading', tag: 'h3', content: 'Canvas Tote', columns: 12, fontSize: '16px', fontWeight: '600', padding: '16px 20px 0' },
          { id: uid(), type: 'paragraph', content: '₹1,200', columns: 12, fontSize: '14px', textColor: '#7c3aed', fontWeight: 'bold', padding: '0 20px 16px' },
        ],
      },
    ],
  },
  { id: uid('sp'), type: 'spacer', columns: 12, height: '64px' },
  {
    id: uid('footer'), type: 'footer', columns: 12,
    backgroundColor: '#1e1b4b', textColor: '#ffffff', padding: '40px 32px', gap: '24px',
    children: [
      { id: uid(), type: 'heading', tag: 'span', content: 'Lumen', columns: 3, fontWeight: 'bold', fontSize: '18px' },
      { id: uid(), type: 'paragraph', content: '© 2026 Lumen Co.', columns: 9, fontSize: '13px', textColor: '#c4b5fd', textAlign: 'right' },
    ],
  },
]

/* ── 6. Recruitment Agency ──────────────────────────────────────────── */
const RECRUIT_THEME: SiteTheme = {
  ...DEFAULT_THEME,
  primaryColor: '#0f766e', accentColor: '#14b8a6',
  bgColor: '#ffffff', textColor: '#134e4a', mutedColor: '#f0fdfa',
  fontFamily: 'Inter', headingFont: 'Inter', borderRadius: 8,
}
const RECRUIT_ELEMENTS: WebElement[] = [
  {
    id: uid('nav'), type: 'navbar', columns: 12,
    backgroundColor: '#ffffff', padding: '16px 32px', gap: '24px', stickyNav: true,
    children: [
      { id: uid(), type: 'heading', tag: 'span', content: 'Hireloop', columns: 3, fontWeight: 'bold', fontSize: '22px', textColor: '#0f766e' },
      { id: uid(), type: 'link', content: 'Jobs', href: '#', columns: 1, fontSize: '14px', fontWeight: '500' },
      { id: uid(), type: 'link', content: 'For Employers', href: '#', columns: 2, fontSize: '14px', fontWeight: '500' },
      { id: uid(), type: 'link', content: 'About', href: '#', columns: 1, fontSize: '14px', fontWeight: '500' },
      { id: uid(), type: 'button', content: 'Post a Job', buttonVariant: 'primary', buttonSize: 'sm', columns: 2 },
    ],
  },
  {
    id: uid('hero'), type: 'hero', columns: 12,
    backgroundGradient: 'linear-gradient(135deg, #f0fdfa 0%, #ffffff 100%)', padding: '96px 32px',
    children: [
      { id: uid(), type: 'paragraph', content: 'TRUSTED BY 200+ COMPANIES', columns: 12, textAlign: 'center', fontSize: '12px', fontWeight: 'bold', textColor: '#0f766e', letterSpacing: '0.2em' },
      { id: uid(), type: 'heading', tag: 'h1', content: 'Find your\ndream team.', columns: 12, textAlign: 'center', fontSize: '64px', fontWeight: 'bold', letterSpacing: '-0.03em', lineHeight: '1.05' },
      { id: uid(), type: 'paragraph', content: 'Connect with top tech and design talent across India.\nVerified profiles, faster hiring, better fit.', columns: 12, textAlign: 'center', fontSize: '18px', textColor: '#134e4a', lineHeight: '1.6' },
      { id: uid(), type: 'button', content: 'Browse Open Roles', buttonVariant: 'primary', buttonSize: 'lg', columns: 12, textAlign: 'center' },
    ],
  },
  { id: uid('sp'), type: 'spacer', columns: 12, height: '64px' },
  {
    id: uid('stats'), type: 'stats', columns: 12, gridCols: 4,
    backgroundColor: '#f0fdfa', padding: '48px 32px', gap: '24px',
    children: [
      { id: uid(), type: 'heading', tag: 'h2', content: '12,400+', columns: 3, textAlign: 'center', fontSize: '40px', fontWeight: 'bold', textColor: '#0f766e' },
      { id: uid(), type: 'heading', tag: 'h2', content: '850+', columns: 3, textAlign: 'center', fontSize: '40px', fontWeight: 'bold', textColor: '#0f766e' },
      { id: uid(), type: 'heading', tag: 'h2', content: '200+', columns: 3, textAlign: 'center', fontSize: '40px', fontWeight: 'bold', textColor: '#0f766e' },
      { id: uid(), type: 'heading', tag: 'h2', content: '21d', columns: 3, textAlign: 'center', fontSize: '40px', fontWeight: 'bold', textColor: '#0f766e' },
    ],
  },
  { id: uid('sp'), type: 'spacer', columns: 12, height: '64px' },
  {
    id: uid('cta'), type: 'cta', columns: 12,
    backgroundColor: '#0f766e', padding: '48px 40px', borderRadius: '16px',
    children: [
      { id: uid(), type: 'heading', tag: 'h2', content: 'Hiring? Get matched\nwith pre-vetted talent.', columns: 8, fontSize: '32px', fontWeight: 'bold', textColor: '#ffffff', letterSpacing: '-0.02em', lineHeight: '1.2' },
      { id: uid(), type: 'button', content: 'Talk to Sales', buttonVariant: 'secondary', buttonSize: 'lg', columns: 4, textAlign: 'right' },
    ],
  },
  { id: uid('sp'), type: 'spacer', columns: 12, height: '48px' },
  {
    id: uid('footer'), type: 'footer', columns: 12,
    backgroundColor: '#134e4a', textColor: '#ffffff', padding: '40px 32px', gap: '24px',
    children: [
      { id: uid(), type: 'heading', tag: 'span', content: 'Hireloop', columns: 4, fontWeight: 'bold', fontSize: '18px' },
      { id: uid(), type: 'paragraph', content: '© 2026 Hireloop · hello@hireloop.in', columns: 8, fontSize: '13px', textColor: '#99f6e4', textAlign: 'right' },
    ],
  },
]

/* ── 7. Apex — flagship template using every advanced feature ────────── */
const APEX_THEME: SiteTheme = {
  ...DEFAULT_THEME,
  primaryColor: '#7c3aed', secondaryColor: '#ec4899', accentColor: '#06b6d4',
  bgColor: '#0a0a14', textColor: '#f8fafc', mutedColor: '#1e1e2e',
  fontFamily: 'Inter', headingFont: 'Inter',
  baseFontSize: 16, borderRadius: 14, shadowStyle: 'strong', spacing: 'spacious',
}

const APEX_ELEMENTS: WebElement[] = [
  /* Announcement bar */
  {
    id: uid('ann'), type: 'announcement', columns: 12,
    backgroundGradient: 'linear-gradient(90deg, #7c3aed 0%, #ec4899 100%)', padding: '10px 16px',
    children: [
      { id: uid(), type: 'paragraph', content: '🚀 New: AI-powered analytics is here — try it free for 30 days', columns: 12, textAlign: 'center', fontSize: '13px', fontWeight: '500', textColor: '#ffffff' },
    ],
  },

  /* Sticky navbar */
  {
    id: uid('nav'), type: 'navbar', columns: 12,
    backgroundColor: '#0a0a14', textColor: '#f8fafc', padding: '18px 32px', gap: '24px', stickyNav: true,
    borderWidth: '0 0 1px 0', borderColor: '#1f1f2e', borderStyle: 'solid',
    children: [
      { id: uid(), type: 'heading', tag: 'span', content: 'APEX', columns: 2, fontWeight: 'bold', fontSize: '20px', letterSpacing: '0.05em' },
      { id: uid(), type: 'link', content: 'Product', href: '#product', columns: 1, fontSize: '14px', fontWeight: '500', textColor: '#cbd5e1' },
      { id: uid(), type: 'link', content: 'Pricing', href: '#pricing', columns: 1, fontSize: '14px', fontWeight: '500', textColor: '#cbd5e1' },
      { id: uid(), type: 'link', content: 'Customers', href: '#testimonials', columns: 1, fontSize: '14px', fontWeight: '500', textColor: '#cbd5e1' },
      { id: uid(), type: 'link', content: 'Blog', href: '#', columns: 1, fontSize: '14px', fontWeight: '500', textColor: '#cbd5e1' },
      { id: uid(), type: 'button', content: 'Sign in', buttonVariant: 'ghost', buttonSize: 'sm', columns: 2, textColor: '#f8fafc' },
      { id: uid(), type: 'button', content: 'Start free →', buttonVariant: 'primary', buttonSize: 'sm', columns: 2 },
    ],
  },

  /* Hero with badge + dual CTA + social proof */
  {
    id: uid('hero'), type: 'hero', columns: 12,
    backgroundGradient: 'radial-gradient(ellipse at top, #1e1b4b 0%, #0a0a14 60%)',
    padding: '120px 24px 80px', gap: '24px',
    children: [
      { id: uid(), type: 'badge', content: '⚡ Now with AI', columns: 12, textAlign: 'center', backgroundColor: '#7c3aed20', textColor: '#a78bfa', fontSize: '12px' },
      { id: uid(), type: 'heading', tag: 'h1', content: 'The platform powering\nthe next billion users', columns: 12, textAlign: 'center', fontSize: '72px', fontWeight: 'bold', letterSpacing: '-0.04em', lineHeight: '1', textColor: '#ffffff' },
      { id: uid(), type: 'paragraph', content: 'Apex is an all-in-one product analytics, experimentation, and customer\nintelligence platform built for modern engineering teams.', columns: 12, textAlign: 'center', fontSize: '20px', textColor: '#94a3b8', lineHeight: '1.6', maxWidth: '720px' },
      {
        id: uid(), type: 'row', columns: 12, gap: '12px', padding: '24px 0 0',
        children: [
          { id: uid(), type: 'button', content: 'Start for free', buttonVariant: 'primary', buttonSize: 'lg', columns: 6, textAlign: 'right' },
          { id: uid(), type: 'button', content: 'Book a demo', buttonVariant: 'outline', buttonSize: 'lg', columns: 6, textAlign: 'left', textColor: '#f8fafc', borderColor: '#334155', borderWidth: '1px', borderStyle: 'solid' },
        ],
      },
      { id: uid(), type: 'paragraph', content: 'No credit card · 14-day trial · Cancel anytime', columns: 12, textAlign: 'center', fontSize: '13px', textColor: '#64748b', padding: '8px 0 0' },
    ],
  },

  /* Logo cloud / social proof */
  {
    id: uid('logos'), type: 'logo-cloud', columns: 12,
    backgroundColor: '#0a0a14', padding: '48px 32px', gap: '12px',
    children: [
      { id: uid(), type: 'paragraph', content: 'TRUSTED BY PRODUCT TEAMS AT', columns: 12, textAlign: 'center', fontSize: '11px', fontWeight: 'bold', textColor: '#475569', letterSpacing: '0.3em', textTransform: 'uppercase' },
      {
        id: uid(), type: 'row', columns: 12, gap: '40px', padding: '24px 0 0',
        children: [
          { id: uid(), type: 'heading', tag: 'span', content: 'STRIPE', columns: 2, textAlign: 'center', fontSize: '20px', fontWeight: 'bold', textColor: '#64748b', letterSpacing: '0.1em' },
          { id: uid(), type: 'heading', tag: 'span', content: 'NOTION', columns: 2, textAlign: 'center', fontSize: '20px', fontWeight: 'bold', textColor: '#64748b', letterSpacing: '0.1em' },
          { id: uid(), type: 'heading', tag: 'span', content: 'VERCEL', columns: 2, textAlign: 'center', fontSize: '20px', fontWeight: 'bold', textColor: '#64748b', letterSpacing: '0.1em' },
          { id: uid(), type: 'heading', tag: 'span', content: 'LINEAR', columns: 2, textAlign: 'center', fontSize: '20px', fontWeight: 'bold', textColor: '#64748b', letterSpacing: '0.1em' },
          { id: uid(), type: 'heading', tag: 'span', content: 'FIGMA', columns: 2, textAlign: 'center', fontSize: '20px', fontWeight: 'bold', textColor: '#64748b', letterSpacing: '0.1em' },
          { id: uid(), type: 'heading', tag: 'span', content: 'CURSOR', columns: 2, textAlign: 'center', fontSize: '20px', fontWeight: 'bold', textColor: '#64748b', letterSpacing: '0.1em' },
        ],
      },
    ],
  },

  /* Stats band with counter components */
  {
    id: uid('stats'), type: 'stats', columns: 12,
    backgroundColor: '#0f0f1e', padding: '64px 32px',
    borderRadius: '0', gap: '24px',
    children: [
      {
        id: uid(), type: 'column', columns: 3, gap: '8px',
        children: [
          { id: uid(), type: 'stat-counter', content: '12M+', columns: 12, textAlign: 'center', textColor: '#a78bfa', fontSize: '48px' },
          { id: uid(), type: 'paragraph', content: 'Events tracked daily', columns: 12, textAlign: 'center', fontSize: '13px', textColor: '#94a3b8' },
        ],
      },
      {
        id: uid(), type: 'column', columns: 3, gap: '8px',
        children: [
          { id: uid(), type: 'stat-counter', content: '99.99%', columns: 12, textAlign: 'center', textColor: '#06b6d4', fontSize: '48px' },
          { id: uid(), type: 'paragraph', content: 'Uptime SLA', columns: 12, textAlign: 'center', fontSize: '13px', textColor: '#94a3b8' },
        ],
      },
      {
        id: uid(), type: 'column', columns: 3, gap: '8px',
        children: [
          { id: uid(), type: 'stat-counter', content: '180ms', columns: 12, textAlign: 'center', textColor: '#ec4899', fontSize: '48px' },
          { id: uid(), type: 'paragraph', content: 'p95 query latency', columns: 12, textAlign: 'center', fontSize: '13px', textColor: '#94a3b8' },
        ],
      },
      {
        id: uid(), type: 'column', columns: 3, gap: '8px',
        children: [
          { id: uid(), type: 'stat-counter', content: '4,200+', columns: 12, textAlign: 'center', textColor: '#f59e0b', fontSize: '48px' },
          { id: uid(), type: 'paragraph', content: 'Active teams', columns: 12, textAlign: 'center', fontSize: '13px', textColor: '#94a3b8' },
        ],
      },
    ],
  },

  /* Section header */
  { id: uid('sp'), type: 'spacer', columns: 12, height: '96px' },
  {
    id: uid('sec-h'), type: 'column', columns: 12, gap: '16px', padding: '0 24px',
    children: [
      { id: uid(), type: 'paragraph', content: 'PRODUCT', columns: 12, textAlign: 'center', fontSize: '12px', fontWeight: 'bold', textColor: '#a78bfa', letterSpacing: '0.3em', textTransform: 'uppercase' },
      { id: uid(), type: 'heading', tag: 'h2', content: 'Everything your team needs', columns: 12, textAlign: 'center', fontSize: '48px', fontWeight: 'bold', letterSpacing: '-0.03em', textColor: '#ffffff' },
      { id: uid(), type: 'paragraph', content: 'One platform for analytics, experimentation, session replay, and feature flags.', columns: 12, textAlign: 'center', fontSize: '17px', textColor: '#94a3b8', maxWidth: '600px' },
    ],
  },
  { id: uid('sp'), type: 'spacer', columns: 12, height: '48px' },

  /* TABS — interactive on preview, drop-zone bodies in editor */
  {
    id: uid('tabs'), type: 'tabs-block', columns: 12,
    padding: '0 24px', activeIndex: 0,
    children: [
      { id: uid(), type: 'heading', tag: 'span', content: 'Analytics', columns: 4, fontSize: '15px', fontWeight: '600', textColor: '#f8fafc' },
      {
        id: uid(), type: 'column', columns: 12, gap: '20px', minHeight: '320px',
        padding: '40px', backgroundColor: '#0f0f1e', borderRadius: '20px',
        borderWidth: '1px', borderColor: '#1e1e2e', borderStyle: 'solid',
        children: [
          { id: uid(), type: 'heading', tag: 'h3', content: 'Real-time product analytics', columns: 12, fontSize: '28px', fontWeight: 'bold', textColor: '#ffffff' },
          { id: uid(), type: 'paragraph', content: 'See what your users actually do — funnels, retention, cohorts, paths — without writing a single SQL query.', columns: 12, fontSize: '15px', textColor: '#94a3b8', lineHeight: '1.7' },
          { id: uid(), type: 'list', content: 'Funnels and conversion analysis\nUser paths and journey mapping\nRetention curves and cohort analysis\nReal-time dashboards', columns: 12, fontSize: '14px', textColor: '#cbd5e1' },
        ],
      },
      { id: uid(), type: 'heading', tag: 'span', content: 'Experimentation', columns: 4, fontSize: '15px', fontWeight: '600', textColor: '#f8fafc' },
      {
        id: uid(), type: 'column', columns: 12, gap: '20px', minHeight: '320px',
        padding: '40px', backgroundColor: '#0f0f1e', borderRadius: '20px',
        borderWidth: '1px', borderColor: '#1e1e2e', borderStyle: 'solid',
        children: [
          { id: uid(), type: 'heading', tag: 'h3', content: 'A/B test with confidence', columns: 12, fontSize: '28px', fontWeight: 'bold', textColor: '#ffffff' },
          { id: uid(), type: 'paragraph', content: 'Run multivariate experiments with proper statistical rigor. Built-in Bayesian and frequentist engines.', columns: 12, fontSize: '15px', textColor: '#94a3b8', lineHeight: '1.7' },
          { id: uid(), type: 'list', content: 'Bayesian + frequentist engines\nMultivariate testing\nFeature flagging built-in\nGuardrail metrics', columns: 12, fontSize: '14px', textColor: '#cbd5e1' },
        ],
      },
      { id: uid(), type: 'heading', tag: 'span', content: 'Session Replay', columns: 4, fontSize: '15px', fontWeight: '600', textColor: '#f8fafc' },
      {
        id: uid(), type: 'column', columns: 12, gap: '20px', minHeight: '320px',
        padding: '40px', backgroundColor: '#0f0f1e', borderRadius: '20px',
        borderWidth: '1px', borderColor: '#1e1e2e', borderStyle: 'solid',
        children: [
          { id: uid(), type: 'heading', tag: 'h3', content: 'Watch users in their natural habitat', columns: 12, fontSize: '28px', fontWeight: 'bold', textColor: '#ffffff' },
          { id: uid(), type: 'paragraph', content: 'Pixel-perfect session replays with privacy-first masking. Find rage clicks, dead clicks, and frustration loops.', columns: 12, fontSize: '15px', textColor: '#94a3b8', lineHeight: '1.7' },
          { id: uid(), type: 'list', content: 'Pixel-perfect playback\nAuto-detected rage clicks\nNetwork + console logs\nGDPR-safe masking', columns: 12, fontSize: '14px', textColor: '#cbd5e1' },
        ],
      },
      { id: uid(), type: 'heading', tag: 'span', content: 'Feature Flags', columns: 4, fontSize: '15px', fontWeight: '600', textColor: '#f8fafc' },
      {
        id: uid(), type: 'column', columns: 12, gap: '20px', minHeight: '320px',
        padding: '40px', backgroundColor: '#0f0f1e', borderRadius: '20px',
        borderWidth: '1px', borderColor: '#1e1e2e', borderStyle: 'solid',
        children: [
          { id: uid(), type: 'heading', tag: 'h3', content: 'Ship safely with feature flags', columns: 12, fontSize: '28px', fontWeight: 'bold', textColor: '#ffffff' },
          { id: uid(), type: 'paragraph', content: 'Roll out features to 1%, then 10%, then 100%. Kill-switch in milliseconds when something goes wrong.', columns: 12, fontSize: '15px', textColor: '#94a3b8', lineHeight: '1.7' },
          { id: uid(), type: 'list', content: 'Gradual rollouts\nTargeted releases\nKill switches\nLocal evaluation SDKs', columns: 12, fontSize: '14px', textColor: '#cbd5e1' },
        ],
      },
    ],
  },
  { id: uid('sp'), type: 'spacer', columns: 12, height: '120px' },

  /* STEPS — how it works */
  {
    id: uid('steps-h'), type: 'column', columns: 12, gap: '12px', padding: '0 24px',
    children: [
      { id: uid(), type: 'paragraph', content: 'GET STARTED', columns: 12, textAlign: 'center', fontSize: '12px', fontWeight: 'bold', textColor: '#06b6d4', letterSpacing: '0.3em', textTransform: 'uppercase' },
      { id: uid(), type: 'heading', tag: 'h2', content: 'From zero to insights in 60 seconds', columns: 12, textAlign: 'center', fontSize: '40px', fontWeight: 'bold', letterSpacing: '-0.03em', textColor: '#ffffff' },
    ],
  },
  { id: uid('sp'), type: 'spacer', columns: 12, height: '48px' },
  {
    id: uid('steps'), type: 'steps', columns: 12, padding: '0 32px',
    children: [
      { id: uid(), type: 'heading', tag: 'h3', content: 'Drop in the SDK', columns: 12, fontSize: '17px', fontWeight: '600', textColor: '#ffffff' },
      {
        id: uid(), type: 'column', columns: 12, gap: '8px', minHeight: '40px',
        children: [{ id: uid(), type: 'paragraph', content: 'One line of code in your app — npm install @apex/sdk and you\'re tracking events.', columns: 12, fontSize: '13px', textColor: '#94a3b8' }],
      },
      { id: uid(), type: 'heading', tag: 'h3', content: 'Define your metrics', columns: 12, fontSize: '17px', fontWeight: '600', textColor: '#ffffff' },
      {
        id: uid(), type: 'column', columns: 12, gap: '8px', minHeight: '40px',
        children: [{ id: uid(), type: 'paragraph', content: 'Pick what matters — sign-ups, activations, revenue. Apex auto-classifies the rest.', columns: 12, fontSize: '13px', textColor: '#94a3b8' }],
      },
      { id: uid(), type: 'heading', tag: 'h3', content: 'Ship + iterate', columns: 12, fontSize: '17px', fontWeight: '600', textColor: '#ffffff' },
      {
        id: uid(), type: 'column', columns: 12, gap: '8px', minHeight: '40px',
        children: [{ id: uid(), type: 'paragraph', content: 'Watch real-time impact. Run experiments. Roll back instantly when needed.', columns: 12, fontSize: '13px', textColor: '#94a3b8' }],
      },
    ],
  },
  { id: uid('sp'), type: 'spacer', columns: 12, height: '120px' },

  /* TIMELINE — the journey */
  {
    id: uid('tl-h'), type: 'column', columns: 12, gap: '12px', padding: '0 24px',
    children: [
      { id: uid(), type: 'paragraph', content: 'OUR JOURNEY', columns: 12, textAlign: 'center', fontSize: '12px', fontWeight: 'bold', textColor: '#ec4899', letterSpacing: '0.3em', textTransform: 'uppercase' },
      { id: uid(), type: 'heading', tag: 'h2', content: 'Built by engineers, for engineers', columns: 12, textAlign: 'center', fontSize: '40px', fontWeight: 'bold', letterSpacing: '-0.03em', textColor: '#ffffff' },
    ],
  },
  { id: uid('sp'), type: 'spacer', columns: 12, height: '48px' },
  {
    id: uid('tl'), type: 'timeline', columns: 12, padding: '24px 64px', maxWidth: '760px',
    children: [
      { id: uid(), type: 'heading', tag: 'h3', content: '2023 · The first commit', columns: 12, fontSize: '18px', fontWeight: '600', textColor: '#ffffff' },
      {
        id: uid(), type: 'column', columns: 12, gap: '6px', minHeight: '40px',
        children: [{ id: uid(), type: 'paragraph', content: 'Two engineers in a kitchen frustrated by stale dashboards and 30-second query times.', columns: 12, fontSize: '14px', textColor: '#94a3b8' }],
      },
      { id: uid(), type: 'heading', tag: 'h3', content: '2024 · YC W24 + 100 design partners', columns: 12, fontSize: '18px', fontWeight: '600', textColor: '#ffffff' },
      {
        id: uid(), type: 'column', columns: 12, gap: '6px', minHeight: '40px',
        children: [{ id: uid(), type: 'paragraph', content: 'Joined Y Combinator and shipped the v1 to 100 design partners under NDA.', columns: 12, fontSize: '14px', textColor: '#94a3b8' }],
      },
      { id: uid(), type: 'heading', tag: 'h3', content: '2025 · Series A · $32M', columns: 12, fontSize: '18px', fontWeight: '600', textColor: '#ffffff' },
      {
        id: uid(), type: 'column', columns: 12, gap: '6px', minHeight: '40px',
        children: [{ id: uid(), type: 'paragraph', content: 'Closed Series A led by Sequoia. Public launch reached #1 on Product Hunt.', columns: 12, fontSize: '14px', textColor: '#94a3b8' }],
      },
      { id: uid(), type: 'heading', tag: 'h3', content: '2026 · 4,200 teams · You?', columns: 12, fontSize: '18px', fontWeight: '600', textColor: '#a78bfa' },
      {
        id: uid(), type: 'column', columns: 12, gap: '6px', minHeight: '40px',
        children: [{ id: uid(), type: 'paragraph', content: 'Trusted by 4,200+ product teams worldwide. Sustainable growth, profitable since Q3.', columns: 12, fontSize: '14px', textColor: '#94a3b8' }],
      },
    ],
  },
  { id: uid('sp'), type: 'spacer', columns: 12, height: '120px' },

  /* CAROUSEL — testimonials */
  {
    id: uid('test-h'), type: 'column', columns: 12, gap: '12px', padding: '0 24px',
    children: [
      { id: uid(), type: 'paragraph', content: 'CUSTOMERS', columns: 12, textAlign: 'center', fontSize: '12px', fontWeight: 'bold', textColor: '#f59e0b', letterSpacing: '0.3em', textTransform: 'uppercase' },
      { id: uid(), type: 'heading', tag: 'h2', content: 'Loved by product teams worldwide', columns: 12, textAlign: 'center', fontSize: '40px', fontWeight: 'bold', letterSpacing: '-0.03em', textColor: '#ffffff' },
    ],
  },
  { id: uid('sp'), type: 'spacer', columns: 12, height: '40px' },
  {
    id: uid('car'), type: 'carousel', columns: 12, padding: '0 32px', gap: '20px', activeIndex: 0,
    children: [
      {
        id: uid(), type: 'column', columns: 4, padding: '32px', gap: '16px', minHeight: '260px',
        backgroundColor: '#0f0f1e', borderRadius: '20px',
        borderWidth: '1px', borderColor: '#1e1e2e', borderStyle: 'solid',
        children: [
          { id: uid(), type: 'rating', content: '5', columns: 12 },
          { id: uid(), type: 'paragraph', content: '"Replaced three tools and a $40k/year contract. Apex paid for itself in two weeks."', columns: 12, fontSize: '17px', textColor: '#f1f5f9', lineHeight: '1.6' },
          { id: uid(), type: 'paragraph', content: 'Sarah Chen · VP Product, Linear', columns: 12, fontSize: '13px', textColor: '#94a3b8', fontWeight: '500' },
        ],
      },
      {
        id: uid(), type: 'column', columns: 4, padding: '32px', gap: '16px', minHeight: '260px',
        backgroundColor: '#0f0f1e', borderRadius: '20px',
        borderWidth: '1px', borderColor: '#1e1e2e', borderStyle: 'solid',
        children: [
          { id: uid(), type: 'rating', content: '5', columns: 12 },
          { id: uid(), type: 'paragraph', content: '"The query latency is genuinely magic. Queries that took minutes now run in milliseconds."', columns: 12, fontSize: '17px', textColor: '#f1f5f9', lineHeight: '1.6' },
          { id: uid(), type: 'paragraph', content: 'Marcus Rivera · Staff Engineer, Vercel', columns: 12, fontSize: '13px', textColor: '#94a3b8', fontWeight: '500' },
        ],
      },
      {
        id: uid(), type: 'column', columns: 4, padding: '32px', gap: '16px', minHeight: '260px',
        backgroundColor: '#0f0f1e', borderRadius: '20px',
        borderWidth: '1px', borderColor: '#1e1e2e', borderStyle: 'solid',
        children: [
          { id: uid(), type: 'rating', content: '5', columns: 12 },
          { id: uid(), type: 'paragraph', content: '"Onboarded our 80-person product team in a day. The shared dashboards changed everything."', columns: 12, fontSize: '17px', textColor: '#f1f5f9', lineHeight: '1.6' },
          { id: uid(), type: 'paragraph', content: 'Priya Shah · CPO, Notion', columns: 12, fontSize: '13px', textColor: '#94a3b8', fontWeight: '500' },
        ],
      },
      {
        id: uid(), type: 'column', columns: 4, padding: '32px', gap: '16px', minHeight: '260px',
        backgroundColor: '#0f0f1e', borderRadius: '20px',
        borderWidth: '1px', borderColor: '#1e1e2e', borderStyle: 'solid',
        children: [
          { id: uid(), type: 'rating', content: '5', columns: 12 },
          { id: uid(), type: 'paragraph', content: '"Best investment we\'ve made this year. The session replay alone caught 12 critical bugs."', columns: 12, fontSize: '17px', textColor: '#f1f5f9', lineHeight: '1.6' },
          { id: uid(), type: 'paragraph', content: 'James Kim · Engineering Lead, Stripe', columns: 12, fontSize: '13px', textColor: '#94a3b8', fontWeight: '500' },
        ],
      },
    ],
  },
  { id: uid('sp'), type: 'spacer', columns: 12, height: '120px' },

  /* COUNTDOWN — limited time offer */
  {
    id: uid('cd'), type: 'sale-countdown', columns: 12,
    backgroundGradient: 'linear-gradient(135deg, #7c3aed 0%, #ec4899 100%)',
    padding: '64px 32px', gap: '20px', borderRadius: '24px',
    margin: '0 32px',
    children: [
      { id: uid(), type: 'paragraph', content: 'BLACK FRIDAY · 50% OFF', columns: 12, textAlign: 'center', fontSize: '12px', fontWeight: 'bold', letterSpacing: '0.4em', textColor: '#ffffff' },
      { id: uid(), type: 'heading', tag: 'h2', content: 'Lifetime deal ends in', columns: 12, textAlign: 'center', fontSize: '40px', fontWeight: 'bold', textColor: '#ffffff', letterSpacing: '-0.03em' },
      { id: uid(), type: 'countdown', content: '72', columns: 12, textColor: '#ffffff' },
      { id: uid(), type: 'button', content: 'Lock in lifetime pricing →', buttonVariant: 'secondary', buttonSize: 'lg', columns: 12, textAlign: 'center', backgroundColor: '#ffffff', textColor: '#7c3aed' },
    ],
  },
  { id: uid('sp'), type: 'spacer', columns: 12, height: '120px' },

  /* PRICING */
  {
    id: uid('pri-h'), type: 'column', columns: 12, gap: '12px', padding: '0 24px',
    children: [
      { id: uid(), type: 'paragraph', content: 'PRICING', columns: 12, textAlign: 'center', fontSize: '12px', fontWeight: 'bold', textColor: '#10b981', letterSpacing: '0.3em', textTransform: 'uppercase' },
      { id: uid(), type: 'heading', tag: 'h2', content: 'Pricing that scales with you', columns: 12, textAlign: 'center', fontSize: '40px', fontWeight: 'bold', letterSpacing: '-0.03em', textColor: '#ffffff' },
      { id: uid(), type: 'paragraph', content: 'Free up to 1M events. Pay only for what you use. No seats, ever.', columns: 12, textAlign: 'center', fontSize: '17px', textColor: '#94a3b8' },
    ],
  },
  { id: uid('sp'), type: 'spacer', columns: 12, height: '40px' },
  {
    id: uid('pri-row'), type: 'row', columns: 12, gap: '20px', padding: '0 32px',
    children: [
      {
        id: uid(), type: 'pricing-card', columns: 4, padding: '40px',
        backgroundColor: '#0f0f1e', borderRadius: '20px', gap: '20px',
        borderWidth: '1px', borderColor: '#1e1e2e', borderStyle: 'solid',
        children: [
          { id: uid(), type: 'heading', tag: 'span', content: 'Starter', columns: 12, fontSize: '14px', fontWeight: '600', textColor: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.1em' },
          { id: uid(), type: 'heading', tag: 'h3', content: 'Free', columns: 12, fontSize: '48px', fontWeight: 'bold', textColor: '#ffffff', letterSpacing: '-0.03em' },
          { id: uid(), type: 'paragraph', content: 'Up to 1M events / month. Solo founders & small teams.', columns: 12, fontSize: '14px', textColor: '#94a3b8' },
          { id: uid(), type: 'list', content: '1M events / month\nUnlimited team members\n7-day data retention\nCommunity support', columns: 12, fontSize: '13px', textColor: '#cbd5e1' },
          { id: uid(), type: 'button', content: 'Get started', buttonVariant: 'outline', buttonSize: 'md', columns: 12, textColor: '#f8fafc', borderColor: '#334155' },
        ],
      },
      {
        id: uid(), type: 'pricing-card', columns: 4, padding: '40px',
        backgroundGradient: 'linear-gradient(180deg, #7c3aed20 0%, #1e1b4b 100%)',
        borderRadius: '20px', gap: '20px',
        borderWidth: '2px', borderColor: '#7c3aed', borderStyle: 'solid',
        children: [
          { id: uid(), type: 'badge', content: 'MOST POPULAR', columns: 12, backgroundColor: '#7c3aed', textColor: '#ffffff', fontSize: '11px' },
          { id: uid(), type: 'heading', tag: 'span', content: 'Growth', columns: 12, fontSize: '14px', fontWeight: '600', textColor: '#a78bfa', textTransform: 'uppercase', letterSpacing: '0.1em' },
          { id: uid(), type: 'heading', tag: 'h3', content: '$99', columns: 12, fontSize: '48px', fontWeight: 'bold', textColor: '#ffffff', letterSpacing: '-0.03em' },
          { id: uid(), type: 'paragraph', content: 'For growing product teams shipping fast.', columns: 12, fontSize: '14px', textColor: '#cbd5e1' },
          { id: uid(), type: 'list', content: '50M events / month\nA/B testing + flags\nSession replay\n90-day retention\nPriority support', columns: 12, fontSize: '13px', textColor: '#e2e8f0' },
          { id: uid(), type: 'button', content: 'Start free trial', buttonVariant: 'primary', buttonSize: 'md', columns: 12 },
        ],
      },
      {
        id: uid(), type: 'pricing-card', columns: 4, padding: '40px',
        backgroundColor: '#0f0f1e', borderRadius: '20px', gap: '20px',
        borderWidth: '1px', borderColor: '#1e1e2e', borderStyle: 'solid',
        children: [
          { id: uid(), type: 'heading', tag: 'span', content: 'Enterprise', columns: 12, fontSize: '14px', fontWeight: '600', textColor: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.1em' },
          { id: uid(), type: 'heading', tag: 'h3', content: 'Custom', columns: 12, fontSize: '48px', fontWeight: 'bold', textColor: '#ffffff', letterSpacing: '-0.03em' },
          { id: uid(), type: 'paragraph', content: 'For large orgs with custom requirements.', columns: 12, fontSize: '14px', textColor: '#94a3b8' },
          { id: uid(), type: 'list', content: 'Unlimited events\nSSO + SCIM\n2-year retention\nDedicated success manager\nCustom contracts + invoicing', columns: 12, fontSize: '13px', textColor: '#cbd5e1' },
          { id: uid(), type: 'button', content: 'Contact sales', buttonVariant: 'outline', buttonSize: 'md', columns: 12, textColor: '#f8fafc', borderColor: '#334155' },
        ],
      },
    ],
  },
  { id: uid('sp'), type: 'spacer', columns: 12, height: '120px' },

  /* ACCORDION FAQ */
  {
    id: uid('faq-h'), type: 'column', columns: 12, gap: '12px', padding: '0 24px',
    children: [
      { id: uid(), type: 'paragraph', content: 'FAQ', columns: 12, textAlign: 'center', fontSize: '12px', fontWeight: 'bold', textColor: '#06b6d4', letterSpacing: '0.3em', textTransform: 'uppercase' },
      { id: uid(), type: 'heading', tag: 'h2', content: 'Frequently asked questions', columns: 12, textAlign: 'center', fontSize: '40px', fontWeight: 'bold', letterSpacing: '-0.03em', textColor: '#ffffff' },
    ],
  },
  { id: uid('sp'), type: 'spacer', columns: 12, height: '48px' },
  {
    id: uid('acc'), type: 'accordion', columns: 12, padding: '0 24px', maxWidth: '760px', gap: '0',
    children: [
      { id: uid(), type: 'heading', tag: 'h3', content: 'How does Apex pricing work?', columns: 12, fontSize: '17px', fontWeight: '600', textColor: '#ffffff' },
      {
        id: uid(), type: 'column', columns: 12, gap: '8px', minHeight: '40px',
        children: [{ id: uid(), type: 'paragraph', content: 'Pay only for events ingested. No seat limits. No surprise bills — set hard caps and we\'ll alert before you hit them.', columns: 12, fontSize: '15px', textColor: '#94a3b8', lineHeight: '1.7' }],
      },
      { id: uid(), type: 'heading', tag: 'h3', content: 'Can I migrate from Mixpanel or Amplitude?', columns: 12, fontSize: '17px', fontWeight: '600', textColor: '#ffffff' },
      {
        id: uid(), type: 'column', columns: 12, gap: '8px', minHeight: '40px',
        children: [{ id: uid(), type: 'paragraph', content: 'Yes — our migration tool imports all your historical data and reconfigures dashboards. Most teams move in under a week.', columns: 12, fontSize: '15px', textColor: '#94a3b8', lineHeight: '1.7' }],
      },
      { id: uid(), type: 'heading', tag: 'h3', content: 'Where is my data stored?', columns: 12, fontSize: '17px', fontWeight: '600', textColor: '#ffffff' },
      {
        id: uid(), type: 'column', columns: 12, gap: '8px', minHeight: '40px',
        children: [{ id: uid(), type: 'paragraph', content: 'AWS us-east-1 by default; EU, APAC, and on-premise options available. SOC 2 Type II, HIPAA, GDPR compliant.', columns: 12, fontSize: '15px', textColor: '#94a3b8', lineHeight: '1.7' }],
      },
      { id: uid(), type: 'heading', tag: 'h3', content: 'Do you support self-hosting?', columns: 12, fontSize: '17px', fontWeight: '600', textColor: '#ffffff' },
      {
        id: uid(), type: 'column', columns: 12, gap: '8px', minHeight: '40px',
        children: [{ id: uid(), type: 'paragraph', content: 'Yes — Enterprise customers can deploy in their own VPC with our Kubernetes operator. Same features, fully isolated.', columns: 12, fontSize: '15px', textColor: '#94a3b8', lineHeight: '1.7' }],
      },
      { id: uid(), type: 'heading', tag: 'h3', content: 'How fast is implementation?', columns: 12, fontSize: '17px', fontWeight: '600', textColor: '#ffffff' },
      {
        id: uid(), type: 'column', columns: 12, gap: '8px', minHeight: '40px',
        children: [{ id: uid(), type: 'paragraph', content: 'Drop in our SDK and you\'re live in 5 minutes. Auto-instrumentation captures pageviews and clicks out of the box.', columns: 12, fontSize: '15px', textColor: '#94a3b8', lineHeight: '1.7' }],
      },
    ],
  },
  { id: uid('sp'), type: 'spacer', columns: 12, height: '120px' },

  /* TRUST BADGES — security row */
  {
    id: uid('trust'), type: 'trust-badges', columns: 12, padding: '32px', gap: '16px',
    children: [
      {
        id: uid(), type: 'feature', columns: 3, padding: '24px', backgroundColor: '#0f0f1e', borderRadius: '16px',
        borderWidth: '1px', borderColor: '#1e1e2e', borderStyle: 'solid',
        children: [
          { id: uid(), type: 'icon', content: 'shield', columns: 12, textAlign: 'center', fontSize: '28px', textColor: '#10b981' },
          { id: uid(), type: 'paragraph', content: 'SOC 2 Type II', columns: 12, textAlign: 'center', fontSize: '14px', fontWeight: '600', textColor: '#ffffff' },
          { id: uid(), type: 'paragraph', content: 'Audited annually', columns: 12, textAlign: 'center', fontSize: '12px', textColor: '#94a3b8' },
        ],
      },
      {
        id: uid(), type: 'feature', columns: 3, padding: '24px', backgroundColor: '#0f0f1e', borderRadius: '16px',
        borderWidth: '1px', borderColor: '#1e1e2e', borderStyle: 'solid',
        children: [
          { id: uid(), type: 'icon', content: 'check', columns: 12, textAlign: 'center', fontSize: '28px', textColor: '#06b6d4' },
          { id: uid(), type: 'paragraph', content: 'GDPR + HIPAA', columns: 12, textAlign: 'center', fontSize: '14px', fontWeight: '600', textColor: '#ffffff' },
          { id: uid(), type: 'paragraph', content: 'EU + US compliant', columns: 12, textAlign: 'center', fontSize: '12px', textColor: '#94a3b8' },
        ],
      },
      {
        id: uid(), type: 'feature', columns: 3, padding: '24px', backgroundColor: '#0f0f1e', borderRadius: '16px',
        borderWidth: '1px', borderColor: '#1e1e2e', borderStyle: 'solid',
        children: [
          { id: uid(), type: 'icon', content: 'zap', columns: 12, textAlign: 'center', fontSize: '28px', textColor: '#a78bfa' },
          { id: uid(), type: 'paragraph', content: '99.99% Uptime', columns: 12, textAlign: 'center', fontSize: '14px', fontWeight: '600', textColor: '#ffffff' },
          { id: uid(), type: 'paragraph', content: 'Multi-region failover', columns: 12, textAlign: 'center', fontSize: '12px', textColor: '#94a3b8' },
        ],
      },
      {
        id: uid(), type: 'feature', columns: 3, padding: '24px', backgroundColor: '#0f0f1e', borderRadius: '16px',
        borderWidth: '1px', borderColor: '#1e1e2e', borderStyle: 'solid',
        children: [
          { id: uid(), type: 'icon', content: 'star', columns: 12, textAlign: 'center', fontSize: '28px', textColor: '#f59e0b' },
          { id: uid(), type: 'paragraph', content: 'SSO + SCIM', columns: 12, textAlign: 'center', fontSize: '14px', fontWeight: '600', textColor: '#ffffff' },
          { id: uid(), type: 'paragraph', content: 'Okta, Auth0, Azure AD', columns: 12, textAlign: 'center', fontSize: '12px', textColor: '#94a3b8' },
        ],
      },
    ],
  },
  { id: uid('sp'), type: 'spacer', columns: 12, height: '120px' },

  /* NEWSLETTER */
  {
    id: uid('news'), type: 'newsletter', columns: 12,
    backgroundGradient: 'linear-gradient(135deg, #1e1b4b 0%, #0a0a14 100%)',
    padding: '80px 48px', borderRadius: '24px', margin: '0 32px',
    borderWidth: '1px', borderColor: '#312e81', borderStyle: 'solid',
    children: [
      { id: uid(), type: 'heading', tag: 'h2', content: 'Get monthly product insights', columns: 12, textAlign: 'center', fontSize: '36px', fontWeight: 'bold', letterSpacing: '-0.03em', textColor: '#ffffff' },
      { id: uid(), type: 'paragraph', content: 'Curated case studies and engineering posts from the Apex team. No spam, ever.', columns: 12, textAlign: 'center', fontSize: '16px', textColor: '#cbd5e1' },
    ],
  },
  { id: uid('sp'), type: 'spacer', columns: 12, height: '96px' },

  /* FINAL CTA */
  {
    id: uid('cta'), type: 'cta', columns: 12,
    backgroundColor: '#0f0f1e', padding: '80px 48px', borderRadius: '0',
    children: [
      {
        id: uid(), type: 'column', columns: 8, gap: '12px',
        children: [
          { id: uid(), type: 'heading', tag: 'h2', content: 'Ready to ship faster?', columns: 12, fontSize: '36px', fontWeight: 'bold', letterSpacing: '-0.03em', textColor: '#ffffff' },
          { id: uid(), type: 'paragraph', content: 'Start with our free tier. No credit card required. Cancel anytime.', columns: 12, fontSize: '16px', textColor: '#94a3b8' },
        ],
      },
      { id: uid(), type: 'button', content: 'Start free →', buttonVariant: 'primary', buttonSize: 'lg', columns: 4, textAlign: 'right' },
    ],
  },

  /* FOOTER */
  {
    id: uid('footer'), type: 'footer', columns: 12,
    backgroundColor: '#06060f', textColor: '#94a3b8', padding: '48px 32px', gap: '32px',
    borderWidth: '1px 0 0 0', borderColor: '#1e1e2e', borderStyle: 'solid',
    children: [
      {
        id: uid(), type: 'column', columns: 4, gap: '12px',
        children: [
          { id: uid(), type: 'heading', tag: 'span', content: 'APEX', columns: 12, fontWeight: 'bold', fontSize: '20px', textColor: '#ffffff', letterSpacing: '0.05em' },
          { id: uid(), type: 'paragraph', content: 'The platform powering the next billion users.', columns: 12, fontSize: '13px', textColor: '#64748b' },
          { id: uid(), type: 'social-bar', content: 'twitter linkedin github youtube', columns: 12, gap: '12px' },
        ],
      },
      {
        id: uid(), type: 'column', columns: 2, gap: '8px',
        children: [
          { id: uid(), type: 'heading', tag: 'span', content: 'PRODUCT', columns: 12, fontSize: '11px', fontWeight: 'bold', textColor: '#475569', letterSpacing: '0.2em' },
          { id: uid(), type: 'link', content: 'Analytics', href: '#', columns: 12, fontSize: '13px', textColor: '#94a3b8' },
          { id: uid(), type: 'link', content: 'Experiments', href: '#', columns: 12, fontSize: '13px', textColor: '#94a3b8' },
          { id: uid(), type: 'link', content: 'Session Replay', href: '#', columns: 12, fontSize: '13px', textColor: '#94a3b8' },
          { id: uid(), type: 'link', content: 'Feature Flags', href: '#', columns: 12, fontSize: '13px', textColor: '#94a3b8' },
        ],
      },
      {
        id: uid(), type: 'column', columns: 2, gap: '8px',
        children: [
          { id: uid(), type: 'heading', tag: 'span', content: 'COMPANY', columns: 12, fontSize: '11px', fontWeight: 'bold', textColor: '#475569', letterSpacing: '0.2em' },
          { id: uid(), type: 'link', content: 'About', href: '#', columns: 12, fontSize: '13px', textColor: '#94a3b8' },
          { id: uid(), type: 'link', content: 'Blog', href: '#', columns: 12, fontSize: '13px', textColor: '#94a3b8' },
          { id: uid(), type: 'link', content: 'Careers', href: '#', columns: 12, fontSize: '13px', textColor: '#94a3b8' },
          { id: uid(), type: 'link', content: 'Press', href: '#', columns: 12, fontSize: '13px', textColor: '#94a3b8' },
        ],
      },
      {
        id: uid(), type: 'column', columns: 2, gap: '8px',
        children: [
          { id: uid(), type: 'heading', tag: 'span', content: 'RESOURCES', columns: 12, fontSize: '11px', fontWeight: 'bold', textColor: '#475569', letterSpacing: '0.2em' },
          { id: uid(), type: 'link', content: 'Docs', href: '#', columns: 12, fontSize: '13px', textColor: '#94a3b8' },
          { id: uid(), type: 'link', content: 'Changelog', href: '#', columns: 12, fontSize: '13px', textColor: '#94a3b8' },
          { id: uid(), type: 'link', content: 'Status', href: '#', columns: 12, fontSize: '13px', textColor: '#94a3b8' },
          { id: uid(), type: 'link', content: 'Security', href: '#', columns: 12, fontSize: '13px', textColor: '#94a3b8' },
        ],
      },
      {
        id: uid(), type: 'column', columns: 2, gap: '8px',
        children: [
          { id: uid(), type: 'heading', tag: 'span', content: 'LEGAL', columns: 12, fontSize: '11px', fontWeight: 'bold', textColor: '#475569', letterSpacing: '0.2em' },
          { id: uid(), type: 'link', content: 'Privacy', href: '#', columns: 12, fontSize: '13px', textColor: '#94a3b8' },
          { id: uid(), type: 'link', content: 'Terms', href: '#', columns: 12, fontSize: '13px', textColor: '#94a3b8' },
          { id: uid(), type: 'link', content: 'DPA', href: '#', columns: 12, fontSize: '13px', textColor: '#94a3b8' },
          { id: uid(), type: 'link', content: 'Cookie policy', href: '#', columns: 12, fontSize: '13px', textColor: '#94a3b8' },
        ],
      },
      {
        id: uid(), type: 'paragraph', content: '© 2026 Apex Inc. · Made by engineers who got tired of bad analytics.',
        columns: 12, textAlign: 'center', fontSize: '12px', textColor: '#475569', padding: '24px 0 0',
        borderWidth: '1px 0 0 0', borderColor: '#1e1e2e', borderStyle: 'solid',
      },
    ],
  },
]

/* ── Registry ───────────────────────────────────────────────────────── */
export const WEBSITE_TEMPLATES: WebsiteTemplate[] = [
  {
    id: 'apex-flagship',
    name: 'Apex · Flagship',
    description: 'Dark, modern startup landing showcasing every advanced feature — interactive tabs, accordion FAQ, testimonial carousel, real-time countdown, timeline, multi-step onboarding, gradient pricing, and a 5-column footer.',
    category: 'business', accent: '#7c3aed',
    settings: homeSettings('Apex', 'Apex — The platform powering the next billion users', 'All-in-one product analytics, experimentation, and customer intelligence for modern engineering teams.'),
    theme: APEX_THEME, elements: APEX_ELEMENTS,
  },
  {
    id: 'modern-saas',
    name: 'Modern SaaS',
    description: 'Clean, conversion-focused landing for software products. Hero, features, gradient CTA.',
    category: 'business', accent: '#3b82f6',
    settings: homeSettings('Nimbus', 'Nimbus — Ship at the speed of thought', 'The collaborative platform engineering teams use to plan, build, and ship modern software.'),
    theme: SAAS_THEME, elements: SAAS_ELEMENTS,
  },
  {
    id: 'creative-agency',
    name: 'Creative Agency',
    description: 'Bold, dark studio site with oversized typography and orange accents.',
    category: 'agency', accent: '#f97316',
    settings: homeSettings('STUDIO/9', 'STUDIO/9 — A creative studio', 'We design identity systems and digital experiences for brave brands.'),
    theme: AGENCY_THEME, elements: AGENCY_ELEMENTS,
  },
  {
    id: 'restaurant',
    name: 'Italian Restaurant',
    description: 'Warm, classic restaurant landing with menu cards and reservation CTA.',
    category: 'restaurant', accent: '#b91c1c',
    settings: homeSettings('Bella Cucina', 'Bella Cucina — Authentic Italian', 'Hand-tossed sourdough, slow-cooked sauces, and four generations of family recipes.'),
    theme: RESTAURANT_THEME, elements: RESTAURANT_ELEMENTS,
  },
  {
    id: 'minimal-portfolio',
    name: 'Minimal Portfolio',
    description: 'Black-and-white personal site for designers and writers. Type-driven, content first.',
    category: 'portfolio', accent: '#0f172a',
    settings: homeSettings('Alex Morgan', 'Alex Morgan — Product Designer', 'Product designer and brand systems thinker, currently at Acme.'),
    theme: PORTFOLIO_THEME, elements: PORTFOLIO_ELEMENTS,
  },
  {
    id: 'ecommerce-soft',
    name: 'E-commerce · Soft',
    description: 'Pastel apparel store with hero, featured product grid, and lavender accents.',
    category: 'ecommerce', accent: '#7c3aed',
    settings: homeSettings('Lumen', 'Lumen — Sustainable apparel', 'Soft tones, bold statements. Sustainable apparel for the curious mind.'),
    theme: ECOM_THEME, elements: ECOM_ELEMENTS,
  },
  {
    id: 'recruitment-agency',
    name: 'Recruitment Agency',
    description: 'Trust-driven hiring platform with stats band and dual employer/candidate CTAs.',
    category: 'recruitment', accent: '#0f766e',
    settings: homeSettings('Hireloop', 'Hireloop — Find your dream team', 'Connect with top tech and design talent across India. Verified profiles, faster hiring.'),
    theme: RECRUIT_THEME, elements: RECRUIT_ELEMENTS,
  },
  // ── 12 e-commerce starters ──────────────────────────────────────────
  ...ECOMMERCE_TEMPLATES,
]

export function getTemplateById(id: string): WebsiteTemplate | undefined {
  return WEBSITE_TEMPLATES.find((t) => t.id === id)
}

/* ── Per-template draft storage ─────────────────────────────────────── */
const TEMPLATE_KEY_PREFIX = 'tracket-advance-template-'

function templateKey(id: string) { return `${TEMPLATE_KEY_PREFIX}${id}` }

/** Load a user-saved version of a template, or null if untouched. */
export function loadTemplateDraft(id: string): WebsiteProject | null {
  try {
    const stored = localStorage.getItem(templateKey(id))
    if (!stored) return null
    const parsed = JSON.parse(stored)
    return {
      settings: parsed.settings,
      theme: parsed.theme,
      elements: parsed.elements || [],
      pages_data: parsed.pages_data || {},
      customComponents: parsed.customComponents || [],
      publishedAt: parsed.publishedAt || null,
      updatedAt: parsed.updatedAt || new Date().toISOString(),
      createdAt: parsed.createdAt || new Date().toISOString(),
      version: parsed.version || 1,
    }
  } catch {
    return null
  }
}

export function saveTemplateDraft(id: string, project: Omit<WebsiteProject, 'createdAt'>): void {
  try {
    const existing = loadTemplateDraft(id)
    const data: WebsiteProject = {
      ...project,
      createdAt: existing?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    localStorage.setItem(templateKey(id), JSON.stringify(data))
  } catch {}
}

export function clearTemplateDraft(id: string): void {
  localStorage.removeItem(templateKey(id))
}

/** Get the effective project for a template id: user draft if it exists, otherwise the seed. */
export function resolveTemplateProject(id: string): WebsiteProject | null {
  const tpl = getTemplateById(id)
  if (!tpl) return null
  const draft = loadTemplateDraft(id)
  if (draft) return draft
  const now = new Date().toISOString()
  return {
    settings: tpl.settings,
    theme: tpl.theme,
    elements: tpl.elements,
    pages_data: { [tpl.settings.activePageId]: tpl.elements },
    customComponents: [] as CustomComponent[],
    publishedAt: null,
    updatedAt: now,
    createdAt: now,
    version: 1,
  }
}

/** True when the user has saved edits to this template (vs. the seed). */
export function hasTemplateEdits(id: string): boolean {
  return !!localStorage.getItem(templateKey(id))
}

