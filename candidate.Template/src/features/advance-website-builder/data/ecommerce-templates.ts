/**
 * Website Builder — built-in e-commerce templates.
 * 12 distinct ready-to-edit shops covering fashion, electronics, beauty,
 * furniture, sports, jewelry, grocery, books, toys, pets, auto, wellness.
 * Each leans on the e-commerce + advanced components from
 * `website-builder-extras.tsx`.
 */
import type { WebElement, SiteSettings, SiteTheme } from '../types'
import { DEFAULT_SETTINGS, DEFAULT_THEME } from './theme-presets'
import type { WebsiteTemplate } from './templates'

let _seq = 0
const uid = (p = 'w') => `${p}${Date.now()}-${(_seq++).toString(36)}-${Math.random().toString(36).slice(2, 6)}`

const homeSettings = (name: string, title: string, desc: string): SiteSettings => ({
  ...DEFAULT_SETTINGS,
  name, pageTitle: title, metaDescription: desc,
  pages: [{ id: 'page-home', name: 'Home', slug: '/' }],
  activePageId: 'page-home',
})

/* ── Shared helpers ─────────────────────────────────────────────────── */

function productCard(opts: { title: string; price: string; oldPrice?: string; rating?: string; badge?: string; bg?: string; accent: string }): WebElement {
  const children: WebElement[] = [
    { id: uid(), type: 'image', columns: 12, height: '220px', borderRadius: '12px 12px 0 0', backgroundColor: opts.bg || '#f3f4f6' },
  ]
  if (opts.badge) children.push({ id: uid(), type: 'badge', content: opts.badge, columns: 3, textAlign: 'left', backgroundColor: `${opts.accent}1a`, textColor: opts.accent })
  children.push(
    { id: uid(), type: 'heading', tag: 'h3', content: opts.title, columns: 12, fontSize: '15px', fontWeight: '600' },
    { id: uid(), type: 'rating', content: opts.rating || '4.5', columns: 12 },
    { id: uid(), type: 'heading', tag: 'span', content: opts.price, columns: opts.oldPrice ? 6 : 12, fontSize: '18px', fontWeight: 'bold', textColor: opts.accent },
  )
  if (opts.oldPrice) children.push({ id: uid(), type: 'paragraph', content: opts.oldPrice, columns: 6, fontSize: '14px', textColor: '#9ca3af', textAlign: 'right' })
  children.push({ id: uid(), type: 'button', content: 'Add to Cart', buttonVariant: 'primary', buttonSize: 'md', columns: 12 })
  return {
    id: uid(), type: 'product-card', columns: 4, padding: '0', borderRadius: '12px',
    backgroundColor: '#ffffff', boxShadow: '0 4px 12px rgba(0,0,0,0.06)',
    children,
  }
}

function categoryTile(label: string, bg: string): WebElement {
  return { id: uid(), type: 'image', columns: 3, height: '180px', borderRadius: '14px', backgroundColor: bg, alt: label }
}

function trustItem(icon: string, title: string, desc: string, color: string): WebElement {
  return {
    id: uid(), type: 'feature', columns: 3, padding: '20px',
    children: [
      { id: uid(), type: 'icon', content: icon, columns: 12, textAlign: 'center', fontSize: '28px', textColor: color },
      { id: uid(), type: 'paragraph', content: title, columns: 12, textAlign: 'center', fontSize: '14px', fontWeight: '600' },
      { id: uid(), type: 'paragraph', content: desc, columns: 12, textAlign: 'center', fontSize: '12px', textColor: '#6b7280' },
    ],
  }
}

function navLink(label: string, columns = 1): WebElement {
  return { id: uid(), type: 'link', content: label, href: '#', columns, fontSize: '14px', fontWeight: '500' }
}

function spacer(h: string): WebElement {
  return { id: uid('sp'), type: 'spacer', columns: 12, height: h }
}

/* ══════════════════════════════════════════════════════════════════════════
   1 · Fashion Boutique — soft pink, modern apparel
   ══════════════════════════════════════════════════════════════════════════ */
const FASHION_THEME: SiteTheme = {
  ...DEFAULT_THEME,
  primaryColor: '#ec4899', accentColor: '#f9a8d4',
  bgColor: '#fffafd', textColor: '#1f1124', mutedColor: '#fce7f3',
  fontFamily: 'Inter', headingFont: 'Inter', borderRadius: 12,
}
const FASHION_ELEMENTS: WebElement[] = [
  {
    id: uid('ann'), type: 'announcement', columns: 12,
    backgroundColor: '#1f1124', textColor: '#ffffff', padding: '10px 16px',
    children: [{ id: uid(), type: 'paragraph', content: '✨ Free shipping on orders over $75 · Use code: STYLE20 for 20% off', columns: 12, textAlign: 'center', fontSize: '13px', fontWeight: '500', textColor: '#ffffff' }],
  },
  {
    id: uid('nav'), type: 'navbar', columns: 12,
    backgroundColor: '#ffffff', padding: '16px 32px', gap: '24px', stickyNav: true,
    children: [
      { id: uid(), type: 'heading', tag: 'span', content: 'Aurora', columns: 3, fontWeight: 'bold', fontSize: '24px', textColor: '#ec4899', letterSpacing: '-0.02em' },
      navLink('Shop'), navLink('New In'), navLink('Sale'), navLink('Lookbook'),
      { id: uid(), type: 'button', content: '🛒 Cart (0)', buttonVariant: 'primary', buttonSize: 'sm', columns: 2 },
    ],
  },
  {
    id: uid('hero'), type: 'hero', columns: 12,
    backgroundGradient: 'linear-gradient(135deg, #fce7f3 0%, #fffafd 100%)', padding: '96px 32px',
    children: [
      { id: uid(), type: 'paragraph', content: 'SUMMER 2026 COLLECTION', columns: 12, textAlign: 'center', fontSize: '12px', fontWeight: 'bold', textColor: '#ec4899', letterSpacing: '0.3em' },
      { id: uid(), type: 'heading', tag: 'h1', content: 'Soft silhouettes,\nbold mornings.', columns: 12, textAlign: 'center', fontSize: '64px', fontWeight: 'bold', letterSpacing: '-0.03em', lineHeight: '1.05' },
      { id: uid(), type: 'paragraph', content: 'Effortless pieces designed for the modern wardrobe.', columns: 12, textAlign: 'center', fontSize: '18px', textColor: '#71717a' },
      { id: uid(), type: 'button', content: 'Shop the collection', buttonVariant: 'primary', buttonSize: 'lg', columns: 12, textAlign: 'center' },
    ],
  },
  spacer('64px'),
  {
    id: uid('cat'), type: 'category-grid', columns: 12, padding: '0 32px', gap: '16px',
    children: [
      { id: uid(), type: 'heading', tag: 'h2', content: 'Shop by category', columns: 12, textAlign: 'center', fontSize: '32px', fontWeight: 'bold' },
      categoryTile('Dresses', '#fce7f3'),
      categoryTile('Knitwear', '#fde68a'),
      categoryTile('Outerwear', '#bbf7d0'),
      categoryTile('Accessories', '#bfdbfe'),
    ],
  },
  spacer('80px'),
  {
    id: uid('feat'), type: 'featured-products', columns: 12, padding: '0 32px',
    children: [
      { id: uid(), type: 'heading', tag: 'h2', content: 'Featured pieces', columns: 12, fontSize: '32px', fontWeight: 'bold', textAlign: 'center' },
      productCard({ title: 'Linen Shift Dress', price: '$98', oldPrice: '$130', badge: 'New', bg: '#fce7f3', accent: '#ec4899' }),
      productCard({ title: 'Wool Cardigan', price: '$148', badge: 'Bestseller', bg: '#fde68a', accent: '#ec4899' }),
      productCard({ title: 'Silk Blouse', price: '$78', bg: '#bfdbfe', accent: '#ec4899' }),
      productCard({ title: 'Wide-Leg Pants', price: '$118', bg: '#bbf7d0', accent: '#ec4899' }),
    ],
  },
  spacer('80px'),
  {
    id: uid('promo'), type: 'promo-banner', columns: 12,
    backgroundGradient: 'linear-gradient(135deg, #ec4899 0%, #be185d 100%)', padding: '64px 32px', borderRadius: '20px',
    textColor: '#ffffff',
    children: [
      { id: uid(), type: 'paragraph', content: 'EXCLUSIVE OFFER', columns: 12, textAlign: 'center', fontSize: '12px', fontWeight: 'bold', letterSpacing: '0.3em', textColor: '#ffffff' },
      { id: uid(), type: 'heading', tag: 'h2', content: 'Members get 20% off', columns: 12, textAlign: 'center', fontSize: '44px', fontWeight: 'bold', letterSpacing: '-0.02em', textColor: '#ffffff' },
      { id: uid(), type: 'paragraph', content: 'Sign up to unlock the discount + early access to drops.', columns: 12, textAlign: 'center', fontSize: '15px', textColor: '#ffffff' },
      { id: uid(), type: 'button', content: 'Become a member', buttonVariant: 'secondary', buttonSize: 'lg', columns: 12, textAlign: 'center' },
    ],
  },
  spacer('80px'),
  {
    id: uid('news'), type: 'newsletter', columns: 12,
    backgroundColor: '#fce7f3', padding: '48px 32px', borderRadius: '20px',
    children: [
      { id: uid(), type: 'heading', tag: 'h2', content: 'Stay in the loop', columns: 12, textAlign: 'center', fontSize: '28px', fontWeight: 'bold' },
      { id: uid(), type: 'paragraph', content: 'New drops, styling tips, and 10% off your first order.', columns: 12, textAlign: 'center', fontSize: '15px', textColor: '#71717a' },
    ],
  },
  spacer('48px'),
  {
    id: uid('footer'), type: 'footer', columns: 12,
    backgroundColor: '#1f1124', textColor: '#ffffff', padding: '48px 32px', gap: '24px',
    children: [
      { id: uid(), type: 'heading', tag: 'span', content: 'Aurora', columns: 4, fontWeight: 'bold', fontSize: '20px', textColor: '#f9a8d4' },
      { id: uid(), type: 'paragraph', content: '© 2026 Aurora · hello@aurora.shop', columns: 8, fontSize: '13px', textColor: '#fbcfe8', textAlign: 'right' },
    ],
  },
]

