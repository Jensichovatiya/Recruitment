/**
 * Website Builder — extra component library.
 * Adds modern web + full e-commerce element types on top of the
 * built-in palette in `website-builder.tsx`. Designed to be plugged
 * in via 4 hooks: `EXTRA_DEFS`, `createExtraElement`, `renderExtra`,
 * and `EXTRA_HAS_CHILDREN`.
 */
import React from 'react'
import {
  // advanced
  Layers, Tag as TagIcon, ListChecks, Clock, Megaphone, Star as StarIcon,
  TrendingUp, Maximize2, Quote as QuoteIcon, Activity, ListOrdered,
  ChevronRight as ChevronRightIcon, ChevronDown as ChevronDownIcon, Cookie,
  Bell, Type as TypeIcon, BookOpen,
  // ecommerce
  ShoppingBag, ShoppingCart, Tag, Package, CreditCard, Receipt, Heart,
  Truck, Award, BadgeCheck, Filter, Percent, Search as SearchIcon,
  Boxes, Gift, RefreshCcw, Wallet,
  // social / misc
  Twitter, Facebook, Instagram, Linkedin, Github, Youtube,
  Mail, MessageSquare,
} from 'lucide-react'
import type { WebElement, SiteTheme } from '../types'

/* ══════════════════════════════════════════════════════════════════════════
   TYPES
   ══════════════════════════════════════════════════════════════════════════ */

export interface ExtraElementTypeDef {
  type: string
  label: string
  desc?: string
  icon: React.ComponentType<{ className?: string }>
  defaultColumns: number
  category: 'advanced' | 'ecommerce'
}

/* ══════════════════════════════════════════════════════════════════════════
   ELEMENT DEFINITIONS — palette entries
   ══════════════════════════════════════════════════════════════════════════ */

export const ADVANCED_ELEMENTS: ExtraElementTypeDef[] = [
  // structural / interactive
  { type: 'accordion', label: 'Accordion', desc: 'Collapsible Q/A panels', icon: Layers, defaultColumns: 12, category: 'advanced' },
  { type: 'tabs-block', label: 'Tabs', desc: 'Tabbed content', icon: BookOpen, defaultColumns: 12, category: 'advanced' },
  { type: 'timeline', label: 'Timeline', desc: 'Chronological events', icon: ListOrdered, defaultColumns: 12, category: 'advanced' },
  { type: 'steps', label: 'Steps', desc: 'Numbered process', icon: ListChecks, defaultColumns: 12, category: 'advanced' },
  { type: 'carousel', label: 'Carousel', desc: 'Sliding cards', icon: Maximize2, defaultColumns: 12, category: 'advanced' },
  // marketing widgets
  { type: 'newsletter', label: 'Newsletter', desc: 'Email opt-in', icon: Mail, defaultColumns: 12, category: 'advanced' },
  { type: 'breadcrumb', label: 'Breadcrumb', desc: 'Nav trail', icon: ChevronRightIcon, defaultColumns: 12, category: 'advanced' },
  { type: 'announcement', label: 'Announcement', desc: 'Top promo bar', icon: Bell, defaultColumns: 12, category: 'advanced' },
  { type: 'cookie-banner', label: 'Cookie Banner', desc: 'GDPR consent', icon: Cookie, defaultColumns: 12, category: 'advanced' },
  { type: 'social-bar', label: 'Social Bar', desc: 'Social icons row', icon: Twitter, defaultColumns: 6, category: 'advanced' },
  // atomic UI
  { type: 'badge', label: 'Badge', desc: 'Status pill', icon: TagIcon, defaultColumns: 3, category: 'advanced' },
  { type: 'rating', label: 'Rating', desc: 'Star rating', icon: StarIcon, defaultColumns: 4, category: 'advanced' },
  { type: 'progress', label: 'Progress', desc: 'Progress bar', icon: Activity, defaultColumns: 12, category: 'advanced' },
  { type: 'countdown', label: 'Countdown', desc: 'Timer to date', icon: Clock, defaultColumns: 12, category: 'advanced' },
  { type: 'marquee', label: 'Marquee', desc: 'Scrolling text', icon: Megaphone, defaultColumns: 12, category: 'advanced' },
  { type: 'stat-counter', label: 'Counter', desc: 'Animated number', icon: TrendingUp, defaultColumns: 3, category: 'advanced' },
  { type: 'pull-quote', label: 'Pull Quote', desc: 'Featured quote', icon: QuoteIcon, defaultColumns: 12, category: 'advanced' },
  { type: 'kbd', label: 'Keyboard', desc: 'Keystroke hint', icon: TypeIcon, defaultColumns: 3, category: 'advanced' },
]

export const ECOMMERCE_ELEMENTS: ExtraElementTypeDef[] = [
  // catalog
  { type: 'product-card', label: 'Product Card', desc: 'Product tile', icon: ShoppingBag, defaultColumns: 4, category: 'ecommerce' },
  { type: 'product-grid', label: 'Product Grid', desc: 'Catalog grid', icon: Boxes, defaultColumns: 12, category: 'ecommerce' },
  { type: 'product-detail', label: 'Product Detail', desc: 'Full product page', icon: Package, defaultColumns: 12, category: 'ecommerce' },
  { type: 'category-grid', label: 'Categories', desc: 'Shop by category', icon: Tag, defaultColumns: 12, category: 'ecommerce' },
  { type: 'featured-products', label: 'Featured', desc: 'Featured row', icon: Award, defaultColumns: 12, category: 'ecommerce' },
  // marketing
  { type: 'promo-banner', label: 'Promo Banner', desc: 'Sale banner', icon: Percent, defaultColumns: 12, category: 'ecommerce' },
  { type: 'sale-countdown', label: 'Sale Timer', desc: 'Sale + countdown', icon: Clock, defaultColumns: 12, category: 'ecommerce' },
  { type: 'trust-badges', label: 'Trust Badges', desc: 'Free shipping etc.', icon: BadgeCheck, defaultColumns: 12, category: 'ecommerce' },
  { type: 'review-card', label: 'Review', desc: 'Customer review', icon: MessageSquare, defaultColumns: 6, category: 'ecommerce' },
  { type: 'gift-card', label: 'Gift Card', desc: 'Gift card promo', icon: Gift, defaultColumns: 6, category: 'ecommerce' },
  // shopping
  { type: 'cart', label: 'Cart', desc: 'Shopping cart', icon: ShoppingCart, defaultColumns: 12, category: 'ecommerce' },
  { type: 'cart-item', label: 'Cart Line', desc: 'Cart line item', icon: ShoppingBag, defaultColumns: 12, category: 'ecommerce' },
  { type: 'checkout-form', label: 'Checkout', desc: 'Checkout form', icon: CreditCard, defaultColumns: 12, category: 'ecommerce' },
  { type: 'order-summary', label: 'Order Summary', desc: 'Subtotal / total', icon: Receipt, defaultColumns: 12, category: 'ecommerce' },
  { type: 'coupon-input', label: 'Coupon', desc: 'Promo code field', icon: Tag, defaultColumns: 6, category: 'ecommerce' },
  { type: 'wishlist-card', label: 'Wishlist', desc: 'Saved item', icon: Heart, defaultColumns: 4, category: 'ecommerce' },
  // tools
  { type: 'product-filter', label: 'Filters', desc: 'Sidebar filters', icon: Filter, defaultColumns: 3, category: 'ecommerce' },
  { type: 'shipping-info', label: 'Shipping', desc: 'Delivery info', icon: Truck, defaultColumns: 6, category: 'ecommerce' },
  { type: 'return-policy', label: 'Returns', desc: 'Return policy', icon: RefreshCcw, defaultColumns: 6, category: 'ecommerce' },
  { type: 'payment-methods', label: 'Payments', desc: 'Pay icons', icon: Wallet, defaultColumns: 12, category: 'ecommerce' },
  { type: 'search-bar', label: 'Search', desc: 'Product search', icon: SearchIcon, defaultColumns: 12, category: 'ecommerce' },
]

export const EXTRA_DEFS: ExtraElementTypeDef[] = [...ADVANCED_ELEMENTS, ...ECOMMERCE_ELEMENTS]

export const EXTRA_TYPE_SET = new Set(EXTRA_DEFS.map((d) => d.type))

