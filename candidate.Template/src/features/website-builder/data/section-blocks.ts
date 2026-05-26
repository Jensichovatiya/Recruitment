/**
 * Website Builder — pre-built section blocks ("section templates").
 * Drop-in WebElement subtrees the user can insert as a single unit.
 * Each section is a self-contained design (hero, CTA, features, etc.)
 * that lives inside a single top-level container.
 */
import type { WebElement } from '../types'

let _seq = 0
const uid = () => `w${Date.now().toString(36)}${(_seq++).toString(36)}${Math.random().toString(36).slice(2, 6)}`

export interface SectionBlock {
  id: string
  name: string
  category: 'hero' | 'features' | 'cta' | 'stats' | 'testimonial' | 'footer' | 'pricing' | 'team'
  description: string
  /** Hex color for thumbnail accent */
  accent: string
  /** Returns a fresh element subtree (with new ids) each time */
  build: () => WebElement
}

/* ── Heroes ─────────────────────────────────────────────────────────── */

const heroCentered: SectionBlock = {
  id: 'hero-centered', name: 'Centered Hero', category: 'hero', accent: '#3b82f6',
  description: 'Big centered heading + subheading + primary CTA',
  build: () => ({
    id: uid(), type: 'hero', columns: 12,
    backgroundGradient: 'linear-gradient(180deg, #eef4ff 0%, #ffffff 100%)', padding: '96px 24px',
    children: [
      { id: uid(), type: 'paragraph', content: 'NEW · LIMITED TIME', columns: 12, textAlign: 'center', fontSize: '12px', fontWeight: 'bold', textColor: '#3b82f6', letterSpacing: '0.2em', textTransform: 'uppercase' },
      { id: uid(), type: 'heading', tag: 'h1', content: 'Build something\nworth shipping', columns: 12, textAlign: 'center', fontSize: '64px', fontWeight: 'bold', letterSpacing: '-0.03em', lineHeight: '1.05' },
      { id: uid(), type: 'paragraph', content: 'A short, compelling subheading that hooks the reader and explains the value.', columns: 12, textAlign: 'center', fontSize: '18px', textColor: '#64748b', lineHeight: '1.6' },
      { id: uid(), type: 'button', content: 'Get Started Free', buttonVariant: 'primary', buttonSize: 'lg', columns: 12, textAlign: 'center' },
    ],
  }),
}

const heroSplit: SectionBlock = {
  id: 'hero-split', name: 'Split Hero', category: 'hero', accent: '#8b5cf6',
  description: 'Heading + CTA on left, image on right',
  build: () => ({
    id: uid(), type: 'section', columns: 12,
    backgroundColor: '#fafbff', padding: '80px 32px',
    children: [
      { id: uid(), type: 'column', columns: 6, padding: '0 32px 0 0', children: [
        { id: uid(), type: 'paragraph', content: 'INTRODUCING', columns: 12, fontSize: '12px', fontWeight: 'bold', textColor: '#8b5cf6', letterSpacing: '0.2em' },
        { id: uid(), type: 'heading', tag: 'h1', content: 'A bold idea\nbeautifully built', columns: 12, fontSize: '48px', fontWeight: 'bold', letterSpacing: '-0.03em', lineHeight: '1.1' },
        { id: uid(), type: 'paragraph', content: 'Make your case in two crisp sentences. Tell readers exactly what they get and why it matters.', columns: 12, fontSize: '16px', textColor: '#64748b', lineHeight: '1.6' },
        { id: uid(), type: 'button', content: 'Start Now', buttonVariant: 'primary', buttonSize: 'lg', columns: 12 },
      ] as WebElement[] },
      { id: uid(), type: 'image', columns: 6, height: '400px', borderRadius: '16px', backgroundColor: '#e0e7ff' },
    ],
  }),
}

/* ── Features ───────────────────────────────────────────────────────── */