/* ══════════════════════════════════════════════════════════════════════════
   2 · Electronics Megastore — dark/blue tech
   ══════════════════════════════════════════════════════════════════════════ */
const ELECTRONICS_THEME: SiteTheme = {
  ...DEFAULT_THEME,
  primaryColor: '#2563eb', accentColor: '#06b6d4',
  bgColor: '#0b1220', textColor: '#e2e8f0', mutedColor: '#1e293b',
  fontFamily: 'Inter', headingFont: 'Inter', borderRadius: 8,
}
const ELECTRONICS_ELEMENTS: WebElement[] = [
  {
    id: uid('ann'), type: 'announcement', columns: 12,
    backgroundColor: '#2563eb', textColor: '#ffffff', padding: '8px 16px',
    children: [{ id: uid(), type: 'paragraph', content: '⚡ Free 2-day shipping · 90-day returns · Price match guarantee', columns: 12, textAlign: 'center', fontSize: '13px', fontWeight: '500', textColor: '#ffffff' }],
  },
  {
    id: uid('nav'), type: 'navbar', columns: 12,
    backgroundColor: '#0b1220', textColor: '#e2e8f0', padding: '16px 32px', gap: '20px', stickyNav: true,
    children: [
      { id: uid(), type: 'heading', tag: 'span', content: 'Voltcraft', columns: 3, fontWeight: 'bold', fontSize: '22px', textColor: '#06b6d4' },
      navLink('Phones'), navLink('Laptops'), navLink('Audio'), navLink('Gaming'), navLink('Deals'),
      { id: uid(), type: 'button', content: '🛒 Cart (0)', buttonVariant: 'primary', buttonSize: 'sm', columns: 2 },
    ],
  },
  {
    id: uid('promo'), type: 'promo-banner', columns: 12,
    backgroundGradient: 'linear-gradient(135deg, #1e3a8a 0%, #0c4a6e 100%)', padding: '80px 32px', borderRadius: '0px',
    textColor: '#ffffff',
    children: [
      { id: uid(), type: 'paragraph', content: 'TECH SALE · ENDS IN 48H', columns: 12, textAlign: 'center', fontSize: '12px', fontWeight: 'bold', letterSpacing: '0.3em', textColor: '#06b6d4' },
      { id: uid(), type: 'heading', tag: 'h1', content: 'Up to 40% off\nlatest tech', columns: 12, textAlign: 'center', fontSize: '64px', fontWeight: 'bold', letterSpacing: '-0.03em', lineHeight: '1.05', textColor: '#ffffff' },
      { id: uid(), type: 'countdown', content: '47', columns: 12, textColor: '#06b6d4' },
      { id: uid(), type: 'button', content: 'Shop Deals', buttonVariant: 'primary', buttonSize: 'lg', columns: 12, textAlign: 'center' },
    ],
  },
  spacer('64px'),
  {
    id: uid('grid'), type: 'product-grid', columns: 12, gridCols: 4, gap: '20px', padding: '0 32px',
    children: [
      productCard({ title: 'Wireless Earbuds Pro', price: '$199', oldPrice: '$249', badge: '-20%', bg: '#1e293b', accent: '#06b6d4' }),
      productCard({ title: 'Ultra Laptop 14"', price: '$1,299', badge: 'New', bg: '#1e293b', accent: '#06b6d4' }),
      productCard({ title: '4K Smart TV 55"', price: '$649', oldPrice: '$899', bg: '#1e293b', accent: '#06b6d4' }),
      productCard({ title: 'Mechanical Keyboard', price: '$129', badge: 'Hot', bg: '#1e293b', accent: '#06b6d4' }),
    ],
  },
  spacer('64px'),
  {
    id: uid('trust'), type: 'trust-badges', columns: 12, gridCols: 4, gap: '16px', padding: '32px 32px',
    backgroundColor: '#1e293b', borderRadius: '16px',
    children: [
      trustItem('check', 'Free Delivery', 'On orders over $50', '#06b6d4'),
      trustItem('shield', 'Secure Checkout', 'SSL & 3D Secure', '#22c55e'),
      trustItem('arrow', '90-Day Returns', 'No questions asked', '#f59e0b'),
      trustItem('phone', '24/7 Support', 'Expert tech help', '#a78bfa'),
    ],
  },
  spacer('48px'),
  {
    id: uid('footer'), type: 'footer', columns: 12,
    backgroundColor: '#020617', textColor: '#94a3b8', padding: '48px 32px', gap: '24px',
    children: [
      { id: uid(), type: 'heading', tag: 'span', content: 'Voltcraft', columns: 4, fontWeight: 'bold', fontSize: '20px', textColor: '#06b6d4' },
      { id: uid(), type: 'paragraph', content: '© 2026 Voltcraft Inc · support@voltcraft.com', columns: 8, fontSize: '13px', textAlign: 'right' },
    ],
  },
]

/* ══════════════════════════════════════════════════════════════════════════
   3 · Beauty & Cosmetics — pastel rose
   ══════════════════════════════════════════════════════════════════════════ */
