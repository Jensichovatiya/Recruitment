/**
 * Default site settings + theme.
 * These seed every new site and provide the base from which user overrides
 * are diffed.
 */
import type { SiteSettings, SiteTheme } from '../types'

export const DEFAULT_SETTINGS: SiteSettings = {
  name: 'My Website',
  pageTitle: 'My Website',
  metaDescription: '',
  favicon: '',
  canvasWidth: '1200',
  pages: [
    { id: 'page-home', name: 'Home', slug: '/' },
  ],
  activePageId: 'page-home',
}

export const DEFAULT_THEME: SiteTheme = {
  primaryColor: '#3b82f6',
  secondaryColor: '#6b7280',
  bgColor: '#ffffff',
  textColor: '#111827',
  accentColor: '#10b981',
  mutedColor: '#f3f4f6',
  fontFamily: 'Inter',
  headingFont: 'Inter',
  baseFontSize: 16,
  borderRadius: 8,
  shadowStyle: 'subtle',
  spacing: 'comfortable',
}

/** Visual style presets the user can apply with one click in the theme panel. */
export const THEME_PRESETS: { name: string; theme: Partial<SiteTheme> }[] = [
  { name: 'Default', theme: { primaryColor: '#3b82f6', secondaryColor: '#6b7280', bgColor: '#ffffff', textColor: '#111827', accentColor: '#10b981', mutedColor: '#f3f4f6', fontFamily: 'Inter', headingFont: 'Inter', borderRadius: 8 } },
  { name: 'Midnight', theme: { primaryColor: '#818cf8', secondaryColor: '#94a3b8', bgColor: '#0f172a', textColor: '#e2e8f0', accentColor: '#34d399', mutedColor: '#1e293b', fontFamily: 'Inter', headingFont: 'Inter', borderRadius: 12 } },
  { name: 'Coral', theme: { primaryColor: '#f97316', secondaryColor: '#78716c', bgColor: '#fffbeb', textColor: '#292524', accentColor: '#f59e0b', mutedColor: '#fef3c7', fontFamily: 'Inter', headingFont: 'Playfair Display', borderRadius: 16 } },
  { name: 'Forest', theme: { primaryColor: '#059669', secondaryColor: '#6b7280', bgColor: '#f0fdf4', textColor: '#14532d', accentColor: '#16a34a', mutedColor: '#dcfce7', fontFamily: 'Inter', headingFont: 'Inter', borderRadius: 6 } },
  { name: 'Royal', theme: { primaryColor: '#7c3aed', secondaryColor: '#64748b', bgColor: '#faf5ff', textColor: '#1e1b4b', accentColor: '#c084fc', mutedColor: '#f3e8ff', fontFamily: 'Inter', headingFont: 'Playfair Display', borderRadius: 12 } },
  { name: 'Minimal', theme: { primaryColor: '#171717', secondaryColor: '#737373', bgColor: '#ffffff', textColor: '#171717', accentColor: '#404040', mutedColor: '#f5f5f5', fontFamily: 'Inter', headingFont: 'Inter', borderRadius: 0 } },
]

