import React, { useState, useCallback, useEffect, useMemo, useRef } from 'react'
import {
  DndContext, DragOverlay, useDroppable,
  useSensor, useSensors, PointerSensor,
  closestCenter, pointerWithin, rectIntersection,
  type DragStartEvent, type DragEndEvent, type DragOverEvent,
  type CollisionDetection,
} from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy, useSortable, arrayMove } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'
import { Slider } from '@/components/ui/slider'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import {
  ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuSeparator, ContextMenuTrigger,
} from '@/components/ui/context-menu'
import {
  Type, Globe, AlignLeft, AlignCenter, AlignRight,
  Columns3, Layers, SeparatorHorizontal, Minus,
  Image as ImageIcon, MousePointer,
  GripVertical, Trash2, Plus, Copy, Undo2, Redo2, Eye, ArrowLeft,
  Monitor, Tablet, Smartphone, Download, X,
  Link2, Heading,
  Pencil, Code2, Wand2, ChevronRight, ChevronDown, RotateCcw,
  PanelTop, Navigation, Star, Quote, Play,
  MapPin, Phone, Mail,
  ArrowRight, CheckCircle2, Shield, Zap, Heart, Users, LayoutList,
  Search, Grid3x3, Box, Rows3,
  List, Video, Map, MessageSquare, CreditCard,
  ZoomIn, ZoomOut,
  Share2, Save, FileCode,
  Layout, PanelLeftClose, PanelLeft, PanelRightClose, PanelRight,
  Lock,
  ArrowUp, ArrowDown, Palette, ExternalLink, Package, FileText, MoreVertical, Type as TypeIcon,
  Upload, FolderOpen,
} from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import {
  // types
  type WebsiteProject, type CustomComponent,
  type WebElement, type SiteSettings, type SiteTheme, type SitePage, type ElementTypeDef, type Device,
  // services
  saveDraft, loadDraft, publishSite, loadCustomComponents, saveCustomComponents, generateReactCode,
  resolveTemplateProject, saveTemplateDraft, getTemplateById,
  getSite, saveSite, publishSiteById, getSiteSummaryById,
  listAssets, uploadAsset, deleteAsset, getAssetUrl, assetRef,
  setClipboard, getClipboard, hasClipboard, subscribeClipboard, deepClone,
  suggestTextAsync,
  // data
  SECTION_BLOCKS,
  STOCK_CATEGORIES,
  GOOGLE_FONTS, loadGoogleFont, findFont,
  THEME_PRESETS,
  // renderers
  ADVANCED_ELEMENTS, ECOMMERCE_ELEMENTS, EXTRA_HAS_CHILDREN,
  createExtraElement, isExtraType, renderExtra,
  // production
  sanitizeHtml, exportStaticSite, downloadFile, downloadBundle,
} from '@/features/advance-website-builder'
import { AdvancedFeaturesPanel } from '@/features/advance-website-builder/components/AdvancedFeaturesPanel'

/* ══════════════════════════════════════════════════════════════════════════
   TYPES
   ═══════════���════════════════���═════════════════════════════════════════════ */

/* WebElement, SiteSettings, SiteTheme, SitePage, ElementTypeDef, Device imported from
 * features/website-builder/types — single source of truth for element & site shapes. */

/* ══════════════════════════════════════════════════════════════════════════
   ELEMENT PALETTES
   ══════════════════════════════════════════════════════════════���═══════════ */

const CONTENT_ELEMENTS: ElementTypeDef[] = [
  { type: 'heading', label: 'Heading', desc: 'H1-H6 heading text', icon: Heading, defaultColumns: 12, category: 'content' },
  { type: 'paragraph', label: 'Text', desc: 'Text block', icon: AlignLeft, defaultColumns: 12, category: 'content' },
  { type: 'image', label: 'Image', desc: 'Image element', icon: ImageIcon, defaultColumns: 12, category: 'content' },
  { type: 'button', label: 'Button', desc: 'Clickable button', icon: MousePointer, defaultColumns: 6, category: 'content' },
  { type: 'link', label: 'Link', desc: 'Hyperlink text', icon: Link2, defaultColumns: 6, category: 'content' },
  { type: 'icon', label: 'Icon', desc: 'Icon element', icon: Star, defaultColumns: 3, category: 'content' },
  { type: 'divider', label: 'Divider', desc: 'Horizontal line', icon: Minus, defaultColumns: 12, category: 'content' },
  { type: 'spacer', label: 'Spacer', desc: 'Spacing block', icon: SeparatorHorizontal, defaultColumns: 12, category: 'content' },
  { type: 'video', label: 'Video', desc: 'Video embed', icon: Video, defaultColumns: 12, category: 'content' },
  { type: 'map', label: 'Map', desc: 'Google Maps', icon: Map, defaultColumns: 12, category: 'content' },
  { type: 'list', label: 'List', desc: 'Bullet / numbered', icon: List, defaultColumns: 12, category: 'content' },
  { type: 'quote', label: 'Quote', desc: 'Blockquote', icon: Quote, defaultColumns: 12, category: 'content' },
  { type: 'html', label: 'HTML', desc: 'Custom code', icon: Code2, defaultColumns: 12, category: 'content' },
]

const LAYOUT_ELEMENTS: ElementTypeDef[] = [
  { type: 'section', label: 'Section', desc: 'Full-width section', icon: Rows3, defaultColumns: 12, category: 'layout' },
  { type: 'container', label: 'Container', desc: 'Centered wrapper', icon: Box, defaultColumns: 12, category: 'layout' },
  { type: 'row', label: 'Row', desc: 'Flex row', icon: Columns3, defaultColumns: 12, category: 'layout' },
  { type: 'column', label: 'Column', desc: 'Vertical stack', icon: Rows3, defaultColumns: 6, category: 'layout' },
  { type: 'grid', label: 'Grid', desc: 'Multi-column grid', icon: Grid3x3, defaultColumns: 12, category: 'layout' },
]

const COMPOSITE_ELEMENTS: ElementTypeDef[] = [
  { type: 'navbar', label: 'Navbar', desc: 'Navigation bar', icon: Navigation, defaultColumns: 12, category: 'composite' },
  { type: 'hero', label: 'Hero', desc: 'Hero with CTA', icon: PanelTop, defaultColumns: 12, category: 'composite' },
  { type: 'card', label: 'Card', desc: 'Content card', icon: CreditCard, defaultColumns: 4, category: 'composite' },
  { type: 'feature', label: 'Feature', desc: 'Icon + title + text', icon: Zap, defaultColumns: 4, category: 'composite' },
  { type: 'testimonial', label: 'Testimonial', desc: 'Review card', icon: MessageSquare, defaultColumns: 6, category: 'composite' },
  { type: 'cta', label: 'CTA', desc: 'Call to action', icon: ArrowRight, defaultColumns: 12, category: 'composite' },
  { type: 'footer', label: 'Footer', desc: 'Page footer', icon: LayoutList, defaultColumns: 12, category: 'composite' },
  { type: 'pricing-card', label: 'Pricing', desc: 'Pricing card', icon: CreditCard, defaultColumns: 4, category: 'composite' },
  { type: 'contact-form', label: 'Contact', desc: 'Contact form', icon: Mail, defaultColumns: 12, category: 'composite' },
  { type: 'stats', label: 'Stats', desc: 'Numbers counter', icon: LayoutList, defaultColumns: 12, category: 'composite' },
  { type: 'gallery', label: 'Gallery', desc: 'Image gallery', icon: Grid3x3, defaultColumns: 12, category: 'composite' },
  { type: 'faq', label: 'FAQ', desc: 'Accordion FAQ', icon: MessageSquare, defaultColumns: 12, category: 'composite' },
  { type: 'logo-cloud', label: 'Logos', desc: 'Logo cloud', icon: Layout, defaultColumns: 12, category: 'composite' },
  { type: 'team', label: 'Team', desc: 'Team members', icon: Users, defaultColumns: 12, category: 'composite' },
]

const ALL_ELEMENTS: ElementTypeDef[] = [
  ...CONTENT_ELEMENTS,
  ...LAYOUT_ELEMENTS,
  ...COMPOSITE_ELEMENTS,
  ...ADVANCED_ELEMENTS as ElementTypeDef[],
  ...ECOMMERCE_ELEMENTS as ElementTypeDef[],
]
const TYPE_ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {}
ALL_ELEMENTS.forEach((ft) => { TYPE_ICON_MAP[ft.type] = ft.icon })

const IS_LAYOUT = (t: string) => ['section', 'container', 'row', 'column', 'grid'].includes(t)
/* Page-level building blocks. These are the elements that "make sense" sitting at
 * the top level of a page — they own full width, big padding, and host content
 * inside themselves. The empty-page drop zone invites these specifically. */
const LAYOUT_LEVEL_TYPES = new Set([
  'section', 'container', 'row', 'grid',
  'navbar', 'hero', 'cta', 'footer',
])
const IS_LAYOUT_LEVEL = (t: string) => LAYOUT_LEVEL_TYPES.has(t)
const IS_COMPOSITE = (t: string) => ['navbar', 'hero', 'card', 'feature', 'testimonial', 'cta', 'footer', 'pricing-card', 'contact-form', 'stats', 'gallery', 'faq', 'logo-cloud', 'team'].includes(t)
const HAS_CHILDREN = (t: string) => IS_LAYOUT(t) || IS_COMPOSITE(t) || EXTRA_HAS_CHILDREN.has(t)

/* ══════════════════════════════════════════════════════════════════════════
   SITE SETTINGS & THEME TYPES
   ══════════════════════════��════════════════════════════════════════��══════ */

/* SitePage, SiteSettings, SiteTheme imported from features/website-builder/types */

/* THEME_PRESETS imported from features/website-builder/data/theme-presets */

/* ══��════════════════════════════════��══════════════════════════════════════
   CREATE DEFAULT ELEMENTS
   ════���══════════════════════���══════════════════════════════════════��═══════ */

function createDefaultChildren(type: string): WebElement[] {
  const uid = () => `w${Date.now()}-${Math.random().toString(36).slice(2, 6)}`

  switch (type) {
    case 'navbar':
      return [
        { id: uid(), type: 'heading', tag: 'span', content: 'Brand', columns: 3, fontWeight: 'bold', fontSize: '22px', letterSpacing: '-0.02em' },
        { id: uid(), type: 'link', content: 'Home', href: '#', columns: 1, fontSize: '14px', fontWeight: 'medium' },
        { id: uid(), type: 'link', content: 'About', href: '#about', columns: 1, fontSize: '14px', fontWeight: 'medium' },
        { id: uid(), type: 'link', content: 'Services', href: '#services', columns: 1, fontSize: '14px', fontWeight: 'medium' },
        { id: uid(), type: 'link', content: 'Contact', href: '#contact', columns: 1, fontSize: '14px', fontWeight: 'medium' },
        { id: uid(), type: 'button', content: 'Get Started', buttonVariant: 'primary', buttonSize: 'sm', columns: 2 },
      ]
    case 'hero':
      return [
        { id: uid(), type: 'paragraph', content: 'WELCOME TO OUR PLATFORM', columns: 12, textAlign: 'center', fontSize: '13px', fontWeight: 'semibold', textColor: '#3b82f6', letterSpacing: '0.15em', textTransform: 'uppercase' },
        { id: uid(), type: 'heading', tag: 'h1', content: 'Build Something\nTruly Amazing', columns: 12, textAlign: 'center', fontSize: '56px', fontWeight: 'bold', letterSpacing: '-0.03em', lineHeight: '1.1' },
        { id: uid(), type: 'paragraph', content: 'Create stunning websites with our drag-and-drop builder.\nNo coding required. Launch in minutes.', columns: 12, textAlign: 'center', fontSize: '18px', textColor: '#6b7280', lineHeight: '1.7' },
        { id: uid(), type: 'button', content: 'Start Free Trial', buttonVariant: 'primary', buttonSize: 'lg', columns: 12, textAlign: 'center' },
      ]
    case 'card':
      return [
        { id: uid(), type: 'image', src: '', alt: 'Card image', columns: 12, height: '200px', objectFit: 'cover' },
        { id: uid(), type: 'heading', tag: 'h3', content: 'Card Title', columns: 12, fontSize: '20px', fontWeight: 'bold', letterSpacing: '-0.01em' },
        { id: uid(), type: 'paragraph', content: 'Card description text goes here. Explain the feature or content briefly.', columns: 12, fontSize: '14px', textColor: '#6b7280', lineHeight: '1.6' },
      ]
    case 'feature':
      return [
        { id: uid(), type: 'icon', content: 'zap', columns: 12, textAlign: 'center', fontSize: '32px', textColor: '#3b82f6' },
        { id: uid(), type: 'heading', tag: 'h3', content: 'Feature Title', columns: 12, textAlign: 'center', fontSize: '18px', fontWeight: 'bold' },
        { id: uid(), type: 'paragraph', content: 'Brief description of this feature and what it offers.', columns: 12, textAlign: 'center', fontSize: '14px', textColor: '#6b7280', lineHeight: '1.6' },
      ]
    case 'testimonial':
      return [
        { id: uid(), type: 'paragraph', content: '"This product completely transformed how we work. The experience has been absolutely incredible from day one."', columns: 12, fontSize: '17px', lineHeight: '1.7', fontWeight: 'medium' },
        { id: uid(), type: 'divider', columns: 12 },
        { id: uid(), type: 'paragraph', content: 'Jane Smith', columns: 12, fontWeight: 'bold', fontSize: '14px' },
        { id: uid(), type: 'paragraph', content: 'CEO, TechCorp', columns: 12, fontSize: '13px', textColor: '#9ca3af' },
      ]
    case 'cta':
      return [
        { id: uid(), type: 'heading', tag: 'h2', content: 'Ready to get started?', columns: 8, fontSize: '32px', fontWeight: 'bold', textColor: '#ffffff', letterSpacing: '-0.02em' },
        { id: uid(), type: 'button', content: 'Start Now', buttonVariant: 'secondary', buttonSize: 'lg', columns: 4, textAlign: 'right' },
      ]
    case 'footer':
      return [
        { id: uid(), type: 'heading', tag: 'span', content: 'Company', columns: 3, fontWeight: 'bold', fontSize: '18px' },
        { id: uid(), type: 'paragraph', content: '© 2026 All rights reserved.', columns: 3, fontSize: '13px', textColor: '#9ca3af' },
        { id: uid(), type: 'link', content: 'Privacy', href: '#', columns: 2, fontSize: '13px' },
        { id: uid(), type: 'link', content: 'Terms', href: '#', columns: 2, fontSize: '13px' },
        { id: uid(), type: 'link', content: 'Contact', href: '#contact', columns: 2, fontSize: '13px' },
      ]
    case 'pricing-card':
      return [
        { id: uid(), type: 'paragraph', content: 'PRO', columns: 12, textAlign: 'center', fontSize: '12px', fontWeight: 'bold', textColor: '#3b82f6', letterSpacing: '0.1em', textTransform: 'uppercase' },
        { id: uid(), type: 'heading', tag: 'span', content: '$29', columns: 12, textAlign: 'center', fontSize: '48px', fontWeight: 'bold', letterSpacing: '-0.03em' },
        { id: uid(), type: 'paragraph', content: 'per month', columns: 12, textAlign: 'center', fontSize: '14px', textColor: '#9ca3af' },
        { id: uid(), type: 'list', content: 'Unlimited projects\n10GB Storage\nPriority support\nCustom domain\nAdvanced analytics', columns: 12, fontSize: '14px' },
        { id: uid(), type: 'button', content: 'Choose Plan', buttonVariant: 'primary', buttonSize: 'md', columns: 12 },
      ]
    case 'contact-form':
      return [
        { id: uid(), type: 'heading', tag: 'h2', content: 'Get in Touch', columns: 12, fontSize: '32px', fontWeight: 'bold', letterSpacing: '-0.02em' },
        { id: uid(), type: 'paragraph', content: 'Fill out the form below and we\'ll get back to you within 24 hours.', columns: 12, textColor: '#6b7280', lineHeight: '1.6' },
      ]
    case 'stats':
      return [
        { id: uid(), type: 'heading', tag: 'span', content: '10K+', columns: 3, textAlign: 'center', fontSize: '40px', fontWeight: 'bold', textColor: '#3b82f6' },
        { id: uid(), type: 'heading', tag: 'span', content: '500+', columns: 3, textAlign: 'center', fontSize: '40px', fontWeight: 'bold', textColor: '#3b82f6' },
        { id: uid(), type: 'heading', tag: 'span', content: '99.9%', columns: 3, textAlign: 'center', fontSize: '40px', fontWeight: 'bold', textColor: '#3b82f6' },
        { id: uid(), type: 'heading', tag: 'span', content: '24/7', columns: 3, textAlign: 'center', fontSize: '40px', fontWeight: 'bold', textColor: '#3b82f6' },
      ]
    case 'gallery':
      return [
        { id: uid(), type: 'image', src: '', alt: 'Gallery 1', columns: 4, height: '200px', objectFit: 'cover', borderRadius: '8px' },
        { id: uid(), type: 'image', src: '', alt: 'Gallery 2', columns: 4, height: '200px', objectFit: 'cover', borderRadius: '8px' },
        { id: uid(), type: 'image', src: '', alt: 'Gallery 3', columns: 4, height: '200px', objectFit: 'cover', borderRadius: '8px' },
      ]
    case 'faq':
      return [
        { id: uid(), type: 'heading', tag: 'h3', content: 'What is this product?', columns: 12, fontSize: '16px', fontWeight: 'semibold' },
        { id: uid(), type: 'paragraph', content: 'A powerful website builder that lets you create professional sites without coding.', columns: 12, fontSize: '14px', textColor: '#6b7280' },
        { id: uid(), type: 'heading', tag: 'h3', content: 'How much does it cost?', columns: 12, fontSize: '16px', fontWeight: 'semibold' },
        { id: uid(), type: 'paragraph', content: 'Plans start from $9/month. We also have a generous free tier.', columns: 12, fontSize: '14px', textColor: '#6b7280' },
      ]
    case 'logo-cloud':
      return [
        { id: uid(), type: 'paragraph', content: 'Trusted by industry leaders', columns: 12, textAlign: 'center', fontSize: '13px', textColor: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 'semibold' },
      ]
    case 'team':
      return [
        { id: uid(), type: 'heading', tag: 'h2', content: 'Meet the Team', columns: 12, textAlign: 'center', fontSize: '32px', fontWeight: 'bold', letterSpacing: '-0.02em' },
        { id: uid(), type: 'paragraph', content: 'The talented people behind our success.', columns: 12, textAlign: 'center', textColor: '#6b7280' },
      ]
    case 'grid':
      return [
        { id: uid(), type: 'column', columns: 6, children: [] },
        { id: uid(), type: 'column', columns: 6, children: [] },
      ]
    default:
      return []
  }
}