const BEAUTY_THEME: SiteTheme = {
  ...DEFAULT_THEME,
  primaryColor: '#e11d48', accentColor: '#fb7185',
  bgColor: '#fffbf6', textColor: '#3f1d1d', mutedColor: '#fee2e2',
  fontFamily: 'Inter', headingFont: 'Playfair Display', borderRadius: 16,
}
const BEAUTY_ELEMENTS: WebElement[] = [
  {
    id: uid('nav'), type: 'navbar', columns: 12,
    backgroundColor: '#fffbf6', padding: '20px 32px', gap: '24px', stickyNav: true,
    children: [
      { id: uid(), type: 'heading', tag: 'span', content: 'Petal & Bloom', columns: 4, fontWeight: 'bold', fontSize: '22px', textColor: '#e11d48' },
      navLink('Skincare'), navLink('Makeup'), navLink('Fragrance'), navLink('Bestsellers'),
      { id: uid(), type: 'button', content: 'Cart', buttonVariant: 'primary', buttonSize: 'sm', columns: 2 },
    ],
  },
  {
    id: uid('hero'), type: 'hero', columns: 12,
    backgroundGradient: 'linear-gradient(180deg, #fee2e2 0%, #fffbf6 100%)', padding: '96px 32px',
    children: [
      { id: uid(), type: 'paragraph', content: 'CLEAN · CRUELTY-FREE · DERMATOLOGIST APPROVED', columns: 12, textAlign: 'center', fontSize: '11px', fontWeight: 'bold', textColor: '#e11d48', letterSpacing: '0.25em' },
      { id: uid(), type: 'heading', tag: 'h1', content: 'Skin like petals,\nglow like sunset.', columns: 12, textAlign: 'center', fontSize: '64px', fontWeight: 'bold', letterSpacing: '-0.02em', lineHeight: '1.1' },
      { id: uid(), type: 'paragraph', content: 'Botanical skincare made for sensitive, gorgeous skin.', columns: 12, textAlign: 'center', fontSize: '17px', textColor: '#7f1d1d' },
      { id: uid(), type: 'button', content: 'Discover Routine', buttonVariant: 'primary', buttonSize: 'lg', columns: 12, textAlign: 'center' },
    ],
  },
  spacer('80px'),
  {
    id: uid('cat'), type: 'category-grid', columns: 12, padding: '0 32px', gap: '16px',
    children: [
      { id: uid(), type: 'heading', tag: 'h2', content: 'Shop by ritual', columns: 12, textAlign: 'center', fontSize: '36px', fontWeight: 'bold' },
      categoryTile('Cleanse', '#fecaca'),
      categoryTile('Hydrate', '#fed7aa'),
      categoryTile('Glow', '#fef08a'),
      categoryTile('Protect', '#bbf7d0'),
    ],
  },
  spacer('80px'),
  {
    id: uid('feat'), type: 'featured-products', columns: 12, padding: '0 32px',
    children: [
      { id: uid(), type: 'heading', tag: 'h2', content: 'Bestsellers', columns: 12, fontSize: '36px', fontWeight: 'bold', textAlign: 'center' },
      productCard({ title: 'Rose Glow Serum', price: '$58', rating: '4.9', badge: '#1 Bestseller', bg: '#fecaca', accent: '#e11d48' }),
      productCard({ title: 'Dewy Moisturizer', price: '$42', rating: '4.8', bg: '#fed7aa', accent: '#e11d48' }),
      productCard({ title: 'Lip Balm Trio', price: '$28', oldPrice: '$36', rating: '4.7', bg: '#fef08a', accent: '#e11d48' }),
      productCard({ title: 'Brightening Mask', price: '$36', rating: '4.9', badge: 'New', bg: '#bbf7d0', accent: '#e11d48' }),
    ],
  },
  spacer('80px'),
  {
    id: uid('rev'), type: 'grid', columns: 12, padding: '0 32px', gridCols: 3, gap: '16px',
    children: [
      {
        id: uid(), type: 'review-card', columns: 4, padding: '24px', borderRadius: '16px', backgroundColor: '#fee2e2',
        children: [
          { id: uid(), type: 'rating', content: '5', columns: 12 },
          { id: uid(), type: 'paragraph', content: '"My skin has never looked better. The Rose Glow Serum is worth every penny."', columns: 12, fontSize: '14px', lineHeight: '1.6' },
          { id: uid(), type: 'paragraph', content: '— Maya P., Verified Buyer', columns: 12, fontSize: '12px', textColor: '#7f1d1d', fontWeight: '500' },
        ],
      },
      {
        id: uid(), type: 'review-card', columns: 4, padding: '24px', borderRadius: '16px', backgroundColor: '#fed7aa',
        children: [
          { id: uid(), type: 'rating', content: '5', columns: 12 },
          { id: uid(), type: 'paragraph', content: '"Gentle, effective, and the packaging is gorgeous. Will reorder forever."', columns: 12, fontSize: '14px', lineHeight: '1.6' },
          { id: uid(), type: 'paragraph', content: '— Lena S., Verified Buyer', columns: 12, fontSize: '12px', textColor: '#7c2d12', fontWeight: '500' },
        ],
      },
      {
        id: uid(), type: 'review-card', columns: 4, padding: '24px', borderRadius: '16px', backgroundColor: '#fef08a',
        children: [
          { id: uid(), type: 'rating', content: '5', columns: 12 },
          { id: uid(), type: 'paragraph', content: '"Cleared up my breakouts in 2 weeks. I\'m a customer for life."', columns: 12, fontSize: '14px', lineHeight: '1.6' },
          { id: uid(), type: 'paragraph', content: '— Aisha R., Verified Buyer', columns: 12, fontSize: '12px', textColor: '#713f12', fontWeight: '500' },
        ],
      },
    ],
  },
  spacer('48px'),
  {
    id: uid('footer'), type: 'footer', columns: 12,
    backgroundColor: '#3f1d1d', textColor: '#ffffff', padding: '48px 32px', gap: '24px',
    children: [
      { id: uid(), type: 'heading', tag: 'span', content: 'Petal & Bloom', columns: 4, fontWeight: 'bold', fontSize: '20px' },
      { id: uid(), type: 'paragraph', content: '© 2026 Petal & Bloom · hello@petalbloom.com', columns: 8, fontSize: '13px', textColor: '#fecaca', textAlign: 'right' },
    ],
  },
]

/* ══════════════════════════════════════════════════════════════════════════
   4 · Furniture & Home — warm earth tones
   ══════════════════════════════════════════════════════════════════════════ */
const FURNITURE_THEME: SiteTheme = {
  ...DEFAULT_THEME,
  primaryColor: '#a16207', accentColor: '#ca8a04',
  bgColor: '#fdfaf3', textColor: '#1c1917', mutedColor: '#fef3c7',
  fontFamily: 'Inter', headingFont: 'Playfair Display', borderRadius: 8,
}
const FURNITURE_ELEMENTS: WebElement[] = [
  {
    id: uid('nav'), type: 'navbar', columns: 12,
    backgroundColor: '#fdfaf3', padding: '20px 40px', gap: '24px', stickyNav: true,
    children: [
      { id: uid(), type: 'heading', tag: 'span', content: 'Casa Nordica', columns: 3, fontWeight: 'bold', fontSize: '22px', letterSpacing: '-0.02em' },
      navLink('Living'), navLink('Bedroom'), navLink('Dining'), navLink('Lighting'), navLink('Sale'),
      { id: uid(), type: 'button', content: 'Cart (0)', buttonVariant: 'outline', buttonSize: 'sm', columns: 2 },
    ],
  },
  {
    id: uid('hero'), type: 'hero', columns: 12,
    backgroundColor: '#fef3c7', padding: '96px 32px',
    children: [
      { id: uid(), type: 'paragraph', content: 'HANDCRAFTED · ETHICALLY SOURCED', columns: 12, textAlign: 'center', fontSize: '12px', fontWeight: 'bold', textColor: '#a16207', letterSpacing: '0.3em' },
      { id: uid(), type: 'heading', tag: 'h1', content: 'Furniture\nthat ages well.', columns: 12, textAlign: 'center', fontSize: '72px', fontWeight: 'bold', letterSpacing: '-0.03em', lineHeight: '1.05' },
      { id: uid(), type: 'paragraph', content: 'Solid wood, natural finishes, and timeless silhouettes for the home you grow into.', columns: 12, textAlign: 'center', fontSize: '17px', textColor: '#57534e' },
      { id: uid(), type: 'button', content: 'Shop the studio', buttonVariant: 'primary', buttonSize: 'lg', columns: 12, textAlign: 'center' },
    ],
  },
  spacer('80px'),
  {
    id: uid('cat'), type: 'category-grid', columns: 12, padding: '0 32px', gap: '16px',
    children: [
      { id: uid(), type: 'heading', tag: 'h2', content: 'Shop by room', columns: 12, fontSize: '36px', fontWeight: 'bold', textAlign: 'left' },
      categoryTile('Living Room', '#d4a373'),
      categoryTile('Bedroom', '#a98467'),
      categoryTile('Dining', '#dda15e'),
      categoryTile('Office', '#bc6c25'),
    ],
  },
  spacer('80px'),
  {
    id: uid('grid'), type: 'product-grid', columns: 12, gridCols: 3, gap: '24px', padding: '0 32px',
    children: [
      productCard({ title: 'Oak Dining Chair', price: '$340', bg: '#d4a373', accent: '#a16207' }),
      productCard({ title: 'Linen Sofa 3-Seat', price: '$1,890', oldPrice: '$2,200', badge: 'Sale', bg: '#a98467', accent: '#a16207' }),
      productCard({ title: 'Walnut Side Table', price: '$420', bg: '#dda15e', accent: '#a16207' }),
    ],
  },
  spacer('64px'),
  {
    id: uid('trust'), type: 'trust-badges', columns: 12, gridCols: 4, gap: '16px', padding: '32px 32px',
    backgroundColor: '#fef3c7', borderRadius: '16px',
    children: [
      trustItem('check', 'Free White-Glove Delivery', 'On orders over $500', '#a16207'),
      trustItem('shield', '10-Year Warranty', 'On all wood furniture', '#15803d'),
      trustItem('arrow', '60-Day Trial', 'Try at home risk-free', '#dc2626'),
      trustItem('phone', 'Design Concierge', 'Free consultation', '#7c3aed'),
    ],
  },
  spacer('48px'),
  {
    id: uid('footer'), type: 'footer', columns: 12,
    backgroundColor: '#1c1917', textColor: '#ffffff', padding: '48px 32px', gap: '24px',
    children: [
      { id: uid(), type: 'heading', tag: 'span', content: 'Casa Nordica', columns: 4, fontWeight: 'bold', fontSize: '20px' },
      { id: uid(), type: 'paragraph', content: '© 2026 Casa Nordica · studio@casanordica.com', columns: 8, fontSize: '13px', textColor: '#d4a373', textAlign: 'right' },
    ],
  },
]