const features3Up: SectionBlock = {
  id: 'features-3up', name: 'Three Features', category: 'features', accent: '#10b981',
  description: 'Three feature cards in a row with icons',
  build: () => ({
    id: uid(), type: 'section', columns: 12, padding: '64px 24px',
    children: [
      { id: uid(), type: 'heading', tag: 'h2', content: 'Everything you need', columns: 12, textAlign: 'center', fontSize: '36px', fontWeight: 'bold', letterSpacing: '-0.02em' },
      { id: uid(), type: 'paragraph', content: 'Three reasons our customers love us', columns: 12, textAlign: 'center', fontSize: '16px', textColor: '#64748b' },
      { id: uid(), type: 'feature', columns: 4, padding: '32px', borderRadius: '12px', backgroundColor: '#f8fafc', children: [
        { id: uid(), type: 'icon', content: 'zap', columns: 12, textAlign: 'center', fontSize: '32px', textColor: '#10b981' },
        { id: uid(), type: 'heading', tag: 'h3', content: 'Lightning Fast', columns: 12, textAlign: 'center', fontSize: '18px', fontWeight: 'bold' },
        { id: uid(), type: 'paragraph', content: 'Optimized for speed at every layer.', columns: 12, textAlign: 'center', fontSize: '14px', textColor: '#64748b' },
      ] as WebElement[] },
      { id: uid(), type: 'feature', columns: 4, padding: '32px', borderRadius: '12px', backgroundColor: '#f8fafc', children: [
        { id: uid(), type: 'icon', content: 'shield', columns: 12, textAlign: 'center', fontSize: '32px', textColor: '#3b82f6' },
        { id: uid(), type: 'heading', tag: 'h3', content: 'Bank-grade Security', columns: 12, textAlign: 'center', fontSize: '18px', fontWeight: 'bold' },
        { id: uid(), type: 'paragraph', content: 'SOC 2 compliant + end-to-end encryption.', columns: 12, textAlign: 'center', fontSize: '14px', textColor: '#64748b' },
      ] as WebElement[] },
      { id: uid(), type: 'feature', columns: 4, padding: '32px', borderRadius: '12px', backgroundColor: '#f8fafc', children: [
        { id: uid(), type: 'icon', content: 'heart', columns: 12, textAlign: 'center', fontSize: '32px', textColor: '#ef4444' },
        { id: uid(), type: 'heading', tag: 'h3', content: 'Loved by Teams', columns: 12, textAlign: 'center', fontSize: '18px', fontWeight: 'bold' },
        { id: uid(), type: 'paragraph', content: 'Trusted by 10,000+ teams worldwide.', columns: 12, textAlign: 'center', fontSize: '14px', textColor: '#64748b' },
      ] as WebElement[] },
    ],
  }),
}

/* ── CTA ────────────────────────────────────────────────────────────── */

const ctaGradient: SectionBlock = {
  id: 'cta-gradient', name: 'Gradient CTA', category: 'cta', accent: '#ec4899',
  description: 'Bold gradient banner with headline and primary action',
  build: () => ({
    id: uid(), type: 'cta', columns: 12,
    backgroundGradient: 'linear-gradient(135deg, #ec4899 0%, #8b5cf6 100%)', padding: '64px 40px', borderRadius: '20px', boxShadow: '0 20px 60px rgba(236,72,153,0.25)',
    children: [
      { id: uid(), type: 'heading', tag: 'h2', content: 'Ready to make\nsomething great?', columns: 8, fontSize: '40px', fontWeight: 'bold', textColor: '#ffffff', letterSpacing: '-0.02em', lineHeight: '1.1' },
      { id: uid(), type: 'button', content: 'Start Free Trial', buttonVariant: 'secondary', buttonSize: 'lg', columns: 4, textAlign: 'right' },
    ],
  }),
}

/* ── Stats ──────────────────────────────────────────────────────────── */

const statsBand: SectionBlock = {
  id: 'stats-band', name: 'Stats Band', category: 'stats', accent: '#0f172a',
  description: 'Four big stat numbers in a horizontal band',
  build: () => ({
    id: uid(), type: 'stats', columns: 12, gridCols: 4, padding: '64px 32px', backgroundColor: '#0f172a', textColor: '#ffffff',
    children: [
      { id: uid(), type: 'heading', tag: 'h2', content: '10K+', columns: 3, textAlign: 'center', fontSize: '48px', fontWeight: 'bold', textColor: '#ffffff' },
      { id: uid(), type: 'heading', tag: 'h2', content: '99.9%', columns: 3, textAlign: 'center', fontSize: '48px', fontWeight: 'bold', textColor: '#ffffff' },
      { id: uid(), type: 'heading', tag: 'h2', content: '50+', columns: 3, textAlign: 'center', fontSize: '48px', fontWeight: 'bold', textColor: '#ffffff' },
      { id: uid(), type: 'heading', tag: 'h2', content: '24/7', columns: 3, textAlign: 'center', fontSize: '48px', fontWeight: 'bold', textColor: '#ffffff' },
    ],
  }),
}

/* ── Testimonials ───────────────────────────────────────────────────── */

