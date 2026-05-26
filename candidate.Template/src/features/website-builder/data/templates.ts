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

/* ── Registry ───────────────────────────────────────────────────────── */
export const WEBSITE_TEMPLATES: WebsiteTemplate[] = [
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
const TEMPLATE_KEY_PREFIX = 'tracket-website-template-'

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