/* ══════════════════════════════════════════════════════════════════════════
   5 · Sports & Fitness — bold red/black athletic
   ══════════════════════════════════════════════════════════════════════════ */
const SPORTS_THEME: SiteTheme = {
  ...DEFAULT_THEME,
  primaryColor: '#dc2626', accentColor: '#facc15',
  bgColor: '#0a0a0a', textColor: '#fafafa', mutedColor: '#262626',
  fontFamily: 'Inter', headingFont: 'Inter', borderRadius: 4,
}
const SPORTS_ELEMENTS: WebElement[] = [
  {
    id: uid('nav'), type: 'navbar', columns: 12,
    backgroundColor: '#0a0a0a', textColor: '#fafafa', padding: '18px 32px', gap: '24px', stickyNav: true,
    children: [
      { id: uid(), type: 'heading', tag: 'span', content: 'PULSE//FIT', columns: 3, fontWeight: 'bold', fontSize: '20px', letterSpacing: '0.05em', textColor: '#dc2626' },
      navLink('Men'), navLink('Women'), navLink('Gear'), navLink('Pro'),
      { id: uid(), type: 'button', content: 'CART', buttonVariant: 'primary', buttonSize: 'sm', columns: 2 },
    ],
  },
  {
    id: uid('promo'), type: 'promo-banner', columns: 12,
    backgroundColor: '#0a0a0a', backgroundImage: '', padding: '120px 32px',
    textColor: '#ffffff', borderRadius: '0',
    children: [
      { id: uid(), type: 'paragraph', content: '— LIMITED DROP', columns: 12, textAlign: 'center', fontSize: '12px', fontWeight: 'bold', textColor: '#facc15', letterSpacing: '0.3em' },
      { id: uid(), type: 'heading', tag: 'h1', content: 'STRONGER\nEVERY REP.', columns: 12, textAlign: 'center', fontSize: '96px', fontWeight: 'bold', letterSpacing: '-0.04em', lineHeight: '0.95', textColor: '#ffffff' },
      { id: uid(), type: 'paragraph', content: 'Performance gear engineered for athletes who refuse mediocrity.', columns: 12, textAlign: 'center', fontSize: '17px', textColor: '#a3a3a3' },
      { id: uid(), type: 'button', content: 'Shop the drop', buttonVariant: 'primary', buttonSize: 'lg', columns: 12, textAlign: 'center' },
    ],
  },
  {
    id: uid('mar'), type: 'marquee', columns: 12,
    backgroundColor: '#dc2626', textColor: '#ffffff', padding: '14px 0', fontSize: '14px', fontWeight: '700',
    content: '★ FREE SHIPPING OVER $75  ★ 365-DAY GUARANTEE  ★ ATHLETE TESTED  ★ MADE IN USA  ',
  },
  spacer('64px'),
  {
    id: uid('grid'), type: 'product-grid', columns: 12, gridCols: 4, gap: '20px', padding: '0 32px',
    children: [
      productCard({ title: 'Elite Trainer · Black', price: '$160', oldPrice: '$200', badge: 'Sale', bg: '#262626', accent: '#dc2626' }),
      productCard({ title: 'Compression Tee', price: '$48', bg: '#262626', accent: '#dc2626' }),
      productCard({ title: 'Power Lift Belt', price: '$72', badge: 'Pro', bg: '#262626', accent: '#dc2626' }),
      productCard({ title: 'Hydration Bottle', price: '$32', bg: '#262626', accent: '#dc2626' }),
    ],
  },
  spacer('64px'),
  {
    id: uid('trust'), type: 'trust-badges', columns: 12, gridCols: 4, padding: '32px',
    backgroundColor: '#262626', borderRadius: '8px',
    children: [
      trustItem('check', 'Free Shipping', 'Over $75', '#facc15'),
      trustItem('shield', '365-Day Returns', 'Train or return', '#22c55e'),
      trustItem('arrow', 'Athlete Tested', 'Pro-level gear', '#dc2626'),
      trustItem('users', '2M+ Athletes', 'Trust pulse//fit', '#06b6d4'),
    ],
  },
  spacer('48px'),
  {
    id: uid('footer'), type: 'footer', columns: 12,
    backgroundColor: '#000000', textColor: '#ffffff', padding: '48px 32px', gap: '24px',
    children: [
      { id: uid(), type: 'heading', tag: 'span', content: 'PULSE//FIT', columns: 4, fontWeight: 'bold', fontSize: '20px', textColor: '#dc2626' },
      { id: uid(), type: 'paragraph', content: '© 2026 PULSE//FIT', columns: 8, fontSize: '13px', textColor: '#a3a3a3', textAlign: 'right' },
    ],
  },
]

/* ══════════════════════════════════════════════════════════════════════════
   6 · Luxury Jewelry — black/gold elegant
   ══════════════════════════════════════════════════════════════════════════ */
const JEWELRY_THEME: SiteTheme = {
  ...DEFAULT_THEME,
  primaryColor: '#ca8a04', accentColor: '#fde047',
  bgColor: '#0c0a09', textColor: '#fafaf9', mutedColor: '#1c1917',
  fontFamily: 'Inter', headingFont: 'Playfair Display', borderRadius: 0,
}
const JEWELRY_ELEMENTS: WebElement[] = [
  {
    id: uid('nav'), type: 'navbar', columns: 12,
    backgroundColor: '#0c0a09', textColor: '#fafaf9', padding: '20px 40px', gap: '32px', stickyNav: true,
    children: [
      { id: uid(), type: 'heading', tag: 'span', content: 'Lumière', columns: 3, fontWeight: 'bold', fontSize: '24px', textColor: '#fde047', letterSpacing: '0.02em' },
      navLink('Necklaces'), navLink('Rings'), navLink('Earrings'), navLink('Bridal'),
      { id: uid(), type: 'button', content: 'Reserve', buttonVariant: 'outline', buttonSize: 'sm', columns: 2 },
    ],
  },
  {
    id: uid('hero'), type: 'hero', columns: 12,
    backgroundColor: '#0c0a09', padding: '120px 32px',
    children: [
      { id: uid(), type: 'paragraph', content: 'EST. 1989  ·  PARIS', columns: 12, textAlign: 'center', fontSize: '11px', fontWeight: '500', textColor: '#fde047', letterSpacing: '0.4em' },
      { id: uid(), type: 'heading', tag: 'h1', content: 'Heirlooms\nin the making.', columns: 12, textAlign: 'center', fontSize: '76px', fontWeight: 'bold', letterSpacing: '-0.02em', lineHeight: '1.1', textColor: '#fafaf9' },
      { id: uid(), type: 'paragraph', content: 'Hand-set gemstones · Ethically sourced · Made to last forever.', columns: 12, textAlign: 'center', fontSize: '16px', textColor: '#d6d3d1' },
      { id: uid(), type: 'button', content: 'Explore the Collection', buttonVariant: 'primary', buttonSize: 'lg', columns: 12, textAlign: 'center' },
    ],
  },
  spacer('80px'),
  {
    id: uid('feat'), type: 'featured-products', columns: 12, padding: '0 32px',
    children: [
      { id: uid(), type: 'heading', tag: 'h2', content: 'New arrivals', columns: 12, textAlign: 'center', fontSize: '40px', fontWeight: 'bold', textColor: '#fafaf9' },
      productCard({ title: 'Aurora Diamond Ring', price: '$2,890', badge: 'New', bg: '#1c1917', accent: '#ca8a04' }),
      productCard({ title: 'Solstice Pendant', price: '$1,450', bg: '#1c1917', accent: '#ca8a04' }),
      productCard({ title: 'Étoile Earrings', price: '$980', bg: '#1c1917', accent: '#ca8a04' }),
    ],
  },
  spacer('80px'),
  {
    id: uid('cta'), type: 'cta', columns: 12,
    backgroundGradient: 'linear-gradient(135deg, #ca8a04 0%, #854d0e 100%)', padding: '64px 40px',
    children: [
      { id: uid(), type: 'heading', tag: 'h2', content: 'Bespoke design.\nBy appointment.', columns: 8, fontSize: '40px', fontWeight: 'bold', textColor: '#0c0a09', letterSpacing: '-0.02em', lineHeight: '1.1' },
      { id: uid(), type: 'button', content: 'Book consultation', buttonVariant: 'secondary', buttonSize: 'lg', columns: 4, textAlign: 'right' },
    ],
  },
  spacer('48px'),
  {
    id: uid('footer'), type: 'footer', columns: 12,
    backgroundColor: '#0c0a09', textColor: '#fafaf9', padding: '48px 32px', gap: '24px',
    children: [
      { id: uid(), type: 'heading', tag: 'span', content: 'Lumière', columns: 4, fontWeight: 'bold', fontSize: '22px', textColor: '#fde047' },
      { id: uid(), type: 'paragraph', content: '© 2026 Lumière · 12 Rue Saint-Honoré, Paris', columns: 8, fontSize: '12px', textColor: '#d6d3d1', textAlign: 'right' },
    ],
  },
]