const testimonialThree: SectionBlock = {
  id: 'testimonial-three', name: 'Three Testimonials', category: 'testimonial', accent: '#0ea5e9',
  description: 'Three customer quotes side-by-side',
  build: () => ({
    id: uid(), type: 'section', columns: 12, padding: '64px 24px',
    children: [
      { id: uid(), type: 'heading', tag: 'h2', content: 'Loved by 10,000+ teams', columns: 12, textAlign: 'center', fontSize: '32px', fontWeight: 'bold' },
      { id: uid(), type: 'testimonial', columns: 4, padding: '24px', borderRadius: '12px', backgroundColor: '#f8fafc', children: [
        { id: uid(), type: 'paragraph', content: '"This product changed how we work. We ship 2x faster now."', columns: 12, fontSize: '15px', lineHeight: '1.6' },
        { id: uid(), type: 'paragraph', content: '— Sarah M., CEO at Helio', columns: 12, fontSize: '13px', textColor: '#64748b', fontWeight: 'medium' },
      ] as WebElement[] },
      { id: uid(), type: 'testimonial', columns: 4, padding: '24px', borderRadius: '12px', backgroundColor: '#f8fafc', children: [
        { id: uid(), type: 'paragraph', content: '"The best investment we made this year. Would buy again."', columns: 12, fontSize: '15px', lineHeight: '1.6' },
        { id: uid(), type: 'paragraph', content: '— Alex K., Founder at Stripe', columns: 12, fontSize: '13px', textColor: '#64748b', fontWeight: 'medium' },
      ] as WebElement[] },
      { id: uid(), type: 'testimonial', columns: 4, padding: '24px', borderRadius: '12px', backgroundColor: '#f8fafc', children: [
        { id: uid(), type: 'paragraph', content: '"Onboarding was zero-friction. Our whole team adopted in a week."', columns: 12, fontSize: '15px', lineHeight: '1.6' },
        { id: uid(), type: 'paragraph', content: '— Maya P., CTO at Vercel', columns: 12, fontSize: '13px', textColor: '#64748b', fontWeight: 'medium' },
      ] as WebElement[] },
    ],
  }),
}

/* ── Pricing ────────────────────────────────────────────────────────── */

const pricing3Tier: SectionBlock = {
  id: 'pricing-3tier', name: 'Three Pricing Tiers', category: 'pricing', accent: '#16a34a',
  description: 'Free / Pro / Team pricing cards with feature lists',
  build: () => ({
    id: uid(), type: 'section', columns: 12, padding: '64px 24px',
    children: [
      { id: uid(), type: 'heading', tag: 'h2', content: 'Simple pricing', columns: 12, textAlign: 'center', fontSize: '36px', fontWeight: 'bold' },
      { id: uid(), type: 'paragraph', content: 'Pick the plan that fits your team. Cancel anytime.', columns: 12, textAlign: 'center', fontSize: '16px', textColor: '#64748b' },
      { id: uid(), type: 'pricing-card', columns: 4, padding: '32px', borderRadius: '16px', backgroundColor: '#ffffff', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', borderWidth: '1px', borderColor: '#e5e7eb', borderStyle: 'solid', children: [
        { id: uid(), type: 'heading', tag: 'h3', content: 'Free', columns: 12, textAlign: 'center', fontSize: '20px', fontWeight: 'bold' },
        { id: uid(), type: 'heading', tag: 'span', content: '$0', columns: 12, textAlign: 'center', fontSize: '48px', fontWeight: 'bold' },
        { id: uid(), type: 'paragraph', content: 'forever', columns: 12, textAlign: 'center', fontSize: '13px', textColor: '#9ca3af' },
        { id: uid(), type: 'list', content: '3 projects\nCommunity support\nBasic analytics', columns: 12, fontSize: '14px' },
        { id: uid(), type: 'button', content: 'Get Started', buttonVariant: 'outline', buttonSize: 'md', columns: 12 },
      ] as WebElement[] },
      { id: uid(), type: 'pricing-card', columns: 4, padding: '32px', borderRadius: '16px', backgroundColor: '#ffffff', boxShadow: '0 8px 24px rgba(59,130,246,0.15)', borderWidth: '2px', borderColor: '#3b82f6', borderStyle: 'solid', children: [
        { id: uid(), type: 'paragraph', content: '★ MOST POPULAR', columns: 12, textAlign: 'center', fontSize: '11px', fontWeight: 'bold', textColor: '#3b82f6', letterSpacing: '0.2em' },
        { id: uid(), type: 'heading', tag: 'h3', content: 'Pro', columns: 12, textAlign: 'center', fontSize: '20px', fontWeight: 'bold' },
        { id: uid(), type: 'heading', tag: 'span', content: '$29', columns: 12, textAlign: 'center', fontSize: '48px', fontWeight: 'bold' },
        { id: uid(), type: 'paragraph', content: 'per month', columns: 12, textAlign: 'center', fontSize: '13px', textColor: '#9ca3af' },
        { id: uid(), type: 'list', content: 'Unlimited projects\nPriority support\nAdvanced analytics\nCustom domain', columns: 12, fontSize: '14px' },
        { id: uid(), type: 'button', content: 'Choose Pro', buttonVariant: 'primary', buttonSize: 'md', columns: 12 },
      ] as WebElement[] },
      { id: uid(), type: 'pricing-card', columns: 4, padding: '32px', borderRadius: '16px', backgroundColor: '#ffffff', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', borderWidth: '1px', borderColor: '#e5e7eb', borderStyle: 'solid', children: [
        { id: uid(), type: 'heading', tag: 'h3', content: 'Team', columns: 12, textAlign: 'center', fontSize: '20px', fontWeight: 'bold' },
        { id: uid(), type: 'heading', tag: 'span', content: '$99', columns: 12, textAlign: 'center', fontSize: '48px', fontWeight: 'bold' },
        { id: uid(), type: 'paragraph', content: 'per month', columns: 12, textAlign: 'center', fontSize: '13px', textColor: '#9ca3af' },
        { id: uid(), type: 'list', content: 'Everything in Pro\nUnlimited members\nSSO + audit log\nDedicated support', columns: 12, fontSize: '14px' },
        { id: uid(), type: 'button', content: 'Contact Sales', buttonVariant: 'outline', buttonSize: 'md', columns: 12 },
      ] as WebElement[] },
    ],
  }),
}