/** Types that hold a children[] array (composite-style). The rest are atomic. */
export const EXTRA_HAS_CHILDREN = new Set<string>([
  // composite extras
  'accordion', 'tabs-block', 'timeline', 'steps', 'carousel',
  'newsletter', 'breadcrumb', 'announcement', 'cookie-banner',
  'pull-quote',
  'product-card', 'product-grid', 'product-detail', 'category-grid',
  'featured-products', 'promo-banner', 'sale-countdown', 'trust-badges',
  'review-card', 'gift-card', 'cart', 'cart-item', 'checkout-form',
  'order-summary', 'coupon-input', 'wishlist-card', 'product-filter',
  'shipping-info', 'return-policy', 'payment-methods',
])

export function isExtraType(t: string): boolean { return EXTRA_TYPE_SET.has(t) }

/* ══════════════════════════════════════════════════════════════════════════
   DEFAULTS — children + base props for new types
   ══════════════════════════════════════════════════════════════════════════ */

let _seq = 0
const uid = () => `w${Date.now()}-${(_seq++).toString(36)}-${Math.random().toString(36).slice(2, 6)}`

function defaultChildren(type: string): WebElement[] {
  switch (type) {
    case 'accordion': {
      const wrap = (text: string): WebElement => ({
        id: uid(), type: 'column', columns: 12, gap: '8px', minHeight: '40px',
        children: [{ id: uid(), type: 'paragraph', content: text, columns: 12, fontSize: '14px', textColor: '#6b7280' }],
      })
      return [
        { id: uid(), type: 'heading', tag: 'h3', content: 'What is included in the plan?', columns: 12, fontSize: '15px', fontWeight: '600' },
        wrap('Everything you need to launch — hosting, SSL, backups, and 24/7 support.'),
        { id: uid(), type: 'heading', tag: 'h3', content: 'Can I cancel anytime?', columns: 12, fontSize: '15px', fontWeight: '600' },
        wrap('Yes — cancel from your dashboard. No questions asked.'),
        { id: uid(), type: 'heading', tag: 'h3', content: 'Do you offer refunds?', columns: 12, fontSize: '15px', fontWeight: '600' },
        wrap('30-day money-back guarantee on all paid plans.'),
      ]
    }
    case 'tabs-block': {
      const wrap = (children: WebElement[]): WebElement => ({
        id: uid(), type: 'column', columns: 12, gap: '12px', minHeight: '60px', children,
      })
      return [
        { id: uid(), type: 'heading', tag: 'span', content: 'Overview', columns: 4, fontSize: '14px', fontWeight: '600' },
        wrap([{ id: uid(), type: 'paragraph', content: 'High-level summary of the product or feature.', columns: 12, fontSize: '14px' }]),
        { id: uid(), type: 'heading', tag: 'span', content: 'Features', columns: 4, fontSize: '14px', fontWeight: '600' },
        wrap([{ id: uid(), type: 'list', content: 'Drag-and-drop builder\nReal-time collaboration\nOne-click publish', columns: 12, fontSize: '14px' }]),
        { id: uid(), type: 'heading', tag: 'span', content: 'Pricing', columns: 4, fontSize: '14px', fontWeight: '600' },
        wrap([{ id: uid(), type: 'paragraph', content: 'Starts at $19 / month. Free 14-day trial.', columns: 12, fontSize: '14px' }]),
      ]
    }
    case 'timeline': {
      const wrap = (text: string): WebElement => ({
        id: uid(), type: 'column', columns: 12, gap: '8px', minHeight: '40px',
        children: [{ id: uid(), type: 'paragraph', content: text, columns: 12, fontSize: '14px', textColor: '#6b7280' }],
      })
      return [
        { id: uid(), type: 'heading', tag: 'h3', content: '2024 · Founded', columns: 12, fontSize: '16px', fontWeight: '600' },
        wrap('The idea was born in a garage with two laptops and a coffee machine.'),
        { id: uid(), type: 'heading', tag: 'h3', content: '2025 · Public Launch', columns: 12, fontSize: '16px', fontWeight: '600' },
        wrap('Reached 10,000 customers within the first 90 days.'),
        { id: uid(), type: 'heading', tag: 'h3', content: '2026 · Series A', columns: 12, fontSize: '16px', fontWeight: '600' },
        wrap('Closed a $20M Series A to expand globally.'),
      ]
    }
    case 'steps': {
      const wrap = (text: string): WebElement => ({
        id: uid(), type: 'column', columns: 12, gap: '8px', minHeight: '40px',
        children: [{ id: uid(), type: 'paragraph', content: text, columns: 12, fontSize: '13px', textColor: '#6b7280' }],
      })
      return [
        { id: uid(), type: 'heading', tag: 'h3', content: 'Sign up', columns: 12, fontSize: '15px', fontWeight: '600' },
        wrap('Create your free account in under a minute.'),
        { id: uid(), type: 'heading', tag: 'h3', content: 'Customize', columns: 12, fontSize: '15px', fontWeight: '600' },
        wrap('Pick a template and adjust to your brand.'),
        { id: uid(), type: 'heading', tag: 'h3', content: 'Publish', columns: 12, fontSize: '15px', fontWeight: '600' },
        wrap('Hit publish and your site goes live worldwide.'),
      ]
    }
    case 'carousel':
      return [
        { id: uid(), type: 'image', columns: 4, height: '220px', borderRadius: '12px', backgroundColor: '#e5e7eb' },
        { id: uid(), type: 'image', columns: 4, height: '220px', borderRadius: '12px', backgroundColor: '#dbeafe' },
        { id: uid(), type: 'image', columns: 4, height: '220px', borderRadius: '12px', backgroundColor: '#fce7f3' },
        { id: uid(), type: 'image', columns: 4, height: '220px', borderRadius: '12px', backgroundColor: '#dcfce7' },
      ]
    case 'newsletter':
      return [
        { id: uid(), type: 'heading', tag: 'h2', content: 'Stay in the loop', columns: 12, textAlign: 'center', fontSize: '28px', fontWeight: 'bold', letterSpacing: '-0.02em' },
        { id: uid(), type: 'paragraph', content: 'Get product updates and design tips, straight to your inbox.', columns: 12, textAlign: 'center', fontSize: '15px', textColor: '#6b7280' },
      ]
    case 'breadcrumb':
      return [
        { id: uid(), type: 'link', content: 'Home', href: '#', columns: 2, fontSize: '13px' },
        { id: uid(), type: 'link', content: 'Shop', href: '#', columns: 2, fontSize: '13px' },
        { id: uid(), type: 'paragraph', content: 'Sneakers', columns: 4, fontSize: '13px', fontWeight: '600' },
      ]
    case 'announcement':
      return [
        { id: uid(), type: 'paragraph', content: '🎉 Free shipping on orders over $50 — limited time only', columns: 12, textAlign: 'center', fontSize: '13px', fontWeight: '500', textColor: '#ffffff' },
      ]
    case 'cookie-banner':
      return [
        { id: uid(), type: 'paragraph', content: 'We use cookies to improve your experience and analyze site traffic.', columns: 8, fontSize: '13px' },
        { id: uid(), type: 'button', content: 'Accept All', buttonVariant: 'primary', buttonSize: 'sm', columns: 2 },
        { id: uid(), type: 'button', content: 'Decline', buttonVariant: 'outline', buttonSize: 'sm', columns: 2 },
      ]
    case 'pull-quote':
      return [
        { id: uid(), type: 'paragraph', content: '"The best decision we made this year — our team productivity doubled."', columns: 12, fontSize: '24px', textAlign: 'center', lineHeight: '1.4', fontWeight: '500' },
        { id: uid(), type: 'paragraph', content: '— Alex Chen, CTO at Helio', columns: 12, textAlign: 'center', fontSize: '13px', textColor: '#6b7280' },
      ]
    /* ── E-commerce composites ── */
    case 'product-card':
      return [
        { id: uid(), type: 'image', columns: 12, height: '240px', borderRadius: '12px 12px 0 0', backgroundColor: '#f3f4f6' },
        { id: uid(), type: 'badge', content: 'New', columns: 3, textAlign: 'left' },
        { id: uid(), type: 'heading', tag: 'h3', content: 'Linen Crew Tee', columns: 12, fontSize: '16px', fontWeight: '600' },
        { id: uid(), type: 'rating', content: '4.5', columns: 12 },
        { id: uid(), type: 'heading', tag: 'span', content: '$48.00', columns: 6, fontSize: '18px', fontWeight: 'bold' },
        { id: uid(), type: 'paragraph', content: '$60.00', columns: 6, fontSize: '14px', textColor: '#9ca3af', textAlign: 'right' },
        { id: uid(), type: 'button', content: 'Add to Cart', buttonVariant: 'primary', buttonSize: 'md', columns: 12 },
      ]
    case 'product-grid':
      return [1, 2, 3].map(() => ({
        id: uid(), type: 'product-card', columns: 4, padding: '0', borderRadius: '12px', backgroundColor: '#ffffff', boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
        children: defaultChildren('product-card'),
      }))
    case 'product-detail':
      return [
        { id: uid(), type: 'image', columns: 6, height: '480px', borderRadius: '12px', backgroundColor: '#f3f4f6' },
        { id: uid(), type: 'column', columns: 6, gap: '16px', children: [
          { id: uid(), type: 'paragraph', content: 'CASUAL · UNISEX', columns: 12, fontSize: '11px', fontWeight: 'bold', letterSpacing: '0.2em', textColor: '#6b7280' },
          { id: uid(), type: 'heading', tag: 'h1', content: 'Linen Crew Tee', columns: 12, fontSize: '36px', fontWeight: 'bold', letterSpacing: '-0.02em' },
          { id: uid(), type: 'rating', content: '4.5', columns: 12 },
          { id: uid(), type: 'heading', tag: 'span', content: '$48.00', columns: 12, fontSize: '28px', fontWeight: 'bold' },
          { id: uid(), type: 'paragraph', content: 'Soft, breathable, and made from 100% organic linen. Pre-washed for an instantly worn-in feel.', columns: 12, fontSize: '14px', textColor: '#4b5563', lineHeight: '1.6' },
          { id: uid(), type: 'button', content: 'Add to Cart', buttonVariant: 'primary', buttonSize: 'lg', columns: 12 },
          { id: uid(), type: 'button', content: '♡ Add to Wishlist', buttonVariant: 'outline', buttonSize: 'md', columns: 12 },
        ] as WebElement[] },
      ]
    case 'category-grid':
      return [
        { id: uid(), type: 'heading', tag: 'h2', content: 'Shop by Category', columns: 12, textAlign: 'center', fontSize: '28px', fontWeight: 'bold' },
        { id: uid(), type: 'image', columns: 3, height: '180px', borderRadius: '12px', backgroundColor: '#fee2e2' },
        { id: uid(), type: 'image', columns: 3, height: '180px', borderRadius: '12px', backgroundColor: '#dbeafe' },
        { id: uid(), type: 'image', columns: 3, height: '180px', borderRadius: '12px', backgroundColor: '#fef3c7' },
        { id: uid(), type: 'image', columns: 3, height: '180px', borderRadius: '12px', backgroundColor: '#dcfce7' },
      ]
    case 'featured-products':
      return [
        { id: uid(), type: 'heading', tag: 'h2', content: 'Featured this week', columns: 12, fontSize: '28px', fontWeight: 'bold', letterSpacing: '-0.02em' },
        ...([1, 2, 3].map(() => ({
          id: uid(), type: 'product-card' as const, columns: 4, padding: '0', borderRadius: '12px', backgroundColor: '#ffffff', boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
          children: defaultChildren('product-card'),
        })) as WebElement[]),
      ]
    case 'promo-banner':
      return [
        { id: uid(), type: 'paragraph', content: 'LIMITED TIME', columns: 12, fontSize: '12px', fontWeight: 'bold', letterSpacing: '0.3em', textAlign: 'center', textColor: '#ffffff' },
        { id: uid(), type: 'heading', tag: 'h2', content: '40% OFF EVERYTHING', columns: 12, textAlign: 'center', fontSize: '48px', fontWeight: 'bold', letterSpacing: '-0.02em', textColor: '#ffffff' },
        { id: uid(), type: 'paragraph', content: 'Use code SUMMER40 at checkout', columns: 12, textAlign: 'center', fontSize: '15px', textColor: '#ffffff' },
        { id: uid(), type: 'button', content: 'Shop the Sale', buttonVariant: 'secondary', buttonSize: 'lg', columns: 12, textAlign: 'center' },
      ]
    case 'sale-countdown':
      return [
        { id: uid(), type: 'paragraph', content: 'FLASH SALE ENDS IN', columns: 12, textAlign: 'center', fontSize: '12px', fontWeight: 'bold', letterSpacing: '0.3em', textColor: '#ffffff' },
        { id: uid(), type: 'countdown', content: '48', columns: 12 },
        { id: uid(), type: 'button', content: 'Shop Now', buttonVariant: 'secondary', buttonSize: 'lg', columns: 12, textAlign: 'center' },
      ]
    case 'trust-badges':
      return [
        { id: uid(), type: 'feature', columns: 3, padding: '20px', children: [
          { id: uid(), type: 'icon', content: 'check', columns: 12, textAlign: 'center', fontSize: '28px', textColor: '#10b981' },
          { id: uid(), type: 'paragraph', content: 'Free Shipping', columns: 12, textAlign: 'center', fontSize: '14px', fontWeight: '600' },
          { id: uid(), type: 'paragraph', content: 'On orders over $50', columns: 12, textAlign: 'center', fontSize: '12px', textColor: '#6b7280' },
        ] as WebElement[] },
        { id: uid(), type: 'feature', columns: 3, padding: '20px', children: [
          { id: uid(), type: 'icon', content: 'shield', columns: 12, textAlign: 'center', fontSize: '28px', textColor: '#3b82f6' },
          { id: uid(), type: 'paragraph', content: 'Secure Checkout', columns: 12, textAlign: 'center', fontSize: '14px', fontWeight: '600' },
          { id: uid(), type: 'paragraph', content: 'SSL encrypted payments', columns: 12, textAlign: 'center', fontSize: '12px', textColor: '#6b7280' },
        ] as WebElement[] },
        { id: uid(), type: 'feature', columns: 3, padding: '20px', children: [
          { id: uid(), type: 'icon', content: 'arrow', columns: 12, textAlign: 'center', fontSize: '28px', textColor: '#f97316' },
          { id: uid(), type: 'paragraph', content: '30-Day Returns', columns: 12, textAlign: 'center', fontSize: '14px', fontWeight: '600' },
          { id: uid(), type: 'paragraph', content: 'No questions asked', columns: 12, textAlign: 'center', fontSize: '12px', textColor: '#6b7280' },
        ] as WebElement[] },
        { id: uid(), type: 'feature', columns: 3, padding: '20px', children: [
          { id: uid(), type: 'icon', content: 'phone', columns: 12, textAlign: 'center', fontSize: '28px', textColor: '#8b5cf6' },
          { id: uid(), type: 'paragraph', content: '24/7 Support', columns: 12, textAlign: 'center', fontSize: '14px', fontWeight: '600' },
          { id: uid(), type: 'paragraph', content: 'Real humans, anytime', columns: 12, textAlign: 'center', fontSize: '12px', textColor: '#6b7280' },
        ] as WebElement[] },
      ]
    case 'review-card':
      return [
        { id: uid(), type: 'rating', content: '5', columns: 12 },
        { id: uid(), type: 'heading', tag: 'h3', content: 'Exceeded expectations!', columns: 12, fontSize: '16px', fontWeight: '600' },
        { id: uid(), type: 'paragraph', content: '"Quality is amazing. Fast shipping, perfect fit, exactly as described. Will definitely order again."', columns: 12, fontSize: '14px', textColor: '#4b5563', lineHeight: '1.6' },
        { id: uid(), type: 'paragraph', content: 'Sarah M. · Verified Buyer', columns: 12, fontSize: '12px', textColor: '#9ca3af', fontWeight: '500' },
      ]
    case 'gift-card':
      return [
        { id: uid(), type: 'icon', content: 'heart', columns: 12, textAlign: 'center', fontSize: '40px', textColor: '#ef4444' },
        { id: uid(), type: 'heading', tag: 'h3', content: 'Give the perfect gift', columns: 12, textAlign: 'center', fontSize: '24px', fontWeight: 'bold' },
        { id: uid(), type: 'paragraph', content: 'Digital gift cards from $25 to $500.', columns: 12, textAlign: 'center', fontSize: '14px', textColor: '#6b7280' },
        { id: uid(), type: 'button', content: 'Shop Gift Cards', buttonVariant: 'primary', buttonSize: 'md', columns: 12, textAlign: 'center' },
      ]
    case 'cart':
      return [
        { id: uid(), type: 'heading', tag: 'h2', content: 'Your Cart', columns: 12, fontSize: '24px', fontWeight: 'bold' },
        { id: uid(), type: 'cart-item', columns: 12, children: defaultChildren('cart-item') },
        { id: uid(), type: 'cart-item', columns: 12, children: defaultChildren('cart-item') },
        { id: uid(), type: 'order-summary', columns: 12, children: defaultChildren('order-summary') },
      ]
    case 'cart-item':
      return [
        { id: uid(), type: 'image', columns: 2, height: '80px', borderRadius: '8px', backgroundColor: '#f3f4f6' },
        { id: uid(), type: 'column', columns: 7, gap: '4px', children: [
          { id: uid(), type: 'heading', tag: 'h3', content: 'Linen Crew Tee', columns: 12, fontSize: '15px', fontWeight: '600' },
          { id: uid(), type: 'paragraph', content: 'Size M · Sage', columns: 12, fontSize: '12px', textColor: '#6b7280' },
          { id: uid(), type: 'paragraph', content: 'Qty: 1', columns: 12, fontSize: '13px' },
        ] as WebElement[] },
        { id: uid(), type: 'heading', tag: 'span', content: '$48.00', columns: 3, textAlign: 'right', fontSize: '15px', fontWeight: '600' },
      ]
    case 'checkout-form':
      return [
        { id: uid(), type: 'heading', tag: 'h2', content: 'Shipping Address', columns: 12, fontSize: '20px', fontWeight: 'bold' },
        { id: uid(), type: 'paragraph', content: 'Fill in your delivery details below.', columns: 12, fontSize: '13px', textColor: '#6b7280' },
      ]
    case 'order-summary':
      return [
        { id: uid(), type: 'heading', tag: 'h3', content: 'Order Summary', columns: 12, fontSize: '16px', fontWeight: '600' },
      ]
    case 'coupon-input':
      return [
        { id: uid(), type: 'paragraph', content: 'Have a coupon?', columns: 12, fontSize: '13px', fontWeight: '500' },
      ]
    case 'wishlist-card':
      return [
        { id: uid(), type: 'image', columns: 12, height: '180px', borderRadius: '8px', backgroundColor: '#f3f4f6' },
        { id: uid(), type: 'heading', tag: 'h3', content: 'Wool Beanie', columns: 12, fontSize: '14px', fontWeight: '600' },
        { id: uid(), type: 'paragraph', content: '$28.00', columns: 12, fontSize: '14px', fontWeight: '600' },
        { id: uid(), type: 'button', content: 'Move to Cart', buttonVariant: 'outline', buttonSize: 'sm', columns: 12 },
      ]
    case 'product-filter':
      return [
        { id: uid(), type: 'heading', tag: 'h3', content: 'Filters', columns: 12, fontSize: '16px', fontWeight: '600' },
      ]
    case 'shipping-info':
      return [
        { id: uid(), type: 'icon', content: 'check', columns: 12, fontSize: '32px', textColor: '#10b981' },
        { id: uid(), type: 'heading', tag: 'h3', content: 'Free Worldwide Shipping', columns: 12, fontSize: '16px', fontWeight: '600' },
        { id: uid(), type: 'paragraph', content: 'On all orders over $75. Delivered in 3-5 business days.', columns: 12, fontSize: '13px', textColor: '#6b7280' },
      ]
    case 'return-policy':
      return [
        { id: uid(), type: 'icon', content: 'arrow', columns: 12, fontSize: '32px', textColor: '#f97316' },
        { id: uid(), type: 'heading', tag: 'h3', content: 'Easy 30-Day Returns', columns: 12, fontSize: '16px', fontWeight: '600' },
        { id: uid(), type: 'paragraph', content: 'Not happy? Send it back, no questions asked.', columns: 12, fontSize: '13px', textColor: '#6b7280' },
      ]
    case 'payment-methods':
      return [
        { id: uid(), type: 'paragraph', content: 'We accept', columns: 12, textAlign: 'center', fontSize: '12px', textColor: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.15em', fontWeight: '600' },
      ]
    default:
      return []
  }
}

/* ══════════════════════════════════════════════════════════════════════════
   CREATE — initial WebElement for a given extra type
   ══════════════════════════════════════════════════════════════════════════ */

export function createExtraElement(def: ExtraElementTypeDef): WebElement | null {
  if (!isExtraType(def.type)) return null
  const id = uid()
  const t = def.type
  const base: WebElement = { id, type: t, columns: def.defaultColumns }

  switch (t) {
    /* ── atomic ── */
    case 'badge':
      base.content = 'New'
      base.fontSize = '11px'
      base.fontWeight = '600'
      base.textAlign = 'left'
      break
    case 'rating':
      base.content = '4.5'
      base.fontSize = '14px'
      break
    case 'progress':
      base.content = '70'
      base.height = '8px'
      break
    case 'countdown':
      base.content = '48' // hours
      base.padding = '24px 0'
      break
    case 'marquee':
      base.content = '★ Free Shipping  ★ 30-Day Returns  ★ Secure Checkout  ★ 24/7 Support  '
      base.backgroundColor = '#111827'
      base.textColor = '#ffffff'
      base.padding = '12px 0'
      base.fontSize = '13px'
      base.fontWeight = '600'
      base.letterSpacing = '0.1em'
      break
    case 'stat-counter':
      base.content = '10K+'
      base.fontSize = '36px'
      base.fontWeight = 'bold'
      base.textAlign = 'center'
      break
    case 'kbd':
      base.content = 'Ctrl + K'
      break
    case 'social-bar':
      base.content = 'twitter facebook instagram linkedin youtube'
      base.padding = '12px 0'
      base.gap = '12px'
      break
    /* ── composites ── */
    case 'accordion':
      base.padding = '8px 0'
      base.gap = '8px'
      base.children = defaultChildren('accordion')
      break
    case 'tabs-block':
      base.padding = '0'
      base.children = defaultChildren('tabs-block')
      break
    case 'timeline':
      base.padding = '24px 0'
      base.children = defaultChildren('timeline')
      break
    case 'steps':
      base.padding = '24px 0'
      base.children = defaultChildren('steps')
      break
    case 'carousel':
      base.padding = '8px 0'
      base.gap = '16px'
      base.children = defaultChildren('carousel')
      break
    case 'newsletter':
      base.backgroundColor = '#f8fafc'
      base.padding = '48px 32px'
      base.borderRadius = '20px'
      base.children = defaultChildren('newsletter')
      break
    case 'breadcrumb':
      base.padding = '12px 0'
      base.gap = '6px'
      base.fontSize = '13px'
      base.children = defaultChildren('breadcrumb')
      break
    case 'announcement':
      base.backgroundColor = '#111827'
      base.textColor = '#ffffff'
      base.padding = '10px 16px'
      base.children = defaultChildren('announcement')
      break
    case 'cookie-banner':
      base.backgroundColor = '#ffffff'
      base.padding = '20px 24px'
      base.borderRadius = '16px'
      base.boxShadow = '0 12px 32px rgba(0,0,0,0.12)'
      base.children = defaultChildren('cookie-banner')
      break
    case 'pull-quote':
      base.padding = '32px 0'
      base.children = defaultChildren('pull-quote')
      break
    /* ── e-commerce ── */
    case 'product-card':
      base.padding = '0'
      base.borderRadius = '12px'
      base.backgroundColor = '#ffffff'
      base.boxShadow = '0 4px 12px rgba(0,0,0,0.05)'
      base.children = defaultChildren('product-card')
      break
    case 'product-grid':
      base.gridCols = 3
      base.gap = '24px'
      base.padding = '32px 0'
      base.children = defaultChildren('product-grid')
      break
    case 'product-detail':
      base.padding = '32px 0'
      base.gap = '32px'
      base.children = defaultChildren('product-detail')
      break
    case 'category-grid':
      base.padding = '32px 0'
      base.gap = '16px'
      base.children = defaultChildren('category-grid')
      break
    case 'featured-products':
      base.padding = '48px 0'
      base.gap = '24px'
      base.children = defaultChildren('featured-products')
      break
    case 'promo-banner':
      base.backgroundGradient = 'linear-gradient(135deg, #ec4899 0%, #f97316 100%)'
      base.padding = '64px 32px'
      base.borderRadius = '20px'
      base.textColor = '#ffffff'
      base.children = defaultChildren('promo-banner')
      break
    case 'sale-countdown':
      base.backgroundColor = '#0f172a'
      base.padding = '48px 32px'
      base.borderRadius = '16px'
      base.textColor = '#ffffff'
      base.gap = '20px'
      base.children = defaultChildren('sale-countdown')
      break
    case 'trust-badges':
      base.padding = '32px 0'
      base.gap = '16px'
      base.gridCols = 4
      base.children = defaultChildren('trust-badges')
      break
    case 'review-card':
      base.padding = '24px'
      base.borderRadius = '16px'
      base.backgroundColor = '#f9fafb'
      base.gap = '8px'
      base.children = defaultChildren('review-card')
      break
    case 'gift-card':
      base.padding = '32px 24px'
      base.borderRadius = '20px'
      base.backgroundGradient = 'linear-gradient(135deg, #fef3c7 0%, #fee2e2 100%)'
      base.gap = '12px'
      base.children = defaultChildren('gift-card')
      break
    case 'cart':
      base.padding = '32px'
      base.gap = '20px'
      base.children = defaultChildren('cart')
      break
    case 'cart-item':
      base.padding = '16px 0'
      base.gap = '16px'
      base.borderWidth = '0 0 1px 0'
      base.borderStyle = 'solid'
      base.borderColor = '#e5e7eb'
      base.children = defaultChildren('cart-item')
      break
    case 'checkout-form':
      base.padding = '32px'
      base.borderRadius = '16px'
      base.backgroundColor = '#ffffff'
      base.boxShadow = '0 4px 12px rgba(0,0,0,0.04)'
      base.children = defaultChildren('checkout-form')
      break
    case 'order-summary':
      base.padding = '24px'
      base.borderRadius = '12px'
      base.backgroundColor = '#f9fafb'
      base.gap = '12px'
      base.children = defaultChildren('order-summary')
      break
    case 'coupon-input':
      base.padding = '16px'
      base.borderRadius = '12px'
      base.backgroundColor = '#fff7ed'
      base.borderWidth = '1px'
      base.borderColor = '#fed7aa'
      base.borderStyle = 'dashed'
      base.children = defaultChildren('coupon-input')
      break
    case 'wishlist-card':
      base.padding = '12px'
      base.borderRadius = '12px'
      base.backgroundColor = '#ffffff'
      base.boxShadow = '0 2px 8px rgba(0,0,0,0.04)'
      base.gap = '8px'
      base.children = defaultChildren('wishlist-card')
      break
    case 'product-filter':
      base.padding = '20px'
      base.borderRadius = '12px'
      base.backgroundColor = '#f9fafb'
      base.children = defaultChildren('product-filter')
      break
    case 'shipping-info':
      base.padding = '24px'
      base.borderRadius = '12px'
      base.backgroundColor = '#f0fdf4'
      base.gap = '8px'
      base.children = defaultChildren('shipping-info')
      break
    case 'return-policy':
      base.padding = '24px'
      base.borderRadius = '12px'
      base.backgroundColor = '#fff7ed'
      base.gap = '8px'
      base.children = defaultChildren('return-policy')
      break
    case 'payment-methods':
      base.padding = '24px'
      base.gap = '12px'
      base.children = defaultChildren('payment-methods')
      break
  }
  return base
}

/* ══════════════════════════════════════════════════════════════════════════
   RENDER — single React component used by both edit canvas + live preview
   ══════════════════════════════════════════════════════════════════════════ */

const SOCIAL_ICONS: Record<string, React.ComponentType<{ className?: string; style?: React.CSSProperties }>> = {
  twitter: Twitter, facebook: Facebook, instagram: Instagram, linkedin: Linkedin,
  github: Github, youtube: Youtube, mail: Mail,
}

function StarsRow({ value, color, size = 16 }: { value: number; color: string; size?: number }) {
  const v = Math.max(0, Math.min(5, value))
  return (
    <div style={{ display: 'inline-flex', gap: '2px', alignItems: 'center' }}>
      {[1, 2, 3, 4, 5].map((i) => {
        const filled = v >= i
        const half = !filled && v >= i - 0.5
        return (
          <StarIcon
            key={i}
            style={{
              width: size, height: size,
              color, opacity: filled ? 1 : half ? 0.6 : 0.25,
              fill: filled || half ? color : 'transparent',
            }}
          />
        )
      })}
    </div>
  )
}

function CountdownDisplay({ hours, color }: { hours: number; color: string }) {
  const d = Math.max(0, Math.floor(hours / 24))
  const h = Math.max(0, Math.floor(hours % 24))
  const m = 0
  const s = 0
  const Cell = ({ n, label }: { n: number; label: string }) => (
    <div style={{ minWidth: '72px', padding: '12px 8px', borderRadius: '12px', backgroundColor: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.15)', textAlign: 'center' }}>
      <div style={{ fontSize: '32px', fontWeight: 'bold', color, lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>{String(n).padStart(2, '0')}</div>
      <div style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.15em', opacity: 0.7, marginTop: '4px' }}>{label}</div>
    </div>
  )
  return (
    <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap' }}>
      <Cell n={d} label="Days" />
      <Cell n={h} label="Hours" />
      <Cell n={m} label="Min" />
      <Cell n={s} label="Sec" />
    </div>
  )
}

/* ── Interactive wrappers (used in preview / published mode) ─── */

function InteractiveTabs({ tabs, initial, accent, baseStyle, renderChild, interactive }: {
  tabs: { label: WebElement; content: WebElement }[]
  initial: number
  accent: string
  baseStyle: React.CSSProperties
  renderChild: (c: WebElement) => React.ReactNode
  interactive: boolean
}) {
  const [active, setActive] = React.useState(Math.max(0, Math.min(initial, tabs.length - 1)))
  React.useEffect(() => { setActive(Math.max(0, Math.min(initial, tabs.length - 1))) }, [initial, tabs.length])
  const idx = interactive ? active : Math.max(0, Math.min(initial, tabs.length - 1))
  return (
    <div style={baseStyle}>
      <div style={{ display: 'flex', gap: '4px', borderBottom: `2px solid #f3f4f6`, marginBottom: '20px', flexWrap: 'wrap' }}>
        {tabs.map((tab, i) => (
          <button
            key={i}
            type="button"
            onClick={() => interactive && setActive(i)}
            style={{
              padding: '10px 18px',
              borderBottom: i === idx ? `2px solid ${accent}` : '2px solid transparent',
              marginBottom: '-2px',
              fontWeight: 600, fontSize: '14px',
              color: i === idx ? accent : '#6b7280',
              cursor: interactive ? 'pointer' : 'default',
              background: 'transparent', border: 'none',
              transition: 'all 0.2s',
            }}
          >
            {tab.label && renderChild(tab.label)}
          </button>
        ))}
      </div>
      <div>{tabs[idx]?.content && renderChild(tabs[idx].content)}</div>
    </div>
  )
}

function InteractiveCarousel({ children, initial, accent, baseStyle, gap, renderChild, interactive }: {
  children: WebElement[]
  initial: number
  accent: string
  baseStyle: React.CSSProperties
  gap: string
  renderChild: (c: WebElement) => React.ReactNode
  interactive: boolean
}) {
  const [active, setActive] = React.useState(Math.max(0, Math.min(initial, Math.max(0, children.length - 1))))
  const trackRef = React.useRef<HTMLDivElement | null>(null)
  React.useEffect(() => { setActive(Math.max(0, Math.min(initial, Math.max(0, children.length - 1)))) }, [initial, children.length])
  const idx = interactive ? active : Math.max(0, Math.min(initial, Math.max(0, children.length - 1)))
  const scrollTo = (i: number) => {
    setActive(i)
    const track = trackRef.current
    if (!track) return
    const item = track.children[i] as HTMLElement | undefined
    if (item) item.scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' })
  }
  return (
    <div style={{ ...baseStyle, position: 'relative' }}>
      <div ref={trackRef} style={{ display: 'flex', gap, overflowX: 'auto', paddingBottom: '12px', scrollSnapType: 'x mandatory', scrollBehavior: interactive ? 'smooth' : 'auto' }}>
        {children.map((c, i) => (
          <div key={c.id} style={{
            flex: '0 0 auto', minWidth: '280px', scrollSnapAlign: 'start',
            outline: i === idx ? `2px solid ${accent}` : 'none',
            outlineOffset: '-2px', borderRadius: '8px',
          }}>
            {renderChild(c)}
          </div>
        ))}
      </div>
      {children.length > 1 && (
        <>
          {interactive && (
            <>
              <button type="button" onClick={() => scrollTo(Math.max(0, idx - 1))} aria-label="Previous"
                style={{ position: 'absolute', left: '8px', top: '50%', transform: 'translateY(-50%)', width: '36px', height: '36px', borderRadius: '999px', background: 'rgba(255,255,255,0.9)', border: '1px solid rgba(0,0,0,0.06)', boxShadow: '0 2px 8px rgba(0,0,0,0.08)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px', color: '#374151' }}>
                ‹
              </button>
              <button type="button" onClick={() => scrollTo(Math.min(children.length - 1, idx + 1))} aria-label="Next"
                style={{ position: 'absolute', right: '8px', top: '50%', transform: 'translateY(-50%)', width: '36px', height: '36px', borderRadius: '999px', background: 'rgba(255,255,255,0.9)', border: '1px solid rgba(0,0,0,0.06)', boxShadow: '0 2px 8px rgba(0,0,0,0.08)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px', color: '#374151' }}>
                ›
              </button>
            </>
          )}
          <div style={{ display: 'flex', justifyContent: 'center', gap: '6px', marginTop: '8px' }}>
            {children.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => interactive && scrollTo(i)}
                aria-label={`Go to slide ${i + 1}`}
                style={{
                  width: i === idx ? '24px' : '8px', height: '8px',
                  borderRadius: '999px', backgroundColor: i === idx ? accent : '#d1d5db',
                  transition: 'all 0.2s', cursor: interactive ? 'pointer' : 'default',
                  border: 'none', padding: 0,
                }}
              />
            ))}
          </div>
        </>
      )}
    </div>
  )
}

function LiveCountdown({ hours, color }: { hours: number; color: string }) {
  const target = React.useMemo(() => Date.now() + hours * 3600 * 1000, [hours])
  const [now, setNow] = React.useState(() => Date.now())
  React.useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [])
  const ms = Math.max(0, target - now)
  const days = Math.floor(ms / 86400000)
  const hh = Math.floor((ms % 86400000) / 3600000)
  const mm = Math.floor((ms % 3600000) / 60000)
  const ss = Math.floor((ms % 60000) / 1000)
  const Cell = ({ n, label }: { n: number; label: string }) => (
    <div style={{ minWidth: '72px', padding: '12px 8px', borderRadius: '12px', backgroundColor: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.15)', textAlign: 'center' }}>
      <div style={{ fontSize: '32px', fontWeight: 'bold', color, lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>{String(n).padStart(2, '0')}</div>
      <div style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.15em', opacity: 0.7, marginTop: '4px' }}>{label}</div>
    </div>
  )
  return (
    <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap' }}>
      <Cell n={days} label="Days" />
      <Cell n={hh} label="Hours" />
      <Cell n={mm} label="Min" />
      <Cell n={ss} label="Sec" />
    </div>
  )
}

interface RenderArgs {
  el: WebElement
  theme: SiteTheme
  baseStyle: React.CSSProperties
  renderChild: (c: WebElement) => React.ReactNode
  /** When true, tabs/carousel/countdown wire up real click + timer interactivity. */
  interactive?: boolean
}

/**
 * Render an extra element. Returns null when `el.type` isn't an extra,
 * letting the host renderer fall through to its built-in handling.
 */
export function renderExtra({ el, theme, baseStyle, renderChild, interactive = false }: RenderArgs): React.ReactNode | null {
  const t = el.type
  if (!isExtraType(t)) return null
  const accent = theme.primaryColor
  const children = el.children || []

  /* ── ATOMIC ── */
  if (t === 'badge') {
    return (
      <div style={{ textAlign: el.textAlign || 'left' }}>
        <span style={{
          display: 'inline-block',
          padding: '4px 10px',
          borderRadius: '999px',
          backgroundColor: el.backgroundColor || `${accent}1a`,
          color: el.textColor || accent,
          fontSize: el.fontSize || '11px',
          fontWeight: 600,
          letterSpacing: '0.02em',
          textTransform: el.textTransform as any,
        }}>
          {el.content || 'Badge'}
        </span>
      </div>
    )
  }
  if (t === 'rating') {
    const v = parseFloat(el.content || '0') || 0
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', textAlign: el.textAlign }}>
        <StarsRow value={v} color="#f59e0b" size={parseInt(el.fontSize || '16', 10) || 16} />
        <span style={{ fontSize: '13px', color: el.textColor || '#6b7280', fontWeight: 500 }}>{v.toFixed(1)}</span>
      </div>
    )
  }
  if (t === 'progress') {
    const v = Math.max(0, Math.min(100, parseFloat(el.content || '0') || 0))
    return (
      <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '6px' }}>
        <div style={{ width: '100%', height: el.height || '8px', backgroundColor: el.backgroundColor || '#f3f4f6', borderRadius: '999px', overflow: 'hidden' }}>
          <div style={{ width: `${v}%`, height: '100%', backgroundColor: el.textColor || accent, transition: 'width 0.4s ease', borderRadius: '999px' }} />
        </div>
        <span style={{ fontSize: '11px', color: '#6b7280', fontWeight: 500, textAlign: 'right' }}>{v}%</span>
      </div>
    )
  }
  if (t === 'countdown') {
    const hours = parseInt(el.content || '24', 10) || 24
    if (interactive) return <LiveCountdown hours={hours} color={el.textColor || '#ffffff'} />
    return <CountdownDisplay hours={hours} color={el.textColor || '#ffffff'} />
  }
  if (t === 'marquee') {
    return (
      <div style={{ ...baseStyle, overflow: 'hidden', whiteSpace: 'nowrap', position: 'relative' }}>
        <div style={{ display: 'inline-block', paddingLeft: '100%', animation: 'tk-marquee 22s linear infinite' }}>
          {(el.content || '').repeat(3)}
        </div>
        <style>{`@keyframes tk-marquee { from { transform: translateX(0); } to { transform: translateX(-100%); } }`}</style>
      </div>
    )
  }
  if (t === 'stat-counter') {
    return (
      <div style={{ textAlign: el.textAlign || 'center' }}>
        <div style={{ fontSize: el.fontSize || '36px', fontWeight: 'bold', color: el.textColor || accent, letterSpacing: '-0.02em', lineHeight: 1 }}>
          {el.content || '10K+'}
        </div>
      </div>
    )
  }
  if (t === 'kbd') {
    return (
      <span style={{
        display: 'inline-block',
        padding: '3px 8px',
        borderRadius: '6px',
        backgroundColor: '#f3f4f6',
        border: '1px solid #d1d5db',
        boxShadow: '0 1px 0 #d1d5db',
        fontFamily: 'ui-monospace, SFMono-Regular, monospace',
        fontSize: el.fontSize || '12px',
        fontWeight: 600,
        color: '#374151',
      }}>
        {el.content || 'Ctrl + K'}
      </span>
    )
  }
  if (t === 'social-bar') {
    const items = (el.content || '').trim().split(/\s+/).filter(Boolean)
    return (
      <div style={{ ...baseStyle, display: 'flex', alignItems: 'center', gap: el.gap || '12px', justifyContent: el.textAlign === 'center' ? 'center' : el.textAlign === 'right' ? 'flex-end' : 'flex-start' }}>
        {items.map((name) => {
          const Icon = SOCIAL_ICONS[name.toLowerCase()] || Twitter
          return (
            <a key={name} href="#" style={{
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              width: '36px', height: '36px', borderRadius: '999px',
              backgroundColor: el.backgroundColor || `${accent}10`,
              color: el.textColor || accent,
              transition: 'all 0.2s',
            }}>
              <Icon style={{ width: '16px', height: '16px' }} />
            </a>
          )
        })}
      </div>
    )
  }

  /* ── COMPOSITES (most use children) ── */
  if (t === 'accordion') {
    const pairs: { q: WebElement; a: WebElement }[] = []
    for (let i = 0; i < children.length; i += 2) {
      if (children[i]) pairs.push({ q: children[i], a: children[i + 1] })
    }
    return (
      <div style={{ ...baseStyle, display: 'flex', flexDirection: 'column' }}>
        {pairs.map((p, idx) => (
          <details key={idx} open={idx === 0} style={{ borderBottom: '1px solid #e5e7eb', padding: '14px 4px' }}>
            <summary style={{ cursor: 'pointer', listStyle: 'none', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
              {renderChild(p.q)}
              <ChevronDownIcon style={{ width: 16, height: 16, color: '#9ca3af', flexShrink: 0 }} />
            </summary>
            <div style={{ paddingTop: '8px' }}>{p.a && renderChild(p.a)}</div>
          </details>
        ))}
      </div>
    )
  }

  if (t === 'tabs-block') {
    const tabs: { label: WebElement; content: WebElement }[] = []
    for (let i = 0; i < children.length; i += 2) {
      if (children[i]) tabs.push({ label: children[i], content: children[i + 1] })
    }
    return <InteractiveTabs tabs={tabs} initial={el.activeIndex ?? 0} accent={accent} baseStyle={baseStyle} renderChild={renderChild} interactive={interactive} />
  }

  if (t === 'timeline') {
    const items: { h: WebElement; p?: WebElement }[] = []
    for (let i = 0; i < children.length; i += 2) {
      if (children[i]) items.push({ h: children[i], p: children[i + 1] })
    }
    return (
      <div style={{ ...baseStyle, position: 'relative', paddingLeft: '32px' }}>
        <div style={{ position: 'absolute', left: '11px', top: '8px', bottom: '8px', width: '2px', backgroundColor: '#e5e7eb' }} />
        {items.map((it, idx) => (
          <div key={idx} style={{ position: 'relative', paddingBottom: '24px' }}>
            <div style={{ position: 'absolute', left: '-26px', top: '4px', width: '14px', height: '14px', borderRadius: '999px', backgroundColor: accent, border: '3px solid #fff', boxShadow: '0 0 0 2px ' + accent }} />
            {renderChild(it.h)}
            {it.p && <div style={{ marginTop: '4px' }}>{renderChild(it.p)}</div>}
          </div>
        ))}
      </div>
    )
  }

  if (t === 'steps') {
    const items: { h: WebElement; p?: WebElement }[] = []
    for (let i = 0; i < children.length; i += 2) {
      if (children[i]) items.push({ h: children[i], p: children[i + 1] })
    }
    return (
      <div style={{ ...baseStyle, display: 'grid', gridTemplateColumns: `repeat(${items.length || 1}, 1fr)`, gap: '24px' }}>
        {items.map((it, idx) => (
          <div key={idx} style={{ textAlign: 'center' }}>
            <div style={{
              width: '40px', height: '40px', borderRadius: '999px',
              backgroundColor: accent, color: '#fff',
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              fontWeight: 'bold', fontSize: '16px', marginBottom: '12px',
              boxShadow: `0 4px 12px ${accent}33`,
            }}>{idx + 1}</div>
            {renderChild(it.h)}
            {it.p && <div style={{ marginTop: '4px' }}>{renderChild(it.p)}</div>}
          </div>
        ))}
      </div>
    )
  }

  if (t === 'carousel') {
    return <InteractiveCarousel children={children} initial={el.activeIndex ?? 0} accent={accent} baseStyle={baseStyle} gap={el.gap || '16px'} renderChild={renderChild} interactive={interactive} />
  }

  if (t === 'newsletter') {
    return (
      <div style={baseStyle}>
        {children.map((c) => <React.Fragment key={c.id}>{renderChild(c)}</React.Fragment>)}
        <div style={{ display: 'flex', gap: '8px', marginTop: '20px', maxWidth: '480px', marginLeft: 'auto', marginRight: 'auto' }}>
          <input
            placeholder="you@email.com"
            style={{ flex: 1, height: '44px', borderRadius: `${theme.borderRadius}px`, border: '1px solid #d1d5db', padding: '0 14px', fontSize: '14px' }}
          />
          <button style={{
            backgroundColor: accent, color: '#fff', border: 'none',
            borderRadius: `${theme.borderRadius}px`, padding: '0 24px',
            fontSize: '14px', fontWeight: 600, cursor: 'pointer',
            boxShadow: `0 4px 12px ${accent}33`,
          }}>Subscribe</button>
        </div>
      </div>
    )
  }

  if (t === 'breadcrumb') {
    return (
      <div style={{ ...baseStyle, display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: el.gap || '6px' }}>
        {children.map((c, idx) => (
          <React.Fragment key={c.id}>
            {idx > 0 && <ChevronRightIcon style={{ width: 14, height: 14, color: '#9ca3af' }} />}
            {renderChild(c)}
          </React.Fragment>
        ))}
      </div>
    )
  }

  if (t === 'announcement') {
    return (
      <div style={{ ...baseStyle, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {children.map((c) => <React.Fragment key={c.id}>{renderChild(c)}</React.Fragment>)}
      </div>
    )
  }

  if (t === 'cookie-banner') {
    return (
      <div style={{ ...baseStyle, position: 'relative', display: 'flex', flexDirection: 'row', alignItems: 'center', gap: el.gap || '16px', flexWrap: 'wrap' }}>
        {children.map((c) => (
          <div key={c.id} style={{ flex: c.type === 'paragraph' ? '1 1 280px' : '0 0 auto' }}>{renderChild(c)}</div>
        ))}
      </div>
    )
  }

  if (t === 'pull-quote') {
    return (
      <div style={{ ...baseStyle, position: 'relative', textAlign: 'center', padding: '24px 32px' }}>
        <QuoteIcon style={{ width: 32, height: 32, color: accent, opacity: 0.4, marginBottom: '12px', display: 'inline-block' }} />
        {children.map((c) => <React.Fragment key={c.id}>{renderChild(c)}</React.Fragment>)}
      </div>
    )
  }

  /* ── E-COMMERCE COMPOSITES ── */
  if (t === 'product-card') {
    return (
      <div style={{ ...baseStyle, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        {children.map((c, idx) => {
          const isImg = c.type === 'image' && idx === 0
          const isBadge = c.type === 'badge' && idx === 1
          if (isImg) {
            return (
              <div key={c.id} style={{ position: 'relative' }}>
                {renderChild(c)}
                {children[1]?.type === 'badge' && (
                  <div style={{ position: 'absolute', top: '12px', left: '12px' }}>{renderChild(children[1])}</div>
                )}
              </div>
            )
          }
          if (isBadge) return null // already rendered as overlay
          return (
            <div key={c.id} style={{ padding: c.type === 'button' ? '0 16px 16px' : '8px 16px 0' }}>
              {renderChild(c)}
            </div>
          )
        })}
      </div>
    )
  }

  if (t === 'product-grid') {
    // 12-col grid — children control width via their `columns` field, matching editor.
    return (
      <div style={{ ...baseStyle, display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: el.gap || '24px' }}>
        {children.map((c) => <React.Fragment key={c.id}>{renderChild(c)}</React.Fragment>)}
      </div>
    )
  }

  if (t === 'product-detail') {
    return (
      <div style={{ ...baseStyle, display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: el.gap || '32px', alignItems: 'start' }}>
        {children.map((c) => <React.Fragment key={c.id}>{renderChild(c)}</React.Fragment>)}
      </div>
    )
  }

  if (t === 'category-grid') {
    const heading = children.find((c) => c.type === 'heading')
    const tiles = children.filter((c) => c.type !== 'heading')
    return (
      <div style={baseStyle}>
        {heading && <div style={{ marginBottom: '24px' }}>{renderChild(heading)}</div>}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: el.gap || '16px' }}>
          {tiles.map((c) => {
            // Wrap so the tile's own gridColumn:span N is honored as a grid item,
            // while we layer the gradient overlay inside the same cell.
            const cspan = `span ${Math.max(1, Math.min(12, c.columns || 3))}`
            return (
              <div key={c.id} style={{ gridColumn: cspan, position: 'relative', borderRadius: '12px', overflow: 'hidden', cursor: 'pointer', minWidth: 0 }}>
                {renderChild({ ...c, columns: 12 } as WebElement)}
                <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'flex-end', padding: '20px', background: 'linear-gradient(to top, rgba(0,0,0,0.55), transparent 50%)' }}>
                  <span style={{ color: '#fff', fontWeight: 600, fontSize: '15px' }}>{c.alt || `Category ${tiles.indexOf(c) + 1}`}</span>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  if (t === 'featured-products') {
    const heading = children.find((c) => c.type === 'heading')
    const items = children.filter((c) => c.type !== 'heading')
    return (
      <div style={baseStyle}>
        {heading && <div style={{ marginBottom: '24px' }}>{renderChild(heading)}</div>}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: el.gap || '24px' }}>
          {items.map((c) => <React.Fragment key={c.id}>{renderChild(c)}</React.Fragment>)}
        </div>
      </div>
    )
  }

  if (t === 'promo-banner') {
    return (
      <div style={{ ...baseStyle, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: el.gap || '16px', textAlign: 'center' }}>
        {children.map((c) => <React.Fragment key={c.id}>{renderChild(c)}</React.Fragment>)}
      </div>
    )
  }

  if (t === 'sale-countdown') {
    return (
      <div style={{ ...baseStyle, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: el.gap || '20px', textAlign: 'center' }}>
        {children.map((c) => <React.Fragment key={c.id}>{renderChild(c)}</React.Fragment>)}
      </div>
    )
  }

  if (t === 'trust-badges') {
    return (
      <div style={{ ...baseStyle, display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: el.gap || '16px' }}>
        {children.map((c) => <React.Fragment key={c.id}>{renderChild(c)}</React.Fragment>)}
      </div>
    )
  }

  if (t === 'review-card') {
    return (
      <div style={{ ...baseStyle, display: 'flex', flexDirection: 'column', gap: el.gap || '8px' }}>
        {children.map((c) => <React.Fragment key={c.id}>{renderChild(c)}</React.Fragment>)}
      </div>
    )
  }

  if (t === 'gift-card') {
    return (
      <div style={{ ...baseStyle, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: el.gap || '12px', textAlign: 'center' }}>
        {children.map((c) => <React.Fragment key={c.id}>{renderChild(c)}</React.Fragment>)}
      </div>
    )
  }

  if (t === 'cart') {
    return (
      <div style={{ ...baseStyle, display: 'flex', flexDirection: 'column', gap: el.gap || '20px' }}>
        {children.map((c) => <React.Fragment key={c.id}>{renderChild(c)}</React.Fragment>)}
      </div>
    )
  }

  if (t === 'cart-item') {
    return (
      <div style={{ ...baseStyle, display: 'flex', alignItems: 'center', gap: el.gap || '16px' }}>
        {children.map((c) => <React.Fragment key={c.id}>{renderChild(c)}</React.Fragment>)}
      </div>
    )
  }

  if (t === 'checkout-form') {
    return (
      <div style={baseStyle}>
        {children.map((c) => <React.Fragment key={c.id}>{renderChild(c)}</React.Fragment>)}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginTop: '20px' }}>
          {[
            { l: 'First name', span: 1 },
            { l: 'Last name', span: 1 },
            { l: 'Email', span: 2 },
            { l: 'Address', span: 2 },
            { l: 'City', span: 1 },
            { l: 'Postal code', span: 1 },
          ].map((f, i) => (
            <div key={i} style={{ gridColumn: `span ${f.span}` }}>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px', color: '#374151' }}>{f.l}</label>
              <input style={{ width: '100%', height: '40px', borderRadius: `${theme.borderRadius}px`, border: '1px solid #d1d5db', padding: '0 12px', fontSize: '14px' }} />
            </div>
          ))}
        </div>
        <button style={{
          marginTop: '20px', width: '100%',
          backgroundColor: accent, color: '#fff', border: 'none',
          borderRadius: `${theme.borderRadius}px`, padding: '12px',
          fontSize: '14px', fontWeight: 700, cursor: 'pointer',
          boxShadow: `0 4px 12px ${accent}33`,
        }}>Place Order</button>
      </div>
    )
  }

  if (t === 'order-summary') {
    return (
      <div style={baseStyle}>
        {children.map((c) => <React.Fragment key={c.id}>{renderChild(c)}</React.Fragment>)}
        {[
          ['Subtotal', '$96.00'],
          ['Shipping', 'Free'],
          ['Tax', '$8.64'],
        ].map(([k, v]) => (
          <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', fontSize: '14px', color: '#4b5563' }}>
            <span>{k}</span><span>{v}</span>
          </div>
        ))}
        <div style={{ borderTop: '1px solid #e5e7eb', marginTop: '8px', paddingTop: '12px', display: 'flex', justifyContent: 'space-between', fontSize: '16px', fontWeight: 700 }}>
          <span>Total</span><span>$104.64</span>
        </div>
      </div>
    )
  }

  if (t === 'coupon-input') {
    return (
      <div style={baseStyle}>
        {children.map((c) => <React.Fragment key={c.id}>{renderChild(c)}</React.Fragment>)}
        <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
          <input placeholder="Promo code"
            style={{ flex: 1, height: '40px', borderRadius: `${theme.borderRadius}px`, border: '1px solid #d1d5db', padding: '0 12px', fontSize: '13px' }} />
          <button style={{ backgroundColor: '#fff', color: accent, border: `1px solid ${accent}`, borderRadius: `${theme.borderRadius}px`, padding: '0 16px', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}>
            Apply
          </button>
        </div>
      </div>
    )
  }

  if (t === 'wishlist-card') {
    return (
      <div style={{ ...baseStyle, position: 'relative', display: 'flex', flexDirection: 'column', gap: el.gap || '8px' }}>
        <button style={{
          position: 'absolute', top: '20px', right: '20px',
          width: '32px', height: '32px', borderRadius: '999px',
          backgroundColor: '#fff', border: 'none',
          boxShadow: '0 2px 6px rgba(0,0,0,0.08)',
          cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Heart style={{ width: 14, height: 14, fill: '#ef4444', color: '#ef4444' }} />
        </button>
        {children.map((c) => <React.Fragment key={c.id}>{renderChild(c)}</React.Fragment>)}
      </div>
    )
  }

  if (t === 'product-filter') {
    return (
      <div style={baseStyle}>
        {children.map((c) => <React.Fragment key={c.id}>{renderChild(c)}</React.Fragment>)}
        <div style={{ marginTop: '12px' }}>
          {['Category', 'Size', 'Color', 'Price'].map((g, i) => (
            <details key={g} open={i < 2} style={{ borderTop: '1px solid #e5e7eb', padding: '12px 0' }}>
              <summary style={{ cursor: 'pointer', listStyle: 'none', display: 'flex', justifyContent: 'space-between', fontSize: '13px', fontWeight: 600 }}>
                {g}<ChevronDownIcon style={{ width: 14, height: 14, color: '#9ca3af' }} />
              </summary>
              <div style={{ paddingTop: '8px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {[1, 2, 3].map((n) => (
                  <label key={n} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#4b5563' }}>
                    <input type="checkbox" /> Option {n}
                  </label>
                ))}
              </div>
            </details>
          ))}
        </div>
      </div>
    )
  }

  if (t === 'shipping-info' || t === 'return-policy') {
    return (
      <div style={{ ...baseStyle, display: 'flex', flexDirection: 'column', gap: el.gap || '8px' }}>
        {children.map((c) => <React.Fragment key={c.id}>{renderChild(c)}</React.Fragment>)}
      </div>
    )
  }

  if (t === 'payment-methods') {
    const PROVIDERS = ['VISA', 'Mastercard', 'AMEX', 'PayPal', 'Apple Pay', 'Google Pay']
    return (
      <div style={baseStyle}>
        {children.map((c) => <React.Fragment key={c.id}>{renderChild(c)}</React.Fragment>)}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap', marginTop: '12px' }}>
          {PROVIDERS.map((p) => (
            <div key={p} style={{
              padding: '8px 16px', borderRadius: '8px',
              backgroundColor: '#fff', border: '1px solid #e5e7eb',
              fontSize: '12px', fontWeight: 600, color: '#374151',
              fontFamily: 'ui-monospace, SFMono-Regular, monospace',
              minWidth: '64px', textAlign: 'center',
            }}>{p}</div>
          ))}
        </div>
      </div>
    )
  }

  return null
}