/* ══════════════════════════════════════════════════════════════════════════
   7 · Fresh Grocery — clean green
   ══════════════════════════════════════════════════════════════════════════ */
const GROCERY_THEME: SiteTheme = {
  ...DEFAULT_THEME,
  primaryColor: '#15803d', accentColor: '#84cc16',
  bgColor: '#f7fee7', textColor: '#14532d', mutedColor: '#dcfce7',
  fontFamily: 'Inter', headingFont: 'Inter', borderRadius: 16,
}
const GROCERY_ELEMENTS: WebElement[] = [
  {
    id: uid('ann'), type: 'announcement', columns: 12,
    backgroundColor: '#15803d', textColor: '#ffffff', padding: '10px 16px',
    children: [{ id: uid(), type: 'paragraph', content: '🥬 Same-day delivery in select cities · 30-min express available', columns: 12, textAlign: 'center', fontSize: '13px', fontWeight: '500', textColor: '#ffffff' }],
  },
  {
    id: uid('nav'), type: 'navbar', columns: 12,
    backgroundColor: '#f7fee7', padding: '16px 32px', gap: '20px', stickyNav: true,
    children: [
      { id: uid(), type: 'heading', tag: 'span', content: 'Greenly', columns: 3, fontWeight: 'bold', fontSize: '22px', textColor: '#15803d' },
      navLink('Fresh'), navLink('Pantry'), navLink('Dairy'), navLink('Meat'), navLink('Deals'),
      { id: uid(), type: 'button', content: '🛒 Cart', buttonVariant: 'primary', buttonSize: 'sm', columns: 2 },
    ],
  },
  {
    id: uid('sale'), type: 'sale-countdown', columns: 12,
    backgroundColor: '#15803d', padding: '48px 32px', borderRadius: '0px', textColor: '#ffffff',
    children: [
      { id: uid(), type: 'paragraph', content: 'WEEKEND FRESH SALE', columns: 12, textAlign: 'center', fontSize: '12px', fontWeight: 'bold', letterSpacing: '0.3em', textColor: '#bef264' },
      { id: uid(), type: 'heading', tag: 'h2', content: '30% off all organic produce', columns: 12, textAlign: 'center', fontSize: '40px', fontWeight: 'bold', letterSpacing: '-0.02em', textColor: '#ffffff' },
      { id: uid(), type: 'countdown', content: '36', columns: 12, textColor: '#ffffff' },
      { id: uid(), type: 'button', content: 'Shop Sale', buttonVariant: 'secondary', buttonSize: 'lg', columns: 12, textAlign: 'center' },
    ],
  },
  spacer('64px'),
  {
    id: uid('cat'), type: 'category-grid', columns: 12, padding: '0 32px', gap: '16px',
    children: [
      { id: uid(), type: 'heading', tag: 'h2', content: 'Shop by aisle', columns: 12, textAlign: 'center', fontSize: '32px', fontWeight: 'bold' },
      categoryTile('Vegetables', '#86efac'),
      categoryTile('Fruits', '#fde047'),
      categoryTile('Dairy', '#bef264'),
      categoryTile('Bakery', '#fdba74'),
    ],
  },
  spacer('64px'),
  {
    id: uid('grid'), type: 'product-grid', columns: 12, gridCols: 4, gap: '20px', padding: '0 32px',
    children: [
      productCard({ title: 'Organic Avocados', price: '$3.99', oldPrice: '$5.99', badge: 'Sale', bg: '#86efac', accent: '#15803d' }),
      productCard({ title: 'Greek Yogurt 1L', price: '$4.49', bg: '#bef264', accent: '#15803d' }),
      productCard({ title: 'Sourdough Loaf', price: '$5.99', badge: 'Fresh', bg: '#fdba74', accent: '#15803d' }),
      productCard({ title: 'Free-Range Eggs', price: '$6.49', bg: '#fde047', accent: '#15803d' }),
    ],
  },
  spacer('48px'),
  {
    id: uid('footer'), type: 'footer', columns: 12,
    backgroundColor: '#14532d', textColor: '#ffffff', padding: '48px 32px', gap: '24px',
    children: [
      { id: uid(), type: 'heading', tag: 'span', content: 'Greenly', columns: 4, fontWeight: 'bold', fontSize: '20px' },
      { id: uid(), type: 'paragraph', content: '© 2026 Greenly Markets · hello@greenly.shop', columns: 8, fontSize: '13px', textColor: '#bbf7d0', textAlign: 'right' },
    ],
  },
]

/* ══════════════════════════════════════════════════════════════════════════
   8 · Bookstore — warm cream/literary
   ══════════════════════════════════════════════════════════════════════════ */
const BOOKS_THEME: SiteTheme = {
  ...DEFAULT_THEME,
  primaryColor: '#7c2d12', accentColor: '#c2410c',
  bgColor: '#faf3e0', textColor: '#3f1d05', mutedColor: '#fdba74',
  fontFamily: 'Georgia', headingFont: 'Playfair Display', borderRadius: 6,
}
const BOOKS_ELEMENTS: WebElement[] = [
  {
    id: uid('nav'), type: 'navbar', columns: 12,
    backgroundColor: '#faf3e0', padding: '20px 32px', gap: '24px', stickyNav: true,
    children: [
      { id: uid(), type: 'heading', tag: 'span', content: 'Lectern', columns: 3, fontWeight: 'bold', fontSize: '26px', textColor: '#7c2d12' },
      navLink('Fiction'), navLink('Non-fiction'), navLink('Children'), navLink('New'),
      { id: uid(), type: 'button', content: 'Cart', buttonVariant: 'primary', buttonSize: 'sm', columns: 2 },
    ],
  },
  {
    id: uid('hero'), type: 'hero', columns: 12,
    backgroundColor: '#faf3e0', padding: '96px 32px',
    children: [
      { id: uid(), type: 'paragraph', content: 'INDEPENDENT BOOKSTORE  ·  EST. 1973', columns: 12, textAlign: 'center', fontSize: '12px', fontWeight: 'bold', textColor: '#c2410c', letterSpacing: '0.3em' },
      { id: uid(), type: 'heading', tag: 'h1', content: 'Stories well-told,\nbinding well-made.', columns: 12, textAlign: 'center', fontSize: '64px', fontWeight: 'bold', letterSpacing: '-0.02em', lineHeight: '1.1' },
      { id: uid(), type: 'paragraph', content: 'Curated reads, signed first editions, and the smell of old paper.', columns: 12, textAlign: 'center', fontSize: '17px', textColor: '#7c2d12' },
      { id: uid(), type: 'button', content: 'Browse the shelves', buttonVariant: 'primary', buttonSize: 'lg', columns: 12, textAlign: 'center' },
    ],
  },
  spacer('80px'),
  {
    id: uid('cat'), type: 'category-grid', columns: 12, padding: '0 32px', gap: '16px',
    children: [
      { id: uid(), type: 'heading', tag: 'h2', content: 'Browse by genre', columns: 12, textAlign: 'left', fontSize: '32px', fontWeight: 'bold' },
      categoryTile('Literary Fiction', '#fed7aa'),
      categoryTile('Mystery', '#fdba74'),
      categoryTile('Biography', '#fef3c7'),
      categoryTile('Poetry', '#fecaca'),
    ],
  },
  spacer('80px'),
  {
    id: uid('feat'), type: 'featured-products', columns: 12, padding: '0 32px',
    children: [
      { id: uid(), type: 'heading', tag: 'h2', content: 'Staff picks', columns: 12, textAlign: 'left', fontSize: '32px', fontWeight: 'bold' },
      productCard({ title: 'The Quiet Country', price: '$24', rating: '4.8', badge: 'Pick', bg: '#fed7aa', accent: '#7c2d12' }),
      productCard({ title: 'Letters to a Friend', price: '$18', rating: '4.7', bg: '#fdba74', accent: '#7c2d12' }),
      productCard({ title: 'Atlas of Memory', price: '$32', oldPrice: '$40', rating: '4.9', bg: '#fef3c7', accent: '#7c2d12' }),
      productCard({ title: 'A Garden in Verse', price: '$22', rating: '4.6', bg: '#fecaca', accent: '#7c2d12' }),
    ],
  },
  spacer('48px'),
  {
    id: uid('footer'), type: 'footer', columns: 12,
    backgroundColor: '#3f1d05', textColor: '#faf3e0', padding: '48px 32px', gap: '24px',
    children: [
      { id: uid(), type: 'heading', tag: 'span', content: 'Lectern', columns: 4, fontWeight: 'bold', fontSize: '22px' },
      { id: uid(), type: 'paragraph', content: '© 2026 Lectern Books · 14 Cobble Lane', columns: 8, fontSize: '13px', textColor: '#fdba74', textAlign: 'right' },
    ],
  },
]

