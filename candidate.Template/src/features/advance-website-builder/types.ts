/**
 * Website Builder — canonical type definitions.
 *
 * This is the single source of truth for all builder data shapes.
 * Renderers (editor + public site), services (persistence), and the
 * page components all import from here.
 *
 * If you need a new field on a `WebElement`, add it here once and every
 * consumer picks it up automatically.
 */

/* ── Element model ─────────────────────────────────────────────────── */

export interface WebElement {
  /* Identity & nesting */
  id: string
  type: string
  tag?: string
  content?: string
  src?: string
  href?: string
  alt?: string
  children?: WebElement[]

  /* Layout — 12-col grid */
  columns: number

  /* Box / spacing */
  padding?: string
  paddingTop?: string
  paddingRight?: string
  paddingBottom?: string
  paddingLeft?: string
  margin?: string
  marginTop?: string
  marginRight?: string
  marginBottom?: string
  marginLeft?: string
  width?: string
  height?: string
  minHeight?: string
  maxWidth?: string
  gap?: string

  /* Visual */
  backgroundColor?: string
  backgroundGradient?: string
  backgroundImage?: string
  textColor?: string
  borderRadius?: string
  borderWidth?: string
  borderColor?: string
  borderStyle?: string
  boxShadow?: string
  opacity?: number

  /* Typography */
  fontSize?: string
  fontWeight?: string
  letterSpacing?: string
  lineHeight?: string
  textAlign?: 'left' | 'center' | 'right'
  textTransform?: 'none' | 'uppercase' | 'lowercase' | 'capitalize'

  /* Flex / grid behaviour */
  display?: 'block' | 'flex' | 'grid'
  flexDirection?: 'row' | 'column'
  justifyContent?: string
  alignItems?: string
  gridCols?: number

  /* Visibility */
  hidden?: boolean
  locked?: boolean

  /* Element-specific (link/button) */
  buttonVariant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive'
  buttonSize?: 'sm' | 'md' | 'lg'
  target?: '_blank' | '_self'

  /* Element-specific (image) */
  objectFit?: 'cover' | 'contain' | 'fill' | 'none'
  /** Cropping focus point — e.g. 'center', 'top right', '50% 25%' */
  objectPosition?: string

  /* Element-specific (section) */
  overlay?: boolean
  overlayColor?: string
  overlayOpacity?: number
  stickyNav?: boolean

  /* Custom HTML attributes */
  htmlId?: string
  cssClass?: string
  className?: string
  /** Inline CSS rules pasted by the user — merged into computed style */
  customCss?: string

  /* Animation */
  animation?: 'none' | 'fadeIn' | 'slideUp' | 'slideLeft' | 'scaleIn' | 'bounce'
  animationDuration?: number
  animationDelay?: number

  /* Free / absolute positioning (parent must establish containing block) */
  positionAbsolute?: boolean
  positionTop?: string
  positionLeft?: string

  /** Which item index is "active" — for tabs-block, carousel, etc. */
  activeIndex?: number

  /* Per-device responsive overrides — merged into the base when device matches */
  tablet?: Partial<Omit<WebElement, 'id' | 'type' | 'children' | 'tablet' | 'mobile'>>
  mobile?: Partial<Omit<WebElement, 'id' | 'type' | 'children' | 'tablet' | 'mobile'>>
}

/* ── Site model ────────────────────────────────────────────────────── */

export interface SitePage {
  id: string
  name: string
  slug: string
  /** Per-page <title> tag (falls back to settings.pageTitle). */
  title?: string
  /** Per-page meta description (falls back to settings.metaDescription). */
  description?: string
  /** Open Graph image URL for share previews. */
  ogImage?: string
  /** Hide page from any auto-generated nav. */
  hidden?: boolean
  /** Soft password gate (placeholder — not yet enforced). */
  password?: string
}

export interface SiteSettings {
  name: string
  pageTitle: string
  metaDescription: string
  favicon: string
  canvasWidth: 'full' | '1440' | '1200' | '1024'
  pages: SitePage[]
  activePageId: string
}

export interface SiteTheme {
  primaryColor: string
  secondaryColor: string
  bgColor: string
  textColor: string
  accentColor: string
  mutedColor: string
  fontFamily: string
  headingFont: string
  baseFontSize: number
  borderRadius: number
  shadowStyle: 'none' | 'subtle' | 'medium' | 'strong'
  spacing: 'compact' | 'comfortable' | 'spacious'
}

/* ── Saved-component reuse ─────────────────────────────────────────── */

export interface CustomComponent {
  id: string
  name: string
  /** Icon key from the builder's ICON_MAP */
  icon: string
  description: string
  /** The saved element tree (with children). */
  element: WebElement
  createdAt: string
}

/* ── Persisted project ─────────────────────────────────────────────── */

export interface WebsiteProject {
  settings: SiteSettings
  theme: SiteTheme
  /** Legacy single-page elements (kept for backward-compat with old drafts). */
  elements: WebElement[]
  /** Per-page elements keyed by page id — the source of truth post-migration. */
  pages_data: Record<string, WebElement[]>
  customComponents: CustomComponent[]
  publishedAt: string | null
  updatedAt: string
  createdAt: string
  version: number
}

/* ── Device / responsive helpers ───────────────────────────────────── */

export type Device = 'desktop' | 'tablet' | 'mobile'

/* ── Element catalogue (palette) ───────────────────────────────────── */

export type ElementCategory =
  | 'content' | 'layout' | 'composite'
  | 'advanced' | 'ecommerce'
  | 'sections' | 'custom'

export interface ElementTypeDef {
  type: string
  label: string
  desc?: string
  icon: React.ComponentType<{ className?: string }>
  defaultColumns: number
  category: ElementCategory
}

