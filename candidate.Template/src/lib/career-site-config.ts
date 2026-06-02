/**
 * Shared Career Site configuration — persisted in localStorage.
 * Used by both the admin Career Site editor and the public /careers page.
 */

export interface CareerSiteConfig {
  companyName: string
  tagline: string
  about: string
  email: string
  phone: string
  website: string
  address: string
  primaryColor: string
  accentColor: string
  bgColor: string
  textColor: string
  logoUrl: string
  coverUrl: string
  headerLayout: 'centered' | 'left-aligned'
  showHero: boolean
  jobListLayout: 'table' | 'cards' | 'compact'
  showSalary: boolean
  showApplicants: boolean
  showDeptFilter: boolean
  showLocationFilter: boolean
  showSearch: boolean
  applyBtnText: string
  applyBtnStyle: 'filled' | 'outline'
  footerLayout: 'simple' | 'detailed'
  footerText: string
  showPoweredBy: boolean
  showPrivacyLink: boolean
  showTermsLink: boolean
}

const STORAGE_KEY = 'tracket-career-site-config'

export const DEFAULT_CAREER_CONFIG: CareerSiteConfig = {
  companyName: 'Tracket',
  tagline: 'Building the future of HR technology',
  about: 'We are a fast-growing HR tech company building innovative recruitment solutions.',
  email: 'hr@tracket.io',
  phone: '+91 98765-43210',
  website: 'www.tracket.io',
  address: 'Purwokerto, Indonesia',
  primaryColor: '#0f766e',
  accentColor: '#10b981',
  bgColor: '#ffffff',
  textColor: '#1f2937',
  logoUrl: '',
  coverUrl: '',
  headerLayout: 'left-aligned',
  showHero: true,
  jobListLayout: 'table',
  showSalary: true,
  showApplicants: false,
  showDeptFilter: true,
  showLocationFilter: true,
  showSearch: true,
  applyBtnText: 'Apply Now',
  applyBtnStyle: 'filled',
  footerLayout: 'simple',
  footerText: '© 2026 Tracket. All rights reserved.',
  showPoweredBy: true,
  showPrivacyLink: true,
  showTermsLink: true,
}

export function saveCareerConfig(config: CareerSiteConfig): void {
  // Don't save blob URLs as they won't persist
  const toSave = {
    ...config,
    logoUrl: config.logoUrl.startsWith('blob:') ? '' : config.logoUrl,
    coverUrl: config.coverUrl.startsWith('blob:') ? '' : config.coverUrl,
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave))
}

export function loadCareerConfig(): CareerSiteConfig {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) return { ...DEFAULT_CAREER_CONFIG, ...JSON.parse(stored) }
  } catch {}
  return DEFAULT_CAREER_CONFIG
}