/* ══════════════════════════════════════════════════════════════════════════
   9 · Toys & Kids — bright, fun, playful
   ══════════════════════════════════════════════════════════════════════════ */
const TOYS_THEME: SiteTheme = {
  ...DEFAULT_THEME,
  primaryColor: '#0ea5e9', accentColor: '#fb923c',
  bgColor: '#fef9c3', textColor: '#0c4a6e', mutedColor: '#fde68a',
  fontFamily: 'Inter', headingFont: 'Inter', borderRadius: 20,
}
const TOYS_ELEMENTS: WebElement[] = [
  {
    id: uid('nav'), type: 'navbar', columns: 12,
    backgroundColor: '#ffffff', padding: '16px 32px', gap: '24px', stickyNav: true,
    children: [
      { id: uid(), type: 'heading', tag: 'span', content: '🦄 Pixel Kids', columns: 3, fontWeight: 'bold', fontSize: '22px', textColor: '#0ea5e9' },
      navLink('Toys'), navLink('Games'), navLink('Books'), navLink('Outdoor'),
      { id: uid(), type: 'button', content: 'Cart', buttonVariant: 'primary', buttonSize: 'sm', columns: 2 },
    ],
  },
  {
    id: uid('hero'), type: 'hero', columns: 12,
    backgroundGradient: 'linear-gradient(135deg, #fef9c3 0%, #fed7aa 50%, #fbcfe8 100%)', padding: '96px 32px',
    children: [
      { id: uid(), type: 'paragraph', content: 'AGES 0-12  ·  SAFETY TESTED', columns: 12, textAlign: 'center', fontSize: '12px', fontWeight: 'bold', textColor: '#0ea5e9', letterSpacing: '0.25em' },
      { id: uid(), type: 'heading', tag: 'h1', content: 'Big imagination,\nlittle adventures.', columns: 12, textAlign: 'center', fontSize: '64px', fontWeight: 'bold', letterSpacing: '-0.03em', lineHeight: '1.05' },
      { id: uid(), type: 'paragraph', content: 'Toys, games and gear that spark curiosity at every age.', columns: 12, textAlign: 'center', fontSize: '17px', textColor: '#0c4a6e' },
      { id: uid(), type: 'button', content: 'Shop the rainbow', buttonVariant: 'primary', buttonSize: 'lg', columns: 12, textAlign: 'center' },
    ],
  },
  spacer('64px'),
  {
    id: uid('promo'), type: 'promo-banner', columns: 12,
    backgroundGradient: 'linear-gradient(135deg, #fb923c 0%, #ec4899 100%)', padding: '48px 32px', borderRadius: '24px',
    textColor: '#ffffff',
    children: [
      { id: uid(), type: 'heading', tag: 'h2', content: '🎉 Birthday week sale', columns: 12, textAlign: 'center', fontSize: '36px', fontWeight: 'bold', textColor: '#ffffff' },
      { id: uid(), type: 'paragraph', content: 'Up to 25% off everything · Free gift wrap · Use code PARTY25', columns: 12, textAlign: 'center', fontSize: '16px', textColor: '#ffffff' },
      { id: uid(), type: 'button', content: 'Shop the sale', buttonVariant: 'secondary', buttonSize: 'lg', columns: 12, textAlign: 'center' },
    ],
  },
  spacer('64px'),
  {
    id: uid('grid'), type: 'product-grid', columns: 12, gridCols: 4, gap: '20px', padding: '0 32px',
    children: [
      productCard({ title: 'Wooden Train Set', price: '$48', rating: '4.9', badge: 'Top rated', bg: '#fde68a', accent: '#0ea5e9' }),
      productCard({ title: 'Plush Unicorn', price: '$28', rating: '4.8', bg: '#fbcfe8', accent: '#0ea5e9' }),
      productCard({ title: 'Build-a-Robot Kit', price: '$58', rating: '4.7', bg: '#bae6fd', accent: '#0ea5e9' }),
      productCard({ title: 'Watercolor Set', price: '$22', oldPrice: '$32', rating: '4.9', badge: 'Sale', bg: '#bbf7d0', accent: '#0ea5e9' }),
    ],
  },
  spacer('48px'),
  {
    id: uid('footer'), type: 'footer', columns: 12,
    backgroundColor: '#0c4a6e', textColor: '#ffffff', padding: '48px 32px', gap: '24px',
    children: [
      { id: uid(), type: 'heading', tag: 'span', content: '🦄 Pixel Kids', columns: 4, fontWeight: 'bold', fontSize: '20px' },
      { id: uid(), type: 'paragraph', content: '© 2026 Pixel Kids', columns: 8, fontSize: '13px', textColor: '#bae6fd', textAlign: 'right' },
    ],
  },
]

/* ══════════════════════════════════════════════════════════════════════════
   10 · Pet Store — friendly orange/teal
   ══════════════════════════════════════════════════════════════════════════ */
const PETS_THEME: SiteTheme = {
  ...DEFAULT_THEME,
  primaryColor: '#0d9488', accentColor: '#fb923c',
  bgColor: '#f0fdfa', textColor: '#134e4a', mutedColor: '#ccfbf1',
  fontFamily: 'Inter', headingFont: 'Inter', borderRadius: 14,
}
const PETS_ELEMENTS: WebElement[] = [
  {
    id: uid('nav'), type: 'navbar', columns: 12,
    backgroundColor: '#ffffff', padding: '16px 32px', gap: '20px', stickyNav: true,
    children: [
      { id: uid(), type: 'heading', tag: 'span', content: '🐾 Pawmart', columns: 3, fontWeight: 'bold', fontSize: '22px', textColor: '#0d9488' },
      navLink('Dogs'), navLink('Cats'), navLink('Small Pets'), navLink('Vet'),
      { id: uid(), type: 'button', content: 'Cart', buttonVariant: 'primary', buttonSize: 'sm', columns: 2 },
    ],
  },
  {
    id: uid('hero'), type: 'hero', columns: 12,
    backgroundColor: '#ccfbf1', padding: '96px 32px',
    children: [
      { id: uid(), type: 'paragraph', content: 'VETERINARIAN APPROVED · LOVE-TESTED', columns: 12, textAlign: 'center', fontSize: '12px', fontWeight: 'bold', textColor: '#0d9488', letterSpacing: '0.3em' },
      { id: uid(), type: 'heading', tag: 'h1', content: 'Everything for\nyour best friend.', columns: 12, textAlign: 'center', fontSize: '64px', fontWeight: 'bold', letterSpacing: '-0.03em', lineHeight: '1.05' },
      { id: uid(), type: 'paragraph', content: 'Premium food, toys, and care · Auto-ship & save · 30-day money-back.', columns: 12, textAlign: 'center', fontSize: '17px', textColor: '#134e4a' },
      { id: uid(), type: 'button', content: 'Shop now', buttonVariant: 'primary', buttonSize: 'lg', columns: 12, textAlign: 'center' },
    ],
  },
  spacer('64px'),
  {
    id: uid('cat'), type: 'category-grid', columns: 12, padding: '0 32px', gap: '16px',
    children: [
      { id: uid(), type: 'heading', tag: 'h2', content: 'Shop your pet', columns: 12, textAlign: 'center', fontSize: '32px', fontWeight: 'bold' },
      categoryTile('Dogs', '#fed7aa'),
      categoryTile('Cats', '#fbcfe8'),
      categoryTile('Birds', '#bae6fd'),
      categoryTile('Small Pets', '#bbf7d0'),
    ],
  },
  spacer('64px'),
  {
    id: uid('grid'), type: 'product-grid', columns: 12, gridCols: 4, gap: '20px', padding: '0 32px',
    children: [
      productCard({ title: 'Premium Dog Food 12kg', price: '$54', oldPrice: '$68', badge: 'Save 20%', bg: '#fed7aa', accent: '#0d9488' }),
      productCard({ title: 'Cat Tree Tower', price: '$98', rating: '4.9', bg: '#fbcfe8', accent: '#0d9488' }),
      productCard({ title: 'Plush Squeaky Toy', price: '$12', bg: '#bae6fd', accent: '#0d9488' }),
      productCard({ title: 'Hamster Habitat', price: '$78', badge: 'New', bg: '#bbf7d0', accent: '#0d9488' }),
    ],
  },
  spacer('64px'),
  {
    id: uid('trust'), type: 'trust-badges', columns: 12, gridCols: 4, padding: '32px',
    backgroundColor: '#ccfbf1', borderRadius: '20px',
    children: [
      trustItem('check', 'Free Shipping', 'Over $35', '#0d9488'),
      trustItem('shield', 'Vet Approved', 'Safe & tested', '#22c55e'),
      trustItem('arrow', 'Auto-Ship & Save', '5% off recurring', '#fb923c'),
      trustItem('phone', 'Vet Helpline', '24/7 advice', '#a78bfa'),
    ],
  },
  spacer('48px'),
  {
    id: uid('footer'), type: 'footer', columns: 12,
    backgroundColor: '#134e4a', textColor: '#ffffff', padding: '48px 32px', gap: '24px',
    children: [
      { id: uid(), type: 'heading', tag: 'span', content: '🐾 Pawmart', columns: 4, fontWeight: 'bold', fontSize: '20px' },
      { id: uid(), type: 'paragraph', content: '© 2026 Pawmart · woof@pawmart.com', columns: 8, fontSize: '13px', textColor: '#99f6e4', textAlign: 'right' },
    ],
  },
]