/* ── Team ───────────────────────────────────────────────────────────── */

const team4: SectionBlock = {
  id: 'team-4', name: 'Team of Four', category: 'team', accent: '#a855f7',
  description: 'Four team member cards with photos',
  build: () => ({
    id: uid(), type: 'section', columns: 12, padding: '64px 24px',
    children: [
      { id: uid(), type: 'heading', tag: 'h2', content: 'Meet the team', columns: 12, textAlign: 'center', fontSize: '36px', fontWeight: 'bold' },
      ...[1, 2, 3, 4].map(() => ({
        id: uid(), type: 'card' as const, columns: 3, padding: '0', borderRadius: '12px', backgroundColor: '#ffffff', boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
        children: [
          { id: uid(), type: 'image' as const, columns: 12, height: '180px', borderRadius: '12px 12px 0 0', backgroundColor: '#e0e7ff' },
          { id: uid(), type: 'heading' as const, tag: 'h3', content: 'Alex Chen', columns: 12, textAlign: 'center' as const, fontSize: '15px', fontWeight: 'bold' as any },
          { id: uid(), type: 'paragraph' as const, content: 'Founder, CEO', columns: 12, textAlign: 'center' as const, fontSize: '12px', textColor: '#64748b' },
        ] as WebElement[],
      })) as WebElement[],
    ],
  }),
}

/* ── Footer ─────────────────────────────────────────────────────────── */

const footerSimple: SectionBlock = {
  id: 'footer-simple', name: 'Simple Footer', category: 'footer', accent: '#1f2937',
  description: 'Brand + copyright + 3 legal links',
  build: () => ({
    id: uid(), type: 'footer', columns: 12,
    backgroundColor: '#0f172a', textColor: '#ffffff', padding: '40px 32px', gap: '24px',
    children: [
      { id: uid(), type: 'heading', tag: 'span', content: 'Brand', columns: 4, fontWeight: 'bold', fontSize: '18px' },
      { id: uid(), type: 'paragraph', content: '© 2026 Brand Inc. All rights reserved.', columns: 4, fontSize: '13px', textColor: '#94a3b8' },
      { id: uid(), type: 'link', content: 'Privacy', href: '#', columns: 1, fontSize: '13px' },
      { id: uid(), type: 'link', content: 'Terms', href: '#', columns: 1, fontSize: '13px' },
      { id: uid(), type: 'link', content: 'Contact', href: '#', columns: 2, fontSize: '13px' },
    ],
  }),
}

/* ── Registry ───────────────────────────────────────────────────────── */
export const SECTION_BLOCKS: SectionBlock[] = [
  heroCentered, heroSplit,
  features3Up,
  ctaGradient,
  statsBand,
  testimonialThree,
  pricing3Tier,
  team4,
  footerSimple,
]

export const SECTION_CATEGORIES = ['all', 'hero', 'features', 'cta', 'stats', 'testimonial', 'pricing', 'team', 'footer'] as const
export type SectionCategory = typeof SECTION_CATEGORIES[number]