function createElement(ft: ElementTypeDef): WebElement {
  // Extras own their own factory
  if (isExtraType(ft.type)) {
    const created = createExtraElement(ft as any)
    if (created) return created
  }

  const id = `w${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
  const base: WebElement = { id, type: ft.type, columns: ft.defaultColumns }

  switch (ft.type) {
    case 'heading': base.tag = 'h2'; base.content = 'Heading Text'; base.fontSize = '32px'; base.fontWeight = 'bold'; base.letterSpacing = '-0.02em'; break
    case 'paragraph': base.content = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.'; base.fontSize = '16px'; base.lineHeight = '1.7'; break
    case 'image': base.src = ''; base.alt = 'Image'; base.height = '300px'; base.objectFit = 'cover'; base.borderRadius = '8px'; break
    case 'button': base.content = 'Click Me'; base.buttonVariant = 'primary'; base.buttonSize = 'md'; base.href = '#'; break
    case 'link': base.content = 'Link text'; base.href = '#'; base.fontSize = '14px'; break
    case 'icon': base.content = 'star'; base.fontSize = '24px'; base.textColor = '#3b82f6'; base.textAlign = 'center'; break
    case 'spacer': base.height = '48px'; break
    case 'video': base.src = ''; base.height = '400px'; base.borderRadius = '12px'; break
    case 'map': base.src = ''; base.height = '300px'; base.borderRadius = '12px'; break
    case 'list': base.content = 'First item\nSecond item\nThird item'; base.lineHeight = '1.8'; break
    case 'quote': base.content = '"This is a beautiful quote that inspires and motivates."'; base.fontSize = '20px'; base.lineHeight = '1.6'; break
    case 'html': base.content = '<div style="padding:16px;background:#f3f4f6;border-radius:8px;">Custom HTML</div>'; break
    case 'section': base.backgroundColor = '#ffffff'; base.padding = '80px 0'; base.children = createDefaultChildren('section'); break
    case 'container': base.maxWidth = '1200px'; base.padding = '0 24px'; base.children = createDefaultChildren('container'); break
    case 'row': base.display = 'flex'; base.flexDirection = 'row'; base.gap = '24px'; base.alignItems = 'stretch'; base.children = createDefaultChildren('row'); break
    case 'column': base.display = 'flex'; base.flexDirection = 'column'; base.gap = '16px'; base.children = createDefaultChildren('column'); break
    case 'grid': base.gridCols = 2; base.gap = '24px'; base.children = createDefaultChildren('grid'); break
    case 'navbar': base.backgroundColor = '#ffffff'; base.padding = '16px 32px'; base.display = 'flex'; base.alignItems = 'center'; base.gap = '24px'; base.stickyNav = true; base.children = createDefaultChildren('navbar'); break
    case 'hero': base.backgroundColor = '#f8fafc'; base.padding = '100px 24px'; base.children = createDefaultChildren('hero'); break
    case 'card': base.backgroundColor = '#ffffff'; base.borderRadius = '16px'; base.padding = '0'; base.boxShadow = '0 1px 3px rgba(0,0,0,0.08)'; base.children = createDefaultChildren('card'); break
    case 'feature': base.padding = '32px'; base.borderRadius = '12px'; base.children = createDefaultChildren('feature'); break
    case 'testimonial': base.backgroundColor = '#f9fafb'; base.borderRadius = '16px'; base.padding = '32px'; base.children = createDefaultChildren('testimonial'); break
    case 'cta': base.backgroundColor = '#3b82f6'; base.backgroundGradient = 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)'; base.padding = '48px 40px'; base.display = 'flex'; base.alignItems = 'center'; base.borderRadius = '16px'; base.children = createDefaultChildren('cta'); break
    case 'footer': base.backgroundColor = '#111827'; base.textColor = '#ffffff'; base.padding = '48px 32px'; base.display = 'flex'; base.alignItems = 'center'; base.gap = '24px'; base.children = createDefaultChildren('footer'); break
    case 'pricing-card': base.backgroundColor = '#ffffff'; base.borderRadius = '20px'; base.padding = '40px 32px'; base.boxShadow = '0 4px 6px rgba(0,0,0,0.04)'; base.borderWidth = '1px'; base.borderColor = '#e5e7eb'; base.borderStyle = 'solid'; base.children = createDefaultChildren('pricing-card'); break
    case 'contact-form': base.backgroundColor = '#f9fafb'; base.borderRadius = '16px'; base.padding = '40px'; base.children = createDefaultChildren('contact-form'); break
    case 'stats': base.padding = '48px 24px'; base.backgroundColor = '#f8fafc'; base.borderRadius = '16px'; base.children = createDefaultChildren('stats'); break
    case 'gallery': base.padding = '24px 0'; base.gap = '16px'; base.gridCols = 3; base.children = createDefaultChildren('gallery'); break
    case 'faq': base.padding = '32px'; base.children = createDefaultChildren('faq'); break
    case 'logo-cloud': base.padding = '48px 24px'; base.backgroundColor = '#fafafa'; base.children = createDefaultChildren('logo-cloud'); break
    case 'team': base.padding = '64px 24px'; base.children = createDefaultChildren('team'); break
  }
  return base
}

/* ══════════════════════════════════════════════════════════════════════════
   ICON RESOLVER
   ══════════════════════════════════════════��═══════════════════════════════ */

const ICON_MAP: Record<string, React.ComponentType<{ className?: string; style?: React.CSSProperties }>> = {
  star: Star, zap: Zap, heart: Heart, shield: Shield, users: Users,
  check: CheckCircle2, arrow: ArrowRight, mail: Mail, phone: Phone,
  map: MapPin, globe: Globe, search: Search, play: Play,
  lock: Lock, palette: Palette, layout: Layout,
}

function ResolveIcon({ name, className, style }: { name: string; className?: string; style?: React.CSSProperties }) {
  const Icon = ICON_MAP[name] || Star
  return <Icon className={className} style={style} />
}

/* ══════════════════════════════════════════════���═══════════════════════════
   ELEMENT PREVIEW (Edit canvas)
   ═════════════════════════���══════════════════════════════���═════════════════ */

// Theme used only by ElementPreview's extras path (atomic types may need accent color).
const PREVIEW_THEME: SiteTheme = {
  primaryColor: '#3b82f6', secondaryColor: '#6b7280', bgColor: '#ffffff', textColor: '#111827',
  accentColor: '#10b981', mutedColor: '#f3f4f6', fontFamily: 'Inter', headingFont: 'Inter',
  baseFontSize: 16, borderRadius: 8, shadowStyle: 'subtle', spacing: 'comfortable',
}

/* ── Builder context ──
 * Wraps the canvas with shared editor state + operations available to any
 * descendant (selection, inline edit, clipboard, multi-select, lock/hide).
 */
interface BuilderCtxValue {
  // Inline editing
  inlineEditId: string | null
  setInlineEditId: (id: string | null) => void
  commitInline: (id: string, content: string) => void
  // Selection
  selectedIds: Set<string>
  toggleSelection: (id: string, additive: boolean) => void
  // Operations (work at any tree depth)
  cutElement: (id: string) => void
  copyElement: (id: string) => void
  pasteAfter: (id: string) => void
  pasteInto: (id: string) => void
  duplicateAnywhere: (id: string) => void
  toggleHidden: (id: string) => void
  toggleLocked: (id: string) => void
  deleteAnywhere: (id: string) => void
  hasClipboardItem: boolean
  // Multi-selection batch ops
  deleteAllSelected: () => void
  duplicateAllSelected: () => void
  // Snap guides
  snapEnabled: boolean
  setSnapEnabled: (b: boolean) => void
  // Drop indicator state — surfaced so nested droppables can show
  // before/after/inside hints at any depth (Wix-style)
  overFieldId: string | null
  dropPosition: 'before' | 'after' | 'inside' | null
  /** Geometric side of the target the cursor is closest to. Used to pick
   *  the right visual indicator (vertical line vs horizontal line vs ring). */
  dropSide: 'top' | 'bottom' | 'left' | 'right' | 'center' | null
  // Tree-drag move (used by Layers panel) — relocates an element to be
  // before / after / inside another at any depth.
  moveElementTo: (sourceId: string, targetId: string, position: 'before' | 'after' | 'inside') => void
}
const BuilderCtx = React.createContext<BuilderCtxValue | null>(null)

function InlineEditable({ el, tag, style, className }: { el: WebElement; tag: keyof JSX.IntrinsicElements; style?: React.CSSProperties; className?: string }) {
  const ctx = React.useContext(BuilderCtx)
  const isEditing = !!ctx && ctx.inlineEditId === el.id
  const ref = React.useRef<HTMLElement | null>(null)

  React.useEffect(() => {
    if (isEditing && ref.current) {
      // Place caret at the end on focus
      ref.current.focus()
      const range = document.createRange(); range.selectNodeContents(ref.current); range.collapse(false)
      const sel = window.getSelection(); sel?.removeAllRanges(); sel?.addRange(range)
    }
  }, [isEditing])

  const Tag = tag as any
  const handleBlur = (e: React.FocusEvent<HTMLElement>) => {
    if (!ctx) return
    const text = (e.currentTarget.innerText || '').replace(/ /g, ' ')
    ctx.commitInline(el.id, text)
    ctx.setInlineEditId(null)
  }
  const handleKey = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === 'Escape') { (e.currentTarget as HTMLElement).blur() }
    // Enter inserts a newline; Shift+Enter exits — flip the convention so
    // multi-line edits are easy and exit is explicit.
    if (e.key === 'Enter' && !e.shiftKey) {
      // Allow newline by default — only block "Enter" inside a single-line tag (span)
      if (tag === 'span') { e.preventDefault(); (e.currentTarget as HTMLElement).blur() }
    }
  }
  const handleDouble = (e: React.MouseEvent) => {
    if (!ctx || isEditing) return
    e.stopPropagation()
    ctx.setInlineEditId(el.id)
  }

  return (
    <Tag
      ref={ref as any}
      contentEditable={isEditing || undefined}
      suppressContentEditableWarning
      onDoubleClick={handleDouble}
      onBlur={isEditing ? handleBlur : undefined}
      onKeyDown={isEditing ? handleKey : undefined}
      className={className}
      style={{
        ...style,
        outline: isEditing ? '2px solid #3b82f6' : undefined,
        outlineOffset: isEditing ? '4px' : undefined,
        cursor: isEditing ? 'text' : 'inherit',
        whiteSpace: 'pre-line',
      }}
    >
      {el.content || (tag === 'p' ? 'Text...' : 'Heading')}
    </Tag>
  )
}

function ElementPreview({ el }: { el: WebElement }) {
  const t = el.type

  // Extras path — render with our shared inline-style renderer.
  if (isExtraType(t)) {
    const rendered = renderExtra({
      el,
      theme: PREVIEW_THEME,
      baseStyle: {
        backgroundColor: el.backgroundGradient ? undefined : el.backgroundColor,
        backgroundImage: el.backgroundGradient || undefined,
        color: el.textColor,
        padding: el.padding,
        margin: el.margin,
        borderRadius: el.borderRadius,
        fontSize: el.fontSize,
        fontWeight: el.fontWeight as any,
        textAlign: el.textAlign,
        boxShadow: el.boxShadow,
        border: el.borderWidth ? `${el.borderWidth} ${el.borderStyle || 'solid'} ${el.borderColor || '#e5e7eb'}` : undefined,
        gap: el.gap,
      },
      renderChild: (c) => <ElementPreview el={c} />,
    })
    if (rendered) return <>{rendered}</>
  }

  if (t === 'heading') {
    const Tag = (el.tag as keyof JSX.IntrinsicElements) || 'h2'
    const sizeMap: Record<string, string> = { h1: 'text-4xl', h2: 'text-2xl', h3: 'text-xl', h4: 'text-lg', h5: 'text-base', h6: 'text-sm', span: 'text-xl' }
    return (
      <InlineEditable
        el={el}
        tag={Tag}
        className={cn(sizeMap[el.tag || 'h2'] || 'text-2xl')}
        style={{ color: el.textColor, fontSize: el.fontSize, fontWeight: el.fontWeight as any, textAlign: el.textAlign, letterSpacing: el.letterSpacing, lineHeight: el.lineHeight, textTransform: el.textTransform as any }}
      />
    )
  }

  if (t === 'paragraph') return (
    <InlineEditable
      el={el}
      tag="p"
      style={{ color: el.textColor || '#4b5563', fontSize: el.fontSize, textAlign: el.textAlign, lineHeight: el.lineHeight || '1.7', letterSpacing: el.letterSpacing, fontWeight: el.fontWeight as any, textTransform: el.textTransform as any }}
    />
  )

  if (t === 'image') {
    const resolvedSrc = getAssetUrl(el.src)
    if (resolvedSrc) return <img src={resolvedSrc} alt={el.alt || ''} className="w-full" style={{ height: el.height, objectFit: el.objectFit || 'cover', objectPosition: el.objectPosition || 'center', borderRadius: el.borderRadius || '8px' }} />
    return (
      <div className="w-full bg-gradient-to-br from-muted/60 to-muted/30 flex flex-col items-center justify-center text-muted-foreground border border-dashed border-muted-foreground/20" style={{ height: el.height || '200px', borderRadius: el.borderRadius || '8px' }}>
        <ImageIcon className="h-10 w-10 mb-2 opacity-30" />
        <span className="text-[11px] font-medium opacity-60">Click to add image</span>
      </div>
    )
  }

  if (t === 'button') {
    const variants: Record<string, string> = {
      primary: 'bg-blue-600 text-white shadow-md shadow-blue-600/20',
      secondary: 'bg-gray-100 text-gray-800',
      outline: 'border-2 border-gray-300 text-gray-700',
      ghost: 'text-gray-700',
      destructive: 'bg-red-600 text-white shadow-md shadow-red-600/20',
    }
    const sizes: Record<string, string> = { sm: 'px-4 py-2 text-[13px]', md: 'px-6 py-2.5 text-sm', lg: 'px-8 py-3.5 text-base' }
    return (
      <div style={{ textAlign: el.textAlign }}>
        <button className={cn('rounded-lg font-semibold transition-all inline-flex items-center gap-2', variants[el.buttonVariant || 'primary'], sizes[el.buttonSize || 'md'])}>{el.content || 'Button'}</button>
      </div>
    )
  }

  if (t === 'link') return <a className="text-blue-600 hover:text-blue-700 hover:underline inline-flex items-center gap-1.5 cursor-pointer transition-colors" style={{ fontSize: el.fontSize, fontWeight: el.fontWeight as any }}>{el.content || 'Link'}</a>

  if (t === 'icon') return <div style={{ textAlign: el.textAlign }}><ResolveIcon name={el.content || 'star'} style={{ width: el.fontSize || '24px', height: el.fontSize || '24px', color: el.textColor, display: 'inline-block' }} /></div>

  if (t === 'divider') return <div className="w-full" style={{ borderTop: `1px solid ${el.borderColor || '#e5e7eb'}`, margin: '8px 0' }} />
  if (t === 'spacer') return <div style={{ height: el.height || '48px' }} />

  if (t === 'video') {
    if (el.src) return <div style={{ height: el.height || '400px', borderRadius: el.borderRadius || '12px' }} className="overflow-hidden bg-black"><iframe src={el.src} className="w-full h-full" allowFullScreen /></div>
    return <div className="w-full bg-gradient-to-br from-gray-900 to-gray-800 flex flex-col items-center justify-center text-white/60" style={{ height: el.height || '300px', borderRadius: el.borderRadius || '12px' }}><Play className="h-12 w-12 mb-2" /><span className="text-xs font-medium">Add video URL</span></div>
  }

  if (t === 'map') {
    if (el.src) return <div style={{ height: el.height || '300px', borderRadius: el.borderRadius || '12px' }} className="overflow-hidden"><iframe src={el.src} className="w-full h-full border-0" /></div>
    return <div className="w-full bg-gradient-to-br from-emerald-50 to-blue-50 flex flex-col items-center justify-center text-muted-foreground" style={{ height: el.height || '300px', borderRadius: el.borderRadius || '12px' }}><Map className="h-10 w-10 mb-2 opacity-40" /><span className="text-xs font-medium opacity-60">Add embed URL</span></div>
  }

  if (t === 'list') {
    const items = (el.content || '').split('\n').filter(Boolean)
    return <ul className="space-y-2 pl-0" style={{ fontSize: el.fontSize, lineHeight: el.lineHeight }}>{items.map((item, i) => <li key={i} className="flex items-start gap-2.5 text-gray-700"><CheckCircle2 className="h-4 w-4 text-blue-500 mt-0.5 shrink-0" /><span>{item}</span></li>)}</ul>
  }

  if (t === 'quote') return <blockquote className="border-l-[3px] border-blue-500 pl-5" style={{ fontSize: el.fontSize, lineHeight: el.lineHeight, fontStyle: 'italic', color: '#4b5563' }}>{el.content || 'Quote...'}</blockquote>

  if (t === 'html') return <div className="rounded-lg border border-dashed bg-muted/20 px-4 py-3 text-xs font-mono text-muted-foreground flex items-center gap-2"><Code2 className="h-4 w-4 shrink-0" />Custom HTML block</div>

  if (t === 'contact-form') {
    return (
      <div className="space-y-4">
        {el.children?.map((c) => <ElementPreview key={c.id} el={c} />)}
        <div className="grid grid-cols-2 gap-3 mt-4">
          <div><label className="text-[13px] font-medium block mb-1.5">Name</label><div className="h-11 rounded-lg border bg-white" /></div>
          <div><label className="text-[13px] font-medium block mb-1.5">Email</label><div className="h-11 rounded-lg border bg-white" /></div>
        </div>
        <div><label className="text-[13px] font-medium block mb-1.5">Subject</label><div className="h-11 rounded-lg border bg-white" /></div>
        <div><label className="text-[13px] font-medium block mb-1.5">Message</label><div className="h-28 rounded-lg border bg-white" /></div>
        <button className="bg-blue-600 text-white rounded-lg px-6 py-3 text-sm font-semibold shadow-md shadow-blue-600/20">Send Message</button>
      </div>
    )
  }

  // ── Layout & Composite elements — render with children preview ──
  if (HAS_CHILDREN(el.type)) {
    const isGrid = ['grid', 'stats', 'gallery'].includes(t)
    const children = el.children || []

    return (
      <div className={cn('rounded-lg border border-dashed border-muted-foreground/15 transition-all', children.length === 0 && 'bg-muted/5')}
        style={{ backgroundColor: el.backgroundColor ? `${el.backgroundColor}15` : undefined, padding: el.padding || '12px', borderRadius: el.borderRadius || '8px' }}>
        {/* Type label */}
        <div className="flex items-center gap-1.5 mb-2">
          <Badge variant="outline" className="text-[8px] h-4 px-1.5">{el.type}</Badge>
          {el.content && <span className="text-[10px] text-muted-foreground truncate">{el.content.slice(0, 30)}</span>}
        </div>
        {children.length > 0 ? (
          <div className="grid gap-2" style={{
            gridTemplateColumns: isGrid
              ? `repeat(${el.gridCols || (t === 'stats' ? 4 : t === 'gallery' ? 3 : 2)}, 1fr)`
              : 'repeat(12, 1fr)',
          }}>
            {children.map((child) => {
              const childCols = Math.max(1, Math.min(12, child.columns || 12))
              return (
                <div key={child.id} className="rounded border border-muted-foreground/10 p-1.5 bg-background/60 min-w-0"
                  style={isGrid ? { minWidth: 0 } : { gridColumn: `span ${childCols}`, minWidth: 0 }}>
                  <ElementPreview el={child} />
                </div>
              )
            })}
          </div>
        ) : (
          <div className="flex items-center justify-center h-12 text-[11px] text-muted-foreground">
            <Plus className="h-3.5 w-3.5 mr-1 opacity-40" />Empty {el.type}
          </div>
        )}
      </div>
    )
  }

  return null
}

/* ══════════════��══════════════════════════════════���════════════════════════
   LIVE PREVIEW (renders actual website)
   ════��════════════════════���══════════════════════���═════════════════════════ */

/* Device type imported from features/website-builder/types */
function responsiveCols(cols: number, device: Device | undefined): number {
  const c = Math.max(1, Math.min(12, cols || 12))
  if (device === 'mobile') return 12
  if (device === 'tablet') return Math.max(c, 6)
  return c
}

/** Merge per-device responsive overrides on top of the element. */
function applyResponsive(el: WebElement, device: Device | undefined): WebElement {
  if (!device || device === 'desktop') return el
  const override = device === 'mobile' ? el.mobile : el.tablet
  if (!override) return el
  return { ...el, ...(override as Partial<WebElement>) }
}

/** Parse a custom-CSS text block (e.g. "color: red; font-size: 14px;") into
 *  a React style object. Invalid lines are silently dropped. */
function parseCustomCss(css: string | undefined): React.CSSProperties {
  if (!css) return {}
  const out: Record<string, string> = {}
  css.split(/[;\n]/).forEach((line) => {
    const m = line.match(/^\s*([a-zA-Z-]+)\s*:\s*(.+?)\s*$/)
    if (!m) return
    const camelKey = m[1].replace(/-([a-z])/g, (_, c) => c.toUpperCase())
    out[camelKey] = m[2]
  })
  return out as React.CSSProperties
}

/** Position style for free-positioning mode. */
function positionStyle(el: WebElement): React.CSSProperties {
  if (!el.positionAbsolute) return {}
  return { position: 'absolute', top: el.positionTop, left: el.positionLeft }
}

function LiveElement({ el: rawEl, theme, device, interactive = false }: { el: WebElement; theme: SiteTheme; device?: Device; interactive?: boolean }) {
  if (rawEl.hidden) return null
  // Merge per-device overrides (mobile/tablet) onto the element before rendering.
  const el = applyResponsive(rawEl, device)
  const t = el.type
  // Column span — same model as editor canvas. Honors the active device for
  // responsive col-collapse (mobile = 12, tablet ≥ 6, desktop = as-set).
  const colSpan = `span ${responsiveCols(el.columns || 12, device)}`

  // Extras path — render with our shared inline-style renderer.
  if (isExtraType(t)) {
    const padE = el.padding || `${el.paddingTop || '0'} ${el.paddingRight || '0'} ${el.paddingBottom || '0'} ${el.paddingLeft || '0'}`
    const marE = el.margin || `${el.marginTop || '0'} ${el.marginRight || '0'} ${el.marginBottom || '0'} ${el.marginLeft || '0'}`
    const baseE: React.CSSProperties = {
      gridColumn: colSpan,
      backgroundColor: el.backgroundGradient ? undefined : el.backgroundColor,
      backgroundImage: el.backgroundGradient || undefined,
      color: el.textColor,
      padding: padE !== '0 0 0 0' ? padE : el.padding,
      margin: marE !== '0 0 0 0' ? marE : el.margin,
      borderRadius: el.borderRadius || `${theme.borderRadius}px`,
      fontSize: el.fontSize,
      fontWeight: el.fontWeight as any,
      textAlign: el.textAlign,
      letterSpacing: el.letterSpacing,
      lineHeight: el.lineHeight,
      maxWidth: el.maxWidth,
      width: el.width,
      minHeight: el.minHeight,
      opacity: el.opacity,
      border: el.borderWidth ? `${el.borderWidth} ${el.borderStyle || 'solid'} ${el.borderColor || '#e5e7eb'}` : undefined,
      boxShadow: el.boxShadow,
      gap: el.gap,
    }
    const rendered = renderExtra({
      el, theme,
      baseStyle: baseE,
      renderChild: (c: any) => <LiveElement el={c} theme={theme} device={device} interactive={interactive} />,
      interactive,
    } as any)
    if (rendered) return <>{rendered}</>
  }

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
    animationDuration: el.animationDuration ? `${el.animationDuration}ms` : undefined,
    animationDelay: el.animationDelay ? `${el.animationDelay}ms` : undefined,
    ...positionStyle(el),
    ...parseCustomCss(el.customCss),
  }
  /* Style block for containers that lay out children in a 12-col grid so
     the children's `columns` field actually controls width — same model the
     editor canvas uses. */
  const ROW_GRID: React.CSSProperties = {
    display: 'grid',
    gridTemplateColumns: 'repeat(12, 1fr)',
    gap: el.gap || '16px',
    alignItems: el.alignItems as any,
  }
  const anim = el.animation && el.animation !== 'none' ? {
    fadeIn: 'animate-[fadeIn_0.6s_ease-out]',
    slideUp: 'animate-[slideUp_0.6s_ease-out]',
    slideLeft: 'animate-[slideLeft_0.6s_ease-out]',
    scaleIn: 'animate-[scaleIn_0.4s_ease-out]',
    bounce: 'animate-bounce',
  }[el.animation] : ''

  if (t === 'section') {
    return (
      <section style={{ ...baseStyle, backgroundImage: el.backgroundImage ? `url(${el.backgroundImage})` : el.backgroundGradient, backgroundSize: 'cover', backgroundPosition: 'center', position: 'relative' }} className={anim}>
        {el.overlay && <div style={{ position: 'absolute', inset: 0, backgroundColor: el.overlayColor || '#000', opacity: el.overlayOpacity || 0.5, borderRadius: el.borderRadius }} />}
        <div style={{ position: 'relative', zIndex: 1, ...ROW_GRID }}>{el.children?.map((c) => <LiveElement key={c.id} el={c} theme={theme} device={device} interactive={interactive} />)}</div>
      </section>
    )
  }
  if (t === 'container') return <div style={{ ...baseStyle, marginLeft: 'auto', marginRight: 'auto', ...ROW_GRID }} className={anim}>{el.children?.map((c) => <LiveElement key={c.id} el={c} theme={theme} device={device} interactive={interactive} />)}</div>
  if (t === 'row') return <div style={{ ...baseStyle, ...ROW_GRID, justifyContent: el.justifyContent }} className={anim}>{el.children?.map((c) => <LiveElement key={c.id} el={c} theme={theme} device={device} interactive={interactive} />)}</div>
  if (t === 'column') return <div style={{ ...baseStyle, display: 'flex', flexDirection: 'column', gap: el.gap, flex: 1, minWidth: 0 }} className={anim}>{el.children?.map((c) => <LiveElement key={c.id} el={c} theme={theme} device={device} interactive={interactive} />)}</div>
  if (t === 'grid') return <div style={{ ...baseStyle, ...ROW_GRID, gap: el.gap || ROW_GRID.gap }} className={anim}>{el.children?.map((c) => <LiveElement key={c.id} el={c} theme={theme} device={device} interactive={interactive} />)}</div>

  if (t === 'navbar') return <nav style={{ ...baseStyle, display: 'flex', alignItems: 'center', gap: el.gap || '24px', borderBottom: '1px solid rgba(0,0,0,0.06)', ...(el.stickyNav ? { position: 'sticky' as const, top: 0, zIndex: 50, backdropFilter: 'blur(12px)', backgroundColor: `${el.backgroundColor || '#ffffff'}ee` } : {}) }} className={anim}>{el.children?.map((c) => <LiveElement key={c.id} el={c} theme={theme} device={device} interactive={interactive} />)}<div style={{ flex: 1 }} /></nav>
  if (t === 'hero') return <div style={{ ...baseStyle, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: el.gap || '24px' }} className={anim}>{el.children?.map((c) => <LiveElement key={c.id} el={c} theme={theme} device={device} interactive={interactive} />)}</div>
  if (t === 'card') return <div style={{ ...baseStyle, overflow: 'hidden', display: 'flex', flexDirection: 'column', gap: el.gap || '12px' }} className={anim}>{el.children?.map((c) => <div key={c.id} style={{ padding: c.type === 'image' ? 0 : `0 ${el.padding ? '0' : '20px'}` }}><LiveElement el={c} theme={theme} device={device} interactive={interactive} /></div>)}<div style={{ height: el.padding ? '0' : '20px' }} /></div>
  if (t === 'feature') return <div style={{ ...baseStyle, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: el.gap || '12px' }} className={anim}>{el.children?.map((c) => <LiveElement key={c.id} el={c} theme={theme} device={device} interactive={interactive} />)}</div>
  if (t === 'testimonial') return <div style={{ ...baseStyle, display: 'flex', flexDirection: 'column', gap: el.gap || '8px' }} className={anim}>{el.children?.map((c) => <LiveElement key={c.id} el={c} theme={theme} device={device} interactive={interactive} />)}</div>
  if (t === 'cta') return <div style={{ ...baseStyle, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: el.gap || '24px' }} className={anim}>{el.children?.map((c) => <LiveElement key={c.id} el={c} theme={theme} device={device} interactive={interactive} />)}</div>
  if (t === 'footer') return <footer style={{ ...baseStyle, display: 'flex', alignItems: 'center', gap: el.gap || '24px', flexWrap: 'wrap' }} className={anim}>{el.children?.map((c) => <LiveElement key={c.id} el={c} theme={theme} device={device} interactive={interactive} />)}</footer>
  if (t === 'pricing-card') return <div style={{ ...baseStyle, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: el.gap || '12px' }} className={anim}>{el.children?.map((c) => <LiveElement key={c.id} el={c} theme={theme} device={device} interactive={interactive} />)}</div>
  if (t === 'stats') return <div style={{ ...baseStyle, display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: el.gap || '24px', textAlign: 'center' }} className={anim}>{el.children?.map((c) => <LiveElement key={c.id} el={c} theme={theme} device={device} interactive={interactive} />)}</div>
  if (t === 'gallery') return <div style={{ ...baseStyle, display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: el.gap || '16px' }} className={anim}>{el.children?.map((c) => <LiveElement key={c.id} el={c} theme={theme} device={device} interactive={interactive} />)}</div>
  if (t === 'faq') return <div style={{ ...baseStyle, display: 'flex', flexDirection: 'column', gap: el.gap || '16px' }} className={anim}>{el.children?.map((c) => <LiveElement key={c.id} el={c} theme={theme} device={device} interactive={interactive} />)}</div>
  if (t === 'logo-cloud') return <div style={{ ...baseStyle, display: 'flex', flexDirection: 'column', gap: el.gap || '16px' }} className={anim}>{el.children?.map((c) => <LiveElement key={c.id} el={c} theme={theme} device={device} interactive={interactive} />)}</div>
  if (t === 'team') return <div style={{ ...baseStyle, display: 'flex', flexDirection: 'column', gap: el.gap || '16px' }} className={anim}>{el.children?.map((c) => <LiveElement key={c.id} el={c} theme={theme} device={device} interactive={interactive} />)}</div>

  if (t === 'contact-form') {
    return (
      <div style={baseStyle} className={anim}>
        {el.children?.map((c) => <LiveElement key={c.id} el={c} theme={theme} device={device} interactive={interactive} />)}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginTop: '24px' }}>
          <div><label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>Name</label><input style={{ width: '100%', height: '44px', borderRadius: `${theme.borderRadius}px`, border: '1px solid #d1d5db', padding: '0 14px', fontSize: '14px' }} /></div>
          <div><label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>Email</label><input style={{ width: '100%', height: '44px', borderRadius: `${theme.borderRadius}px`, border: '1px solid #d1d5db', padding: '0 14px', fontSize: '14px' }} /></div>
        </div>
        <div style={{ marginTop: '16px' }}><label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>Subject</label><input style={{ width: '100%', height: '44px', borderRadius: `${theme.borderRadius}px`, border: '1px solid #d1d5db', padding: '0 14px', fontSize: '14px' }} /></div>
        <div style={{ marginTop: '16px' }}><label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>Message</label><textarea style={{ width: '100%', height: '120px', borderRadius: `${theme.borderRadius}px`, border: '1px solid #d1d5db', padding: '12px 14px', resize: 'none', fontSize: '14px' }} /></div>
        <button style={{ marginTop: '20px', backgroundColor: theme.primaryColor, color: '#fff', borderRadius: `${theme.borderRadius}px`, padding: '12px 28px', fontSize: '14px', fontWeight: 600, border: 'none', cursor: 'pointer', boxShadow: `0 4px 12px ${theme.primaryColor}33` }}>Send Message</button>
      </div>
    )
  }

  if (t === 'heading') { const Tag = (el.tag as keyof JSX.IntrinsicElements) || 'h2'; return <Tag style={{ ...baseStyle, fontFamily: theme.headingFont }}>{el.content || 'Heading'}</Tag> }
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
    const shadow = (el.buttonVariant === 'primary') ? `0 4px 12px ${theme.primaryColor}33` : 'none'
    return <div style={{ textAlign: el.textAlign }}><button style={{ backgroundColor: bg, color, padding: pad2, borderRadius: `${theme.borderRadius}px`, border: el.buttonVariant === 'outline' ? `2px solid ${theme.textColor}22` : 'none', fontWeight: 600, fontSize: el.buttonSize === 'lg' ? '16px' : '14px', cursor: 'pointer', boxShadow: shadow, transition: 'all 0.2s' }}>{el.content || 'Button'}</button></div>
  }
  if (t === 'link') return <a href={el.href || '#'} target={el.target} style={{ ...baseStyle, color: el.textColor || theme.primaryColor, textDecoration: 'none', cursor: 'pointer', fontWeight: el.fontWeight as any || '500', transition: 'color 0.2s' }}>{el.content || 'Link'}</a>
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
  if (t === 'html') return <div style={baseStyle} dangerouslySetInnerHTML={{ __html: sanitizeHtml(el.content || '') }} />

  return null
}

/* ══════════════════════════════════════════════════════════════════════════
   PALETTE ITEM (draggable)
   ═════���══════════════════════════════��═════════════════════════════════════ */

function PaletteItem({ ft, viewMode }: { ft: ElementTypeDef; viewMode: 'list' | 'grid' }) {
  const { attributes, listeners, setNodeRef, isDragging } = useSortable({
    id: `palette-${ft.type}`,
    data: { origin: 'palette', fieldType: ft },
  })
  const Icon = ft.icon

  if (viewMode === 'grid') {
    return (
      <div ref={setNodeRef} {...attributes} {...listeners}
        className={cn('flex flex-col items-center justify-center gap-1.5 rounded-xl p-3 text-center cursor-grab active:cursor-grabbing transition-all hover:bg-primary/5 hover:shadow-sm border border-transparent hover:border-primary/10 group', isDragging && 'opacity-40 scale-95')}>
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-muted/60 text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary transition-all group-hover:scale-110">
          <Icon className="h-4 w-4" />
        </div>
        <span className="text-[10px] font-medium leading-tight text-muted-foreground group-hover:text-foreground">{ft.label}</span>
      </div>
    )
  }

  return (
    <div ref={setNodeRef} {...attributes} {...listeners}
      className={cn('flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm cursor-grab active:cursor-grabbing transition-all hover:bg-primary/5 hover:shadow-sm group border border-transparent hover:border-primary/10', isDragging && 'opacity-40')}>
      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-muted/60 text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary transition-all">
        <Icon className="h-3.5 w-3.5" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-medium text-xs leading-tight">{ft.label}</p>
        {ft.desc && <p className="text-[10px] text-muted-foreground leading-tight mt-0.5 truncate">{ft.desc}</p>}
      </div>
      <Plus className="h-3 w-3 text-muted-foreground/0 group-hover:text-muted-foreground/40 transition-colors" />
    </div>
  )
}

/* ══���═══════════════════════════════════════════════════════════════════════
   CANVAS DROP ZONE
   ═���════════════════════════════���════════════════════════════════��══════════ */

function CanvasDropZone({ isOver, children, isEmpty, dragKind, onQuickInsert }: {
  isOver: boolean
  children: React.ReactNode
  /** True when there are zero top-level elements on the page. */
  isEmpty?: boolean
  /** The TYPE of the element currently being dragged from the palette
   *  ('section', 'heading', etc.). Drives the empty-state's color/labels. */
  dragKind?: string | null
  /** Quick-insert handler invoked by the empty-state's preset buttons. */
  onQuickInsert?: (type: string) => void
}) {
  const { setNodeRef } = useDroppable({ id: 'website-canvas' })
  const draggingLayout = !!dragKind && IS_LAYOUT_LEVEL(dragKind)
  const draggingNonLayout = !!dragKind && !IS_LAYOUT_LEVEL(dragKind)
  return (
    <div
      ref={setNodeRef}
      className={cn(
        'transition-all rounded-lg',
        isEmpty ? 'min-h-[60vh]' : 'min-h-[300px]',
        isOver && !isEmpty && 'ring-2 ring-primary/20 ring-offset-2 ring-offset-background',
      )}
    >
      {children}
      {isEmpty && (
        <div
          className={cn(
            'flex flex-col items-center justify-center text-center rounded-2xl border-2 border-dashed transition-all p-8',
            isOver && draggingLayout && 'border-primary bg-primary/10 scale-[1.005] shadow-lg shadow-primary/10',
            isOver && draggingNonLayout && 'border-amber-400 bg-amber-50 dark:bg-amber-950/20',
            !isOver && 'border-muted-foreground/25 bg-muted/10 hover:border-muted-foreground/40',
          )}
          style={{ minHeight: '60vh' }}>
          <div className={cn(
            'h-20 w-20 rounded-2xl flex items-center justify-center mb-5 transition-colors',
            isOver && draggingLayout ? 'bg-primary/15 text-primary' :
            isOver && draggingNonLayout ? 'bg-amber-100 text-amber-700' :
            'bg-muted/50 text-muted-foreground/40',
          )}>
            {isOver && draggingNonLayout
              ? <Lock className="h-10 w-10" />
              : <Layout className="h-10 w-10" />}
          </div>
          {isOver && draggingLayout ? (
            <>
              <p className="text-base font-semibold text-primary">Drop your section here</p>
              <p className="text-xs text-muted-foreground mt-1.5 max-w-[360px]">
                Release to add the section. You can drag content (text, images, buttons) inside it next.
              </p>
            </>
          ) : isOver && draggingNonLayout ? (
            <>
              <p className="text-base font-semibold text-amber-700">Add a section first</p>
              <p className="text-xs text-amber-700/80 mt-1.5 max-w-[360px]">
                A page needs a layout container (section, hero, container, row…) before you can drop content into it.
              </p>
            </>
          ) : (
            <>
              <p className="text-base font-semibold">Start by dropping a section</p>
              <p className="text-xs text-muted-foreground mt-1.5 max-w-[420px]">
                Pages are built from layout containers. Drag a <strong>Section</strong>, <strong>Hero</strong>, or <strong>Container</strong> here, then drop content (text, images, products) inside.
              </p>
              {onQuickInsert && (
                <div className="flex flex-wrap items-center justify-center gap-2 mt-5">
                  {[
                    { t: 'section', label: 'Section', icon: Rows3 },
                    { t: 'hero', label: 'Hero', icon: PanelTop },
                    { t: 'container', label: 'Container', icon: Box },
                    { t: 'navbar', label: 'Navbar', icon: Navigation },
                    { t: 'footer', label: 'Footer', icon: LayoutList },
                  ].map(({ t, label, icon: Ic }) => (
                    <Button key={t} variant="outline" size="sm" className="h-8 text-xs gap-1.5"
                      onClick={() => onQuickInsert(t)}>
                      <Ic className="h-3.5 w-3.5" />Add {label}
                    </Button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  )
}

/* ═══════════════��══════════════════════════════════════════════════════════
   CANVAS ELEMENT (sortable, selectable)
   ══════════════════════════════════════════════════════���═══════════════════ */

/* ── Inline Text Editor ── */
function InlineTextEditor({ value, onChange, multiline, style, className }: {
  value: string; onChange: (v: string) => void; multiline?: boolean; style?: React.CSSProperties; className?: string
}) {
  const ref = React.useRef<HTMLDivElement>(null)
  const [editing, setEditing] = useState(false)

  useEffect(() => {
    if (editing && ref.current) {
      ref.current.focus()
      // select all text
      const sel = window.getSelection()
      const range = document.createRange()
      range.selectNodeContents(ref.current)
      sel?.removeAllRanges()
      sel?.addRange(range)
    }
  }, [editing])

  if (!editing) {
    return (
      <div className={cn('cursor-text rounded-sm hover:ring-1 hover:ring-primary/30 hover:bg-primary/[0.02] transition-all px-0.5 -mx-0.5', className)}
        style={style}
        onDoubleClick={(e) => { e.stopPropagation(); setEditing(true) }}
        title="Double-click to edit">
        {value || <span className="text-muted-foreground italic">Click to edit...</span>}
      </div>
    )
  }

  return (
    <div ref={ref} contentEditable suppressContentEditableWarning
      className={cn('outline-none ring-2 ring-primary rounded-sm bg-primary/5 px-0.5 -mx-0.5 min-w-[20px]', className)}
      style={style}
      onBlur={(e) => {
        setEditing(false)
        const text = e.currentTarget.textContent || ''
        if (text !== value) onChange(text)
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' && !multiline) { e.preventDefault(); (e.target as HTMLElement).blur() }
        if (e.key === 'Escape') { (e.target as HTMLElement).blur() }
        e.stopPropagation() // prevent delete key from deleting element
      }}
      onClick={(e) => e.stopPropagation()}
      dangerouslySetInnerHTML={{ __html: value }}
    />
  )
}

/* ── Editable Element Preview (supports inline editing) ── */
function EditablePreview({ el, onUpdate, isChildSelected, onSelectChild, selectedId, onReorderChildren }: {
  el: WebElement
  onUpdate: (id: string, patch: Partial<WebElement>) => void
  isChildSelected?: (id: string) => boolean
  onSelectChild?: (id: string) => void
  selectedId?: string | null
  onReorderChildren?: (parentId: string, oldIdx: number, newIdx: number) => void
}) {
  const t = el.type
  const HAS_TEXT = ['heading', 'paragraph', 'link', 'button', 'quote', 'list'].includes(t)

  if (t === 'heading') {
    const sizeMap: Record<string, string> = { h1: 'text-4xl', h2: 'text-2xl', h3: 'text-xl', h4: 'text-lg', h5: 'text-base', h6: 'text-sm', span: 'text-xl' }
    return <InlineTextEditor value={el.content || 'Heading'} onChange={(v) => onUpdate(el.id, { content: v })}
      className={sizeMap[el.tag || 'h2'] || 'text-2xl'}
      style={{ color: el.textColor, fontSize: el.fontSize, fontWeight: el.fontWeight as any, textAlign: el.textAlign, letterSpacing: el.letterSpacing, lineHeight: el.lineHeight, textTransform: el.textTransform as any }} />
  }

  if (t === 'paragraph') return <InlineTextEditor value={el.content || 'Text...'} onChange={(v) => onUpdate(el.id, { content: v })} multiline
    style={{ color: el.textColor || '#4b5563', fontSize: el.fontSize, textAlign: el.textAlign, lineHeight: el.lineHeight || '1.7', letterSpacing: el.letterSpacing, fontWeight: el.fontWeight as any, textTransform: el.textTransform as any }} />

  if (t === 'button') {
    const variants: Record<string, string> = {
      primary: 'bg-blue-600 text-white shadow-md shadow-blue-600/20',
      secondary: 'bg-gray-100 text-gray-800',
      outline: 'border-2 border-gray-300 text-gray-700',
      ghost: 'text-gray-700',
      destructive: 'bg-red-600 text-white shadow-md shadow-red-600/20',
    }
    const sizes: Record<string, string> = { sm: 'px-4 py-2 text-[13px]', md: 'px-6 py-2.5 text-sm', lg: 'px-8 py-3.5 text-base' }
    return (
      <div style={{ textAlign: el.textAlign }}>
        <span className={cn('rounded-lg font-semibold inline-flex items-center gap-2', variants[el.buttonVariant || 'primary'], sizes[el.buttonSize || 'md'])}>
          <InlineTextEditor value={el.content || 'Button'} onChange={(v) => onUpdate(el.id, { content: v })} />
        </span>
      </div>
    )
  }

  if (t === 'link') return <span className="text-blue-600 hover:text-blue-700 inline-flex items-center gap-1.5" style={{ fontSize: el.fontSize, fontWeight: el.fontWeight as any }}>
    <InlineTextEditor value={el.content || 'Link'} onChange={(v) => onUpdate(el.id, { content: v })} />
  </span>

  if (t === 'quote') return <blockquote className="border-l-[3px] border-blue-500 pl-5" style={{ fontSize: el.fontSize, lineHeight: el.lineHeight, fontStyle: 'italic', color: '#4b5563' }}>
    <InlineTextEditor value={el.content || 'Quote...'} onChange={(v) => onUpdate(el.id, { content: v })} multiline />
  </blockquote>

  // Layout & composite types — defer to ChildrenArea so nested composites get
  // the same interactive shell as top-level (selection, drag-reorder, resize).
  if (HAS_CHILDREN(el.type)) {
    const isGrid = ['grid', 'stats', 'gallery'].includes(t)
    return (
      <ChildrenArea
        parentEl={el}
        selectedId={selectedId ?? null}
        onSelectChild={onSelectChild || (() => {})}
        onUpdate={onUpdate}
        onReorderChildren={onReorderChildren || (() => {})}
        layoutClass={cn('grid', isGrid ? '' : 'children-12col')}
        layoutStyle={{
          gap: el.gap || '12px',
          gridTemplateColumns: isGrid
            ? `repeat(${el.gridCols || (el.type === 'stats' ? 4 : el.type === 'gallery' ? 3 : 2)}, 1fr)`
            : 'repeat(12, 1fr)',
          alignItems: el.alignItems as any,
          backgroundColor: el.backgroundColor || undefined,
          backgroundImage: el.backgroundGradient || undefined,
          padding: el.padding,
          borderRadius: el.borderRadius,
          color: el.textColor,
          border: el.borderWidth ? `${el.borderWidth} ${el.borderStyle || 'solid'} ${el.borderColor || '#e5e7eb'}` : undefined,
          boxShadow: el.boxShadow,
        }}
      />
    )
  }

  // Non-text, non-container types — delegate to static preview
  return <ElementPreview el={el} />
}

/* ── Children area with native HTML drag for internal reorder (no nested DndContext) ── */
function ChildrenArea({ parentEl, selectedId, onSelectChild, onUpdate, onReorderChildren, layoutClass, layoutStyle }: {
  parentEl: WebElement
  selectedId: string | null
  onSelectChild: (id: string) => void
  onUpdate: (id: string, patch: Partial<WebElement>) => void
  onReorderChildren: (parentId: string, oldIdx: number, newIdx: number) => void
  layoutClass: string
  layoutStyle?: React.CSSProperties
}) {
  const children = parentEl.children || []
  const ctx = React.useContext(BuilderCtx)
  const [draggingChildId, setDraggingChildId] = useState<string | null>(null)

  if (children.length === 0) {
    // Highlight the empty drop zone when something is being dragged onto this parent
    const isTarget = ctx?.overFieldId === parentEl.id
    return (
      <div
        data-empty-drop-zone={parentEl.id}
        className={cn(
          'flex flex-col items-center justify-center min-h-[80px] rounded-lg border-2 border-dashed transition-all',
          isTarget
            ? 'border-primary bg-primary/10 text-primary scale-[1.01]'
            : 'border-muted-foreground/20 bg-muted/5 text-muted-foreground'
        )}
        style={{ gridColumn: '1 / -1' }}>
        <Plus className={cn('h-5 w-5 mb-1', isTarget ? 'opacity-100' : 'opacity-40')} />
        <span className="text-[11px] font-medium">
          {isTarget ? `Drop into ${parentEl.type}` : 'Drop elements here'}
        </span>
      </div>
    )
  }

  // Handle child reorder via simple drag with mouse events (no nested DndContext)
  const handleChildDragStart = (childId: string) => setDraggingChildId(childId)

  const handleChildDrop = (targetId: string) => {
    if (!draggingChildId || draggingChildId === targetId) { setDraggingChildId(null); return }
    const oldIdx = children.findIndex((c) => c.id === draggingChildId)
    const newIdx = children.findIndex((c) => c.id === targetId)
    if (oldIdx !== -1 && newIdx !== -1) onReorderChildren(parentEl.id, oldIdx, newIdx)
    setDraggingChildId(null)
  }

  // Whether this layout uses our col-12 sub-grid (so children can be resized).
  const isColGrid = layoutClass.includes('children-12col')

  /** Snap-to-12-col resize for a child element. */
  const handleChildResize = (childId: string, startCols: number) => (e: React.MouseEvent) => {
    if (!isColGrid) return
    e.stopPropagation(); e.preventDefault()
    const startX = e.clientX
    const grid = (e.currentTarget as HTMLElement).closest('[data-children-grid]') as HTMLElement | null
    if (!grid) return
    const cellW = grid.clientWidth / 12
    grid.setAttribute('data-resizing', '1')
    const onMove = (ev: MouseEvent) => {
      const dx = ev.clientX - startX
      const nc = Math.min(12, Math.max(1, startCols + Math.round(dx / cellW)))
      onUpdate(childId, { columns: nc })
    }
    const onUp = () => {
      grid.removeAttribute('data-resizing')
      document.removeEventListener('mousemove', onMove)
      document.removeEventListener('mouseup', onUp)
    }
    document.addEventListener('mousemove', onMove)
    document.addEventListener('mouseup', onUp)
  }

  return (
    <div className={layoutClass} style={layoutStyle} data-children-grid>
      {children.map((child) => {
        const childCols = Math.max(1, Math.min(12, child.columns || 12))
        const childStyle: React.CSSProperties = isColGrid
          ? { gridColumn: `span ${childCols}`, minWidth: 0 }
          : { minWidth: 0 }
        return (
          <ElementContextMenu key={child.id} el={child}>
          <NestedDroppable
            id={child.id}
            draggable
            onDragStart={(e) => { e.stopPropagation(); handleChildDragStart(child.id); e.dataTransfer.effectAllowed = 'move' }}
            onDragOver={(e) => { e.preventDefault(); e.stopPropagation() }}
            onDrop={(e) => { e.preventDefault(); e.stopPropagation(); handleChildDrop(child.id) }}
            onDragEnd={() => setDraggingChildId(null)}
            onClick={(e) => {
              e.stopPropagation()
              if (e.shiftKey && ctx) ctx.toggleSelection(child.id, true); else onSelectChild(child.id)
            }}
            style={childStyle}
            className={cn('group/child relative transition-all cursor-pointer',
              !isColGrid && 'flex-1',
              draggingChildId === child.id && 'opacity-30 scale-95',
            )}>
            {/* Selection / hover overlay — absolute, doesn't affect layout */}
            <div className={cn('absolute inset-0 rounded pointer-events-none transition-all',
              draggingChildId && draggingChildId !== child.id ? 'ring-1 ring-primary/20' : '',
              selectedId === child.id ? 'ring-2 ring-primary' :
              ctx?.selectedIds?.has(child.id) ? 'ring-2 ring-primary/60' :
              'ring-0 group-hover/child:ring-1 group-hover/child:ring-primary/30',
            )} />
            {/* Drag handle + type badge — absolute overlay */}
            <div className={cn('absolute -top-5 left-0 z-10 flex items-center gap-0.5 transition-all',
              selectedId === child.id ? 'opacity-100' : 'opacity-0 group-hover/child:opacity-100')}>
              <div className="flex h-4 items-center rounded-sm bg-muted/80 px-0.5 cursor-grab active:cursor-grabbing hover:bg-primary/20 transition-colors">
                <GripVertical className="h-2.5 w-2.5 text-muted-foreground" />
              </div>
              <Badge variant={selectedId === child.id ? 'default' : 'secondary'} className="text-[8px] h-4 px-1 shadow-sm">{child.type}</Badge>
            </div>
            <EditablePreview el={child} onUpdate={onUpdate} onSelectChild={onSelectChild} selectedId={selectedId} onReorderChildren={onReorderChildren} />

            {/* Right-edge resize grip — drag to snap to 1-12 cols of the parent */}
            {isColGrid && (
              <>
                <div
                  onMouseDown={handleChildResize(child.id, childCols)}
                  className={cn('absolute right-0 top-0 bottom-0 w-2 cursor-col-resize rounded-r-lg transition-all z-20',
                    selectedId === child.id ? 'bg-primary/25 hover:bg-primary/50' : 'opacity-0 group-hover/child:opacity-100 hover:bg-primary/30',
                  )}
                />
                <div className={cn('absolute -bottom-2 right-2 z-20 transition-all',
                  selectedId === child.id ? 'opacity-100' : 'opacity-0 group-hover/child:opacity-100',
                )}>
                  <Badge variant="outline" className="text-[7px] h-3.5 px-1 bg-background shadow-sm font-mono">{childCols}/12</Badge>
                </div>
              </>
            )}
          </NestedDroppable>
          </ElementContextMenu>
        )
      })}
      {/* End-of-children "next slot" — when this parent is the active drop
           target with 'inside' position, show a clear placeholder where the
           new component will land. Reserves visual space so the user always
           knows where to aim. */}
      {ctx?.overFieldId === parentEl.id && ctx?.dropPosition === 'inside' && (
        <div
          className="flex flex-col items-center justify-center min-h-[72px] rounded-lg border-2 border-dashed border-primary bg-primary/10 text-primary transition-all"
          style={{ gridColumn: '1 / -1' }}>
          <Plus className="h-5 w-5 mb-1" />
          <span className="text-[11px] font-semibold">
            Drop here · adds inside {parentEl.type}
          </span>
        </div>
      )}
    </div>
  )
}

/* Wraps a ChildrenArea child with @dnd-kit useDroppable so palette items
   can be dragged and dropped into nested composites at any depth.
   Renders Wix-style drop indicators based on dropPosition from BuilderCtx:
   - 'inside': solid blue dashed outline + glow (drop becomes a child)
   - 'before':   2px line above the element
   - 'after':    2px line below the element */
function NestedDroppable({ id, children, className, style, onClick, draggable, onDragStart, onDragOver, onDrop, onDragEnd }: {
  id: string
  children: React.ReactNode
  className?: string
  style?: React.CSSProperties
  onClick?: (e: React.MouseEvent) => void
  draggable?: boolean
  onDragStart?: (e: React.DragEvent) => void
  onDragOver?: (e: React.DragEvent) => void
  onDrop?: (e: React.DragEvent) => void
  onDragEnd?: () => void
}) {
  const { setNodeRef, isOver } = useDroppable({ id })
  const ctx = React.useContext(BuilderCtx)
  const isActiveTarget = ctx?.overFieldId === id
  const side = isActiveTarget ? ctx?.dropSide : null
  const pos = isActiveTarget ? ctx?.dropPosition : null
  return (
    <div ref={setNodeRef}
      className={cn(
        'relative',
        className,
        // Inside drop — solid dashed primary outline + soft glow
        side === 'center' && pos === 'inside' && 'ring-2 ring-primary ring-dashed bg-primary/5 rounded shadow-lg shadow-primary/10',
        // Hover only (no side resolved yet)
        isOver && !side && 'ring-1 ring-primary/40 rounded',
      )}
      style={style}
      onClick={onClick}
      draggable={draggable}
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDrop={onDrop}
      onDragEnd={onDragEnd}>
      {/* Side-specific drop indicators — Wix-style placement guides */}
      {side === 'top' && (
        <div className="absolute -top-1 left-0 right-0 h-[3px] bg-primary rounded-full shadow-md shadow-primary/40 z-30 pointer-events-none">
          <span className="absolute -top-1.5 left-2 h-2 w-2 rounded-full bg-primary ring-2 ring-background" />
          <span className="absolute -top-1.5 right-2 h-2 w-2 rounded-full bg-primary ring-2 ring-background" />
        </div>
      )}
      {side === 'bottom' && (
        <div className="absolute -bottom-1 left-0 right-0 h-[3px] bg-primary rounded-full shadow-md shadow-primary/40 z-30 pointer-events-none">
          <span className="absolute -top-1.5 left-2 h-2 w-2 rounded-full bg-primary ring-2 ring-background" />
          <span className="absolute -top-1.5 right-2 h-2 w-2 rounded-full bg-primary ring-2 ring-background" />
        </div>
      )}
      {side === 'left' && (
        <div className="absolute -left-1 top-0 bottom-0 w-[3px] bg-primary rounded-full shadow-md shadow-primary/40 z-30 pointer-events-none">
          <span className="absolute -left-1.5 top-2 h-2 w-2 rounded-full bg-primary ring-2 ring-background" />
          <span className="absolute -left-1.5 bottom-2 h-2 w-2 rounded-full bg-primary ring-2 ring-background" />
        </div>
      )}
      {side === 'right' && (
        <div className="absolute -right-1 top-0 bottom-0 w-[3px] bg-primary rounded-full shadow-md shadow-primary/40 z-30 pointer-events-none">
          <span className="absolute -right-1.5 top-2 h-2 w-2 rounded-full bg-primary ring-2 ring-background" />
          <span className="absolute -right-1.5 bottom-2 h-2 w-2 rounded-full bg-primary ring-2 ring-background" />
        </div>
      )}
      {/* "Drop inside" badge — only on container with center hit */}
      {side === 'center' && pos === 'inside' && (
        <div className="absolute top-1.5 left-1/2 -translate-x-1/2 z-40 pointer-events-none">
          <Badge className="text-[9px] h-4 px-2 shadow-md animate-pulse">Drop inside</Badge>
        </div>
      )}
      {children}
    </div>
  )
}

/* Right-click context menu shared by top-level + nested elements.
   Reads ops from BuilderCtx so any element at any depth gets cut/copy/paste
   /duplicate/lock/hide/delete + move-up/down/save-as-component. */
function ElementContextMenu({ el, children, onMoveUp, onMoveDown, onSaveAsComponent }: {
  el: WebElement
  children: React.ReactNode
  onMoveUp?: () => void
  onMoveDown?: () => void
  onSaveAsComponent?: () => void
}) {
  const ctx = React.useContext(BuilderCtx)
  if (!ctx) return <>{children}</>

  const Item = ({ icon: Ic, label, kbd, onClick, disabled, danger }: { icon: React.ComponentType<{ className?: string }>; label: string; kbd?: string; onClick: () => void; disabled?: boolean; danger?: boolean }) => (
    <ContextMenuItem disabled={disabled} onClick={onClick} className={cn('gap-2', danger && 'text-destructive focus:text-destructive')}>
      <Ic className="h-3.5 w-3.5" /><span className="flex-1">{label}</span>
      {kbd && <span className="text-[10px] text-muted-foreground font-mono">{kbd}</span>}
    </ContextMenuItem>
  )

  return (
    <ContextMenu>
      <ContextMenuTrigger asChild>{children as any}</ContextMenuTrigger>
      <ContextMenuContent className="w-56">
        <Item icon={Copy} label="Cut" kbd="Ctrl+X" onClick={() => ctx.cutElement(el.id)} />
        <Item icon={Copy} label="Copy" kbd="Ctrl+C" onClick={() => ctx.copyElement(el.id)} />
        <Item icon={Plus} label="Paste after" kbd="Ctrl+V" onClick={() => ctx.pasteAfter(el.id)} disabled={!ctx.hasClipboardItem} />
        {HAS_CHILDREN(el.type) && (
          <Item icon={Plus} label="Paste inside" kbd="Ctrl+Shift+V" onClick={() => ctx.pasteInto(el.id)} disabled={!ctx.hasClipboardItem} />
        )}
        <ContextMenuSeparator />
        <Item icon={Copy} label="Duplicate" kbd="Ctrl+D" onClick={() => ctx.duplicateAnywhere(el.id)} />
        {onMoveUp && <Item icon={ArrowUp} label="Move up" onClick={onMoveUp} />}
        {onMoveDown && <Item icon={ArrowDown} label="Move down" onClick={onMoveDown} />}
        <ContextMenuSeparator />
        <Item icon={el.hidden ? Eye : Lock} label={el.hidden ? 'Show' : 'Hide'} onClick={() => ctx.toggleHidden(el.id)} />
        <Item icon={Lock} label={el.locked ? 'Unlock' : 'Lock'} onClick={() => ctx.toggleLocked(el.id)} />
        {onSaveAsComponent && (
          <>
            <ContextMenuSeparator />
            <Item icon={Package} label="Save as component" onClick={onSaveAsComponent} />
          </>
        )}
        <ContextMenuSeparator />
        <Item icon={Trash2} label="Delete" kbd="Del" onClick={() => ctx.deleteAnywhere(el.id)} danger />
      </ContextMenuContent>
    </ContextMenu>
  )
}

function DropLine() {
  return (
    <div className="col-span-12 flex items-center gap-1 z-30 -my-1 py-0.5">
      <div className="h-2 w-2 rounded-full bg-primary ring-2 ring-primary/20 shrink-0" />
      <div className="flex-1 h-[2px] bg-primary rounded-full shadow-sm shadow-primary/30" />
      <div className="h-2 w-2 rounded-full bg-primary ring-2 ring-primary/20 shrink-0" />
    </div>
  )
}

function CanvasElement({ el, isSelected, selectedId, onSelect, onSelectChild, onRemove, onDuplicate, onMoveUp, onMoveDown, onSaveAsComponent, showDropIndicator, dropPosition, responsiveCols, onResize, onUpdate, onReorderChildren }: {
  el: WebElement; isSelected: boolean; selectedId: string | null
  onSelect: () => void; onSelectChild: (id: string) => void
  onRemove: () => void; onDuplicate: () => void
  onMoveUp: () => void; onMoveDown: () => void
  onSaveAsComponent: () => void
  showDropIndicator: boolean; dropPosition: 'before' | 'after' | 'inside' | null
  responsiveCols: number; onResize: (cols: number) => void
  onUpdate: (id: string, patch: Partial<WebElement>) => void
  onReorderChildren: (parentId: string, oldIdx: number, newIdx: number) => void
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: el.id })
  const style: React.CSSProperties = { transform: CSS.Transform.toString(transform), transition, gridColumn: `span ${responsiveCols}` }
  const ctx = React.useContext(BuilderCtx)
  const isMultiSelected = ctx?.selectedIds?.has(el.id) || false

  const handleResizeStart = useCallback((e: React.MouseEvent) => {
    e.stopPropagation(); e.preventDefault()
    const startX = e.clientX; const startCols = el.columns
    const grid = (e.currentTarget as HTMLElement).closest('[data-canvas-grid]') as HTMLElement | null
    if (!grid) return
    const cellW = grid.clientWidth / 12
    grid.setAttribute('data-resizing', '1')
    const onMove = (ev: MouseEvent) => { const dx = ev.clientX - startX; const nc = Math.min(12, Math.max(1, startCols + Math.round(dx / cellW))); if (nc !== el.columns) onResize(nc) }
    const onUp = () => {
      grid.removeAttribute('data-resizing')
      document.removeEventListener('mousemove', onMove); document.removeEventListener('mouseup', onUp)
    }
    document.addEventListener('mousemove', onMove); document.addEventListener('mouseup', onUp)
  }, [el.columns, onResize])

  const hasChildren = HAS_CHILDREN(el.type)

  return (
    <>
      {/* Drop indicator BEFORE this element */}
      {showDropIndicator && dropPosition === 'before' && <DropLine />}

      <ElementContextMenu el={el} onMoveUp={onMoveUp} onMoveDown={onMoveDown} onSaveAsComponent={onSaveAsComponent}>
      <div ref={setNodeRef} style={style} {...attributes}
        className={cn('group/el relative transition-all', isDragging && 'opacity-30 z-50',
          isSelected ? 'z-20' : 'z-10',
          el.locked && 'opacity-90',
          showDropIndicator && dropPosition === 'inside' && 'ring-2 ring-primary ring-dashed bg-primary/5 rounded-lg'
        )}
        onClick={(e) => {
          e.stopPropagation()
          if (el.locked) { onSelect(); return }
          if (e.shiftKey && ctx) ctx.toggleSelection(el.id, true); else onSelect()
        }}>

        {/* Selection outline */}
        <div className={cn('absolute inset-0 rounded-lg pointer-events-none transition-all',
          isMultiSelected && !isSelected ? 'ring-2 ring-primary/60' :
          isSelected ? 'ring-2 ring-primary shadow-lg shadow-primary/5' : 'ring-0 group-hover/el:ring-1 group-hover/el:ring-primary/30'
        )} />

        {/* Inside drop label */}
        {showDropIndicator && dropPosition === 'inside' && (
          <div className="absolute inset-0 z-40 rounded-lg flex items-center justify-center bg-primary/5 pointer-events-none">
            <Badge className="text-[10px] shadow-md animate-pulse">Drop inside</Badge>
          </div>
        )}

        {/* Top bar with type + actions */}
        <div className={cn('absolute -top-7 left-0 right-0 flex items-center justify-between transition-all',
          isSelected ? 'opacity-100' : 'opacity-0 group-hover/el:opacity-100'
        )}>
          <div className="flex items-center gap-1">
            <div {...listeners} className="flex h-6 items-center gap-1 rounded-md bg-primary px-2 text-primary-foreground cursor-grab active:cursor-grabbing shadow-sm">
              <GripVertical className="h-3 w-3" />
              <span className="text-[10px] font-semibold">{el.type.toUpperCase()}</span>
            </div>
          </div>

          <div className="flex items-center gap-0.5 bg-background rounded-md shadow-sm border p-0.5">
            <Tooltip><TooltipTrigger asChild>
              <button onClick={(e) => { e.stopPropagation(); onMoveUp() }} className="flex h-5 w-5 items-center justify-center rounded hover:bg-muted transition-colors"><ArrowUp className="h-3 w-3 text-muted-foreground" /></button>
            </TooltipTrigger><TooltipContent side="top" className="text-[10px]">Move up</TooltipContent></Tooltip>
            <Tooltip><TooltipTrigger asChild>
              <button onClick={(e) => { e.stopPropagation(); onMoveDown() }} className="flex h-5 w-5 items-center justify-center rounded hover:bg-muted transition-colors"><ArrowDown className="h-3 w-3 text-muted-foreground" /></button>
            </TooltipTrigger><TooltipContent side="top" className="text-[10px]">Move down</TooltipContent></Tooltip>
            <div className="w-px h-3 bg-border mx-0.5" />
            <Tooltip><TooltipTrigger asChild>
              <button onClick={(e) => { e.stopPropagation(); onDuplicate() }} className="flex h-5 w-5 items-center justify-center rounded hover:bg-muted transition-colors"><Copy className="h-3 w-3 text-muted-foreground" /></button>
            </TooltipTrigger><TooltipContent side="top" className="text-[10px]">Duplicate</TooltipContent></Tooltip>
            <Tooltip><TooltipTrigger asChild>
              <button onClick={(e) => { e.stopPropagation(); onSaveAsComponent() }} className="flex h-5 w-5 items-center justify-center rounded hover:bg-purple-500/10 hover:text-purple-600 transition-colors"><Package className="h-3 w-3 text-muted-foreground" /></button>
            </TooltipTrigger><TooltipContent side="top" className="text-[10px]">Save as component</TooltipContent></Tooltip>
            <div className="w-px h-3 bg-border mx-0.5" />
            <Tooltip><TooltipTrigger asChild>
              <button onClick={(e) => { e.stopPropagation(); onRemove() }} className="flex h-5 w-5 items-center justify-center rounded hover:bg-destructive/10 hover:text-destructive transition-colors"><Trash2 className="h-3 w-3" /></button>
            </TooltipTrigger><TooltipContent side="top" className="text-[10px]">Delete</TooltipContent></Tooltip>
          </div>
        </div>

        {/* Content area — renders the element's actual styles flush, no editor padding/bg.
            Selection ring & action bar above are absolute overlays so they don't affect layout.
            This means the editor canvas now matches the live preview pixel-for-pixel. */}
        <div className="relative">
          {hasChildren ? (
            <ChildrenArea
              parentEl={el}
              selectedId={selectedId}
              onSelectChild={onSelectChild}
              onUpdate={onUpdate}
              onReorderChildren={onReorderChildren}
              layoutClass={cn(
                'grid',
                ['grid', 'stats', 'gallery'].includes(el.type) ? '' : 'children-12col',
              )}
              layoutStyle={{
                gap: el.gap || '12px',
                gridTemplateColumns: ['grid', 'stats', 'gallery'].includes(el.type)
                  ? `repeat(${el.gridCols || (el.type === 'stats' ? 4 : el.type === 'gallery' ? 3 : 2)}, 1fr)`
                  : 'repeat(12, 1fr)',
                alignItems: el.alignItems as any,
                backgroundColor: el.backgroundColor ? el.backgroundColor : undefined,
                backgroundImage: el.backgroundGradient || undefined,
                padding: el.padding,
                borderRadius: el.borderRadius,
                color: el.textColor,
                border: el.borderWidth ? `${el.borderWidth} ${el.borderStyle || 'solid'} ${el.borderColor || '#e5e7eb'}` : undefined,
                boxShadow: el.boxShadow,
              }}
            />
          ) : (
            <EditablePreview el={el} onUpdate={onUpdate} onSelectChild={onSelectChild} selectedId={selectedId} onReorderChildren={onReorderChildren} />
          )}
        </div>

        {/* Resize handle */}
        <div onMouseDown={handleResizeStart} className={cn('absolute right-0 top-0 bottom-0 w-2 cursor-col-resize transition-all rounded-r-lg',
          isSelected ? 'bg-primary/20 hover:bg-primary/40' : 'opacity-0 group-hover/el:opacity-100 hover:bg-primary/20'
        )} />

        {/* Column badge */}
        <div className={cn('absolute -bottom-2.5 right-2 z-10 transition-all', isSelected ? 'opacity-100' : 'opacity-0 group-hover/el:opacity-100')}>
          <Badge variant="outline" className="text-[8px] h-4 px-1.5 bg-background shadow-sm font-mono">{el.columns}/12</Badge>
        </div>
      </div>
      </ElementContextMenu>

      {/* Drop indicator AFTER this element */}
      {showDropIndicator && dropPosition === 'after' && <DropLine />}
    </>
  )
}

/* ══════════════════════════════════════════════════════════════════════════
   TREE ITEM
   ═══════════════════════════��═════════════════════════════════════���════════ */

/* Layers-tree row with HTML5 drag-and-drop. Drag to reorder siblings or
   drop onto a layout container to nest. Mirrors the canvas's drop-position
   model — top quarter = before, bottom quarter = after, middle = inside
   (only valid when the target accepts children). */
const TREE_DRAG_MIME = 'application/x-website-tree-id'

function TreeItem({ el, depth, isSelected, onSelect, selectedId }: { el: WebElement; depth: number; isSelected: boolean; onSelect: (id: string) => void; selectedId?: string | null }) {
  const [expanded, setExpanded] = useState(true)
  const [dragOverPos, setDragOverPos] = useState<'before' | 'after' | 'inside' | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const hasKids = el.children && el.children.length > 0
  const isContainer = HAS_CHILDREN(el.type)
  const Icon = TYPE_ICON_MAP[el.type] || Layers
  const ctx = React.useContext(BuilderCtx)

  return (
    <div>
      <div
        onClick={() => onSelect(el.id)}
        draggable
        onDragStart={(e) => {
          e.stopPropagation()
          e.dataTransfer.setData(TREE_DRAG_MIME, el.id)
          e.dataTransfer.effectAllowed = 'move'
          setIsDragging(true)
        }}
        onDragEnd={() => { setIsDragging(false); setDragOverPos(null) }}
        onDragOver={(e) => {
          // Only accept tree drags
          if (!Array.from(e.dataTransfer.types).includes(TREE_DRAG_MIME)) return
          e.preventDefault(); e.stopPropagation()
          e.dataTransfer.dropEffect = 'move'
          const rect = e.currentTarget.getBoundingClientRect()
          const y = e.clientY - rect.top
          const h = rect.height
          if (isContainer && y > h * 0.25 && y < h * 0.75) setDragOverPos('inside')
          else if (y < h / 2) setDragOverPos('before')
          else setDragOverPos('after')
        }}
        onDragLeave={(e) => {
          // Only clear if leaving for a non-child element
          const related = e.relatedTarget as HTMLElement | null
          if (related && e.currentTarget.contains(related)) return
          setDragOverPos(null)
        }}
        onDrop={(e) => {
          e.preventDefault(); e.stopPropagation()
          const sourceId = e.dataTransfer.getData(TREE_DRAG_MIME)
          if (sourceId && sourceId !== el.id && dragOverPos && ctx) {
            ctx.moveElementTo(sourceId, el.id, dragOverPos)
          }
          setDragOverPos(null)
        }}
        className={cn('group/tree relative flex items-center gap-1.5 py-1.5 px-1.5 rounded-md cursor-grab active:cursor-grabbing text-[12px] transition-all',
          isSelected ? 'bg-primary/10 text-primary font-semibold shadow-sm' : 'hover:bg-muted/80 text-muted-foreground hover:text-foreground',
          isDragging && 'opacity-40',
          dragOverPos === 'inside' && 'bg-primary/15 ring-2 ring-primary ring-inset',
        )}
        style={{ paddingLeft: `${depth * 16}px` }}>
        {/* Drop indicator lines */}
        {dragOverPos === 'before' && (
          <span className="absolute left-0 right-0 -top-px h-[2px] bg-primary rounded-full pointer-events-none" />
        )}
        {dragOverPos === 'after' && (
          <span className="absolute left-0 right-0 -bottom-px h-[2px] bg-primary rounded-full pointer-events-none" />
        )}
        {hasKids ? (
          <button onClick={(e) => { e.stopPropagation(); setExpanded(!expanded) }} className="p-0.5 rounded hover:bg-muted transition-colors">
            <ChevronRight className={cn('h-3 w-3 transition-transform duration-200', expanded && 'rotate-90')} />
          </button>
        ) : <span className="w-4" />}
        <GripVertical className="h-3 w-3 shrink-0 text-muted-foreground/30 group-hover/tree:text-muted-foreground/60" />
        <Icon className={cn('h-3.5 w-3.5 shrink-0', el.hidden ? 'opacity-30' : 'opacity-60')} />
        <span className={cn('flex-1 truncate', el.hidden && 'opacity-50 line-through')}>{el.content?.split('\n')[0]?.slice(0, 20) || el.type}</span>
        {/* Lock toggle */}
        <button onClick={(e) => { e.stopPropagation(); ctx?.toggleLocked(el.id) }}
          className={cn('h-4 w-4 rounded flex items-center justify-center transition-opacity',
            el.locked ? 'opacity-100 text-amber-500' : 'opacity-0 group-hover/tree:opacity-100 hover:bg-muted'
          )} title={el.locked ? 'Unlock' : 'Lock'}>
          <Lock className="h-3 w-3" />
        </button>
        {/* Visibility toggle */}
        <button onClick={(e) => { e.stopPropagation(); ctx?.toggleHidden(el.id) }}
          className={cn('h-4 w-4 rounded flex items-center justify-center transition-opacity',
            el.hidden ? 'opacity-100 text-muted-foreground' : 'opacity-0 group-hover/tree:opacity-100 hover:bg-muted'
          )} title={el.hidden ? 'Show' : 'Hide'}>
          <Eye className="h-3 w-3" />
        </button>
      </div>
      {expanded && hasKids && el.children!.map((c) => (
        <TreeItem key={c.id} el={c} depth={depth + 1} isSelected={selectedId === c.id} onSelect={onSelect} selectedId={selectedId} />
      ))}
    </div>
  )
}

/* ══════════════════════════════════════════════════════════════════════════
   SPACING INPUT (4-side box)
   ═════════════════════��═══════════════════════════════���════════════════════ */

function BoxSpacingEditor({ label, top, right, bottom, left, shorthand, onChangeTop, onChangeRight, onChangeBottom, onChangeLeft, onChangeShorthand }: {
  label: string
  top: string; right: string; bottom: string; left: string; shorthand: string
  onChangeTop: (v: string) => void; onChangeRight: (v: string) => void
  onChangeBottom: (v: string) => void; onChangeLeft: (v: string) => void; onChangeShorthand: (v: string) => void
}) {
  const [linked, setLinked] = useState(true)

  const handleLinkedChange = (v: string) => {
    onChangeTop(v); onChangeRight(v); onChangeBottom(v); onChangeLeft(v)
    onChangeShorthand(v || '')
  }

  if (linked) {
    return (
      <div className="space-y-1">
        <div className="flex items-center justify-between">
          <Label className="text-[10px] text-muted-foreground">{label}</Label>
          <button onClick={() => setLinked(false)} className="text-[9px] text-primary hover:underline">Per side</button>
        </div>
        <Input value={shorthand || top || ''} onChange={(e) => handleLinkedChange(e.target.value)} className="h-7 text-[11px] font-mono" placeholder="0px" />
      </div>
    )
  }

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        <Label className="text-[10px] text-muted-foreground">{label}</Label>
        <button onClick={() => setLinked(true)} className="text-[9px] text-primary hover:underline">Link all</button>
      </div>
      <div className="grid grid-cols-4 gap-1">
        {[
          { lbl: 'T', val: top, fn: onChangeTop },
          { lbl: 'R', val: right, fn: onChangeRight },
          { lbl: 'B', val: bottom, fn: onChangeBottom },
          { lbl: 'L', val: left, fn: onChangeLeft },
        ].map(({ lbl, val, fn }) => (
          <div key={lbl} className="relative">
            <span className="absolute left-1.5 top-1/2 -translate-y-1/2 text-[8px] text-muted-foreground font-medium">{lbl}</span>
            <Input value={val || ''} onChange={(e) => { fn(e.target.value); onChangeShorthand('') }} className="h-6 text-[10px] font-mono pl-5 pr-1" placeholder="0" />
          </div>
        ))}
      </div>
    </div>
  )
}

/* ══════════════════════════════���═══════════════════════════════════════════
   RIGHT PANEL
   ═��══════════════════════════════════���══════════════════════════════��══════ */

/* ── Image source field with upload + asset library picker ── */
function ImageSourceField({ value, siteId, onChange }: { value: string; siteId?: string | null; onChange: (v: string) => void }) {
  const fileInputRef = React.useRef<HTMLInputElement | null>(null)
  const [showLibrary, setShowLibrary] = React.useState(false)
  const [showStock, setShowStock] = React.useState(false)
  const [stockCategory, setStockCategory] = React.useState<string>(STOCK_CATEGORIES[0].id)
  const [stockSearch, setStockSearch] = React.useState('')
  const [assets, setAssets] = React.useState<import('@/features/advance-website-builder').Asset[]>(() => listAssets(siteId))
  const [uploading, setUploading] = React.useState(false)

  const refresh = () => setAssets(listAssets(siteId))

  const handleFile = async (file: File) => {
    if (!file) return
    setUploading(true)
    try {
      const a = await uploadAsset(file, siteId)
      onChange(assetRef(a.id))
      refresh()
      toast.success('Image uploaded')
    } catch (e) {
      toast.error((e as Error).message || 'Upload failed')
    } finally {
      setUploading(false)
    }
  }

  const onPick = (id: string) => {
    onChange(assetRef(id))
    setShowLibrary(false)
  }

  const onDelete = (id: string) => {
    deleteAsset(id, siteId)
    refresh()
  }

  const previewUrl = getAssetUrl(value)

  return (
    <div className="space-y-2">
      <Input
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        className="h-8 text-xs font-mono"
        placeholder="https://... or upload below"
      />
      {previewUrl && (
        <div className="relative rounded-md overflow-hidden border bg-muted/30 h-20">
          <img src={previewUrl} className="w-full h-full object-cover" alt="" />
        </div>
      )}
      <div className="grid grid-cols-3 gap-1.5">
        <Button
          variant="outline"
          size="sm"
          className="h-7 text-[10px] gap-1"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
        >
          <Upload className="h-3 w-3" />
          {uploading ? '...' : 'Upload'}
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="h-7 text-[10px] gap-1"
          onClick={() => { refresh(); setShowLibrary(true) }}
        >
          <FolderOpen className="h-3 w-3" />
          Library ({assets.length})
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="h-7 text-[10px] gap-1"
          onClick={() => setShowStock(true)}
        >
          <Search className="h-3 w-3" />
          Stock
        </Button>
      </div>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); e.target.value = '' }}
      />

      <Dialog open={showLibrary} onOpenChange={setShowLibrary}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><FolderOpen className="h-4 w-4" />Asset library</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs text-muted-foreground">{assets.length} {assets.length === 1 ? 'asset' : 'assets'} stored locally</p>
              <Button size="sm" variant="outline" className="gap-1.5" onClick={() => fileInputRef.current?.click()} disabled={uploading}>
                <Upload className="h-3.5 w-3.5" />Upload new
              </Button>
            </div>
            {assets.length === 0 ? (
              <div className="border-2 border-dashed rounded-lg p-12 text-center text-muted-foreground">
                <ImageIcon className="h-10 w-10 mx-auto mb-3 opacity-30" />
                <p className="text-sm">No assets yet. Upload your first image to use it across any element.</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 max-h-[60vh] overflow-y-auto p-1">
                {assets.map((a) => (
                  <div key={a.id} className="group relative aspect-square rounded-lg overflow-hidden border cursor-pointer hover:ring-2 hover:ring-primary transition-all"
                    onClick={() => onPick(a.id)}>
                    <img src={a.dataUrl} className="w-full h-full object-cover" alt={a.name} />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <p className="text-[11px] text-white truncate">{a.name}</p>
                    </div>
                    <button
                      onClick={(e) => { e.stopPropagation(); onDelete(a.id) }}
                      className="absolute top-1 right-1 h-6 w-6 rounded bg-black/60 text-white opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center hover:bg-destructive">
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Stock images dialog — curated free Unsplash collection by category */}
      <Dialog open={showStock} onOpenChange={setShowStock}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><ImageIcon className="h-4 w-4" />Stock photos</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="flex items-center gap-2 flex-wrap">
              <Input value={stockSearch} onChange={(e) => setStockSearch(e.target.value)} placeholder="Search alt text..." className="h-8 text-xs flex-1 min-w-[160px]" />
            </div>
            <div className="flex gap-1 flex-wrap">
              {STOCK_CATEGORIES.map((cat) => (
                <Button key={cat.id}
                  variant={stockCategory === cat.id ? 'default' : 'outline'} size="sm" className="h-7 text-[10px]"
                  onClick={() => setStockCategory(cat.id)}>
                  {cat.name}
                </Button>
              ))}
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-[60vh] overflow-y-auto p-1">
              {(STOCK_CATEGORIES.find((c) => c.id === stockCategory)?.images || [])
                .filter((img) => !stockSearch || img.alt.toLowerCase().includes(stockSearch.toLowerCase()))
                .map((img) => (
                  <button key={img.url}
                    onClick={() => { onChange(img.url); setShowStock(false); toast.success('Stock image applied') }}
                    className="group relative aspect-square rounded-lg overflow-hidden border hover:ring-2 hover:ring-primary transition-all">
                    <img src={img.thumb} alt={img.alt} className="w-full h-full object-cover" loading="lazy" />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <p className="text-[10px] text-white truncate">{img.alt}</p>
                    </div>
                  </button>
                ))}
            </div>
            <p className="text-[10px] text-muted-foreground">Free images from Unsplash. Each is loaded directly from images.unsplash.com.</p>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

/* AI Assist popover — generates rewrites/variations for text-bearing elements. */
function AiAssistButton({ el, onApply }: { el: WebElement; onApply: (text: string) => void }) {
  const [open, setOpen] = React.useState(false)
  const [prompt, setPrompt] = React.useState('')
  const [loading, setLoading] = React.useState(false)
  const [results, setResults] = React.useState<string[]>([])

  const generate = async () => {
    setLoading(true)
    try {
      const out = await suggestTextAsync({ type: el.type, current: el.content, prompt }, 5)
      setResults(out)
    } finally { setLoading(false) }
  }

  React.useEffect(() => { if (open && results.length === 0) generate() }, [open])

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button className="flex items-center gap-1 h-5 px-1.5 rounded bg-gradient-to-r from-purple-500/15 to-pink-500/15 border border-purple-500/20 hover:border-purple-500/40 transition-colors text-[10px] font-medium text-purple-700">
          <Wand2 className="h-2.5 w-2.5" />AI
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-3" align="end">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Wand2 className="h-3.5 w-3.5 text-purple-600" />
            <p className="text-xs font-semibold">Generate text</p>
          </div>
          <div className="flex gap-1.5">
            <Input value={prompt} onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') generate() }}
              placeholder="more punchy, shorter, technical..." className="h-7 text-[11px]" />
            <Button size="sm" onClick={generate} disabled={loading} className="h-7 text-[10px] gap-1">
              <Wand2 className="h-3 w-3" />{loading ? '...' : 'Generate'}
            </Button>
          </div>
          {results.length > 0 && (
            <div className="space-y-1 max-h-[280px] overflow-y-auto">
              {results.map((r, i) => (
                <button key={i} onClick={() => { onApply(r); setOpen(false); toast.success('Text applied') }}
                  className="block w-full text-left rounded-md border p-2 text-[11px] hover:bg-primary/5 hover:border-primary/30 transition-colors whitespace-pre-line">
                  {r}
                </button>
              ))}
            </div>
          )}
          <p className="text-[9px] text-muted-foreground">MVP: curated copy bank by element type. Wire <code className="font-mono">window.__websiteAi</code> to swap in Claude / OpenAI.</p>
        </div>
      </PopoverContent>
    </Popover>
  )
}

/* ══════════════════════════════════════════════════════════════════════════
   COMPONENT EDITOR — type-aware editable items + properties for every type
   ══════════════════════════════════════════════════════════════════════════ */

const PAIR_BASED = new Set(['accordion', 'tabs-block', 'timeline', 'steps'])
const ATOMIC_LIST_BASED = new Set(['carousel', 'breadcrumb', 'trust-badges', 'product-grid', 'category-grid', 'featured-products'])
const CONTENT_DRIVEN_ATOMIC = new Set(['badge', 'rating', 'progress', 'countdown', 'marquee', 'stat-counter', 'kbd', 'social-bar'])

function newChild(type: string, content: string, extra: Partial<WebElement> = {}): WebElement {
  const id = `w${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
  return { id, type, content, columns: 12, ...extra }
}

function pairLabel(type: string): { titleLabel: string; bodyLabel: string; addLabel: string; titleType: string; bodyType: string } {
  switch (type) {
    case 'tabs-block': return { titleLabel: 'Tab name', bodyLabel: 'Tab content', addLabel: 'Add tab', titleType: 'heading', bodyType: 'paragraph' }
    case 'accordion': return { titleLabel: 'Question', bodyLabel: 'Answer', addLabel: 'Add Q/A', titleType: 'heading', bodyType: 'paragraph' }
    case 'timeline': return { titleLabel: 'Title', bodyLabel: 'Description', addLabel: 'Add event', titleType: 'heading', bodyType: 'paragraph' }
    case 'steps': return { titleLabel: 'Step title', bodyLabel: 'Step description', addLabel: 'Add step', titleType: 'heading', bodyType: 'paragraph' }
    default: return { titleLabel: 'Title', bodyLabel: 'Body', addLabel: 'Add item', titleType: 'heading', bodyType: 'paragraph' }
  }
}

function ComponentEditor({ el, onUpdate, onAddChild, onRemoveChild, onReorderChildren, onSelectChild }: {
  el: WebElement
  onUpdate: (id: string, patch: Partial<WebElement>) => void
  onAddChild: (parentId: string, child: WebElement) => void
  onRemoveChild: (parentId: string, childId: string) => void
  onReorderChildren: (parentId: string, oldIdx: number, newIdx: number) => void
  onSelectChild: (id: string) => void
}) {
  const t = el.type
  const children = el.children || []

  /* ── PAIR-BASED COMPOSITES — tabs, accordion, timeline, steps ── */
  if (PAIR_BASED.has(t)) {
    const labels = pairLabel(t)
    const pairs: { idx: number; q: WebElement; a?: WebElement }[] = []
    for (let i = 0; i < children.length; i += 2) {
      pairs.push({ idx: i, q: children[i], a: children[i + 1] })
    }
    const supportsActive = t === 'tabs-block'
    const activeIdx = el.activeIndex ?? 0
    const movePair = (from: number, dir: -1 | 1) => {
      const target = from + dir
      if (target < 0 || target >= pairs.length) return
      const fromIdx = pairs[from].idx
      const toIdx = pairs[target].idx
      if (dir === -1) {
        onReorderChildren(el.id, fromIdx, toIdx)
        onReorderChildren(el.id, fromIdx + 1, toIdx + 1)
      } else {
        onReorderChildren(el.id, fromIdx + 1, toIdx + 1)
        onReorderChildren(el.id, fromIdx, toIdx)
      }
    }
    /** Get or convert the body of pair `idx` into a `column` so it accepts dropped components, then select it. */
    const editBodyInCanvas = (p: typeof pairs[number], pairIdx: number) => {
      if (supportsActive) onUpdate(el.id, { activeIndex: pairIdx } as any)
      let body = p.a
      if (!body) {
        const newBody = newChild('column', '', { columns: 12, gap: '12px', minHeight: '60px', children: [newChild('paragraph', 'Drop components here…', { fontSize: '14px', textColor: '#9ca3af' })] })
        onAddChild(el.id, newBody)
        setTimeout(() => onSelectChild(newBody.id), 30)
        return
      }
      if (body.type !== 'column' && body.type !== 'container' && body.type !== 'section' && body.type !== 'row') {
        // Wrap the existing element inside a column so other components can be dropped beside it
        const wrappedChild: WebElement = { ...body, columns: 12, id: `w${Date.now()}-c${Math.random().toString(36).slice(2, 5)}` }
        onUpdate(body.id, { type: 'column', content: undefined, gap: '12px', minHeight: '60px', children: [wrappedChild] } as Partial<WebElement>)
      }
      setTimeout(() => onSelectChild(body!.id), 30)
    }
    /** Plain-text quick edit. Reaches into a column body's first text child. */
    const bodyText = (body?: WebElement): string => {
      if (!body) return ''
      if (body.type === 'column' || body.type === 'container' || body.type === 'section' || body.type === 'row') {
        const first = (body.children || []).find((c) => c.type === 'paragraph' || c.type === 'heading' || c.type === 'list' || c.type === 'quote')
        return first?.content || ''
      }
      return body.content || ''
    }
    const setBodyText = (body: WebElement | undefined, value: string, pairIdx: number) => {
      if (!body) {
        const para = newChild('paragraph', value, { fontSize: '14px', textColor: '#6b7280' })
        const wrap = newChild('column', '', { columns: 12, gap: '12px', minHeight: '60px', children: [para] })
        onAddChild(el.id, wrap)
        return
      }
      if (body.type === 'column' || body.type === 'container' || body.type === 'section' || body.type === 'row') {
        const first = (body.children || []).find((c) => c.type === 'paragraph' || c.type === 'heading' || c.type === 'list' || c.type === 'quote')
        if (first) onUpdate(first.id, { content: value })
        else {
          const para = newChild('paragraph', value, { fontSize: '14px', textColor: '#6b7280' })
          onUpdate(body.id, { children: [...(body.children || []), para] } as Partial<WebElement>)
        }
      } else {
        onUpdate(body.id, { content: value })
      }
      void pairIdx
    }
    return (
      <div className="space-y-2">
        {pairs.length === 0 && <p className="text-[11px] text-muted-foreground">No items yet — click "{labels.addLabel}" below.</p>}
        {pairs.map((p, idx) => {
          const isActive = supportsActive && idx === activeIdx
          const bodyIsContainer = p.a && (p.a.type === 'column' || p.a.type === 'container' || p.a.type === 'section' || p.a.type === 'row')
          const innerCount = bodyIsContainer ? (p.a?.children?.length || 0) : 0
          return (
            <div
              key={p.q.id}
              className={cn('rounded-lg border bg-card p-2.5 space-y-2 transition-all',
                isActive ? 'ring-2 ring-primary/60 border-primary/40' : 'hover:border-primary/20')}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 min-w-0">
                  <span className={cn('text-[10px] font-semibold uppercase tracking-wide tabular-nums', isActive ? 'text-primary' : 'text-muted-foreground')}>
                    #{idx + 1}{isActive && ' · live'}
                  </span>
                  {bodyIsContainer && (
                    <span className="text-[9px] rounded-full bg-muted px-1.5 py-0.5 text-muted-foreground tabular-nums">{innerCount} child{innerCount === 1 ? '' : 'ren'}</span>
                  )}
                </div>
                <div className="flex items-center gap-0.5">
                  <Button size="sm" variant="ghost" className="h-6 w-6 p-0" title="Move up" disabled={idx === 0} onClick={() => movePair(idx, -1)}><ArrowUp className="h-3 w-3" /></Button>
                  <Button size="sm" variant="ghost" className="h-6 w-6 p-0" title="Move down" disabled={idx === pairs.length - 1} onClick={() => movePair(idx, 1)}><ArrowDown className="h-3 w-3" /></Button>
                  <Button size="sm" variant="ghost" className="h-6 w-6 p-0" title="Duplicate" onClick={() => {
                    const titleExtra: Partial<WebElement> = t === 'tabs-block'
                      ? { tag: 'span', fontSize: '14px', fontWeight: '600' }
                      : { tag: 'h3', fontSize: '15px', fontWeight: '600' }
                    onAddChild(el.id, newChild(labels.titleType, p.q.content || `New ${labels.titleLabel.toLowerCase()}`, titleExtra))
                    if (p.a) {
                      const cloned: WebElement = JSON.parse(JSON.stringify(p.a))
                      const reId = (n: WebElement): WebElement => ({ ...n, id: `w${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, children: n.children?.map(reId) })
                      onAddChild(el.id, reId(cloned))
                    } else {
                      onAddChild(el.id, newChild('column', '', { columns: 12, gap: '12px', minHeight: '60px', children: [newChild('paragraph', 'Content…', { fontSize: '14px' })] }))
                    }
                  }}><Copy className="h-3 w-3" /></Button>
                  <Button size="sm" variant="ghost" className="h-6 w-6 p-0 text-destructive hover:text-destructive" title="Delete" onClick={() => {
                    if (p.a) onRemoveChild(el.id, p.a.id)
                    onRemoveChild(el.id, p.q.id)
                    if (supportsActive && idx === activeIdx) onUpdate(el.id, { activeIndex: 0 } as any)
                  }}><Trash2 className="h-3 w-3" /></Button>
                </div>
              </div>
              <div className="space-y-1">
                <Label className="text-[10px] text-muted-foreground">{labels.titleLabel}</Label>
                <Input
                  value={p.q.content || ''}
                  onChange={(e) => onUpdate(p.q.id, { content: e.target.value })}
                  onFocus={() => {
                    onSelectChild(p.q.id)
                    if (supportsActive) onUpdate(el.id, { activeIndex: idx } as any)
                  }}
                  className="h-8 text-xs"
                />
              </div>
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <Label className="text-[10px] text-muted-foreground">{labels.bodyLabel}</Label>
                  <Button
                    size="sm"
                    variant={isActive ? 'default' : 'outline'}
                    className="h-6 px-2 text-[10px]"
                    onClick={() => editBodyInCanvas(p, idx)}
                  >
                    <Pencil className="h-2.5 w-2.5 mr-1" />
                    {bodyIsContainer ? 'Open in canvas' : 'Convert to drop zone'}
                  </Button>
                </div>
                <Textarea
                  value={bodyText(p.a)}
                  onChange={(e) => setBodyText(p.a, e.target.value, idx)}
                  onFocus={() => {
                    if (p.a) onSelectChild(p.a.id)
                    if (supportsActive) onUpdate(el.id, { activeIndex: idx } as any)
                  }}
                  placeholder="Quick text content…"
                  className="text-xs min-h-[50px]"
                />
                <p className="text-[9px] text-muted-foreground">
                  {bodyIsContainer
                    ? 'Use "Open in canvas" then drag any component into this section.'
                    : 'Click "Convert to drop zone" to drag any component into this section.'}
                </p>
              </div>
            </div>
          )
        })}
        <Button
          size="sm"
          variant="outline"
          className="w-full h-8 text-[11px]"
          onClick={() => {
            const titleExtra: Partial<WebElement> = t === 'tabs-block'
              ? { tag: 'span', fontSize: '14px', fontWeight: '600' }
              : { tag: 'h3', fontSize: '15px', fontWeight: '600' }
            onAddChild(el.id, newChild(labels.titleType, `New ${labels.titleLabel.toLowerCase()}`, titleExtra))
            const body = newChild('column', '', { columns: 12, gap: '12px', minHeight: '60px', children: [newChild('paragraph', 'New content here.', { fontSize: '14px', textColor: '#6b7280' })] })
            onAddChild(el.id, body)
          }}
        >
          <Plus className="h-3 w-3 mr-1" /> {labels.addLabel}
        </Button>
      </div>
    )
  }

  /* ── ATOMIC LIST COMPOSITES — carousel, breadcrumb, trust-badges, product-grid ── */
  if (ATOMIC_LIST_BASED.has(t)) {
    const itemNoun = t === 'carousel' ? 'slide'
      : t === 'breadcrumb' ? 'crumb'
      : t === 'trust-badges' ? 'badge'
      : t === 'product-grid' ? 'product'
      : t === 'category-grid' ? 'category'
      : t === 'featured-products' ? 'product'
      : 'item'
    const supportsActive = t === 'carousel'
    const activeIdx = el.activeIndex ?? 0
    return (
      <div className="space-y-2">
        {children.length === 0 && <p className="text-[11px] text-muted-foreground">No {itemNoun}s yet.</p>}
        {children.map((c, idx) => {
          const isActive = supportsActive && idx === activeIdx
          const innerCount = c.children?.length || 0
          return (
            <div
              key={c.id}
              className={cn('rounded-lg border bg-card p-2.5 space-y-1.5 transition-all',
                isActive ? 'ring-2 ring-primary/60 border-primary/40' : 'hover:border-primary/20')}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 min-w-0">
                  <span className={cn('text-[10px] font-semibold uppercase tracking-wide tabular-nums', isActive ? 'text-primary' : 'text-muted-foreground')}>
                    {itemNoun} #{idx + 1}{isActive && ' · live'}
                  </span>
                  <span className="text-[9px] capitalize text-muted-foreground">{c.type.replace('-', ' ')}</span>
                  {innerCount > 0 && (
                    <span className="text-[9px] rounded-full bg-muted px-1.5 py-0.5 text-muted-foreground tabular-nums">{innerCount}</span>
                  )}
                </div>
                <div className="flex items-center gap-0.5">
                  <Button size="sm" variant="ghost" className="h-6 w-6 p-0" title="Move up" disabled={idx === 0} onClick={() => onReorderChildren(el.id, idx, idx - 1)}><ArrowUp className="h-3 w-3" /></Button>
                  <Button size="sm" variant="ghost" className="h-6 w-6 p-0" title="Move down" disabled={idx === children.length - 1} onClick={() => onReorderChildren(el.id, idx, idx + 1)}><ArrowDown className="h-3 w-3" /></Button>
                  <Button size="sm" variant="ghost" className="h-6 w-6 p-0" title="Duplicate" onClick={() => {
                    const reId = (n: WebElement): WebElement => ({ ...n, id: `w${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, children: n.children?.map(reId) })
                    onAddChild(el.id, reId(c))
                  }}><Copy className="h-3 w-3" /></Button>
                  <Button size="sm" variant="ghost" className="h-6 w-6 p-0 text-destructive hover:text-destructive" title="Delete" onClick={() => {
                    onRemoveChild(el.id, c.id)
                    if (supportsActive && idx === activeIdx) onUpdate(el.id, { activeIndex: 0 } as any)
                  }}><Trash2 className="h-3 w-3" /></Button>
                </div>
              </div>
              {c.type === 'image' && (
                <div className="space-y-1">
                  <Label className="text-[10px] text-muted-foreground">Image URL</Label>
                  <Input value={c.src || ''} onChange={(e) => onUpdate(c.id, { src: e.target.value })} className="h-7 text-[11px]" placeholder="https://..." />
                </div>
              )}
              {(c.type === 'link' || c.type === 'paragraph') && (
                <>
                  <div className="space-y-1">
                    <Label className="text-[10px] text-muted-foreground">Text</Label>
                    <Input value={c.content || ''} onChange={(e) => onUpdate(c.id, { content: e.target.value })} className="h-7 text-[11px]" />
                  </div>
                  {c.type === 'link' && (
                    <div className="space-y-1">
                      <Label className="text-[10px] text-muted-foreground">Link</Label>
                      <Input value={c.href || ''} onChange={(e) => onUpdate(c.id, { href: e.target.value })} className="h-7 text-[11px]" placeholder="/path or https://..." />
                    </div>
                  )}
                </>
              )}
              <Button
                size="sm"
                variant={isActive ? 'default' : 'outline'}
                className="w-full h-7 text-[10px]"
                onClick={() => {
                  if (supportsActive) onUpdate(el.id, { activeIndex: idx } as any)
                  onSelectChild(c.id)
                }}
              >
                <Pencil className="h-2.5 w-2.5 mr-1" />
                Open {itemNoun} in canvas
              </Button>
            </div>
          )
        })}
        <Button
          size="sm"
          variant="outline"
          className="w-full h-8 text-[11px]"
          onClick={() => {
            if (t === 'carousel') {
              const slide = newChild('column', '', { columns: 4, height: '220px', minHeight: '220px', borderRadius: '12px', backgroundColor: '#f3f4f6', gap: '12px', children: [newChild('paragraph', 'Drop content into this slide…', { fontSize: '14px', textColor: '#9ca3af', textAlign: 'center' })] })
              onAddChild(el.id, slide)
            } else if (t === 'breadcrumb') onAddChild(el.id, newChild('link', 'New', { columns: 2, fontSize: '13px', href: '#' }))
            else if (children.length > 0) {
              const last = children[children.length - 1]
              const reId = (n: WebElement): WebElement => ({ ...n, id: `w${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, children: n.children?.map(reId) })
              onAddChild(el.id, reId(last))
            }
          }}
        >
          <Plus className="h-3 w-3 mr-1" /> Add {itemNoun}
        </Button>
      </div>
    )
  }

  /* ── ATOMIC CONTENT-DRIVEN — countdown, rating, progress, etc. ── */
  if (CONTENT_DRIVEN_ATOMIC.has(t)) {
    if (t === 'rating') {
      const v = parseFloat(el.content || '0') || 0
      return (
        <div className="space-y-3">
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <Label className="text-[10px] text-muted-foreground uppercase tracking-wide">Stars (0-5)</Label>
              <span className="text-[11px] font-semibold tabular-nums">{v.toFixed(1)}</span>
            </div>
            <Slider value={[v * 10]} min={0} max={50} step={5} onValueChange={(arr) => onUpdate(el.id, { content: ((arr[0] || 0) / 10).toString() })} />
          </div>
        </div>
      )
    }
    if (t === 'progress') {
      const v = parseFloat(el.content || '0') || 0
      return (
        <div className="space-y-3">
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <Label className="text-[10px] text-muted-foreground uppercase tracking-wide">Percentage</Label>
              <span className="text-[11px] font-semibold tabular-nums">{Math.round(v)}%</span>
            </div>
            <Slider value={[v]} min={0} max={100} step={1} onValueChange={(arr) => onUpdate(el.id, { content: (arr[0] || 0).toString() })} />
          </div>
          <div className="space-y-1">
            <Label className="text-[10px] text-muted-foreground">Bar height</Label>
            <Input value={el.height || '8px'} onChange={(e) => onUpdate(el.id, { height: e.target.value })} className="h-7 text-[11px]" placeholder="8px" />
          </div>
        </div>
      )
    }
    if (t === 'countdown') {
      const hours = parseInt(el.content || '24', 10) || 24
      return (
        <div className="space-y-3">
          <div className="space-y-1">
            <Label className="text-[10px] text-muted-foreground uppercase tracking-wide">Hours remaining</Label>
            <Input type="number" value={hours} onChange={(e) => onUpdate(el.id, { content: e.target.value })} className="h-8 text-xs" min={0} />
          </div>
        </div>
      )
    }
    if (t === 'stat-counter' || t === 'badge' || t === 'kbd') {
      return (
        <div className="space-y-1">
          <Label className="text-[10px] text-muted-foreground uppercase tracking-wide">Text</Label>
          <Input value={el.content || ''} onChange={(e) => onUpdate(el.id, { content: e.target.value })} className="h-8 text-xs" />
        </div>
      )
    }
    if (t === 'marquee') {
      return (
        <div className="space-y-1">
          <Label className="text-[10px] text-muted-foreground uppercase tracking-wide">Marquee text</Label>
          <Textarea value={el.content || ''} onChange={(e) => onUpdate(el.id, { content: e.target.value })} className="text-xs min-h-[60px]" />
          <p className="text-[9px] text-muted-foreground">Use multiple spaces to separate items. Repeats automatically.</p>
        </div>
      )
    }
    if (t === 'social-bar') {
      const ALL_NETWORKS = ['twitter', 'facebook', 'instagram', 'linkedin', 'github', 'youtube', 'mail']
      const active = (el.content || '').trim().split(/\s+/).filter(Boolean)
      const toggle = (n: string) => {
        const next = active.includes(n) ? active.filter((x) => x !== n) : [...active, n]
        onUpdate(el.id, { content: next.join(' ') })
      }
      return (
        <div className="space-y-2">
          <Label className="text-[10px] text-muted-foreground uppercase tracking-wide">Networks</Label>
          <div className="grid grid-cols-2 gap-1.5">
            {ALL_NETWORKS.map((n) => (
              <label key={n} className="flex items-center gap-2 rounded-md border px-2 py-1.5 text-[11px] cursor-pointer hover:bg-muted/40 capitalize">
                <input type="checkbox" checked={active.includes(n)} onChange={() => toggle(n)} className="h-3 w-3" />
                {n}
              </label>
            ))}
          </div>
        </div>
      )
    }
  }

  /* ── COMPOSITES that aren't pair-based but can be edited via select-child ── */
  if (HAS_CHILDREN(t) && children.length > 0) {
    return (
      <div className="space-y-1.5">
        <p className="text-[11px] text-muted-foreground mb-2">This component contains {children.length} editable element{children.length === 1 ? '' : 's'}. Click any to edit.</p>
        {children.map((c, idx) => (
          <button
            key={c.id}
            type="button"
            onClick={() => onSelectChild(c.id)}
            className="w-full text-left rounded-md border bg-muted/20 px-2.5 py-1.5 text-[11px] hover:bg-muted/40 hover:border-primary/30 transition-colors flex items-center justify-between"
          >
            <span className="flex items-center gap-2 min-w-0">
              <span className="text-muted-foreground tabular-nums">#{idx + 1}</span>
              <span className="capitalize text-muted-foreground">{c.type.replace('-', ' ')}</span>
              <span className="truncate text-foreground">{c.content || c.alt || c.href || ''}</span>
            </span>
            <Pencil className="h-3 w-3 text-muted-foreground shrink-0" />
          </button>
        ))}
      </div>
    )
  }

  return null
}

function shouldShowComponentEditor(el: WebElement): boolean {
  return PAIR_BASED.has(el.type)
    || ATOMIC_LIST_BASED.has(el.type)
    || CONTENT_DRIVEN_ATOMIC.has(el.type)
    || (HAS_CHILDREN(el.type) && (el.children || []).length > 0)
}

function RightPanel({ el, parentEl, onUpdate, onDeselect, onSelectChild, onAddChild, onRemoveChild, onReorderChildren, settings, onSettingsChange, theme, onThemeChange, onSwitchPage, onAddPage, onDeletePage, onRenamePage, onDuplicatePage, onShowCodeExport, siteId }: {
  el: WebElement | null
  parentEl: WebElement | null
  onUpdate: (id: string, patch: Partial<WebElement>) => void
  onDeselect: () => void
  onSelectChild: (id: string) => void
  onAddChild: (parentId: string, child: WebElement) => void
  onRemoveChild: (parentId: string, childId: string) => void
  onReorderChildren: (parentId: string, oldIdx: number, newIdx: number) => void
  settings: SiteSettings
  onSettingsChange: (patch: Partial<SiteSettings>) => void
  theme: SiteTheme
  onThemeChange: (patch: Partial<SiteTheme>) => void
  onSwitchPage: (pageId: string) => void
  onAddPage: (name: string, slug: string) => string
  onDeletePage: (pageId: string) => void
  onRenamePage: (pageId: string, patch: Partial<{ name: string; slug: string; title: string; description: string; ogImage: string; hidden: boolean; password: string }>) => void
  onDuplicatePage: (pageId: string) => void
  onShowCodeExport: () => void
  siteId?: string | null
}) {
  if (el) {
    const isLayout = IS_LAYOUT(el.type)

    return (
      <div className="flex flex-col h-full overflow-hidden">
        {/* Fixed header */}
        <div className="flex items-center justify-between px-3 py-2.5 border-b bg-muted/30 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            {(() => { const Icon = TYPE_ICON_MAP[el.type] || Layers; return <div className="h-6 w-6 rounded-md bg-primary/10 flex items-center justify-center shrink-0"><Icon className="h-3.5 w-3.5 text-primary" /></div> })()}
            <div className="min-w-0">
              <span className="text-[13px] font-semibold capitalize truncate block">{el.type.replace('-', ' ')}</span>
              <p className="text-[10px] text-muted-foreground truncate">{el.id}</p>
            </div>
          </div>
          <button onClick={onDeselect} className="h-6 w-6 rounded-md flex items-center justify-center hover:bg-muted transition-colors shrink-0"><X className="h-3.5 w-3.5" /></button>
        </div>

        {/* Scrollable content area — takes remaining height */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden min-h-0">
          <Accordion type="multiple" defaultValue={['content', 'component', 'style', 'layout', 'border', 'advanced']}>

            {/* ── Content ── */}
            {!isLayout && (
              <AccordionItem value="content" className="border-b px-3">
                <AccordionTrigger className="py-2.5 text-[13px] font-semibold hover:no-underline">Content</AccordionTrigger>
                <AccordionContent className="pb-4 space-y-3">
                  {el.type === 'heading' && (
                    <div className="space-y-1.5">
                      <Label className="text-[11px] font-medium text-muted-foreground uppercase tracking-wide">Tag</Label>
                      <div className="flex gap-0.5">
                        {['h1', 'h2', 'h3', 'h4', 'h5', 'h6'].map((t) => (
                          <Button key={t} variant={(el.tag || 'h2') === t ? 'default' : 'ghost'} size="sm" className="flex-1 text-[10px] h-7 font-bold" onClick={() => onUpdate(el.id, { tag: t })}>{t.toUpperCase()}</Button>
                        ))}
                      </div>
                    </div>
                  )}

                  {['heading', 'paragraph', 'link', 'button', 'quote'].includes(el.type) && (
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <Label className="text-[11px] font-medium text-muted-foreground uppercase tracking-wide">{el.type === 'paragraph' || el.type === 'quote' ? 'Text' : 'Label'}</Label>
                        <AiAssistButton el={el} onApply={(text) => onUpdate(el.id, { content: text })} />
                      </div>
                      {el.type === 'paragraph' || el.type === 'quote' || el.type === 'heading' ? (
                        <Textarea value={el.content || ''} onChange={(e) => onUpdate(el.id, { content: e.target.value })} className="text-xs min-h-[80px] font-mono" spellCheck />
                      ) : (
                        <Input value={el.content || ''} onChange={(e) => onUpdate(el.id, { content: e.target.value })} className="h-8 text-xs" spellCheck />
                      )}
                    </div>
                  )}

                  {el.type === 'list' && (
                    <div className="space-y-1.5">
                      <Label className="text-[11px] font-medium text-muted-foreground uppercase tracking-wide">Items (one per line)</Label>
                      <Textarea value={el.content || ''} onChange={(e) => onUpdate(el.id, { content: e.target.value })} className="text-xs min-h-[100px] font-mono" />
                    </div>
                  )}

                  {(el.type === 'image' || el.type === 'video' || el.type === 'map') && (
                    <div className="space-y-1.5">
                      <Label className="text-[11px] font-medium text-muted-foreground uppercase tracking-wide">{el.type === 'image' ? 'Image source' : 'Embed URL'}</Label>
                      {el.type === 'image' ? (
                        <ImageSourceField
                          value={el.src || ''}
                          siteId={siteId}
                          onChange={(v) => onUpdate(el.id, { src: v })}
                        />
                      ) : (
                        <Input value={el.src || ''} onChange={(e) => onUpdate(el.id, { src: e.target.value })} className="h-8 text-xs" placeholder="https://..." />
                      )}
                    </div>
                  )}

                  {el.type === 'image' && (
                    <>
                      <div className="space-y-1.5">
                        <Label className="text-[11px] font-medium text-muted-foreground uppercase tracking-wide">Alt text</Label>
                        <Input value={el.alt || ''} onChange={(e) => onUpdate(el.id, { alt: e.target.value })} className="h-8 text-xs" />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-[11px] font-medium text-muted-foreground uppercase tracking-wide">Crop fit</Label>
                        <div className="grid grid-cols-4 gap-1">
                          {(['cover', 'contain', 'fill', 'none'] as const).map((f) => (
                            <Button key={f} variant={(el.objectFit || 'cover') === f ? 'default' : 'outline'} size="sm"
                              className="h-7 text-[9px] capitalize" onClick={() => onUpdate(el.id, { objectFit: f })}>
                              {f}
                            </Button>
                          ))}
                        </div>
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-[11px] font-medium text-muted-foreground uppercase tracking-wide">Crop focus</Label>
                        <div className="grid grid-cols-3 gap-1">
                          {[
                            ['top left', 'top left'], ['top', 'top'], ['top right', 'top right'],
                            ['left', 'left'], ['center', 'center'], ['right', 'right'],
                            ['bottom left', 'bottom left'], ['bottom', 'bottom'], ['bottom right', 'bottom right'],
                          ].map(([label, val]) => (
                            <Button key={val} variant={(el.objectPosition || 'center') === val ? 'default' : 'outline'} size="sm"
                              className="h-7 text-[9px] capitalize" onClick={() => onUpdate(el.id, { objectPosition: val })}>
                              {label}
                            </Button>
                          ))}
                        </div>
                      </div>
                    </>
                  )}

                  {(el.type === 'link' || el.type === 'button') && (
                    <>
                      <div className="space-y-1.5">
                        <Label className="text-[11px] font-medium text-muted-foreground uppercase tracking-wide">Link to</Label>
                        <Select
                          value={(() => {
                            const href = el.href || ''
                            if (!href || href === '#') return '__custom__'
                            // Match a page slug
                            const match = settings.pages.find((p) => href === p.slug || href === `/${p.slug.replace(/^\/+/, '')}`)
                            if (match) return `__page__${match.id}`
                            if (href.startsWith('mailto:')) return '__email__'
                            if (href.startsWith('tel:')) return '__phone__'
                            if (href.startsWith('#')) return '__anchor__'
                            return '__custom__'
                          })()}
                          onValueChange={(v) => {
                            if (v === '__custom__') onUpdate(el.id, { href: el.href || '' })
                            else if (v === '__email__') onUpdate(el.id, { href: 'mailto:' })
                            else if (v === '__phone__') onUpdate(el.id, { href: 'tel:' })
                            else if (v === '__anchor__') onUpdate(el.id, { href: '#section-id' })
                            else if (v.startsWith('__page__')) {
                              const id = v.slice('__page__'.length)
                              const p = settings.pages.find((p) => p.id === id)
                              if (p) onUpdate(el.id, { href: p.slug })
                            }
                          }}>
                          <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="__custom__">External URL</SelectItem>
                            <SelectItem value="__anchor__"># Page anchor</SelectItem>
                            <SelectItem value="__email__">Email address</SelectItem>
                            <SelectItem value="__phone__">Phone number</SelectItem>
                            {settings.pages.length > 0 && (
                              <>
                                <SelectItem value="__custom__" disabled>── Pages on this site ──</SelectItem>
                                {settings.pages.map((p) => (
                                  <SelectItem key={p.id} value={`__page__${p.id}`}>{p.name} ({p.slug})</SelectItem>
                                ))}
                              </>
                            )}
                          </SelectContent>
                        </Select>
                        <Input value={el.href || ''} onChange={(e) => onUpdate(el.id, { href: e.target.value })} className="h-8 text-xs font-mono" placeholder="https://..., /about, mailto:, tel:" />
                      </div>
                      <div className="flex items-center justify-between"><Label className="text-xs">New tab</Label><Switch checked={el.target === '_blank'} onCheckedChange={(c) => onUpdate(el.id, { target: c ? '_blank' : '_self' })} /></div>
                    </>
                  )}

                  {el.type === 'button' && (
                    <>
                      <div className="space-y-1.5">
                        <Label className="text-[11px] font-medium text-muted-foreground uppercase tracking-wide">Style</Label>
                        <div className="grid grid-cols-5 gap-1">
                          {(['primary', 'secondary', 'outline', 'ghost', 'destructive'] as const).map((v) => (
                            <button key={v} onClick={() => onUpdate(el.id, { buttonVariant: v })}
                              className={cn('h-7 rounded-md text-[9px] font-medium transition-all border capitalize',
                                el.buttonVariant === v ? 'bg-primary text-primary-foreground border-primary' : 'bg-background border-border hover:bg-muted')}>
                              {v.slice(0, 5)}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-[11px] font-medium text-muted-foreground uppercase tracking-wide">Size</Label>
                        <div className="flex gap-1">
                          {(['sm', 'md', 'lg'] as const).map((s) => (
                            <Button key={s} variant={el.buttonSize === s ? 'default' : 'outline'} size="sm" className="flex-1 text-[10px] h-7 uppercase font-semibold" onClick={() => onUpdate(el.id, { buttonSize: s })}>{s}</Button>
                          ))}
                        </div>
                      </div>
                    </>
                  )}

                  {el.type === 'icon' && (
                    <div className="space-y-1.5">
                      <Label className="text-[11px] font-medium text-muted-foreground uppercase tracking-wide">Icon</Label>
                      <div className="grid grid-cols-6 gap-1">
                        {Object.entries(ICON_MAP).map(([key, Icon]) => (
                          <button key={key} onClick={() => onUpdate(el.id, { content: key })}
                            className={cn('h-8 w-full rounded-md flex items-center justify-center transition-all border',
                              el.content === key ? 'bg-primary/10 border-primary text-primary' : 'bg-background border-border hover:bg-muted text-muted-foreground')}>
                            <Icon className="h-4 w-4" />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {el.type === 'html' && (
                    <div className="space-y-1.5">
                      <Label className="text-[11px] font-medium text-muted-foreground uppercase tracking-wide">HTML</Label>
                      <Textarea value={el.content || ''} onChange={(e) => onUpdate(el.id, { content: e.target.value })} className="text-[11px] font-mono min-h-[120px] bg-muted/30" />
                    </div>
                  )}
                </AccordionContent>
              </AccordionItem>
            )}

            {/* ── Typography ── */}
            {!isLayout && ['heading', 'paragraph', 'link', 'quote', 'list'].includes(el.type) && (
              <AccordionItem value="typography" className="border-b px-3">
                <AccordionTrigger className="py-2.5 text-[13px] font-semibold hover:no-underline">Typography</AccordionTrigger>
                <AccordionContent className="pb-4 space-y-3">
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1"><Label className="text-[10px] text-muted-foreground">Size</Label><Input value={el.fontSize || ''} onChange={(e) => onUpdate(el.id, { fontSize: e.target.value })} className="h-7 text-[11px]" placeholder="16px" /></div>
                    <div className="space-y-1"><Label className="text-[10px] text-muted-foreground">Weight</Label>
                      <Select value={el.fontWeight || 'normal'} onValueChange={(v) => onUpdate(el.id, { fontWeight: v })}>
                        <SelectTrigger className="h-7 text-[11px]"><SelectValue /></SelectTrigger>
                        <SelectContent>{['normal', 'medium', 'semibold', 'bold', '900'].map((w) => <SelectItem key={w} value={w}>{w}</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1"><Label className="text-[10px] text-muted-foreground">Line height</Label><Input value={el.lineHeight || ''} onChange={(e) => onUpdate(el.id, { lineHeight: e.target.value })} className="h-7 text-[11px]" placeholder="1.5" /></div>
                    <div className="space-y-1"><Label className="text-[10px] text-muted-foreground">Spacing</Label><Input value={el.letterSpacing || ''} onChange={(e) => onUpdate(el.id, { letterSpacing: e.target.value })} className="h-7 text-[11px]" placeholder="-0.02em" /></div>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-[10px] text-muted-foreground">Text align</Label>
                    <div className="flex gap-0.5 bg-muted/50 rounded-lg p-0.5">
                      {([['left', AlignLeft], ['center', AlignCenter], ['right', AlignRight]] as const).map(([a, Icon]) => (
                        <button key={a} onClick={() => onUpdate(el.id, { textAlign: a as any })}
                          className={cn('flex-1 flex items-center justify-center h-7 rounded-md transition-all',
                            el.textAlign === a ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground')}>
                          <Icon className="h-3.5 w-3.5" />
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-[10px] text-muted-foreground">Transform</Label>
                    <div className="flex gap-0.5 bg-muted/50 rounded-lg p-0.5">
                      {(['none', 'uppercase', 'capitalize', 'lowercase'] as const).map((tr) => (
                        <button key={tr} onClick={() => onUpdate(el.id, { textTransform: tr })}
                          className={cn('flex-1 h-7 rounded-md text-[9px] font-medium transition-all',
                            el.textTransform === tr ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground')}>
                          {tr === 'none' ? 'Aa' : tr === 'uppercase' ? 'AA' : tr === 'capitalize' ? 'Ab' : 'aa'}
                        </button>
                      ))}
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>
            )}

            {/* ── Component-specific items / properties ── */}
            {shouldShowComponentEditor(el) && (
              <AccordionItem value="component" className="border-b px-3">
                <AccordionTrigger className="py-2.5 text-[13px] font-semibold hover:no-underline">
                  {PAIR_BASED.has(el.type) ? 'Items' : ATOMIC_LIST_BASED.has(el.type) ? 'Items' : CONTENT_DRIVEN_ATOMIC.has(el.type) ? 'Component' : 'Inner elements'}
                </AccordionTrigger>
                <AccordionContent className="pb-4">
                  <ComponentEditor
                    el={el}
                    onUpdate={onUpdate}
                    onAddChild={onAddChild}
                    onRemoveChild={onRemoveChild}
                    onReorderChildren={onReorderChildren}
                    onSelectChild={onSelectChild}
                  />
                </AccordionContent>
              </AccordionItem>
            )}

            {/* ── Style ── */}
            <AccordionItem value="style" className="border-b px-3">
              <AccordionTrigger className="py-2.5 text-[13px] font-semibold hover:no-underline">Design</AccordionTrigger>
              <AccordionContent className="pb-4 space-y-3">
                <div className="space-y-1">
                  <Label className="text-[10px] text-muted-foreground">Background</Label>
                  <div className="flex gap-1.5">
                    <Input value={el.backgroundColor || ''} onChange={(e) => onUpdate(el.id, { backgroundColor: e.target.value })} className="h-7 text-[11px] flex-1 font-mono" placeholder="transparent" />
                    <input type="color" value={el.backgroundColor || '#ffffff'} onChange={(e) => onUpdate(el.id, { backgroundColor: e.target.value })} className="h-7 w-7 cursor-pointer rounded-md border p-0.5" />
                  </div>
                </div>
                {(IS_LAYOUT(el.type) || IS_COMPOSITE(el.type)) && (
                  <div className="space-y-1">
                    <Label className="text-[10px] text-muted-foreground">Gradient</Label>
                    <Input value={el.backgroundGradient || ''} onChange={(e) => onUpdate(el.id, { backgroundGradient: e.target.value })} className="h-7 text-[11px] font-mono" placeholder="linear-gradient(135deg, #3b82f6, #8b5cf6)" />
                    <div className="flex gap-1 mt-1">
                      {[
                        { label: 'Blue', val: 'linear-gradient(135deg, #3b82f6, #2563eb)' },
                        { label: 'Purple', val: 'linear-gradient(135deg, #8b5cf6, #6d28d9)' },
                        { label: 'Sunset', val: 'linear-gradient(135deg, #f97316, #ef4444)' },
                        { label: 'Ocean', val: 'linear-gradient(135deg, #06b6d4, #3b82f6)' },
                      ].map(({ label, val }) => (
                        <button key={label} onClick={() => onUpdate(el.id, { backgroundGradient: val })}
                          className="flex-1 h-5 rounded-md border hover:scale-105 transition-transform" style={{ backgroundImage: val }} title={label} />
                      ))}
                      {el.backgroundGradient && <button onClick={() => onUpdate(el.id, { backgroundGradient: '' })} className="h-5 w-5 rounded-md border flex items-center justify-center hover:bg-muted"><X className="h-3 w-3" /></button>}
                    </div>
                  </div>
                )}
                <div className="space-y-1">
                  <Label className="text-[10px] text-muted-foreground">Text color</Label>
                  <div className="flex gap-1.5">
                    <Input value={el.textColor || ''} onChange={(e) => onUpdate(el.id, { textColor: e.target.value })} className="h-7 text-[11px] flex-1 font-mono" placeholder="inherit" />
                    <input type="color" value={el.textColor || '#000000'} onChange={(e) => onUpdate(el.id, { textColor: e.target.value })} className="h-7 w-7 cursor-pointer rounded-md border p-0.5" />
                  </div>
                </div>
                <div className="space-y-1">
                  <Label className="text-[10px] text-muted-foreground">Opacity ({Math.round((el.opacity ?? 1) * 100)}%)</Label>
                  <Slider value={[(el.opacity ?? 1) * 100]} min={10} max={100} step={5} onValueChange={([v]) => onUpdate(el.id, { opacity: v / 100 })} />
                </div>
                <Separator />
                <BoxSpacingEditor label="Padding"
                  top={el.paddingTop || ''} right={el.paddingRight || ''} bottom={el.paddingBottom || ''} left={el.paddingLeft || ''} shorthand={el.padding || ''}
                  onChangeTop={(v) => onUpdate(el.id, { paddingTop: v })} onChangeRight={(v) => onUpdate(el.id, { paddingRight: v })}
                  onChangeBottom={(v) => onUpdate(el.id, { paddingBottom: v })} onChangeLeft={(v) => onUpdate(el.id, { paddingLeft: v })}
                  onChangeShorthand={(v) => onUpdate(el.id, { padding: v })} />
                <BoxSpacingEditor label="Margin"
                  top={el.marginTop || ''} right={el.marginRight || ''} bottom={el.marginBottom || ''} left={el.marginLeft || ''}  shorthand={el.margin || ''}
                  onChangeTop={(v) => onUpdate(el.id, { marginTop: v })} onChangeRight={(v) => onUpdate(el.id, { marginRight: v })}
                  onChangeBottom={(v) => onUpdate(el.id, { marginBottom: v })} onChangeLeft={(v) => onUpdate(el.id, { marginLeft: v })}
                  onChangeShorthand={(v) => onUpdate(el.id, { margin: v })} />
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1"><Label className="text-[10px] text-muted-foreground">Radius</Label><Input value={el.borderRadius || ''} onChange={(e) => onUpdate(el.id, { borderRadius: e.target.value })} className="h-7 text-[11px]" placeholder="8px" /></div>
                  <div className="space-y-1"><Label className="text-[10px] text-muted-foreground">Height</Label><Input value={el.height || ''} onChange={(e) => onUpdate(el.id, { height: e.target.value })} className="h-7 text-[11px]" placeholder="auto" /></div>
                </div>
                {el.type === 'image' && (
                  <div className="space-y-1">
                    <Label className="text-[10px] text-muted-foreground">Object fit</Label>
                    <div className="flex gap-0.5 bg-muted/50 rounded-lg p-0.5">
                      {(['cover', 'contain', 'fill', 'none'] as const).map((f) => (
                        <button key={f} onClick={() => onUpdate(el.id, { objectFit: f })}
                          className={cn('flex-1 h-7 rounded-md text-[10px] font-medium transition-all',
                            (el.objectFit || 'cover') === f ? 'bg-background shadow-sm' : 'text-muted-foreground hover:text-foreground')}>{f}</button>
                      ))}
                    </div>
                  </div>
                )}
              </AccordionContent>
            </AccordionItem>

            {/* ── Border & Shadow ── */}
            <AccordionItem value="border" className="border-b px-3">
              <AccordionTrigger className="py-2.5 text-[13px] font-semibold hover:no-underline">Border & Shadow</AccordionTrigger>
              <AccordionContent className="pb-4 space-y-3">
                <div className="grid grid-cols-3 gap-2">
                  <div className="space-y-1"><Label className="text-[10px] text-muted-foreground">Width</Label><Input value={el.borderWidth || ''} onChange={(e) => onUpdate(el.id, { borderWidth: e.target.value })} className="h-7 text-[11px]" placeholder="0" /></div>
                  <div className="space-y-1"><Label className="text-[10px] text-muted-foreground">Style</Label>
                    <Select value={el.borderStyle || 'solid'} onValueChange={(v) => onUpdate(el.id, { borderStyle: v })}>
                      <SelectTrigger className="h-7 text-[11px]"><SelectValue /></SelectTrigger>
                      <SelectContent>{['solid', 'dashed', 'dotted', 'none'].map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1"><Label className="text-[10px] text-muted-foreground">Color</Label>
                    <div className="flex gap-1"><input type="color" value={el.borderColor || '#e5e7eb'} onChange={(e) => onUpdate(el.id, { borderColor: e.target.value })} className="h-7 w-full cursor-pointer rounded-md border p-0.5" /></div>
                  </div>
                </div>
                <div className="space-y-1">
                  <Label className="text-[10px] text-muted-foreground">Box shadow</Label>
                  <Input value={el.boxShadow || ''} onChange={(e) => onUpdate(el.id, { boxShadow: e.target.value })} className="h-7 text-[11px] font-mono" placeholder="0 4px 6px rgba(0,0,0,.1)" />
                  <div className="flex gap-1 mt-1">
                    {[
                      { label: 'None', val: '' },
                      { label: 'SM', val: '0 1px 2px rgba(0,0,0,0.05)' },
                      { label: 'MD', val: '0 4px 6px rgba(0,0,0,0.07)' },
                      { label: 'LG', val: '0 10px 25px rgba(0,0,0,0.1)' },
                      { label: 'XL', val: '0 20px 50px rgba(0,0,0,0.15)' },
                    ].map(({ label, val }) => (
                      <Button key={label} variant={el.boxShadow === val ? 'default' : 'outline'} size="sm" className="flex-1 text-[9px] h-6" onClick={() => onUpdate(el.id, { boxShadow: val })}>{label}</Button>
                    ))}
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* ── Layout ─��� */}
            <AccordionItem value="layout" className="border-b px-3">
              <AccordionTrigger className="py-2.5 text-[13px] font-semibold hover:no-underline">Layout</AccordionTrigger>
              <AccordionContent className="pb-4 space-y-3">
                <div className="space-y-1">
                  <Label className="text-[10px] text-muted-foreground">Width ({el.columns}/12)</Label>
                  <Slider value={[el.columns]} min={1} max={12} step={1} onValueChange={([v]) => onUpdate(el.id, { columns: v })} />
                  <div className="grid grid-cols-6 gap-0.5 mt-1.5">
                    {[2, 3, 4, 6, 8, 12].map((c) => (
                      <button key={c} onClick={() => onUpdate(el.id, { columns: c })}
                        className={cn('h-6 rounded text-[9px] font-semibold transition-all border',
                          el.columns === c ? 'bg-primary text-primary-foreground border-primary' : 'bg-background border-border hover:bg-muted')}>
                        {c === 12 ? 'Full' : `${c}`}
                      </button>
                    ))}
                  </div>
                </div>
                {(IS_LAYOUT(el.type) || HAS_CHILDREN(el.type)) && (
                  <>
                    <div className="space-y-1"><Label className="text-[10px] text-muted-foreground">Gap</Label><Input value={el.gap || ''} onChange={(e) => onUpdate(el.id, { gap: e.target.value })} className="h-7 text-[11px]" placeholder="24px" /></div>
                    {el.type === 'grid' && (
                      <div className="space-y-1">
                        <Label className="text-[10px] text-muted-foreground">Grid columns</Label>
                        <div className="flex gap-1">{[2, 3, 4, 5, 6].map((n) => <Button key={n} variant={el.gridCols === n ? 'default' : 'outline'} size="sm" className="flex-1 text-[10px] h-7 font-semibold" onClick={() => onUpdate(el.id, { gridCols: n })}>{n}</Button>)}</div>
                      </div>
                    )}
                    {(el.type === 'row' || el.type === 'container') && (
                      <div className="space-y-1"><Label className="text-[10px] text-muted-foreground">Align</Label>
                        <Select value={el.alignItems || 'stretch'} onValueChange={(v) => onUpdate(el.id, { alignItems: v })}>
                          <SelectTrigger className="h-7 text-[11px]"><SelectValue /></SelectTrigger>
                          <SelectContent>{['stretch', 'flex-start', 'center', 'flex-end'].map((a) => <SelectItem key={a} value={a}>{a}</SelectItem>)}</SelectContent>
                        </Select>
                      </div>
                    )}
                    {el.type === 'container' && (
                      <div className="space-y-1"><Label className="text-[10px] text-muted-foreground">Max width</Label><Input value={el.maxWidth || ''} onChange={(e) => onUpdate(el.id, { maxWidth: e.target.value })} className="h-7 text-[11px]" placeholder="1200px" /></div>
                    )}
                  </>
                )}
                {(el.type === 'section') && (
                  <>
                    <Separator />
                    <div className="space-y-1"><Label className="text-[10px] text-muted-foreground">Background image</Label><Input value={el.backgroundImage || ''} onChange={(e) => onUpdate(el.id, { backgroundImage: e.target.value })} className="h-7 text-[11px]" placeholder="https://..." /></div>
                    <div className="flex items-center justify-between"><Label className="text-xs">Overlay</Label><Switch checked={el.overlay || false} onCheckedChange={(c) => onUpdate(el.id, { overlay: c })} /></div>
                    {el.overlay && (
                      <>
                        <div className="space-y-1"><Label className="text-[10px] text-muted-foreground">Overlay color</Label>
                          <div className="flex gap-1.5"><Input value={el.overlayColor || '#000000'} onChange={(e) => onUpdate(el.id, { overlayColor: e.target.value })} className="h-7 text-[11px] flex-1 font-mono" /><input type="color" value={el.overlayColor || '#000000'} onChange={(e) => onUpdate(el.id, { overlayColor: e.target.value })} className="h-7 w-7 cursor-pointer rounded-md border p-0.5" /></div>
                        </div>
                        <div className="space-y-1"><Label className="text-[10px] text-muted-foreground">Opacity ({Math.round((el.overlayOpacity || 0.5) * 100)}%)</Label><Slider value={[(el.overlayOpacity || 0.5) * 100]} min={10} max={90} step={5} onValueChange={([v]) => onUpdate(el.id, { overlayOpacity: v / 100 })} /></div>
                      </>
                    )}
                  </>
                )}
                {el.type === 'navbar' && (
                  <div className="flex items-center justify-between"><Label className="text-xs">Sticky header</Label><Switch checked={el.stickyNav || false} onCheckedChange={(c) => onUpdate(el.id, { stickyNav: c })} /></div>
                )}

                {/* ── Align / distribute helpers ── */}
                {(IS_LAYOUT(el.type) || HAS_CHILDREN(el.type)) && (
                  <div className="space-y-1.5 pt-2 border-t">
                    <Label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide">Align children</Label>
                    <div className="grid grid-cols-3 gap-1">
                      {([
                        { v: 'flex-start', label: 'Start', icon: AlignLeft },
                        { v: 'center', label: 'Center', icon: AlignCenter },
                        { v: 'flex-end', label: 'End', icon: AlignRight },
                      ] as const).map(({ v, label, icon: Ic }) => (
                        <Button key={v} variant={(el.justifyContent || 'flex-start') === v ? 'default' : 'outline'} size="sm" className="h-7 text-[10px] gap-1"
                          onClick={() => onUpdate(el.id, { justifyContent: v })}>
                          <Ic className="h-3 w-3" />{label}
                        </Button>
                      ))}
                    </div>
                    <Label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide">Distribute</Label>
                    <div className="grid grid-cols-2 gap-1">
                      <Button variant={el.justifyContent === 'space-between' ? 'default' : 'outline'} size="sm" className="h-7 text-[10px]"
                        onClick={() => onUpdate(el.id, { justifyContent: 'space-between' })}>
                        Space between
                      </Button>
                      <Button variant={el.justifyContent === 'space-around' ? 'default' : 'outline'} size="sm" className="h-7 text-[10px]"
                        onClick={() => onUpdate(el.id, { justifyContent: 'space-around' })}>
                        Space around
                      </Button>
                    </div>
                    {/* Equalize child columns within a row/grid (sets each to ⌊12 / count⌋) */}
                    {el.children && el.children.length > 1 && (
                      <Button variant="outline" size="sm" className="w-full h-7 text-[10px] gap-1.5"
                        onClick={() => {
                          const n = el.children!.length
                          const cols = Math.max(1, Math.floor(12 / n))
                          el.children!.forEach((c) => onUpdate(c.id, { columns: cols }))
                        }}>
                        <Columns3 className="h-3 w-3" />Equalize columns ({el.children.length} ⇒ {Math.max(1, Math.floor(12 / el.children.length))}/12)
                      </Button>
                    )}
                  </div>
                )}
              </AccordionContent>
            </AccordionItem>

            {/* ── Children ── */}
            {(HAS_CHILDREN(el.type) && el.children && el.children.length > 0) && (
              <AccordionItem value="children" className="border-b px-3">
                <AccordionTrigger className="py-2.5 text-[13px] font-semibold hover:no-underline">
                  Children <Badge variant="secondary" className="ml-1.5 text-[9px] h-4 px-1">{el.children.length}</Badge>
                </AccordionTrigger>
                <AccordionContent className="pb-4 space-y-1">
                  {el.children.map((child, idx) => {
                    const CIcon = TYPE_ICON_MAP[child.type] || Layers
                    return (
                      <div key={child.id} className="group/ci flex items-center gap-1.5 rounded-md border p-1.5 hover:bg-muted/30 transition-all">
                        <CIcon className="h-3 w-3 text-muted-foreground shrink-0" />
                        {/* Inline editable child content */}
                        {['heading', 'paragraph', 'link', 'button', 'quote'].includes(child.type) ? (
                          <input value={child.content || ''} onChange={(e) => onUpdate(child.id, { content: e.target.value })}
                            className="flex-1 h-5 text-[11px] bg-transparent border-0 p-0 outline-none focus:ring-0 min-w-0 truncate" placeholder={child.type} />
                        ) : child.type === 'icon' ? (
                          <Select value={child.content || 'star'} onValueChange={(v) => onUpdate(child.id, { content: v })}>
                            <SelectTrigger className="h-5 text-[10px] border-0 shadow-none p-0 flex-1"><SelectValue /></SelectTrigger>
                            <SelectContent>{Object.keys(ICON_MAP).map((k) => <SelectItem key={k} value={k} className="text-xs">{k}</SelectItem>)}</SelectContent>
                          </Select>
                        ) : child.type === 'image' ? (
                          <input value={child.src || ''} onChange={(e) => onUpdate(child.id, { src: e.target.value })}
                            className="flex-1 h-5 text-[10px] bg-transparent border-0 p-0 outline-none focus:ring-0 min-w-0 truncate font-mono" placeholder="Image URL..." />
                        ) : (
                          <span className="flex-1 text-[11px] text-muted-foreground truncate">{child.type}</span>
                        )}
                        {/* Child actions */}
                        <div className="flex items-center gap-0.5 opacity-0 group-hover/ci:opacity-100 transition-opacity shrink-0">
                          <Tooltip><TooltipTrigger asChild>
                            <button onClick={() => onSelectChild(child.id)} className="h-4 w-4 rounded flex items-center justify-center hover:bg-muted"><Pencil className="h-2.5 w-2.5 text-muted-foreground" /></button>
                          </TooltipTrigger><TooltipContent side="left" className="text-[9px]">Edit properties</TooltipContent></Tooltip>
                          {idx > 0 && <button onClick={() => onReorderChildren(el.id, idx, idx - 1)} className="h-4 w-4 rounded flex items-center justify-center hover:bg-muted"><ArrowUp className="h-2.5 w-2.5 text-muted-foreground" /></button>}
                          {idx < el.children!.length - 1 && <button onClick={() => onReorderChildren(el.id, idx, idx + 1)} className="h-4 w-4 rounded flex items-center justify-center hover:bg-muted"><ArrowDown className="h-2.5 w-2.5 text-muted-foreground" /></button>}
                          <button onClick={() => onRemoveChild(el.id, child.id)} className="h-4 w-4 rounded flex items-center justify-center hover:bg-destructive/10"><Trash2 className="h-2.5 w-2.5 text-muted-foreground" /></button>
                        </div>
                      </div>
                    )
                  })}
                  {/* Add child button */}
                  <div className="pt-1">
                    <Select onValueChange={(type) => {
                      const ft = ALL_ELEMENTS.find((e) => e.type === type)
                      if (ft) {
                        const newChild = createElement(ft)
                        onAddChild(el.id, newChild)
                      }
                    }}>
                      <SelectTrigger className="h-7 text-[11px]"><Plus className="h-3 w-3 mr-1" /><span>Add child element</span></SelectTrigger>
                      <SelectContent>
                        {CONTENT_ELEMENTS.map((ft) => <SelectItem key={ft.type} value={ft.type} className="text-xs">{ft.label}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                </AccordionContent>
              </AccordionItem>
            )}

            {/* ── Back to parent ── */}
            {parentEl && (
              <div className="px-3 py-2 border-b">
                <button onClick={() => onSelectChild(parentEl.id)}
                  className="flex items-center gap-1.5 text-[11px] text-primary hover:underline w-full">
                  <ArrowLeft className="h-3 w-3" />
                  Back to parent ({parentEl.type})
                </button>
              </div>
            )}

            {/* ── Animation ── */}
            <AccordionItem value="animation" className="border-b px-3">
              <AccordionTrigger className="py-2.5 text-[13px] font-semibold hover:no-underline">Animation</AccordionTrigger>
              <AccordionContent className="pb-4 space-y-3">
                <div className="space-y-1">
                  <Label className="text-[10px] text-muted-foreground">Entrance</Label>
                  <div className="grid grid-cols-3 gap-1">
                    {(['none', 'fadeIn', 'slideUp', 'slideLeft', 'scaleIn', 'bounce'] as const).map((a) => (
                      <button key={a} onClick={() => onUpdate(el.id, { animation: a })}
                        className={cn('h-7 rounded-md text-[9px] font-medium transition-all border capitalize',
                          (el.animation || 'none') === a ? 'bg-primary text-primary-foreground border-primary' : 'bg-background border-border hover:bg-muted')}>
                        {a === 'none' ? 'None' : a.replace(/([A-Z])/g, ' $1').trim()}
                      </button>
                    ))}
                  </div>
                </div>
                {/* Timing controls (Wix-style) */}
                {(el.animation && el.animation !== 'none') && (
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <Label className="text-[10px] text-muted-foreground">Duration (ms)</Label>
                      <Input type="number" min={0} step={100} value={el.animationDuration ?? 600}
                        onChange={(e) => onUpdate(el.id, { animationDuration: Number(e.target.value) })}
                        className="h-7 text-[11px] font-mono" />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[10px] text-muted-foreground">Delay (ms)</Label>
                      <Input type="number" min={0} step={100} value={el.animationDelay ?? 0}
                        onChange={(e) => onUpdate(el.id, { animationDelay: Number(e.target.value) })}
                        className="h-7 text-[11px] font-mono" />
                    </div>
                  </div>
                )}
              </AccordionContent>
            </AccordionItem>

            {/* ── Responsive overrides — per-device adjustments ── */}
            <AccordionItem value="responsive" className="border-b px-3">
              <AccordionTrigger className="py-2.5 text-[13px] font-semibold hover:no-underline gap-2">
                <span className="flex-1 text-left">Responsive</span>
                <Badge variant="outline" className="text-[8px] h-4 px-1">Tablet · Mobile</Badge>
              </AccordionTrigger>
              <AccordionContent className="pb-4 space-y-3">
                <p className="text-[10px] text-muted-foreground">Override values for tablet / mobile. Leave blank to inherit from desktop.</p>
                {(['tablet', 'mobile'] as const).map((dv) => {
                  const ov = (el[dv] as any) || {}
                  const setOv = (k: string, v: any) => onUpdate(el.id, { [dv]: { ...ov, [k]: v } } as any)
                  return (
                    <div key={dv} className="rounded-lg border p-2.5 space-y-2 bg-muted/20">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold capitalize">{dv}</span>
                        <Switch checked={!!ov.hidden} onCheckedChange={(c) => setOv('hidden', c)} />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div className="space-y-1">
                          <Label className="text-[10px] text-muted-foreground">Cols (1-12)</Label>
                          <Input type="number" min={1} max={12} value={ov.columns ?? ''} placeholder={String(el.columns || 12)}
                            onChange={(e) => setOv('columns', e.target.value === '' ? undefined : Number(e.target.value))}
                            className="h-7 text-[11px] font-mono" />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-[10px] text-muted-foreground">Font size</Label>
                          <Input value={ov.fontSize || ''} placeholder={el.fontSize || ''}
                            onChange={(e) => setOv('fontSize', e.target.value || undefined)}
                            className="h-7 text-[11px] font-mono" />
                        </div>
                        <div className="space-y-1 col-span-2">
                          <Label className="text-[10px] text-muted-foreground">Padding</Label>
                          <Input value={ov.padding || ''} placeholder={el.padding || ''}
                            onChange={(e) => setOv('padding', e.target.value || undefined)}
                            className="h-7 text-[11px] font-mono" />
                        </div>
                      </div>
                      {Object.keys(ov).length > 0 && (
                        <Button variant="ghost" size="sm" className="w-full h-6 text-[10px] gap-1"
                          onClick={() => onUpdate(el.id, { [dv]: undefined } as any)}>
                          <RotateCcw className="h-3 w-3" />Clear {dv} overrides
                        </Button>
                      )}
                    </div>
                  )
                })}
              </AccordionContent>
            </AccordionItem>

            {/* ── Position — free / absolute positioning ── */}
            <AccordionItem value="position" className="border-b px-3">
              <AccordionTrigger className="py-2.5 text-[13px] font-semibold hover:no-underline">Position</AccordionTrigger>
              <AccordionContent className="pb-4 space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="text-xs">Free positioning</Label>
                  <Switch checked={el.positionAbsolute || false} onCheckedChange={(c) => onUpdate(el.id, { positionAbsolute: c })} />
                </div>
                {el.positionAbsolute && (
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <Label className="text-[10px] text-muted-foreground">Top</Label>
                      <Input value={el.positionTop || ''} onChange={(e) => onUpdate(el.id, { positionTop: e.target.value || undefined })} className="h-7 text-[11px] font-mono" placeholder="0px" />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[10px] text-muted-foreground">Left</Label>
                      <Input value={el.positionLeft || ''} onChange={(e) => onUpdate(el.id, { positionLeft: e.target.value || undefined })} className="h-7 text-[11px] font-mono" placeholder="0px" />
                    </div>
                  </div>
                )}
                {el.positionAbsolute && (
                  <p className="text-[10px] text-muted-foreground">Place this element at any pixel within its parent. Parent must be a section or container.</p>
                )}
              </AccordionContent>
            </AccordionItem>

            {/* ── Advanced ── */}
            <AccordionItem value="advanced" className="border-0 px-3">
              <AccordionTrigger className="py-2.5 text-[13px] font-semibold hover:no-underline">Advanced</AccordionTrigger>
              <AccordionContent className="pb-4 space-y-3">
                <div className="flex items-center justify-between"><Label className="text-xs">Hidden</Label><Switch checked={el.hidden || false} onCheckedChange={(c) => onUpdate(el.id, { hidden: c })} /></div>
                <div className="flex items-center justify-between"><Label className="text-xs">Locked</Label><Switch checked={el.locked || false} onCheckedChange={(c) => onUpdate(el.id, { locked: c })} /></div>
                <div className="space-y-1"><Label className="text-[10px] text-muted-foreground">HTML ID</Label><Input value={el.htmlId || ''} onChange={(e) => onUpdate(el.id, { htmlId: e.target.value })} className="h-7 text-[11px] font-mono" placeholder="my-section" /></div>
                <div className="space-y-1"><Label className="text-[10px] text-muted-foreground">CSS Classes</Label><Input value={el.cssClass || ''} onChange={(e) => onUpdate(el.id, { cssClass: e.target.value })} className="h-7 text-[11px] font-mono" placeholder="custom-class" /></div>
                <div className="space-y-1">
                  <Label className="text-[10px] text-muted-foreground">Custom CSS (inline style block)</Label>
                  <Textarea value={(el as any).customCss || ''} onChange={(e) => onUpdate(el.id, { ...(el as any), customCss: e.target.value } as any)}
                    className="text-[11px] min-h-[80px] font-mono" placeholder={'background: linear-gradient(...);\nbox-shadow: 0 4px 12px ...;'} />
                  <p className="text-[9px] text-muted-foreground">Pasted CSS rules merge into this element's style.</p>
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </div>
    )
  }

  /* ── No element selected: Settings / Theme / Pages / Export ── */
  return (
    <Tabs defaultValue="theme" className="flex flex-col h-full overflow-hidden">
      <TabsList className="w-full rounded-none border-b bg-transparent h-auto p-0 shrink-0">
        {['theme', 'settings', 'pages', 'export'].map((t) => (
          <TabsTrigger key={t} value={t} className="flex-1 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:shadow-none py-2.5 text-xs font-medium capitalize">{t}</TabsTrigger>
        ))}
      </TabsList>

      <TabsContent value="theme" className="mt-0 flex-1 overflow-hidden">
        <div className="h-full overflow-y-auto">
          <div className="px-4 py-3 space-y-4">
            <div>
              <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wide mb-2">Presets</p>
              <div className="grid grid-cols-3 gap-1.5">
                {THEME_PRESETS.map((p) => (
                  <button key={p.name} onClick={() => onThemeChange(p.theme as any)}
                    className="rounded-lg border p-2 hover:border-primary/40 transition-all hover:shadow-sm group">
                    <div className="flex gap-0.5 mb-1.5">
                      <div className="h-3 w-3 rounded-full" style={{ backgroundColor: p.theme.primaryColor }} />
                      <div className="h-3 w-3 rounded-full" style={{ backgroundColor: p.theme.bgColor, border: '1px solid #e5e7eb' }} />
                      <div className="h-3 w-3 rounded-full" style={{ backgroundColor: p.theme.textColor }} />
                    </div>
                    <p className="text-[10px] font-medium text-muted-foreground group-hover:text-foreground">{p.name}</p>
                  </button>
                ))}
              </div>
            </div>

            <Separator />
            <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">Colors</p>
            {([
              ['Primary', 'primaryColor'], ['Secondary', 'secondaryColor'], ['Background', 'bgColor'],
              ['Text', 'textColor'], ['Accent', 'accentColor'], ['Muted', 'mutedColor'],
            ] as const).map(([label, key]) => (
              <div key={key} className="flex items-center justify-between">
                <Label className="text-xs">{label}</Label>
                <div className="flex items-center gap-1">
                  <Input value={(theme as any)[key]} onChange={(e) => onThemeChange({ [key]: e.target.value })} className="h-6 w-[68px] text-[10px] font-mono text-right border-0 bg-muted/50 px-1.5" />
                  <input type="color" value={(theme as any)[key]} onChange={(e) => onThemeChange({ [key]: e.target.value })} className="h-6 w-6 cursor-pointer rounded border p-0.5" />
                </div>
              </div>
            ))}
            <Separator />
            <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">Typography</p>
            <div className="space-y-1">
              <Label className="text-[10px] text-muted-foreground">Body font</Label>
              <Select value={theme.fontFamily} onValueChange={(v) => { loadGoogleFont(v); onThemeChange({ fontFamily: v }) }}>
                <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {(['sans', 'serif', 'display', 'mono'] as const).map((cat) => (
                    <React.Fragment key={cat}>
                      <SelectItem value={`__${cat}__`} disabled className="text-[9px] uppercase tracking-wide opacity-60">── {cat} ──</SelectItem>
                      {GOOGLE_FONTS.filter((f) => f.category === cat).map((f) => (
                        <SelectItem key={f.family} value={f.family} style={{ fontFamily: f.family }} onMouseEnter={() => loadGoogleFont(f.family)}>
                          {f.family}
                        </SelectItem>
                      ))}
                    </React.Fragment>
                  ))}
                </SelectContent>
              </Select>
              <div style={{ fontFamily: `${theme.fontFamily}, system-ui, sans-serif` }} className="text-[11px] mt-1 text-muted-foreground">
                {findFont(theme.fontFamily)?.preview || 'The quick brown fox'}
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-[10px] text-muted-foreground">Heading font</Label>
              <Select value={theme.headingFont} onValueChange={(v) => { loadGoogleFont(v); onThemeChange({ headingFont: v }) }}>
                <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {(['sans', 'serif', 'display', 'mono'] as const).map((cat) => (
                    <React.Fragment key={cat}>
                      <SelectItem value={`__${cat}__h__`} disabled className="text-[9px] uppercase tracking-wide opacity-60">── {cat} ──</SelectItem>
                      {GOOGLE_FONTS.filter((f) => f.category === cat).map((f) => (
                        <SelectItem key={f.family} value={f.family} style={{ fontFamily: f.family }} onMouseEnter={() => loadGoogleFont(f.family)}>
                          {f.family}
                        </SelectItem>
                      ))}
                    </React.Fragment>
                  ))}
                </SelectContent>
              </Select>
              <div style={{ fontFamily: `${theme.headingFont}, system-ui, sans-serif`, fontSize: '14px', fontWeight: 700 }} className="mt-1 text-foreground">
                {findFont(theme.headingFont)?.preview || 'The quick brown fox'}
              </div>
            </div>
            <div className="space-y-1"><Label className="text-[10px] text-muted-foreground">Base size ({theme.baseFontSize}px)</Label><Slider value={[theme.baseFontSize]} min={12} max={20} step={1} onValueChange={([v]) => onThemeChange({ baseFontSize: v })} /></div>
            <Separator />
            <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">Global Style</p>
            <div className="space-y-1"><Label className="text-[10px] text-muted-foreground">Border radius ({theme.borderRadius}px)</Label><Slider value={[theme.borderRadius]} min={0} max={24} step={2} onValueChange={([v]) => onThemeChange({ borderRadius: v })} /></div>
            <div className="space-y-1">
              <Label className="text-[10px] text-muted-foreground">Shadow style</Label>
              <div className="flex gap-1">{(['none', 'subtle', 'medium', 'strong'] as const).map((s) => <Button key={s} variant={theme.shadowStyle === s ? 'default' : 'outline'} size="sm" className="flex-1 text-[9px] h-6 capitalize font-medium" onClick={() => onThemeChange({ shadowStyle: s })}>{s}</Button>)}</div>
            </div>
            <div className="space-y-1">
              <Label className="text-[10px] text-muted-foreground">Spacing</Label>
              <div className="flex gap-1">{(['compact', 'comfortable', 'spacious'] as const).map((s) => <Button key={s} variant={theme.spacing === s ? 'default' : 'outline'} size="sm" className="flex-1 text-[9px] h-6 capitalize font-medium" onClick={() => onThemeChange({ spacing: s })}>{s}</Button>)}</div>
            </div>
          </div>
        </div>
      </TabsContent>

      <TabsContent value="settings" className="mt-0 flex-1 overflow-hidden">
        <div className="h-full overflow-y-auto">
          <div className="px-4 py-3 space-y-4">
            <div className="space-y-1"><Label className="text-[10px] text-muted-foreground uppercase tracking-wide">Site name</Label><Input value={settings.name} onChange={(e) => onSettingsChange({ name: e.target.value })} className="h-8 text-xs" /></div>
            <div className="space-y-1"><Label className="text-[10px] text-muted-foreground uppercase tracking-wide">Page title</Label><Input value={settings.pageTitle} onChange={(e) => onSettingsChange({ pageTitle: e.target.value })} className="h-8 text-xs" /></div>
            <div className="space-y-1"><Label className="text-[10px] text-muted-foreground uppercase tracking-wide">Meta description</Label><Textarea value={settings.metaDescription} onChange={(e) => onSettingsChange({ metaDescription: e.target.value })} className="text-xs min-h-[60px]" /></div>
            <div className="space-y-1"><Label className="text-[10px] text-muted-foreground uppercase tracking-wide">Favicon</Label><Input value={settings.favicon} onChange={(e) => onSettingsChange({ favicon: e.target.value })} className="h-8 text-xs" placeholder="https://..." /></div>
            <Separator />
            <div className="space-y-1">
              <Label className="text-[10px] text-muted-foreground uppercase tracking-wide">Canvas width</Label>
              <div className="flex gap-1">
                {(['full', '1440', '1200', '1024'] as const).map((w) => (
                  <Button key={w} variant={settings.canvasWidth === w ? 'default' : 'outline'} size="sm" className="flex-1 text-[10px] h-7 font-medium" onClick={() => onSettingsChange({ canvasWidth: w })}>{w === 'full' ? 'Full' : w}</Button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </TabsContent>

      <TabsContent value="pages" className="mt-0 flex-1 overflow-hidden">
        <div className="h-full overflow-y-auto">
          <div className="px-4 py-3 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">Pages ({settings.pages.length})</p>
              <Button size="sm" variant="outline" className="h-6 text-[10px] gap-1" onClick={() => {
                onAddPage(`Page ${settings.pages.length + 1}`, `/page-${settings.pages.length + 1}`)
              }}><Plus className="h-3 w-3" />Add</Button>
            </div>
            <div className="space-y-1.5">
              {settings.pages.map((page) => (
                <div key={page.id}
                  onClick={() => { if (settings.activePageId !== page.id) onSwitchPage(page.id) }}
                  className={cn('rounded-lg border p-2.5 transition-all cursor-pointer group',
                    settings.activePageId === page.id ? 'border-primary bg-primary/5 shadow-sm' : 'hover:bg-muted/50 hover:border-muted-foreground/20')}>
                  <div className="flex items-center gap-2">
                    <div className={cn('h-6 w-6 rounded-md flex items-center justify-center shrink-0',
                      settings.activePageId === page.id ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground')}>
                      <FileText className="h-3 w-3" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium truncate flex items-center gap-1.5">
                        {page.name}
                        {page.hidden && <Lock className="h-2.5 w-2.5 text-muted-foreground" />}
                      </p>
                      <p className="text-[10px] text-muted-foreground truncate font-mono">{page.slug}</p>
                    </div>
                    <div className="flex items-center gap-0.5 shrink-0">
                      {settings.activePageId === page.id && <Badge className="text-[7px] h-3.5 px-1 mr-1">Active</Badge>}
                      <Tooltip><TooltipTrigger asChild>
                        <button onClick={(e) => { e.stopPropagation(); onDuplicatePage(page.id) }}
                          className="h-5 w-5 rounded flex items-center justify-center hover:bg-muted opacity-0 group-hover:opacity-100"><Copy className="h-2.5 w-2.5 text-muted-foreground" /></button>
                      </TooltipTrigger><TooltipContent side="left" className="text-[9px]">Duplicate</TooltipContent></Tooltip>
                      {settings.pages.length > 1 && (
                        <Tooltip><TooltipTrigger asChild>
                          <button onClick={(e) => { e.stopPropagation(); if (confirm(`Delete "${page.name}"?`)) onDeletePage(page.id) }}
                            className="h-5 w-5 rounded flex items-center justify-center hover:bg-destructive/10 opacity-0 group-hover:opacity-100"><Trash2 className="h-2.5 w-2.5 text-muted-foreground" /></button>
                        </TooltipTrigger><TooltipContent side="left" className="text-[9px]">Delete</TooltipContent></Tooltip>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Per-page SEO settings for the active page */}
            {(() => {
              const active = settings.pages.find((p) => p.id === settings.activePageId)
              if (!active) return null
              return (
                <div className="border rounded-lg p-3 space-y-3 bg-muted/20 mt-3">
                  <div className="flex items-center justify-between">
                    <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">Page · {active.name}</p>
                    <Badge variant="outline" className="text-[9px] h-4">SEO</Badge>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide">Name</Label>
                    <Input value={active.name} onChange={(e) => onRenamePage(active.id, { name: e.target.value })} className="h-8 text-xs" />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide">URL slug</Label>
                    <Input value={active.slug} onChange={(e) => onRenamePage(active.id, { slug: e.target.value })} className="h-8 text-xs font-mono" placeholder="/about" />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide">Browser tab title</Label>
                    <Input value={active.title || ''} onChange={(e) => onRenamePage(active.id, { title: e.target.value })} className="h-8 text-xs" placeholder={settings.pageTitle} />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide">Meta description</Label>
                    <Textarea value={active.description || ''} onChange={(e) => onRenamePage(active.id, { description: e.target.value })} className="text-xs min-h-[60px]" placeholder={settings.metaDescription} />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide">Social share image</Label>
                    <ImageSourceField value={active.ogImage || ''} siteId={siteId} onChange={(v) => onRenamePage(active.id, { ogImage: v })} />
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t">
                    <Label className="text-xs">Hide from navigation</Label>
                    <Switch checked={!!active.hidden} onCheckedChange={(c) => onRenamePage(active.id, { hidden: c })} />
                  </div>
                </div>
              )
            })()}
          </div>
        </div>
      </TabsContent>

      <TabsContent value="export" className="mt-0 flex-1 overflow-hidden">
        <div className="h-full overflow-y-auto">
          <div className="px-4 py-3 space-y-3">
            <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">Export options</p>
            <Button variant="outline" size="sm" className="w-full text-xs h-9 justify-start gap-2" onClick={() => { navigator.clipboard.writeText(JSON.stringify({ settings, theme }, null, 2)); toast.success('Copied') }}>
              <Copy className="h-3.5 w-3.5" />Copy JSON schema
            </Button>
            <Button variant="outline" size="sm" className="w-full text-xs h-9 justify-start gap-2" onClick={() => {
              const blob = new Blob([JSON.stringify({ settings, theme }, null, 2)], { type: 'application/json' })
              const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = `${settings.name.toLowerCase().replace(/\s/g, '-')}.json`; a.click(); URL.revokeObjectURL(url)
              toast.success('Downloaded')
            }}>
              <Download className="h-3.5 w-3.5" />Download JSON
            </Button>
            <Separator />
            <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">Code export</p>
            <Button variant="default" size="sm" className="w-full text-xs h-9 justify-start gap-2" onClick={onShowCodeExport}>
              <Code2 className="h-3.5 w-3.5" />Generate React + TypeScript
            </Button>
            <p className="text-[10px] text-muted-foreground">Generates clean React functional components with inline styles for all pages.</p>
          </div>
        </div>
      </TabsContent>
    </Tabs>
  )
}

/* ════════��════════════════════════════════��════════════════════════════════
   INITIAL TEMPLATE
   ═════════════��═════════════════════��══════════════════════════════════════ */

const uid = () => `w${Date.now()}-${Math.random().toString(36).slice(2, 6)}`

const INITIAL_ELEMENTS: WebElement[] = [
  {
    id: 'nav-1', type: 'navbar', columns: 12,
    backgroundColor: '#ffffff', padding: '16px 32px', display: 'flex', alignItems: 'center', gap: '24px', stickyNav: true,
    children: [
      { id: uid(), type: 'heading', tag: 'span', content: 'Acme', columns: 3, fontWeight: 'bold', fontSize: '22px', letterSpacing: '-0.03em' },
      { id: uid(), type: 'link', content: 'Features', href: '#features', columns: 1, fontSize: '14px', fontWeight: 'medium' },
      { id: uid(), type: 'link', content: 'Pricing', href: '#pricing', columns: 1, fontSize: '14px', fontWeight: 'medium' },
      { id: uid(), type: 'link', content: 'About', href: '#about', columns: 1, fontSize: '14px', fontWeight: 'medium' },
      { id: uid(), type: 'button', content: 'Get Started', buttonVariant: 'primary', buttonSize: 'sm', columns: 2 },
    ],
  },
  {
    id: 'hero-1', type: 'hero', columns: 12,
    backgroundColor: '#fafbff', backgroundGradient: 'linear-gradient(180deg, #f0f5ff 0%, #ffffff 100%)', padding: '100px 24px',
    children: [
      { id: uid(), type: 'paragraph', content: 'INTRODUCING ACME BUILDER', columns: 12, textAlign: 'center', fontSize: '12px', fontWeight: 'bold', textColor: '#3b82f6', letterSpacing: '0.2em', textTransform: 'uppercase' },
      { id: uid(), type: 'heading', tag: 'h1', content: 'Design Websites That\nConvert Visitors', columns: 12, textAlign: 'center', fontSize: '56px', fontWeight: 'bold', letterSpacing: '-0.03em', lineHeight: '1.08' },
      { id: uid(), type: 'paragraph', content: 'Create professional, high-converting websites in minutes.\nDrag, drop, customize — no coding skills needed.', columns: 12, textAlign: 'center', fontSize: '18px', textColor: '#6b7280', lineHeight: '1.7' },
      { id: uid(), type: 'button', content: 'Start Free Trial', buttonVariant: 'primary', buttonSize: 'lg', columns: 12, textAlign: 'center' },
    ],
  },
  { id: 'spacer-1', type: 'spacer', columns: 12, height: '80px' },
  {
    id: 'feat-1', type: 'feature', columns: 4, padding: '32px', borderRadius: '16px', backgroundColor: '#f8fafc',
    animation: 'fadeIn',
    children: [
      { id: uid(), type: 'icon', content: 'zap', columns: 12, textAlign: 'center', fontSize: '28px', textColor: '#3b82f6' },
      { id: uid(), type: 'heading', tag: 'h3', content: 'Lightning Fast', columns: 12, textAlign: 'center', fontSize: '18px', fontWeight: 'bold', letterSpacing: '-0.01em' },
      { id: uid(), type: 'paragraph', content: 'Optimized for speed. Your site loads in under a second.', columns: 12, textAlign: 'center', fontSize: '14px', textColor: '#6b7280', lineHeight: '1.6' },
    ],
  },
  {
    id: 'feat-2', type: 'feature', columns: 4, padding: '32px', borderRadius: '16px', backgroundColor: '#f8fafc',
    animation: 'fadeIn',
    children: [
      { id: uid(), type: 'icon', content: 'shield', columns: 12, textAlign: 'center', fontSize: '28px', textColor: '#10b981' },
      { id: uid(), type: 'heading', tag: 'h3', content: 'Enterprise Security', columns: 12, textAlign: 'center', fontSize: '18px', fontWeight: 'bold', letterSpacing: '-0.01em' },
      { id: uid(), type: 'paragraph', content: 'Built-in SSL, backups, and enterprise-grade protection.', columns: 12, textAlign: 'center', fontSize: '14px', textColor: '#6b7280', lineHeight: '1.6' },
    ],
  },
  {
    id: 'feat-3', type: 'feature', columns: 4, padding: '32px', borderRadius: '16px', backgroundColor: '#f8fafc',
    animation: 'fadeIn',
    children: [
      { id: uid(), type: 'icon', content: 'heart', columns: 12, textAlign: 'center', fontSize: '28px', textColor: '#ef4444' },
      { id: uid(), type: 'heading', tag: 'h3', content: 'Made with Love', columns: 12, textAlign: 'center', fontSize: '18px', fontWeight: 'bold', letterSpacing: '-0.01em' },
      { id: uid(), type: 'paragraph', content: 'Crafted with attention to detail for the best experience.', columns: 12, textAlign: 'center', fontSize: '14px', textColor: '#6b7280', lineHeight: '1.6' },
    ],
  },
  { id: 'spacer-2', type: 'spacer', columns: 12, height: '60px' },
  {
    id: 'cta-1', type: 'cta', columns: 12,
    backgroundGradient: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
    padding: '48px 40px', display: 'flex', alignItems: 'center', borderRadius: '20px',
    boxShadow: '0 20px 60px rgba(59,130,246,0.25)',
    children: [
      { id: uid(), type: 'heading', tag: 'h2', content: 'Ready to build\nsomething great?', columns: 8, fontSize: '32px', fontWeight: 'bold', textColor: '#ffffff', letterSpacing: '-0.02em', lineHeight: '1.2' },
      { id: uid(), type: 'button', content: 'Start Building', buttonVariant: 'secondary', buttonSize: 'lg', columns: 4, textAlign: 'right' },
    ],
  },
  { id: 'spacer-3', type: 'spacer', columns: 12, height: '60px' },
  {
    id: 'footer-1', type: 'footer', columns: 12,
    backgroundColor: '#111827', textColor: '#ffffff', padding: '48px 32px', display: 'flex', alignItems: 'center', gap: '24px',
    children: [
      { id: uid(), type: 'heading', tag: 'span', content: 'Acme', columns: 3, fontWeight: 'bold', fontSize: '18px', letterSpacing: '-0.02em' },
      { id: uid(), type: 'paragraph', content: '© 2026 Acme Inc. All rights reserved.', columns: 3, fontSize: '13px', textColor: '#6b7280' },
      { id: uid(), type: 'link', content: 'Privacy', href: '#', columns: 2, fontSize: '13px' },
      { id: uid(), type: 'link', content: 'Terms', href: '#', columns: 2, fontSize: '13px' },
      { id: uid(), type: 'link', content: 'Contact', href: '#', columns: 2, fontSize: '13px' },
    ],
  },
]

/* ══════════════════════════���═══════════════════════════════════════════════
   MAIN PAGE COMPONENT
   ══════════════════════════��═══════════════════════════════════════════════ */

/* ── Utility: recursive element lookup (module-level, no hooks) ── */
function _deepFind(items: WebElement[], id: string): WebElement | null {
  for (const e of items) {
    if (e.id === id) return e
    if (e.children) { const found = _deepFind(e.children, id); if (found) return found }
  }
  return null
}

function _deepUpdate(items: WebElement[], id: string, patch: Partial<WebElement>): WebElement[] {
  return items.map((e) => {
    if (e.id === id) return { ...e, ...patch }
    if (e.children) {
      const updated = _deepUpdate(e.children, id, patch)
      if (updated !== e.children) return { ...e, children: updated }
    }
    return e
  })
}

function _findParent(items: WebElement[], id: string, parent: WebElement | null = null): WebElement | null {
  for (const e of items) {
    if (e.id === id) return parent
    if (e.children) { const found = _findParent(e.children, id, e); if (found !== null) return found }
  }
  return null
}

export default function WebsiteBuilderPage() {
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }))

  // ── Multi-mode loading: ?site=<id> (multi-site), ?template=<id> (template slot), else global draft ──
  const [searchParams] = useSearchParams()
  const siteId = searchParams.get('site')
  const templateId = searchParams.get('template')
  const template = useMemo(() => (templateId ? getTemplateById(templateId) : null), [templateId])
  const siteSummary = useMemo(() => (siteId ? getSiteSummaryById(siteId) : null), [siteId])

  // ── Load saved project: site > template > global ──
  const savedDraft = useMemo(
    () => (
      siteId ? getSite(siteId)
      : templateId ? resolveTemplateProject(templateId)
      : loadDraft()
    ),
    [siteId, templateId],
  )
  const defaultPageId = 'page-home'
  const initSettings = savedDraft?.settings || {
    name: 'Acme Website', pageTitle: 'Acme - Build Something Amazing',
    metaDescription: 'Professional website builder. Create stunning sites with drag and drop.',
    favicon: '', canvasWidth: '1200' as const,
    pages: [{ id: defaultPageId, name: 'Home', slug: '/' }, { id: 'page-about', name: 'About', slug: '/about' }, { id: 'page-contact', name: 'Contact', slug: '/contact' }],
    activePageId: defaultPageId,
  }
  const initTheme = savedDraft?.theme || {
    primaryColor: '#3b82f6', secondaryColor: '#6b7280', bgColor: '#ffffff', textColor: '#111827',
    accentColor: '#10b981', mutedColor: '#f3f4f6', fontFamily: 'Inter', headingFont: 'Inter',
    baseFontSize: 16, borderRadius: 8, shadowStyle: 'subtle' as const, spacing: 'comfortable' as const,
  }
  // Per-page elements
  const initPagesData: Record<string, WebElement[]> = savedDraft?.pages_data && Object.keys(savedDraft.pages_data).length
    ? savedDraft.pages_data as Record<string, WebElement[]>
    : { [initSettings.activePageId]: INITIAL_ELEMENTS }
  const initElements = initPagesData[initSettings.activePageId] || []

  const [pagesData, setPagesData] = useState<Record<string, WebElement[]>>(initPagesData)
  const [elements, setElements] = useState<WebElement[]>(initElements)
  const [customComponents, setCustomComponents] = useState<CustomComponent[]>(savedDraft?.customComponents || loadCustomComponents())
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [activePalette, setActivePalette] = useState<string | null>(null)
  /** The TYPE (e.g. 'section', 'heading') of the currently dragged palette item.
   *  Used by the empty-page drop zone to color/label the target appropriately. */
  const [activePaletteType, setActivePaletteType] = useState<string | null>(null)
  const [isOverCanvas, setIsOverCanvas] = useState(false)
  const [overFieldId, setOverFieldId] = useState<string | null>(null)
  const [dropPosition, setDropPosition] = useState<'before' | 'after' | 'inside' | null>(null)
  const [dropSide, setDropSide] = useState<'top' | 'bottom' | 'left' | 'right' | 'center' | null>(null)
  /* Live cursor coordinates — updated by a window pointermove listener so we
   * always have the truly-current pointer (the dnd-kit `e.active.rect.current.translated`
   * is the dragged item's rect, not the cursor, and lags behind in nested layouts). */
  const pointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 })
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointerRef.current.x = e.clientX
      pointerRef.current.y = e.clientY
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  /* Custom collision detection: pick the SMALLEST droppable that contains the
   * pointer (innermost element wins). Falls back to nearest-center when nothing
   * contains the pointer (e.g. drag started off-canvas). This is the Wix model —
   * dropping into a deeply-nested container should pick that container, not its
   * larger ancestor. */
  const collisionDetection: CollisionDetection = useCallback((args) => {
    const within = pointerWithin(args)
    if (within.length > 0) {
      // pointerWithin already returns rectangles ordered by distance; take the
      // smallest by area so innermost wins when the pointer is inside both.
      const sorted = [...within].sort((a, b) => {
        const ra = (a.data as any)?.droppableContainer?.rect?.current
        const rb = (b.data as any)?.droppableContainer?.rect?.current
        if (!ra || !rb) return 0
        return (ra.width * ra.height) - (rb.width * rb.height)
      })
      return [sorted[0]]
    }
    const inter = rectIntersection(args)
    if (inter.length > 0) return inter
    return closestCenter(args)
  }, [])

  const [history, setHistory] = useState<WebElement[][]>([initElements])
  const [historyIdx, setHistoryIdx] = useState(0)

  const [device, setDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop')
  const [sidebarTab, setSidebarTab] = useState<'elements' | 'tree'>('elements')
  const [elementTab, setElementTab] = useState<'content' | 'layout' | 'composite' | 'advanced' | 'ecommerce' | 'sections' | 'custom'>('content')
  const [searchPalette, setSearchPalette] = useState('')
  const [showPreview, setShowPreview] = useState(false)
  const [showJson, setShowJson] = useState(false)
  const [leftCollapsed, setLeftCollapsed] = useState(false)
  const [rightCollapsed, setRightCollapsed] = useState(false)
  const [paletteView, setPaletteView] = useState<'list' | 'grid'>('grid')
  const [zoom, setZoom] = useState(100)
  const [mobileLeftOpen, setMobileLeftOpen] = useState(false)
  const [mobileRightOpen, setMobileRightOpen] = useState(false)

  // ── Save / Publish state ──
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false)
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(savedDraft?.updatedAt || null)
  const [publishedAt, setPublishedAt] = useState<string | null>(savedDraft?.publishedAt || null)
  const [publishedUrl, setPublishedUrl] = useState<string | null>(null)
  const [showPublishDialog, setShowPublishDialog] = useState(false)
  const [showSaveComponentDialog, setShowSaveComponentDialog] = useState<string | null>(null) // element id to save
  const [saveCompName, setSaveCompName] = useState('')
  const [saveCompDesc, setSaveCompDesc] = useState('')
  const [showCodeExport, setShowCodeExport] = useState(false)
  const [editingPageId, setEditingPageId] = useState<string | null>(null)
  const [editPageName, setEditPageName] = useState('')
  const [editPageSlug, setEditPageSlug] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [isPublishing, setIsPublishing] = useState(false)

  // ── Responsive breakpoints ──
  const [windowWidth, setWindowWidth] = useState(() => typeof window !== 'undefined' ? window.innerWidth : 1200)
  useEffect(() => {
    const handler = () => setWindowWidth(window.innerWidth)
    window.addEventListener('resize', handler)
    return () => window.removeEventListener('resize', handler)
  }, [])
  const isMobile = windowWidth < 768
  const isTablet = windowWidth >= 768 && windowWidth < 1024
  const isDesktop = windowWidth >= 1024

  // Auto-collapse panels on resize
  useEffect(() => {
    if (isMobile) { setLeftCollapsed(true); setRightCollapsed(true); setZoom(80) }
    else if (isTablet) { setLeftCollapsed(true); setRightCollapsed(false); setZoom(90) }
    else { setLeftCollapsed(false); setRightCollapsed(false); setZoom(100) }
  }, [isMobile, isTablet])

  // On mobile, when selecting element open right sheet automatically
  useEffect(() => {
    if (isMobile && selectedId) setMobileRightOpen(true)
  }, [isMobile, selectedId])

  const [siteSettings, setSiteSettings] = useState<SiteSettings>(initSettings)
  const [theme, setTheme] = useState<SiteTheme>(initTheme)

  // ═══ CORE STATE OPERATIONS (must be defined first) ═══
  const markDirty = useCallback(() => setHasUnsavedChanges(true), [])

  const pushHistory = useCallback((next: WebElement[]) => {
    setHistory((h) => [...h.slice(0, historyIdx + 1), next])
    setHistoryIdx((i) => i + 1)
  }, [historyIdx])

  const updateElements = useCallback((next: WebElement[]) => { setElements(next); pushHistory(next); markDirty() }, [pushHistory, markDirty])
  const undo = useCallback(() => { if (historyIdx > 0) { setHistoryIdx((i) => i - 1); setElements(history[historyIdx - 1]) } }, [historyIdx, history])
  const redo = useCallback(() => { if (historyIdx < history.length - 1) { setHistoryIdx((i) => i + 1); setElements(history[historyIdx + 1]) } }, [historyIdx, history])
  const updateSettings = useCallback((patch: Partial<SiteSettings>) => { setSiteSettings((s) => ({ ...s, ...patch })); markDirty() }, [markDirty])
  const updateTheme = useCallback((patch: Partial<SiteTheme>) => { setTheme((t) => ({ ...t, ...patch })); markDirty() }, [markDirty])

  // ═══ PAGE MANAGEMENT ═══
  const switchPage = useCallback((pageId: string) => {
    setPagesData((prev) => ({ ...prev, [siteSettings.activePageId]: elements }))
    const targetElements = pagesData[pageId] || []
    setElements(targetElements)
    setSelectedId(null)
    setHistory([targetElements])
    setHistoryIdx(0)
    setSiteSettings((s) => ({ ...s, activePageId: pageId }))
    markDirty()
  }, [siteSettings.activePageId, elements, pagesData, markDirty])

  const addPage = useCallback((name: string, slug: string) => {
    const id = `page-${Date.now()}`
    setSiteSettings((s) => ({ ...s, pages: [...s.pages, { id, name, slug }] }))
    setPagesData((prev) => ({ ...prev, [id]: [] }))
    markDirty()
    return id
  }, [markDirty])

  const deletePage = useCallback((pageId: string) => {
    if (siteSettings.pages.length <= 1) { toast.error('Cannot delete the last page'); return }
    const newPages = siteSettings.pages.filter((p) => p.id !== pageId)
    const newPagesData = { ...pagesData }
    delete newPagesData[pageId]
    setPagesData(newPagesData)
    if (siteSettings.activePageId === pageId) {
      const nextPage = newPages[0]
      setElements(newPagesData[nextPage.id] || [])
      setSelectedId(null)
      setHistory([newPagesData[nextPage.id] || []])
      setHistoryIdx(0)
      setSiteSettings((s) => ({ ...s, pages: newPages, activePageId: nextPage.id }))
    } else {
      setSiteSettings((s) => ({ ...s, pages: newPages }))
    }
    markDirty()
    toast.success('Page deleted')
  }, [siteSettings, pagesData, markDirty])

  const renamePage = useCallback((pageId: string, patch: Partial<{ name: string; slug: string; title: string; description: string; ogImage: string; hidden: boolean; password: string }>) => {
    setSiteSettings((s) => ({ ...s, pages: s.pages.map((p) => p.id === pageId ? { ...p, ...patch } : p) }))
    markDirty()
  }, [markDirty])

  const duplicatePage = useCallback((pageId: string) => {
    const source = siteSettings.pages.find((p) => p.id === pageId)
    if (!source) return
    const id = `page-${Date.now()}`
    const sourceElements = pageId === siteSettings.activePageId ? elements : (pagesData[pageId] || [])
    const cloneEl = (el: WebElement): WebElement => ({
      ...el, id: `w${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      children: el.children?.map(cloneEl),
    })
    setSiteSettings((s) => ({ ...s, pages: [...s.pages, { id, name: `${source.name} (Copy)`, slug: `${source.slug}-copy` }] }))
    setPagesData((prev) => ({ ...prev, [id]: sourceElements.map(cloneEl) }))
    markDirty()
    toast.success('Page duplicated')
  }, [siteSettings, elements, pagesData, markDirty])

  // ═══ CUSTOM COMPONENTS ═══
  const saveAsCustomComponent = useCallback((elementId: string, name: string, description: string) => {
    const el = _deepFind(elements, elementId)
    if (!el) return
    const cloneEl = (e: WebElement): WebElement => ({
      ...e, id: `w${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      children: e.children?.map(cloneEl),
    })
    const comp: CustomComponent = { id: `cc-${Date.now()}`, name, icon: 'star', description, element: cloneEl(el), createdAt: new Date().toISOString() }
    const updated = [...customComponents, comp]
    setCustomComponents(updated)
    saveCustomComponents(updated)
    toast.success(`"${name}" saved as custom component`)
  }, [elements, customComponents])

  const deleteCustomComponent = useCallback((id: string) => {
    const updated = customComponents.filter((c) => c.id !== id)
    setCustomComponents(updated)
    saveCustomComponents(updated)
    toast.success('Custom component deleted')
  }, [customComponents])

  const insertCustomComponent = useCallback((comp: CustomComponent) => {
    const cloneEl = (e: WebElement): WebElement => ({
      ...e, id: `w${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      children: e.children?.map(cloneEl),
    })
    const newEl = cloneEl(comp.element)
    const next = [...elements, newEl]
    updateElements(next)
    setSelectedId(newEl.id)
  }, [elements, updateElements])

  const insertSectionBlock = useCallback((build: () => WebElement) => {
    const newEl = build()
    const next = [...elements, newEl]
    updateElements(next)
    setSelectedId(newEl.id)
    toast.success('Section inserted')
  }, [elements, updateElements])

  // ═══ SAVE / PUBLISH ═══
  const handleSave = useCallback(() => {
    setIsSaving(true)
    const currentPagesData = { ...pagesData, [siteSettings.activePageId]: elements }
    const payload = { settings: siteSettings, theme, elements, pages_data: currentPagesData, customComponents, publishedAt, updatedAt: new Date().toISOString(), version: savedDraft?.version || 1 }
    if (siteId) {
      saveSite(siteId, payload)
    } else if (templateId) {
      saveTemplateDraft(templateId, payload)
    } else {
      saveDraft(payload)
    }
    setHasUnsavedChanges(false)
    setLastSavedAt(new Date().toISOString())
    setTimeout(() => {
      setIsSaving(false)
      toast.success(siteId ? 'Site saved' : templateId ? 'Template saved' : 'Project saved')
    }, 300)
  }, [siteSettings, theme, elements, pagesData, customComponents, publishedAt, savedDraft?.version, templateId, siteId])

  const handlePublish = useCallback(() => {
    setIsPublishing(true)
    const currentPagesData = { ...pagesData, [siteSettings.activePageId]: elements }
    const project: WebsiteProject = {
      settings: siteSettings, theme, elements,
      pages_data: currentPagesData, customComponents,
      publishedAt: publishedAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdAt: savedDraft?.createdAt || new Date().toISOString(),
      version: (savedDraft?.version || 0) + 1,
    }
    let url = ''
    let newPublishedAt = new Date().toISOString()
    if (siteId) {
      // Multi-site: persist draft + publish snapshot to the site's slots
      saveSite(siteId, { ...project, publishedAt: newPublishedAt })
      const r = publishSiteById(siteId)
      if (r) { url = r.url; newPublishedAt = r.publishedAt }
    } else {
      const r = publishSite(project)
      url = r.url; newPublishedAt = r.publishedAt
    }
    setPublishedAt(newPublishedAt)
    setPublishedUrl(url)
    setHasUnsavedChanges(false)
    setLastSavedAt(new Date().toISOString())
    setTimeout(() => {
      setIsPublishing(false)
      setShowPublishDialog(true)
      toast.success('Website published successfully!')
    }, 500)
  }, [siteSettings, theme, elements, pagesData, customComponents, publishedAt, savedDraft, siteId])

  // ═══ EFFECTS ═══
  // Keep pagesData in sync when elements change
  useEffect(() => {
    setPagesData((prev) => ({ ...prev, [siteSettings.activePageId]: elements }))
  }, [elements, siteSettings.activePageId])

  // Auto-save every 30 seconds
  useEffect(() => {
    if (!hasUnsavedChanges) return
    const timer = setTimeout(() => {
      const currentPagesData = { ...pagesData, [siteSettings.activePageId]: elements }
      const payload = { settings: siteSettings, theme, elements, pages_data: currentPagesData, customComponents, publishedAt, updatedAt: new Date().toISOString(), version: savedDraft?.version || 1 }
      if (siteId) {
        saveSite(siteId, payload)
      } else if (templateId) {
        saveTemplateDraft(templateId, payload)
      } else {
        saveDraft(payload)
      }
      setHasUnsavedChanges(false)
      setLastSavedAt(new Date().toISOString())
    }, 30000)
    return () => clearTimeout(timer)
  }, [hasUnsavedChanges, siteSettings, theme, elements, pagesData, customComponents, publishedAt, savedDraft?.version, templateId, siteId])

  // Warn before leaving with unsaved changes
  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => { if (hasUnsavedChanges) { e.preventDefault(); e.returnValue = '' } }
    window.addEventListener('beforeunload', handler)
    return () => window.removeEventListener('beforeunload', handler)
  }, [hasUnsavedChanges])

  // Deep find any element by id (top-level or nested child)
  const selectedElement = selectedId ? _deepFind(elements, selectedId) : null
  const selectedParent = selectedId ? _findParent(elements, selectedId) : null
  const isDragging = !!activeId || !!activePalette

  const insertElement = useCallback((ft: ElementTypeDef, targetId: string | null, position: 'before' | 'after' | 'inside') => {
    const newEl = createElement(ft)
    let next: WebElement[]
    if (position === 'inside' && targetId) {
      // Recursively find the target container and append as last child.
      const addInside = (items: WebElement[]): WebElement[] => items.map((e) => {
        if (e.id === targetId) return { ...e, children: [...(e.children || []), newEl] }
        if (e.children) { const updated = addInside(e.children); if (updated !== e.children) return { ...e, children: updated } }
        return e
      })
      next = addInside(elements)
    } else if (targetId) {
      // Insert as a sibling at any depth — find the target, splice into its
      // parent's children array. Falls back to top-level if the id is the
      // top-level element itself or if the id is unknown.
      const insertSibling = (items: WebElement[]): { items: WebElement[]; inserted: boolean } => {
        const idx = items.findIndex((e) => e.id === targetId)
        if (idx !== -1) {
          const out = [...items]
          out.splice(position === 'after' ? idx + 1 : idx, 0, newEl)
          return { items: out, inserted: true }
        }
        // Recurse into each child's children
        let anyChanged = false
        const out = items.map((e) => {
          if (!e.children) return e
          const r = insertSibling(e.children)
          if (r.inserted) { anyChanged = true; return { ...e, children: r.items } }
          return e
        })
        return { items: anyChanged ? out : items, inserted: anyChanged }
      }
      const r = insertSibling(elements)
      next = r.inserted ? r.items : [...elements, newEl]
    } else {
      next = [...elements, newEl]
    }
    updateElements(next); setSelectedId(newEl.id)
  }, [elements, updateElements])

  const removeElement = useCallback((id: string) => {
    const next = elements.filter((e) => e.id !== id).map((e) => e.children ? { ...e, children: e.children.filter((c) => c.id !== id) } : e)
    updateElements(next); if (selectedId === id) setSelectedId(null)
  }, [elements, selectedId, updateElements])

  const duplicateElement = useCallback((id: string) => {
    const o = elements.find((e) => e.id === id); if (!o) return
    const c: WebElement = { ...o, id: `w${Date.now()}-dup`, children: o.children ? o.children.map((ch) => ({ ...ch, id: `w${Date.now()}-${Math.random().toString(36).slice(2, 4)}` })) : undefined }
    const idx = elements.findIndex((e) => e.id === id); const next = [...elements]; next.splice(idx + 1, 0, c)
    updateElements(next); setSelectedId(c.id)
  }, [elements, updateElements])

  const moveElement = useCallback((id: string, dir: -1 | 1) => {
    const idx = elements.findIndex((e) => e.id === id)
    if (idx === -1) return
    const newIdx = idx + dir
    if (newIdx < 0 || newIdx >= elements.length) return
    updateElements(arrayMove(elements, idx, newIdx))
  }, [elements, updateElements])



  const updateElement = useCallback((id: string, patch: Partial<WebElement>) => {
    const next = _deepUpdate(elements, id, patch)
    setElements(next); pushHistory(next)
  }, [elements, pushHistory])

  // Add a child to a composite element
  const addChildToElement = useCallback((parentId: string, child: WebElement) => {
    const next = _deepUpdate(elements, parentId, {})
    const addChild = (items: WebElement[]): WebElement[] => items.map((e) => {
      if (e.id === parentId) return { ...e, children: [...(e.children || []), child] }
      if (e.children) return { ...e, children: addChild(e.children) }
      return e
    })
    const result = addChild(elements)
    setElements(result); pushHistory(result)
  }, [elements, pushHistory])

  // Remove a child from any composite
  const removeChildFromElement = useCallback((parentId: string, childId: string) => {
    const remove = (items: WebElement[]): WebElement[] => items.map((e) => {
      if (e.id === parentId) return { ...e, children: (e.children || []).filter((c) => c.id !== childId) }
      if (e.children) return { ...e, children: remove(e.children) }
      return e
    })
    const result = remove(elements)
    setElements(result); pushHistory(result)
    if (selectedId === childId) setSelectedId(parentId)
  }, [elements, pushHistory, selectedId])

  // Reorder children within a composite
  const reorderChildren = useCallback((parentId: string, oldIdx: number, newIdx: number) => {
    const reorder = (items: WebElement[]): WebElement[] => items.map((e) => {
      if (e.id === parentId && e.children) return { ...e, children: arrayMove(e.children, oldIdx, newIdx) }
      if (e.children) return { ...e, children: reorder(e.children) }
      return e
    })
    const result = reorder(elements)
    setElements(result); pushHistory(result)
  }, [elements, pushHistory])

  const handleDragStart = (e: DragStartEvent) => {
    if (e.active.data.current?.origin === 'palette') {
      const ft = e.active.data.current.fieldType as ElementTypeDef
      setActivePalette(ft.label)
      setActivePaletteType(ft.type)
      setActiveId(null)
    } else {
      setActiveId(e.active.id as string)
      setActivePalette(null)
      setActivePaletteType(null)
    }
  }

  const handleDragOver = (e: DragOverEvent) => {
    const oid = e.over?.id as string | undefined
    const isOnCanvas = oid === 'website-canvas' || !!_deepFind(elements, oid as string)
    setIsOverCanvas(isOnCanvas)

    if (!isOnCanvas || oid === 'website-canvas') {
      setOverFieldId(null)
      setDropPosition(oid === 'website-canvas' ? 'after' : null)
      setDropSide(null)
      return
    }

    const overId = oid ?? null
    setOverFieldId(overId)

    if (overId && e.over) {
      const overRect = e.over.rect
      const target = _deepFind(elements, overId)
      // Use ACTUAL cursor coordinates (tracked separately), not the dragged
      // item's rect — the rect lags behind during fast drags & doesn't
      // accurately reflect where the user is pointing.
      const cx = pointerRef.current.x
      const cy = pointerRef.current.y
      const isContainer = !!target && HAS_CHILDREN(target.type)
      const isEmpty = !target?.children || target.children.length === 0

      if (isContainer && isEmpty) {
        // Empty container — single big drop zone
        setDropPosition('inside'); setDropSide('center')
      } else {
        // Distances to each edge as 0..1 fractions (0 at edge, 0.5 at center)
        const fromLeft = (cx - overRect.left) / overRect.width
        const fromTop = (cy - overRect.top) / overRect.height
        const fromRight = 1 - fromLeft
        const fromBottom = 1 - fromTop
        // Wider center zone (35% inset) makes "drop inside" easier to hit.
        const inCenter = fromLeft >= 0.35 && fromRight >= 0.35 && fromTop >= 0.35 && fromBottom >= 0.35

        if (isContainer && inCenter) {
          setDropPosition('inside'); setDropSide('center')
        } else {
          // Pick the closest edge
          const edges = [
            { name: 'top' as const, d: fromTop },
            { name: 'bottom' as const, d: fromBottom },
            { name: 'left' as const, d: fromLeft },
            { name: 'right' as const, d: fromRight },
          ].sort((a, b) => a.d - b.d)
          const side = edges[0].name
          setDropSide(side)
          setDropPosition(side === 'top' || side === 'left' ? 'before' : 'after')
        }
      }
    }
  }

  const handleDragEnd = (e: DragEndEvent) => {
    const { active, over } = e
    const curOverId = overFieldId
    const curDropPos = dropPosition
    setActiveId(null); setActivePalette(null); setActivePaletteType(null); setIsOverCanvas(false); setOverFieldId(null); setDropPosition(null); setDropSide(null)
    if (!over) return

    const isPalette = active.data.current?.origin === 'palette'

    if (isPalette) {
      const ft = active.data.current?.fieldType as ElementTypeDef
      if (!ft) return
      const isOnCanvas = over.id === 'website-canvas' || !!_deepFind(elements, over.id as string)
      if (!isOnCanvas) return

      // Drop on empty canvas
      if (over.id === 'website-canvas' && !curOverId) {
        insertElement(ft, null, 'after')
        return
      }

      const target = curOverId ? _deepFind(elements, curOverId) : null
      if (target && HAS_CHILDREN(target.type) && curDropPos === 'inside') {
        // Drop inside any layout/composite element
        insertElement(ft, curOverId, 'inside')
      } else {
        // Drop before/after another element
        insertElement(ft, curOverId, curDropPos || 'after')
      }
      return
    }

    // Existing canvas element being dragged → relocate at any depth via moveElementTo.
    // Handles nested moves correctly (top-level → into a section, child → out to top-level, etc.).
    if (active.id !== over.id) {
      const sourceId = active.id as string
      const targetId = over.id as string
      const sourceTop = elements.findIndex((f) => f.id === sourceId)
      const targetTop = elements.findIndex((f) => f.id === targetId)
      // If both are top-level siblings, use arrayMove for the simple case
      if (sourceTop !== -1 && targetTop !== -1 && curDropPos !== 'inside') {
        let targetIdx = targetTop
        if (curDropPos === 'after' && targetTop <= sourceTop) targetIdx = targetTop + 1
        else if (curDropPos === 'before' && targetTop > sourceTop) targetIdx = targetTop - 1
        targetIdx = Math.max(0, Math.min(elements.length - 1, targetIdx))
        updateElements(arrayMove(elements, sourceTop, targetIdx))
        return
      }
      // Anywhere-to-anywhere move (nested → top-level, top-level → nested, etc.)
      moveElementTo(sourceId, targetId, (curDropPos as 'before' | 'after' | 'inside') || 'after')
    }
  }

  const activeElement = activeId ? elements.find((e) => e.id === activeId) : undefined
  const canvasWidth = device === 'mobile' ? 'max-w-[375px]' : device === 'tablet' ? 'max-w-[768px]' : siteSettings.canvasWidth === 'full' ? 'w-full' : `max-w-[${siteSettings.canvasWidth}px]`
  const getResponsiveCols = useCallback((cols: number) => {
    if (device === 'mobile') return 12; if (device === 'tablet') return Math.max(cols, 6); return cols
  }, [device])

  const currentList: ElementTypeDef[] =
    elementTab === 'content' ? CONTENT_ELEMENTS
    : elementTab === 'layout' ? LAYOUT_ELEMENTS
    : elementTab === 'composite' ? COMPOSITE_ELEMENTS
    : elementTab === 'advanced' ? (ADVANCED_ELEMENTS as ElementTypeDef[])
    : elementTab === 'ecommerce' ? (ECOMMERCE_ELEMENTS as ElementTypeDef[])
    : []
  const filteredList = searchPalette ? currentList.filter((f) => f.label.toLowerCase().includes(searchPalette.toLowerCase()) || f.desc?.toLowerCase().includes(searchPalette.toLowerCase())) : currentList

  // Keyboard shortcuts — basic set (full set wired below after ops are declared)
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key === 'z') { e.preventDefault(); undo() }
      if (e.ctrlKey && e.key === 'y') { e.preventDefault(); redo() }
      if (e.ctrlKey && (e.key === 'f' || e.key === 'F')) { e.preventDefault(); setFindOpen(true) }
      if (e.key === 'Escape') { setSelectedId(null) }
    }
    window.addEventListener('keydown', handler); return () => window.removeEventListener('keydown', handler)
  }, [undo, redo])

  /* ── Shared sidebar content (used in both inline sidebar and mobile sheet) ── */
  const sidebarContent = (
    <>
      <div className="flex items-center justify-between px-3 py-2 border-b">
        <div className="flex gap-0.5">
          <button onClick={() => setSidebarTab('elements')} className={cn('px-3 py-1.5 rounded-md text-xs font-medium transition-all', sidebarTab === 'elements' ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground hover:bg-muted')}>Components</button>
          <button onClick={() => setSidebarTab('tree')} className={cn('px-3 py-1.5 rounded-md text-xs font-medium transition-all', sidebarTab === 'tree' ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground hover:bg-muted')}>Layers</button>
        </div>
        {!isMobile && <button onClick={() => setLeftCollapsed(true)} className="h-6 w-6 rounded-md flex items-center justify-center text-muted-foreground hover:bg-muted"><PanelLeftClose className="h-3.5 w-3.5" /></button>}
      </div>
      {sidebarTab === 'elements' ? (
        <>
          <div className="p-2 space-y-2">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <Input value={searchPalette} onChange={(e) => setSearchPalette(e.target.value)} placeholder="Search components..." className="h-8 text-xs pl-8" />
            </div>
            <div className="flex items-center gap-1.5">
              <Select value={elementTab} onValueChange={(v) => setElementTab(v as typeof elementTab)}>
                <SelectTrigger className="h-8 text-xs flex-1 font-medium">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {([
                    { value: 'content', label: 'Content', desc: 'Text, images, buttons', icon: Type },
                    { value: 'layout', label: 'Layout', desc: 'Sections, columns, grids', icon: Columns3 },
                    { value: 'composite', label: 'Composite', desc: 'Hero, cards, footers', icon: Layers },
                    { value: 'advanced', label: 'Advanced', desc: 'Tabs, accordions, timelines', icon: Wand2 },
                    { value: 'ecommerce', label: 'Shop', desc: 'Products, cart, checkout', icon: Package },
                    { value: 'sections', label: 'Sections', desc: 'Pre-built page blocks', icon: LayoutList },
                    { value: 'custom', label: 'Custom', desc: 'Saved components', icon: Box },
                  ] as const).map((opt) => {
                    const Icon = opt.icon
                    return (
                      <SelectItem key={opt.value} value={opt.value} className="py-2">
                        <div className="flex items-center gap-2">
                          <div className="h-6 w-6 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
                            <Icon className="h-3.5 w-3.5 text-primary" />
                          </div>
                          <div className="flex flex-col">
                            <span className="text-xs font-medium leading-tight">{opt.label}</span>
                            <span className="text-[10px] text-muted-foreground leading-tight">{opt.desc}</span>
                          </div>
                        </div>
                      </SelectItem>
                    )
                  })}
                </SelectContent>
              </Select>
              {!isMobile && (
                <div className="flex gap-0.5 bg-muted/50 rounded-lg p-0.5 shrink-0">
                  <button title="Grid view" onClick={() => setPaletteView('grid')} className={cn('h-6 w-6 rounded-md flex items-center justify-center transition-all', paletteView === 'grid' ? 'bg-background shadow-sm' : 'text-muted-foreground hover:text-foreground')}><Grid3x3 className="h-3 w-3" /></button>
                  <button title="List view" onClick={() => setPaletteView('list')} className={cn('h-6 w-6 rounded-md flex items-center justify-center transition-all', paletteView === 'list' ? 'bg-background shadow-sm' : 'text-muted-foreground hover:text-foreground')}><List className="h-3 w-3" /></button>
                </div>
              )}
            </div>
          </div>
          <ScrollArea className="flex-1">
            <div className={cn('px-2 pb-2', (isMobile || paletteView === 'grid') && elementTab !== 'sections' ? 'grid grid-cols-3 gap-1' : 'space-y-1.5')}>
              {elementTab !== 'custom' && elementTab !== 'sections' && filteredList.map((ft) => <PaletteItem key={`${ft.type}-${ft.label}`} ft={ft} viewMode={isMobile ? 'grid' : paletteView} />)}
              {/* Sections tab — pre-built blocks (click to insert) */}
              {elementTab === 'sections' && (
                <>
                  {SECTION_BLOCKS
                    .filter((b) => !searchPalette || b.name.toLowerCase().includes(searchPalette.toLowerCase()) || b.description.toLowerCase().includes(searchPalette.toLowerCase()))
                    .map((b) => (
                      <button key={b.id}
                        onClick={() => insertSectionBlock(b.build)}
                        className="w-full text-left flex items-start gap-2 rounded-lg border p-2.5 bg-background hover:bg-primary/5 hover:shadow-sm hover:border-primary/30 transition-all group"
                        title={b.description}>
                        <div className="h-8 w-8 rounded-md flex items-center justify-center shrink-0 text-white text-[10px] font-bold uppercase"
                          style={{ backgroundColor: b.accent }}>
                          {b.category.slice(0, 1)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-xs leading-tight truncate">{b.name}</p>
                          <p className="text-[10px] text-muted-foreground leading-tight mt-0.5 line-clamp-2">{b.description}</p>
                          <Badge variant="outline" className="text-[8px] h-4 px-1 mt-1 capitalize">{b.category}</Badge>
                        </div>
                        <Plus className="h-3 w-3 text-muted-foreground/40 group-hover:text-primary mt-1" />
                      </button>
                    ))
                  }
                </>
              )}
              {/* Custom components tab */}
              {elementTab === 'custom' && (
                <>
                  {customComponents.length === 0 ? (
                    <div className="col-span-3 text-center py-8 space-y-2">
                      <Package className="h-8 w-8 text-muted-foreground/20 mx-auto" />
                      <p className="text-xs text-muted-foreground">No custom components yet</p>
                      <p className="text-[10px] text-muted-foreground">Right-click an element and select "Save as Component"</p>
                    </div>
                  ) : (
                    customComponents.map((comp) => (
                      <div key={comp.id} className="flex items-center gap-2 rounded-lg px-2.5 py-2 hover:bg-primary/5 hover:shadow-sm group border border-transparent hover:border-primary/10 cursor-pointer transition-all"
                        onClick={() => insertCustomComponent(comp)}>
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-500/10 text-purple-600 shrink-0">
                          <Package className="h-3.5 w-3.5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-xs truncate">{comp.name}</p>
                          <p className="text-[10px] text-muted-foreground truncate">{comp.description || comp.element.type}</p>
                        </div>
                        <button onClick={(e) => { e.stopPropagation(); deleteCustomComponent(comp.id) }}
                          className="h-5 w-5 rounded flex items-center justify-center opacity-0 group-hover:opacity-100 hover:bg-destructive/10 transition-all">
                          <Trash2 className="h-3 w-3 text-muted-foreground" />
                        </button>
                      </div>
                    ))
                  )}
                </>
              )}
            </div>
            {elementTab !== 'custom' && filteredList.length === 0 && <p className="text-xs text-muted-foreground text-center py-8">No components found</p>}
          </ScrollArea>
        </>
      ) : (
        <>
          <div className="p-2">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <Input placeholder="Search layers..." className="h-8 text-xs pl-8" />
            </div>
          </div>
          <ScrollArea className="flex-1">
            <div className="px-2 py-1">
              <div className="flex items-center gap-2 py-1.5 px-1.5 mb-1 rounded-md bg-muted/30">
                <Globe className="h-3.5 w-3.5 text-muted-foreground" />
                <span className="text-xs font-semibold">{siteSettings.name}</span>
                <Badge variant="outline" className="text-[8px] h-4 px-1 ml-auto">{elements.length}</Badge>
              </div>
              {elements.map((el) => (
                <TreeItem key={el.id} el={el} depth={1}
                  isSelected={selectedId === el.id}
                  selectedId={selectedId}
                  onSelect={(id) => { setSelectedId(id); if (isMobile) setMobileLeftOpen(false) }} />
              ))}
            </div>
          </ScrollArea>
        </>
      )}
    </>
  )

  /* ── Shared right panel content ── */
  const rightPanelContent = (
    <RightPanel el={selectedElement} parentEl={selectedParent} onUpdate={updateElement} onDeselect={() => setSelectedId(null)} onSelectChild={(id) => setSelectedId(id)} onAddChild={addChildToElement} onRemoveChild={removeChildFromElement} onReorderChildren={reorderChildren} settings={siteSettings} onSettingsChange={updateSettings} theme={theme} onThemeChange={updateTheme} onSwitchPage={switchPage} onAddPage={addPage} onDeletePage={deletePage} onRenamePage={renamePage} onDuplicatePage={duplicatePage} onShowCodeExport={() => setShowCodeExport(true)} siteId={siteId} />
  )

  // ── Find/replace dialog ──
  const [findOpen, setFindOpen] = useState(false)
  const [findQuery, setFindQuery] = useState('')
  const [replaceText, setReplaceText] = useState('')

  // ── Builder context: inline edit + selection + clipboard + lock/hide ops ──
  const [inlineEditId, setInlineEditId] = useState<string | null>(null)
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [hasClipboardItem, setHasClipboardItem] = useState<boolean>(hasClipboard())
  const [snapEnabled, setSnapEnabled] = useState<boolean>(true)

  React.useEffect(() => subscribeClipboard(() => setHasClipboardItem(hasClipboard())), [])

  // Load Google Fonts referenced by the active theme
  React.useEffect(() => {
    if (theme.fontFamily) loadGoogleFont(theme.fontFamily)
    if (theme.headingFont) loadGoogleFont(theme.headingFont)
  }, [theme.fontFamily, theme.headingFont])

  // Keep single-selection in sync with multi-selection set
  React.useEffect(() => {
    if (selectedId) setSelectedIds((prev) => prev.size === 1 && prev.has(selectedId) ? prev : new Set([selectedId]))
    else if (selectedIds.size > 0) setSelectedIds(new Set())
  }, [selectedId])

  /* Recursive helpers — work at any depth in the tree */
  const removeAnywhere = useCallback((els: WebElement[], id: string): WebElement[] => {
    return els.flatMap((e) => {
      if (e.id === id) return []
      if (e.children) {
        const newChildren = removeAnywhere(e.children, id)
        if (newChildren !== e.children) return [{ ...e, children: newChildren }]
      }
      return [e]
    })
  }, [])

  const insertBeforeAnywhere = useCallback((els: WebElement[], targetId: string, newEl: WebElement): WebElement[] => {
    const result: WebElement[] = []
    let inserted = false
    for (const e of els) {
      if (e.id === targetId) {
        result.push(newEl); result.push(e); inserted = true
      } else if (e.children) {
        const newChildren = insertBeforeAnywhere(e.children, targetId, newEl)
        if (newChildren !== e.children) { result.push({ ...e, children: newChildren }); inserted = true }
        else result.push(e)
      } else {
        result.push(e)
      }
    }
    return inserted ? result : els
  }, [])

  const insertAfterAnywhere = useCallback((els: WebElement[], targetId: string, newEl: WebElement): WebElement[] => {
    const result: WebElement[] = []
    let inserted = false
    for (const e of els) {
      if (e.id === targetId) {
        result.push(e); result.push(newEl); inserted = true
      } else if (e.children) {
        const newChildren = insertAfterAnywhere(e.children, targetId, newEl)
        if (newChildren !== e.children) { result.push({ ...e, children: newChildren }); inserted = true }
        else result.push(e)
      } else {
        result.push(e)
      }
    }
    return inserted ? result : els
  }, [])

  const insertIntoAnywhere = useCallback((els: WebElement[], parentId: string, newEl: WebElement): WebElement[] => {
    return els.map((e) => {
      if (e.id === parentId) return { ...e, children: [...(e.children || []), newEl] }
      if (e.children) {
        const newChildren = insertIntoAnywhere(e.children, parentId, newEl)
        if (newChildren !== e.children) return { ...e, children: newChildren }
      }
      return e
    })
  }, [])

  const cutElement = useCallback((id: string) => {
    const target = _deepFind(elements, id); if (!target) return
    setClipboard(target)
    updateElements(removeAnywhere(elements, id))
    if (selectedId === id) setSelectedId(null)
  }, [elements, selectedId, removeAnywhere, updateElements])

  const copyElement = useCallback((id: string) => {
    const target = _deepFind(elements, id); if (!target) return
    setClipboard(target)
    toast.success('Copied to clipboard')
  }, [elements])

  const pasteAfter = useCallback((id: string) => {
    const item = getClipboard(); if (!item) return
    updateElements(insertAfterAnywhere(elements, id, item))
    setSelectedId(item.id)
  }, [elements, insertAfterAnywhere, updateElements])

  const pasteInto = useCallback((id: string) => {
    const item = getClipboard(); if (!item) return
    const parent = _deepFind(elements, id); if (!parent) return
    if (!HAS_CHILDREN(parent.type)) { pasteAfter(id); return }
    updateElements(insertIntoAnywhere(elements, id, item))
    setSelectedId(item.id)
  }, [elements, insertIntoAnywhere, updateElements, pasteAfter])

  const duplicateAnywhere = useCallback((id: string) => {
    const target = _deepFind(elements, id); if (!target) return
    const copy = deepClone(target)
    updateElements(insertAfterAnywhere(elements, id, copy))
    setSelectedId(copy.id)
  }, [elements, insertAfterAnywhere, updateElements])

  const toggleHidden = useCallback((id: string) => {
    const target = _deepFind(elements, id); if (!target) return
    updateElement(id, { hidden: !target.hidden })
  }, [elements, updateElement])

  const toggleLocked = useCallback((id: string) => {
    const target = _deepFind(elements, id); if (!target) return
    updateElement(id, { locked: !target.locked })
  }, [elements, updateElement])

  const deleteAnywhere = useCallback((id: string) => {
    updateElements(removeAnywhere(elements, id))
    if (selectedId === id) setSelectedId(null)
  }, [elements, selectedId, removeAnywhere, updateElements])

  const toggleSelection = useCallback((id: string, additive: boolean) => {
    if (additive) {
      setSelectedIds((prev) => {
        const next = new Set(prev)
        if (next.has(id)) next.delete(id); else next.add(id)
        return next
      })
      setSelectedId(id)
    } else {
      setSelectedId(id)
      setSelectedIds(new Set([id]))
    }
  }, [])

  const deleteAllSelected = useCallback(() => {
    if (selectedIds.size === 0) return
    let next = elements
    for (const id of Array.from(selectedIds)) next = removeAnywhere(next, id)
    updateElements(next)
    setSelectedId(null); setSelectedIds(new Set())
  }, [selectedIds, elements, removeAnywhere, updateElements])

  const duplicateAllSelected = useCallback(() => {
    if (selectedIds.size === 0) return
    let next = elements
    for (const id of Array.from(selectedIds)) {
      const target = _deepFind(next, id); if (!target) continue
      const copy = deepClone(target)
      next = insertAfterAnywhere(next, id, copy)
    }
    updateElements(next)
  }, [selectedIds, elements, insertAfterAnywhere, updateElements])

  /** Move an element to a new location at any depth. Used by the Layers tree
   *  drag-drop. Rejects no-op moves (source == target) and cycles (target
   *  is a descendant of source). */
  const moveElementTo = useCallback((sourceId: string, targetId: string, position: 'before' | 'after' | 'inside') => {
    if (sourceId === targetId) return
    const source = _deepFind(elements, sourceId)
    if (!source) return
    // Cycle check — target must not live inside source
    const isDescendant = (root: WebElement, id: string): boolean => {
      if (root.id === id) return true
      return root.children?.some((c) => isDescendant(c, id)) || false
    }
    if (isDescendant(source, targetId)) {
      toast.error("Can't move an element into one of its own descendants")
      return
    }
    let next = removeAnywhere(elements, sourceId)
    if (position === 'inside') {
      next = insertIntoAnywhere(next, targetId, source)
    } else if (position === 'before') {
      next = insertBeforeAnywhere(next, targetId, source)
    } else {
      next = insertAfterAnywhere(next, targetId, source)
    }
    updateElements(next)
    setSelectedId(sourceId)
  }, [elements, removeAnywhere, insertIntoAnywhere, insertBeforeAnywhere, insertAfterAnywhere, updateElements])

  const builderCtxValue = useMemo<BuilderCtxValue>(() => ({
    inlineEditId,
    setInlineEditId,
    commitInline: (id, content) => updateElement(id, { content }),
    selectedIds,
    toggleSelection,
    cutElement, copyElement, pasteAfter, pasteInto, duplicateAnywhere,
    toggleHidden, toggleLocked, deleteAnywhere,
    hasClipboardItem,
    deleteAllSelected, duplicateAllSelected,
    snapEnabled, setSnapEnabled,
    overFieldId, dropPosition, dropSide,
    moveElementTo,
  }), [inlineEditId, updateElement, selectedIds, toggleSelection, cutElement, copyElement,
       pasteAfter, pasteInto, duplicateAnywhere, toggleHidden, toggleLocked, deleteAnywhere,
       hasClipboardItem, deleteAllSelected, duplicateAllSelected, snapEnabled,
       overFieldId, dropPosition, dropSide, moveElementTo])

  // Element-aware keyboard shortcuts (cut/copy/paste/duplicate/delete/arrow-nudge)
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      const inEditor = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)
      if (inEditor) return
      if (e.key === 'Delete' && selectedId) { e.preventDefault(); deleteAnywhere(selectedId); return }
      if (e.ctrlKey && (e.key === 'c' || e.key === 'C') && selectedId) { e.preventDefault(); copyElement(selectedId); return }
      if (e.ctrlKey && (e.key === 'x' || e.key === 'X') && selectedId) { e.preventDefault(); cutElement(selectedId); return }
      if (e.ctrlKey && (e.key === 'd' || e.key === 'D') && selectedId) { e.preventDefault(); duplicateAnywhere(selectedId); return }
      if (e.ctrlKey && (e.key === 'v' || e.key === 'V') && selectedId) {
        e.preventDefault()
        if (e.shiftKey) pasteInto(selectedId); else pasteAfter(selectedId)
        return
      }
      if (selectedId && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
        const target = _deepFind(elements, selectedId); if (!target) return
        e.preventDefault()
        const delta = e.key === 'ArrowRight' ? 1 : -1
        const nc = Math.max(1, Math.min(12, (target.columns || 12) + delta))
        if (nc !== target.columns) updateElement(selectedId, { columns: nc })
      }
    }
    window.addEventListener('keydown', handler); return () => window.removeEventListener('keydown', handler)
  }, [selectedId, deleteAnywhere, copyElement, cutElement, duplicateAnywhere, pasteInto, pasteAfter, elements, updateElement])

  return (
    <BuilderCtx.Provider value={builderCtxValue}>
    {/* Snap-to-grid guides — appear during resize via data-resizing attribute */}
    <style>{`
      [data-canvas-grid][data-resizing], [data-children-grid][data-resizing] {
        position: relative;
      }
      [data-canvas-grid][data-resizing]::before, [data-children-grid][data-resizing]::before {
        content: '';
        position: absolute;
        inset: 0;
        pointer-events: none;
        z-index: 60;
        background-image: repeating-linear-gradient(to right,
          rgba(59,130,246,0.18) 0px, rgba(59,130,246,0.18) 1px,
          transparent 1px, transparent calc(100% / 12));
      }
    `}</style>
    <TooltipProvider delayDuration={0}>
    <div className="flex h-screen flex-col bg-background overflow-hidden">

      {/* ═══ TOP HEADER BAR ═══ */}
      <div className="h-12 border-b flex items-center justify-between px-2 md:px-3 bg-background shrink-0 z-50">
        {/* Left */}
        <div className="flex items-center gap-1.5 md:gap-2 min-w-0">
          {/* Mobile: sidebar toggle */}
          {isMobile && (
            <Sheet open={mobileLeftOpen} onOpenChange={setMobileLeftOpen}>
              <SheetTrigger asChild>
                <button className="h-8 w-8 rounded-md flex items-center justify-center text-muted-foreground hover:bg-muted shrink-0"><PanelLeft className="h-4 w-4" /></button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[280px] p-0 flex flex-col">{sidebarContent}</SheetContent>
            </Sheet>
          )}
          <Link
            to={
              siteId ? '/recruitment/advance-website-sites'
              : templateId ? '/recruitment/advance-website-templates'
              : '/recruitment/dashboard'
            }
            className="flex items-center text-muted-foreground hover:text-foreground transition-colors shrink-0"
            title={siteId ? 'Back to sites' : templateId ? 'Back to templates' : 'Back to dashboard'}
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div className="h-5 w-px bg-border hidden md:block" />
          <div className="flex items-center gap-1.5 min-w-0">
            <div className="h-6 w-6 rounded-md bg-primary flex items-center justify-center shrink-0"><Globe className="h-3.5 w-3.5 text-primary-foreground" /></div>
            <span className="text-sm font-semibold truncate hidden sm:block">{siteSettings.name}</span>
          </div>
          {siteSummary && (
            <Badge variant="secondary" className="text-[9px] h-5 shrink-0 hidden md:flex gap-1 font-mono">
              /site/{siteSummary.slug}
            </Badge>
          )}
          {template && !siteId && (
            <Badge variant="secondary" className="text-[9px] h-5 shrink-0 hidden md:flex gap-1">
              <Wand2 className="h-2.5 w-2.5" />
              Template · {template.name}
            </Badge>
          )}
          <Badge variant="outline" className="text-[9px] h-5 shrink-0 hidden lg:flex">{siteSettings.pages.find((p) => p.id === siteSettings.activePageId)?.name || 'Home'}</Badge>
        </div>

        {/* Center — View mode + device */}
        <div className="flex items-center gap-0.5 md:gap-1 bg-muted/50 rounded-lg p-0.5">
          {([
            { id: 'edit', icon: Pencil, tip: 'Edit' },
            { id: 'preview', icon: Eye, tip: 'Preview' },
            { id: 'code', icon: Code2, tip: 'Code' },
          ] as const).map(({ id, icon: Icon, tip }) => {
            const isActive = id === 'edit' ? !showPreview && !showJson : id === 'preview' ? showPreview : showJson
            return (
              <Tooltip key={id}>
                <TooltipTrigger asChild>
                  <button onClick={() => { setShowPreview(id === 'preview' ? !showPreview : false); setShowJson(id === 'code' ? !showJson : false) }}
                    className={cn('flex h-7 items-center gap-1.5 rounded-md px-2 md:px-3 text-xs font-medium transition-all',
                      isActive ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground')}>
                    <Icon className="h-3.5 w-3.5" /><span className="hidden md:inline">{tip}</span>
                  </button>
                </TooltipTrigger>
                <TooltipContent side="bottom" className="text-[10px]">{tip} mode</TooltipContent>
              </Tooltip>
            )
          })}
          <div className="w-px h-4 bg-border mx-0.5 hidden sm:block" />
          {([
            { id: 'desktop', icon: Monitor },
            { id: 'tablet', icon: Tablet },
            { id: 'mobile', icon: Smartphone },
          ] as const).map(({ id, icon: Icon }) => (
            <Tooltip key={id}>
              <TooltipTrigger asChild>
                <button onClick={() => setDevice(id)} className={cn('h-7 w-7 items-center justify-center rounded-md transition-all hidden sm:flex',
                  device === id ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground')}>
                  <Icon className="h-3.5 w-3.5" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="text-[10px] capitalize">{id}</TooltipContent>
            </Tooltip>
          ))}
        </div>

        {/* Right */}
        <div className="flex items-center gap-0.5 md:gap-1">
          <div className="flex items-center gap-0.5">
            <Tooltip><TooltipTrigger asChild>
              <button onClick={undo} disabled={historyIdx <= 0} className={cn('h-7 w-7 rounded-md flex items-center justify-center transition-colors', historyIdx <= 0 ? 'text-muted-foreground/25' : 'text-muted-foreground hover:bg-muted')}><Undo2 className="h-3.5 w-3.5" /></button>
            </TooltipTrigger><TooltipContent side="bottom" className="text-[10px]">Undo</TooltipContent></Tooltip>
            <Tooltip><TooltipTrigger asChild>
              <button onClick={redo} disabled={historyIdx >= history.length - 1} className={cn('h-7 w-7 rounded-md flex items-center justify-center transition-colors', historyIdx >= history.length - 1 ? 'text-muted-foreground/25' : 'text-muted-foreground hover:bg-muted')}><Redo2 className="h-3.5 w-3.5" /></button>
            </TooltipTrigger><TooltipContent side="bottom" className="text-[10px]">Redo</TooltipContent></Tooltip>
          </div>

          {/* Zoom — hidden on mobile */}
          <div className="items-center gap-0.5 mx-1 hidden md:flex">
            <div className="h-5 w-px bg-border mr-1" />
            <button onClick={() => setZoom(Math.max(50, zoom - 10))} className="h-6 w-6 rounded flex items-center justify-center text-muted-foreground hover:bg-muted"><ZoomOut className="h-3 w-3" /></button>
            <span className="text-[10px] font-mono text-muted-foreground w-8 text-center">{zoom}%</span>
            <button onClick={() => setZoom(Math.min(150, zoom + 10))} className="h-6 w-6 rounded flex items-center justify-center text-muted-foreground hover:bg-muted"><ZoomIn className="h-3 w-3" /></button>
            <div className="h-5 w-px bg-border ml-1" />
          </div>

          {/* Advanced Features hub — all Tier 1-5 capabilities in one drawer */}
          <AdvancedFeaturesPanel />

          {/* Save status indicator */}
          {lastSavedAt && !hasUnsavedChanges && (
            <span className="text-[9px] text-muted-foreground hidden lg:inline ml-1">Saved</span>
          )}
          {hasUnsavedChanges && (
            <span className="text-[9px] text-amber-500 hidden lg:inline ml-1 flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse" />Unsaved
            </span>
          )}

          <Button size="sm" className={cn('h-7 text-xs gap-1.5 shadow-sm ml-1', hasUnsavedChanges && 'ring-1 ring-amber-400/50')} onClick={handleSave} disabled={isSaving}>
            {isSaving ? <span className="h-3 w-3 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" /> : <Save className="h-3 w-3" />}
            <span className="hidden sm:inline">{isSaving ? 'Saving...' : 'Save'}</span>
          </Button>

          <Button size="sm" variant={publishedAt ? 'outline' : 'default'} className="h-7 text-xs gap-1.5 ml-1 hidden sm:flex" onClick={handlePublish} disabled={isPublishing}>
            {isPublishing ? <span className="h-3 w-3 border-2 border-current/30 border-t-current rounded-full animate-spin" /> : <Share2 className="h-3 w-3" />}
            <span className="hidden md:inline">{isPublishing ? 'Publishing...' : publishedAt ? 'Update' : 'Publish'}</span>
          </Button>

          {/* Published badge */}
          {publishedAt && (
            <Tooltip><TooltipTrigger asChild>
              <button onClick={() => setShowPublishDialog(true)} className="h-5 px-1.5 rounded-full bg-emerald-500/10 text-emerald-600 text-[9px] font-semibold flex items-center gap-1 ml-0.5 hidden md:flex">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />Live
              </button>
            </TooltipTrigger><TooltipContent side="bottom" className="text-[10px]">Site is published — click to view URL</TooltipContent></Tooltip>
          )}

          {/* Mobile: right panel toggle */}
          {isMobile && (
            <Sheet open={mobileRightOpen} onOpenChange={setMobileRightOpen}>
              <SheetTrigger asChild>
                <button className="h-8 w-8 rounded-md flex items-center justify-center text-muted-foreground hover:bg-muted shrink-0 ml-0.5"><PanelRight className="h-4 w-4" /></button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[300px] p-0 flex flex-col">
                <div className="flex items-center justify-between px-3 py-2 border-b">
                  <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">{selectedElement ? 'Inspector' : 'Site'}</span>
                </div>
                {rightPanelContent}
              </SheetContent>
            </Sheet>
          )}
        </div>
      </div>

      <DndContext sensors={sensors} collisionDetection={collisionDetection} onDragStart={handleDragStart} onDragOver={handleDragOver} onDragEnd={handleDragEnd}>
        <div className="flex flex-1 overflow-hidden">

          {/* ═══ LEFT SIDEBAR (desktop/tablet only) ═══ */}
          {!isMobile && (
            leftCollapsed ? (
              <div className="w-10 shrink-0 border-r flex flex-col items-center py-2 bg-card">
                <Tooltip><TooltipTrigger asChild>
                  <button onClick={() => setLeftCollapsed(false)} className="h-8 w-8 rounded-md flex items-center justify-center text-muted-foreground hover:bg-muted"><PanelLeft className="h-4 w-4" /></button>
                </TooltipTrigger><TooltipContent side="right">Expand</TooltipContent></Tooltip>
              </div>
            ) : (
              <div className={cn('shrink-0 border-r flex flex-col bg-card transition-all', isTablet ? 'w-[220px]' : 'w-[260px]')}>
                {sidebarContent}
              </div>
            )
          )}

          {/* ═══ CENTER CANVAS ═══ */}
          <div className="flex-1 flex flex-col overflow-hidden min-w-0" onClick={() => setSelectedId(null)}>
            {/* Canvas ruler / info bar — hidden on mobile */}
            {!isMobile && (
              <div className="h-7 border-b flex items-center justify-between px-4 bg-muted/20 shrink-0">
                <div className="flex items-center gap-3">
                  <span className="text-[10px] text-muted-foreground font-mono">{device === 'desktop' ? siteSettings.canvasWidth === 'full' ? '100%' : `${siteSettings.canvasWidth}px` : device === 'tablet' ? '768px' : '375px'}</span>
                  <span className="text-[10px] text-muted-foreground">{elements.length} elements</span>
                </div>
                <div className="flex items-center gap-2">
                  {selectedId && <span className="text-[10px] text-primary font-medium">Selected: {selectedElement?.type}</span>}
                  <span className="text-[10px] text-muted-foreground font-mono">Zoom: {zoom}%</span>
                </div>
              </div>
            )}

            <ScrollArea className="flex-1 bg-[#f0f0f0]">
              <div className={cn('transition-all', isMobile ? 'p-2' : isTablet ? 'p-4' : 'p-8')} style={{ transform: `scale(${zoom / 100})`, transformOrigin: 'top center', minHeight: '100%' }}>
                <div className={cn('mx-auto transition-all', canvasWidth)}>

                  {showJson ? (
                    <Card className="shadow-lg"><CardContent className={cn(isMobile ? 'p-3' : 'p-6')}>
                      <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                        <div><p className="text-sm font-semibold">Page Schema</p><p className="text-xs text-muted-foreground">JSON output</p></div>
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm" onClick={() => { navigator.clipboard.writeText(JSON.stringify({ settings: siteSettings, theme, elements }, null, 2)); toast.success('Copied') }}><Copy className="mr-2 h-3.5 w-3.5" />Copy</Button>
                          <Button variant="outline" size="sm" onClick={() => {
                            const blob = new Blob([JSON.stringify({ settings: siteSettings, theme, elements }, null, 2)], { type: 'application/json' })
                            const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = `${siteSettings.name.toLowerCase().replace(/\s/g, '-')}.json`; a.click(); URL.revokeObjectURL(url)
                          }}><Download className="mr-2 h-3.5 w-3.5" />Download</Button>
                        </div>
                      </div>
                      <pre className="text-[11px] font-mono bg-[#1e1e2e] text-[#cdd6f4] rounded-lg p-3 md:p-5 overflow-auto max-h-[calc(100vh-200px)] whitespace-pre-wrap leading-relaxed">{JSON.stringify({ settings: siteSettings, theme, elements }, null, 2)}</pre>
                    </CardContent></Card>

                  ) : showPreview ? (
                    <div className="bg-white rounded-xl shadow-2xl overflow-hidden" style={{ fontFamily: theme.fontFamily, fontSize: `${theme.baseFontSize}px`, color: theme.textColor }}>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: isMobile ? '8px' : '16px' }}>
                        {elements.map((el) => <LiveElement key={el.id} el={el} theme={theme} device={device} interactive={true} />)}
                      </div>
                      {elements.length === 0 && (
                        <div className="flex flex-col items-center justify-center py-20 md:py-32 text-center text-muted-foreground">
                          <Globe className="h-12 w-12 md:h-16 md:w-16 opacity-10 mb-4" />
                          <p className="text-sm font-medium">Empty page</p>
                          <p className="text-xs mt-1">Add components in edit mode</p>
                        </div>
                      )}
                    </div>

                  ) : (
                    <div className={cn('bg-white shadow-lg border overflow-hidden', isMobile ? 'rounded-lg' : 'rounded-xl')}>
                      <div>
                        <CanvasDropZone
                          isOver={isOverCanvas && !!activePalette}
                          isEmpty={elements.length === 0}
                          dragKind={activePaletteType}
                          onQuickInsert={(t) => {
                            const ft = ALL_ELEMENTS.find((e) => e.type === t)
                            if (ft) insertElement(ft, null, 'after')
                          }}
                        >
                          <SortableContext items={elements.map((e) => e.id)} strategy={verticalListSortingStrategy}>
                            <div className="grid grid-cols-12" style={{ gap: isMobile ? '8px' : '16px' }} data-canvas-grid>
                              {elements.map((el) => (
                                <CanvasElement key={el.id} el={el}
                                  isSelected={selectedId === el.id}
                                  selectedId={selectedId}
                                  onSelect={() => setSelectedId(el.id)}
                                  onSelectChild={(id) => setSelectedId(id)}
                                  onRemove={() => removeElement(el.id)}
                                  onDuplicate={() => duplicateElement(el.id)}
                                  onSaveAsComponent={() => { setShowSaveComponentDialog(el.id); setSaveCompName(el.content?.split('\n')[0] || el.type); setSaveCompDesc('') }}
                                  onMoveUp={() => moveElement(el.id, -1)}
                                  onMoveDown={() => moveElement(el.id, 1)}
                                  onResize={(cols) => updateElement(el.id, { columns: cols })}
                                  onUpdate={updateElement}
                                  onReorderChildren={reorderChildren}
                                  showDropIndicator={isDragging && overFieldId === el.id}
                                  dropPosition={overFieldId === el.id ? dropPosition : null}
                                  responsiveCols={getResponsiveCols(el.columns)} />
                              ))}
                              {/* End-of-list drop indicator when dragging over canvas but not over any element */}
                              {isDragging && isOverCanvas && !overFieldId && elements.length > 0 && (
                                <div className="col-span-12 py-1"><DropLine /></div>
                              )}
                            </div>
                          </SortableContext>
                        </CanvasDropZone>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </ScrollArea>

            {/* ── Mobile bottom bar (quick actions) ── */}
            {isMobile && !showPreview && !showJson && (
              <div className="h-12 border-t bg-card flex items-center justify-around px-2 shrink-0">
                <button onClick={() => setMobileLeftOpen(true)} className="flex flex-col items-center gap-0.5 text-muted-foreground hover:text-foreground transition-colors">
                  <Plus className="h-4 w-4" />
                  <span className="text-[9px] font-medium">Add</span>
                </button>
                <button onClick={() => { if (selectedId) { setMobileRightOpen(true) } else { toast.info('Select an element first') } }}
                  className="flex flex-col items-center gap-0.5 text-muted-foreground hover:text-foreground transition-colors">
                  <Pencil className="h-4 w-4" />
                  <span className="text-[9px] font-medium">Edit</span>
                </button>
                <button onClick={() => setSidebarTab(sidebarTab === 'tree' ? 'elements' : 'tree')}
                  className="flex flex-col items-center gap-0.5 text-muted-foreground hover:text-foreground transition-colors"
                  onClickCapture={() => { setSidebarTab('tree'); setMobileLeftOpen(true) }}>
                  <Layers className="h-4 w-4" />
                  <span className="text-[9px] font-medium">Layers</span>
                </button>
                <button onClick={() => { setShowPreview(true); setShowJson(false) }}
                  className="flex flex-col items-center gap-0.5 text-muted-foreground hover:text-foreground transition-colors">
                  <Eye className="h-4 w-4" />
                  <span className="text-[9px] font-medium">Preview</span>
                </button>
                <button onClick={() => { setSelectedId(null); setMobileRightOpen(true) }}
                  className="flex flex-col items-center gap-0.5 text-muted-foreground hover:text-foreground transition-colors">
                  <Palette className="h-4 w-4" />
                  <span className="text-[9px] font-medium">Theme</span>
                </button>
              </div>
            )}
          </div>

          {/* ═══ RIGHT PANEL (desktop/tablet only) ═══ */}
          {!isMobile && (
            rightCollapsed ? (
              <div className="w-10 shrink-0 border-l flex flex-col items-center py-2 bg-card">
                <Tooltip><TooltipTrigger asChild>
                  <button onClick={() => setRightCollapsed(false)} className="h-8 w-8 rounded-md flex items-center justify-center text-muted-foreground hover:bg-muted"><PanelRight className="h-4 w-4" /></button>
                </TooltipTrigger><TooltipContent side="left">Expand</TooltipContent></Tooltip>
              </div>
            ) : (
              <div className={cn('shrink-0 border-l flex flex-col bg-card transition-all', isTablet ? 'w-[260px]' : 'w-[300px]')}>
                <div className="flex items-center justify-between px-3 py-1.5 border-b">
                  <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">{selectedElement ? 'Inspector' : 'Site'}</span>
                  <button onClick={() => setRightCollapsed(true)} className="h-6 w-6 rounded-md flex items-center justify-center text-muted-foreground hover:bg-muted"><PanelRightClose className="h-3.5 w-3.5" /></button>
                </div>
                {rightPanelContent}
              </div>
            )
          )}
        </div>

        {/* DragOverlay — a true ghost that follows the cursor smoothly.
             Distinguishes layout-level vs content-level palette drags via colour
             (primary vs accent) so the user knows which kind they're placing. */}
        <DragOverlay dropAnimation={null}>
          {activeElement ? (
            // Existing canvas element being relocated
            <div className="rounded-xl border-2 border-primary bg-background p-3 shadow-2xl shadow-primary/30 min-w-[200px] max-w-[280px] cursor-grabbing">
              <div className="flex items-center gap-2">
                {(() => { const I = TYPE_ICON_MAP[activeElement.type] || Layers; return <div className="h-7 w-7 rounded-lg bg-primary/15 flex items-center justify-center"><I className="h-3.5 w-3.5 text-primary" /></div> })()}
                <div className="min-w-0">
                  <p className="text-xs font-semibold capitalize">{activeElement.type.replace('-', ' ')}</p>
                  <p className="text-[10px] text-muted-foreground truncate">
                    {activeElement.content?.slice(0, 24) || 'Moving element…'}
                  </p>
                </div>
              </div>
            </div>
          ) : activePalette ? (
            // Palette item being placed
            <div className={cn(
              'rounded-xl border-2 px-4 py-2.5 shadow-2xl text-sm font-semibold flex items-center gap-2 cursor-grabbing',
              activePaletteType && IS_LAYOUT_LEVEL(activePaletteType)
                ? 'border-primary bg-primary/5 shadow-primary/30 text-primary'
                : 'border-amber-400 bg-amber-50 shadow-amber-400/30 text-amber-900',
            )}>
              <div className={cn(
                'h-6 w-6 rounded-lg flex items-center justify-center',
                activePaletteType && IS_LAYOUT_LEVEL(activePaletteType) ? 'bg-primary/15' : 'bg-amber-200',
              )}>
                <Plus className="h-3.5 w-3.5" />
              </div>
              <span>{activePalette}</span>
              {activePaletteType && (
                <Badge variant="outline" className="text-[9px] h-4 px-1 ml-1">
                  {IS_LAYOUT_LEVEL(activePaletteType) ? 'layout' : 'content'}
                </Badge>
              )}
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      {/* ═══ FIND / REPLACE DIALOG (Ctrl+F) ═══ */}
      <Dialog open={findOpen} onOpenChange={setFindOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><Search className="h-4 w-4" />Find &amp; Replace</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1">
              <Label className="text-[11px] text-muted-foreground">Find</Label>
              <Input value={findQuery} onChange={(e) => setFindQuery(e.target.value)} placeholder="Search text..." className="h-9 text-sm" autoFocus />
            </div>
            <div className="space-y-1">
              <Label className="text-[11px] text-muted-foreground">Replace with</Label>
              <Input value={replaceText} onChange={(e) => setReplaceText(e.target.value)} placeholder="Optional replacement..." className="h-9 text-sm" />
            </div>
            {findQuery && (() => {
              const matches: { id: string; type: string; preview: string }[] = []
              const walk = (els: WebElement[]) => {
                for (const el of els) {
                  if (el.content && el.content.toLowerCase().includes(findQuery.toLowerCase())) {
                    matches.push({ id: el.id, type: el.type, preview: el.content.slice(0, 60) })
                  }
                  if (el.children) walk(el.children)
                }
              }
              walk(elements)
              return (
                <>
                  <p className="text-xs text-muted-foreground">{matches.length} {matches.length === 1 ? 'match' : 'matches'}</p>
                  {matches.length > 0 && (
                    <div className="space-y-1 max-h-[300px] overflow-y-auto border rounded-lg p-1">
                      {matches.map((m) => (
                        <button key={m.id} onClick={() => { setSelectedId(m.id); setFindOpen(false) }}
                          className="block w-full text-left rounded px-2 py-1.5 text-xs hover:bg-primary/5 transition-colors">
                          <span className="text-[10px] font-mono text-muted-foreground mr-2">{m.type}</span>
                          <span className="truncate">{m.preview}</span>
                        </button>
                      ))}
                    </div>
                  )}
                  {matches.length > 0 && replaceText && (
                    <Button onClick={() => {
                      // Replace across all matched elements (recursive)
                      const replace = (els: WebElement[]): WebElement[] => els.map((el) => {
                        const updated: WebElement = { ...el }
                        if (el.content && el.content.toLowerCase().includes(findQuery.toLowerCase())) {
                          const re = new RegExp(findQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi')
                          updated.content = el.content.replace(re, replaceText)
                        }
                        if (el.children) updated.children = replace(el.children)
                        return updated
                      })
                      updateElements(replace(elements))
                      toast.success(`Replaced in ${matches.length} ${matches.length === 1 ? 'element' : 'elements'}`)
                      setFindOpen(false)
                    }} className="w-full gap-1.5">
                      <RotateCcw className="h-3.5 w-3.5" />Replace all ({matches.length})
                    </Button>
                  )}
                </>
              )
            })()}
            <p className="text-[10px] text-muted-foreground">Searches text content of every element on the active page.</p>
          </div>
        </DialogContent>
      </Dialog>

      {/* ═══ PUBLISH SUCCESS DIALOG ═══ */}
      {showPublishDialog && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm" onClick={() => setShowPublishDialog(false)}>
          <div className="bg-background rounded-2xl shadow-2xl border w-full max-w-md mx-4 p-6 space-y-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                  <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                </div>
                <div>
                  <h3 className="text-base font-semibold">Site Published!</h3>
                  <p className="text-xs text-muted-foreground">Your website is now live</p>
                </div>
              </div>
              <button onClick={() => setShowPublishDialog(false)} className="h-8 w-8 rounded-lg flex items-center justify-center hover:bg-muted"><X className="h-4 w-4" /></button>
            </div>

            <div className="rounded-lg border bg-muted/30 p-3 space-y-2">
              <Label className="text-[10px] text-muted-foreground uppercase tracking-wide">Site URL</Label>
              <div className="flex items-center gap-2">
                <div className="flex-1 flex items-center gap-2 rounded-md border bg-background px-3 py-2">
                  <Globe className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                  <span className="text-sm font-mono truncate">{window.location.origin}{publishedUrl}</span>
                </div>
                <Button size="sm" variant="outline" className="shrink-0 h-9" onClick={() => {
                  navigator.clipboard.writeText(`${window.location.origin}${publishedUrl}`)
                  toast.success('URL copied to clipboard')
                }}><Copy className="h-3.5 w-3.5" /></Button>
              </div>
            </div>

            {publishedAt && (
              <p className="text-[11px] text-muted-foreground text-center">
                Published {new Date(publishedAt).toLocaleDateString()} at {new Date(publishedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                {' '}&middot; Version {savedDraft?.version || 1}
              </p>
            )}

            <div className="flex gap-2">
              <Button variant="outline" className="flex-1 text-xs h-9" onClick={() => setShowPublishDialog(false)}>Close</Button>
              <Button className="flex-1 text-xs h-9 gap-1.5" onClick={() => { window.open(publishedUrl || '/website', '_blank'); setShowPublishDialog(false) }}>
                <ExternalLink className="h-3 w-3" />Open Site
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ═══ SAVE AS COMPONENT DIALOG ═══ */}
      {showSaveComponentDialog && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm" onClick={() => setShowSaveComponentDialog(null)}>
          <div className="bg-background rounded-2xl shadow-2xl border w-full max-w-sm mx-4 p-6 space-y-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-purple-500/10 flex items-center justify-center"><Package className="h-5 w-5 text-purple-600" /></div>
              <div><h3 className="text-base font-semibold">Save as Component</h3><p className="text-xs text-muted-foreground">Reuse this element across pages</p></div>
            </div>
            <div className="space-y-3">
              <div className="space-y-1"><Label className="text-xs">Component name</Label><Input value={saveCompName} onChange={(e) => setSaveCompName(e.target.value)} className="h-9" placeholder="My Component" autoFocus /></div>
              <div className="space-y-1"><Label className="text-xs">Description</Label><Input value={saveCompDesc} onChange={(e) => setSaveCompDesc(e.target.value)} className="h-9" placeholder="Brief description..." /></div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1 text-xs h-9" onClick={() => setShowSaveComponentDialog(null)}>Cancel</Button>
              <Button className="flex-1 text-xs h-9 gap-1.5" disabled={!saveCompName.trim()} onClick={() => {
                saveAsCustomComponent(showSaveComponentDialog, saveCompName.trim(), saveCompDesc.trim())
                setShowSaveComponentDialog(null)
              }}><Package className="h-3 w-3" />Save Component</Button>
            </div>
          </div>
        </div>
      )}

      {/* ═══ REACT CODE EXPORT DIALOG ═══ */}
      {showCodeExport && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm" onClick={() => setShowCodeExport(false)}>
          <div className="bg-background rounded-2xl shadow-2xl border w-full max-w-3xl mx-4 max-h-[85vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b shrink-0">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-blue-500/10 flex items-center justify-center"><Code2 className="h-5 w-5 text-blue-600" /></div>
                <div><h3 className="text-base font-semibold">React + TypeScript Export</h3><p className="text-xs text-muted-foreground">Generated code for all {siteSettings.pages.length} page(s)</p></div>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" className="text-xs gap-1.5" onClick={() => {
                  const currentPagesData = { ...pagesData, [siteSettings.activePageId]: elements }
                  const project: WebsiteProject = { settings: siteSettings, theme, elements, pages_data: currentPagesData, customComponents, publishedAt, updatedAt: new Date().toISOString(), createdAt: savedDraft?.createdAt || new Date().toISOString(), version: savedDraft?.version || 1 }
                  const code = generateReactCode(project)
                  navigator.clipboard.writeText(code)
                  toast.success('Code copied to clipboard')
                }}><Copy className="h-3 w-3" />Copy</Button>
                <Button variant="outline" size="sm" className="text-xs gap-1.5" onClick={() => {
                  const currentPagesData = { ...pagesData, [siteSettings.activePageId]: elements }
                  const project: WebsiteProject = { settings: siteSettings, theme, elements, pages_data: currentPagesData, customComponents, publishedAt, updatedAt: new Date().toISOString(), createdAt: savedDraft?.createdAt || new Date().toISOString(), version: savedDraft?.version || 1 }
                  const code = generateReactCode(project)
                  const blob = new Blob([code], { type: 'text/typescript' })
                  const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = `${siteSettings.name.toLowerCase().replace(/\s/g, '-')}.tsx`; a.click(); URL.revokeObjectURL(url)
                  toast.success('Downloaded .tsx file')
                }}><Download className="h-3 w-3" />Download .tsx</Button>
                <button onClick={() => setShowCodeExport(false)} className="h-8 w-8 rounded-lg flex items-center justify-center hover:bg-muted"><X className="h-4 w-4" /></button>
              </div>
            </div>
            <div className="flex-1 overflow-auto p-6 min-h-0">
              <pre className="text-[12px] font-mono bg-[#1e1e2e] text-[#cdd6f4] rounded-lg p-5 overflow-auto whitespace-pre-wrap leading-relaxed">
                {(() => {
                  const currentPagesData = { ...pagesData, [siteSettings.activePageId]: elements }
                  const project: WebsiteProject = { settings: siteSettings, theme, elements, pages_data: currentPagesData, customComponents, publishedAt, updatedAt: new Date().toISOString(), createdAt: savedDraft?.createdAt || new Date().toISOString(), version: savedDraft?.version || 1 }
                  return generateReactCode(project)
                })()}
              </pre>
            </div>
          </div>
        </div>
      )}
    </div>
    </TooltipProvider>
    </BuilderCtx.Provider>
  )
}