/* ══════════════════════════════════════════════════════════════════════════
   11 · Auto Parts — industrial dark/yellow
   ══════════════════════════════════════════════════════════════════════════ */
const AUTO_THEME: SiteTheme = {
  ...DEFAULT_THEME,
  primaryColor: '#eab308', accentColor: '#facc15',
  bgColor: '#18181b', textColor: '#fafafa', mutedColor: '#27272a',
  fontFamily: 'Inter', headingFont: 'Inter', borderRadius: 4,
}
const AUTO_ELEMENTS: WebElement[] = [
  {
    id: uid('nav'), type: 'navbar', columns: 12,
    backgroundColor: '#18181b', textColor: '#fafafa', padding: '16px 32px', gap: '20px', stickyNav: true,
    children: [
      { id: uid(), type: 'heading', tag: 'span', content: 'VELOCITY', columns: 3, fontWeight: 'bold', fontSize: '22px', textColor: '#eab308', letterSpacing: '0.05em' },
      navLink('Engine'), navLink('Brakes'), navLink('Suspension'), navLink('Tools'), navLink('Brands'),
      { id: uid(), type: 'button', content: 'Cart', buttonVariant: 'primary', buttonSize: 'sm', columns: 2 },
    ],
  },
  {
    id: uid('promo'), type: 'promo-banner', columns: 12,
    backgroundColor: '#eab308', padding: '64px 32px', borderRadius: '0',
    textColor: '#18181b',
    children: [
      { id: uid(), type: 'paragraph', content: 'PROFESSIONAL GRADE · GARAGE TESTED', columns: 12, textAlign: 'center', fontSize: '12px', fontWeight: 'bold', letterSpacing: '0.3em', textColor: '#18181b' },
      { id: uid(), type: 'heading', tag: 'h1', content: 'Built tough.\nPriced right.', columns: 12, textAlign: 'center', fontSize: '64px', fontWeight: 'bold', letterSpacing: '-0.03em', lineHeight: '1.05', textColor: '#18181b' },
      { id: uid(), type: 'paragraph', content: 'OEM and aftermarket parts for every make and model.', columns: 12, textAlign: 'center', fontSize: '17px', textColor: '#27272a' },
      { id: uid(), type: 'button', content: 'Find your part', buttonVariant: 'primary', buttonSize: 'lg', columns: 12, textAlign: 'center' },
    ],
  },
  spacer('64px'),
  {
    id: uid('grid'), type: 'product-grid', columns: 12, gridCols: 4, gap: '20px', padding: '0 32px',
    children: [
      productCard({ title: 'Brake Pad Set · Front', price: '$78', oldPrice: '$98', badge: 'Sale', bg: '#27272a', accent: '#eab308' }),
      productCard({ title: 'Spark Plugs (4pk)', price: '$24', bg: '#27272a', accent: '#eab308' }),
      productCard({ title: 'Performance Air Filter', price: '$58', badge: 'Pro', bg: '#27272a', accent: '#eab308' }),
      productCard({ title: 'Synthetic Motor Oil 5L', price: '$48', bg: '#27272a', accent: '#eab308' }),
    ],
  },
  spacer('64px'),
  {
    id: uid('trust'), type: 'trust-badges', columns: 12, gridCols: 4, padding: '32px',
    backgroundColor: '#27272a', borderRadius: '8px',
    children: [
      trustItem('check', 'Same-Day Ship', 'Order before 3pm', '#facc15'),
      trustItem('shield', 'OEM Quality', 'Fits guaranteed', '#22c55e'),
      trustItem('arrow', '90-Day Warranty', 'On all parts', '#06b6d4'),
      trustItem('phone', 'ASE Mechanics', 'Live tech support', '#fb923c'),
    ],
  },
  spacer('48px'),
  {
    id: uid('footer'), type: 'footer', columns: 12,
    backgroundColor: '#09090b', textColor: '#a1a1aa', padding: '48px 32px', gap: '24px',
    children: [
      { id: uid(), type: 'heading', tag: 'span', content: 'VELOCITY', columns: 4, fontWeight: 'bold', fontSize: '20px', textColor: '#eab308' },
      { id: uid(), type: 'paragraph', content: '© 2026 Velocity Auto Parts', columns: 8, fontSize: '13px', textAlign: 'right' },
    ],
  },
]

/* ══════════════════════════════════════════════════════════════════════════
   12 · Wellness & Health — calm sage
   ══════════════════════════════════════════════════════════════════════════ */
const WELLNESS_THEME: SiteTheme = {
  ...DEFAULT_THEME,
  primaryColor: '#059669', accentColor: '#34d399',
  bgColor: '#f0fdf4', textColor: '#064e3b', mutedColor: '#d1fae5',
  fontFamily: 'Inter', headingFont: 'Inter', borderRadius: 16,
}
const WELLNESS_ELEMENTS: WebElement[] = [
  {
    id: uid('nav'), type: 'navbar', columns: 12,
    backgroundColor: '#f0fdf4', padding: '20px 32px', gap: '24px', stickyNav: true,
    children: [
      { id: uid(), type: 'heading', tag: 'span', content: 'Verdant', columns: 3, fontWeight: 'bold', fontSize: '24px', textColor: '#059669', letterSpacing: '-0.02em' },
      navLink('Supplements'), navLink('Aromatherapy'), navLink('Wellness'), navLink('Mindfulness'),
      { id: uid(), type: 'button', content: 'Cart', buttonVariant: 'outline', buttonSize: 'sm', columns: 2 },
    ],
  },
  {
    id: uid('hero'), type: 'hero', columns: 12,
    backgroundGradient: 'linear-gradient(180deg, #d1fae5 0%, #f0fdf4 100%)', padding: '96px 32px',
    children: [
      { id: uid(), type: 'paragraph', content: 'PLANT BASED  ·  THIRD-PARTY TESTED  ·  CARBON NEUTRAL', columns: 12, textAlign: 'center', fontSize: '11px', fontWeight: 'bold', textColor: '#059669', letterSpacing: '0.25em' },
      { id: uid(), type: 'heading', tag: 'h1', content: 'Feel grounded.\nFrom within.', columns: 12, textAlign: 'center', fontSize: '64px', fontWeight: 'bold', letterSpacing: '-0.02em', lineHeight: '1.1' },
      { id: uid(), type: 'paragraph', content: 'Pure, plant-powered supplements and wellness essentials.', columns: 12, textAlign: 'center', fontSize: '17px', textColor: '#064e3b' },
      { id: uid(), type: 'button', content: 'Build your routine', buttonVariant: 'primary', buttonSize: 'lg', columns: 12, textAlign: 'center' },
    ],
  },
  spacer('80px'),
  {
    id: uid('feat'), type: 'featured-products', columns: 12, padding: '0 32px',
    children: [
      { id: uid(), type: 'heading', tag: 'h2', content: 'Daily essentials', columns: 12, textAlign: 'center', fontSize: '32px', fontWeight: 'bold' },
      productCard({ title: 'Adaptogen Blend', price: '$48', rating: '4.9', badge: 'Bestseller', bg: '#bbf7d0', accent: '#059669' }),
      productCard({ title: 'Sleep Support Caps', price: '$32', rating: '4.8', bg: '#a7f3d0', accent: '#059669' }),
      productCard({ title: 'Calm Tea Blend', price: '$22', rating: '4.7', bg: '#fde68a', accent: '#059669' }),
      productCard({ title: 'Magnesium Powder', price: '$36', oldPrice: '$45', rating: '4.9', badge: 'Sale', bg: '#fef3c7', accent: '#059669' }),
    ],
  },
  spacer('64px'),
  {
    id: uid('rev'), type: 'grid', columns: 12, padding: '0 32px', gridCols: 2, gap: '20px',
    children: [
      {
        id: uid(), type: 'review-card', columns: 6, padding: '32px', borderRadius: '20px', backgroundColor: '#ecfdf5',
        children: [
          { id: uid(), type: 'rating', content: '5', columns: 12 },
          { id: uid(), type: 'paragraph', content: '"I sleep better, feel calmer, and finally found a routine that works. Verdant changed how I feel daily."', columns: 12, fontSize: '15px', lineHeight: '1.6' },
          { id: uid(), type: 'paragraph', content: '— Priya M., 6 month customer', columns: 12, fontSize: '12px', textColor: '#065f46', fontWeight: '500' },
        ],
      },
      {
        id: uid(), type: 'review-card', columns: 6, padding: '32px', borderRadius: '20px', backgroundColor: '#fefce8',
        children: [
          { id: uid(), type: 'rating', content: '5', columns: 12 },
          { id: uid(), type: 'paragraph', content: '"Clean ingredients, clear labeling, and they actually work. The Adaptogen Blend is in my morning routine forever."', columns: 12, fontSize: '15px', lineHeight: '1.6' },
          { id: uid(), type: 'paragraph', content: '— Jordan K., Verified Buyer', columns: 12, fontSize: '12px', textColor: '#854d0e', fontWeight: '500' },
        ],
      },
    ],
  },
  spacer('48px'),
  {
    id: uid('footer'), type: 'footer', columns: 12,
    backgroundColor: '#064e3b', textColor: '#ffffff', padding: '48px 32px', gap: '24px',
    children: [
      { id: uid(), type: 'heading', tag: 'span', content: 'Verdant', columns: 4, fontWeight: 'bold', fontSize: '22px' },
      { id: uid(), type: 'paragraph', content: '© 2026 Verdant · hello@verdant.shop', columns: 8, fontSize: '13px', textColor: '#a7f3d0', textAlign: 'right' },
    ],
  },
]

/* ══════════════════════════════════════════════════════════════════════════
   REGISTRY
   ══════════════════════════════════════════════════════════════════════════ */

export const ECOMMERCE_TEMPLATES: WebsiteTemplate[] = [
  {
    id: 'ecom-fashion-aurora', name: 'Fashion · Aurora',
    description: 'Soft pink boutique with hero, categories, featured products, and members-only promo.',
    category: 'ecommerce', accent: '#ec4899',
    settings: homeSettings('Aurora', 'Aurora — Modern wardrobe essentials', 'Effortless pieces designed for the modern wardrobe. Sustainable apparel.'),
    theme: FASHION_THEME, elements: FASHION_ELEMENTS,
  },
  {
    id: 'ecom-electronics-voltcraft', name: 'Electronics · Voltcraft',
    description: 'Dark tech megastore with hero countdown, product grid, and trust badges.',
    category: 'ecommerce', accent: '#06b6d4',
    settings: homeSettings('Voltcraft', 'Voltcraft — Latest tech, lowest prices', 'Phones, laptops, audio and gaming. Free 2-day shipping. 90-day returns.'),
    theme: ELECTRONICS_THEME, elements: ELECTRONICS_ELEMENTS,
  },
  {
    id: 'ecom-beauty-petal', name: 'Beauty · Petal & Bloom',
    description: 'Pastel rose cosmetics shop with bestsellers, ritual categories, and customer reviews.',
    category: 'ecommerce', accent: '#e11d48',
    settings: homeSettings('Petal & Bloom', 'Petal & Bloom — Botanical skincare', 'Clean, cruelty-free skincare for sensitive, gorgeous skin.'),
    theme: BEAUTY_THEME, elements: BEAUTY_ELEMENTS,
  },
  {
    id: 'ecom-furniture-casa', name: 'Furniture · Casa Nordica',
    description: 'Earth-tone furniture studio with rooms grid, featured pieces, and white-glove trust badges.',
    category: 'ecommerce', accent: '#a16207',
    settings: homeSettings('Casa Nordica', 'Casa Nordica — Furniture that ages well', 'Solid wood, natural finishes, and timeless silhouettes for the home you grow into.'),
    theme: FURNITURE_THEME, elements: FURNITURE_ELEMENTS,
  },
  {
    id: 'ecom-sports-pulsefit', name: 'Sports · Pulse//Fit',
    description: 'Bold red/black athletic store with promo banner, scrolling marquee, and gear grid.',
    category: 'ecommerce', accent: '#dc2626',
    settings: homeSettings('PULSE//FIT', 'PULSE//FIT — Stronger every rep', 'Performance gear engineered for athletes who refuse mediocrity.'),
    theme: SPORTS_THEME, elements: SPORTS_ELEMENTS,
  },
  {
    id: 'ecom-jewelry-lumiere', name: 'Jewelry · Lumière',
    description: 'Black/gold luxury jewelry shop with editorial hero, new arrivals, and bespoke CTA.',
    category: 'ecommerce', accent: '#ca8a04',
    settings: homeSettings('Lumière', 'Lumière — Heirlooms in the making', 'Hand-set gemstones, ethically sourced, made to last forever.'),
    theme: JEWELRY_THEME, elements: JEWELRY_ELEMENTS,
  },
  {
    id: 'ecom-grocery-greenly', name: 'Grocery · Greenly',
    description: 'Fresh green grocery store with sale countdown, aisle categories, and product grid.',
    category: 'ecommerce', accent: '#15803d',
    settings: homeSettings('Greenly', 'Greenly — Fresh groceries delivered', 'Same-day delivery. Organic produce, dairy, and pantry staples.'),
    theme: GROCERY_THEME, elements: GROCERY_ELEMENTS,
  },
  {
    id: 'ecom-books-lectern', name: 'Books · Lectern',
    description: 'Warm cream literary bookstore with genre tiles and curated staff picks.',
    category: 'ecommerce', accent: '#7c2d12',
    settings: homeSettings('Lectern', 'Lectern — Independent bookstore', 'Curated reads, signed first editions, and the smell of old paper. Est. 1973.'),
    theme: BOOKS_THEME, elements: BOOKS_ELEMENTS,
  },
  {
    id: 'ecom-toys-pixel', name: 'Toys · Pixel Kids',
    description: 'Bright playful toys store with rainbow hero, birthday-week promo, and product grid.',
    category: 'ecommerce', accent: '#0ea5e9',
    settings: homeSettings('Pixel Kids', 'Pixel Kids — Big imagination, little adventures', 'Toys, games and gear that spark curiosity at every age.'),
    theme: TOYS_THEME, elements: TOYS_ELEMENTS,
  },
  {
    id: 'ecom-pets-pawmart', name: 'Pets · Pawmart',
    description: 'Friendly teal/orange pet store with species categories, top products, and vet-approved badges.',
    category: 'ecommerce', accent: '#0d9488',
    settings: homeSettings('Pawmart', 'Pawmart — Everything for your best friend', 'Premium food, toys, and care for dogs, cats and small pets.'),
    theme: PETS_THEME, elements: PETS_ELEMENTS,
  },
  {
    id: 'ecom-auto-velocity', name: 'Auto Parts · Velocity',
    description: 'Industrial dark/yellow auto parts shop with bold promo, parts grid, and warranty badges.',
    category: 'ecommerce', accent: '#eab308',
    settings: homeSettings('Velocity', 'Velocity — Built tough. Priced right.', 'OEM and aftermarket auto parts for every make and model.'),
    theme: AUTO_THEME, elements: AUTO_ELEMENTS,
  },
  {
    id: 'ecom-wellness-verdant', name: 'Wellness · Verdant',
    description: 'Calm sage wellness store with daily essentials, customer reviews, and routine builder.',
    category: 'ecommerce', accent: '#059669',
    settings: homeSettings('Verdant', 'Verdant — Feel grounded from within', 'Pure, plant-powered supplements and wellness essentials.'),
    theme: WELLNESS_THEME, elements: WELLNESS_ELEMENTS,
  },
]

