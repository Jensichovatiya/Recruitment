/**
 * Website Builder — curated Google Fonts.
 * The list keeps high-traffic + visually-distinct fonts so the picker
 * is opinionated. The full Google Fonts catalogue is huge; this set
 * covers ~95% of typical site needs.
 */

export interface FontDef {
  /** CSS font-family value */
  family: string
  /** URL parameter form (e.g. "Inter:wght@400;600") */
  href: string
  category: 'sans' | 'serif' | 'display' | 'mono'
  preview: string
}

export const GOOGLE_FONTS: FontDef[] = [
  // Sans
  { family: 'Inter', href: 'Inter:wght@400;500;600;700', category: 'sans', preview: 'The quick brown fox' },
  { family: 'Roboto', href: 'Roboto:wght@400;500;700', category: 'sans', preview: 'The quick brown fox' },
  { family: 'Open Sans', href: 'Open+Sans:wght@400;600;700', category: 'sans', preview: 'The quick brown fox' },
  { family: 'Lato', href: 'Lato:wght@400;700', category: 'sans', preview: 'The quick brown fox' },
  { family: 'Poppins', href: 'Poppins:wght@400;500;600;700', category: 'sans', preview: 'The quick brown fox' },
  { family: 'Montserrat', href: 'Montserrat:wght@400;600;700', category: 'sans', preview: 'The quick brown fox' },
  { family: 'Nunito', href: 'Nunito:wght@400;600;700', category: 'sans', preview: 'The quick brown fox' },
  { family: 'Work Sans', href: 'Work+Sans:wght@400;600;700', category: 'sans', preview: 'The quick brown fox' },
  { family: 'DM Sans', href: 'DM+Sans:wght@400;500;700', category: 'sans', preview: 'The quick brown fox' },
  { family: 'Manrope', href: 'Manrope:wght@400;600;700', category: 'sans', preview: 'The quick brown fox' },
  // Serif
  { family: 'Playfair Display', href: 'Playfair+Display:wght@400;700', category: 'serif', preview: 'The quick brown fox' },
  { family: 'Merriweather', href: 'Merriweather:wght@400;700', category: 'serif', preview: 'The quick brown fox' },
  { family: 'Lora', href: 'Lora:wght@400;700', category: 'serif', preview: 'The quick brown fox' },
  { family: 'Cormorant Garamond', href: 'Cormorant+Garamond:wght@400;700', category: 'serif', preview: 'The quick brown fox' },
  { family: 'EB Garamond', href: 'EB+Garamond:wght@400;700', category: 'serif', preview: 'The quick brown fox' },
  { family: 'Source Serif Pro', href: 'Source+Serif+Pro:wght@400;700', category: 'serif', preview: 'The quick brown fox' },
  // Display
  { family: 'Bebas Neue', href: 'Bebas+Neue', category: 'display', preview: 'THE QUICK BROWN FOX' },
  { family: 'Righteous', href: 'Righteous', category: 'display', preview: 'The quick brown fox' },
  { family: 'Pacifico', href: 'Pacifico', category: 'display', preview: 'The quick brown fox' },
  { family: 'Lobster', href: 'Lobster', category: 'display', preview: 'The quick brown fox' },
  { family: 'Anton', href: 'Anton', category: 'display', preview: 'THE QUICK BROWN FOX' },
  { family: 'Oswald', href: 'Oswald:wght@400;600;700', category: 'display', preview: 'THE QUICK BROWN FOX' },
  // Monospace
  { family: 'JetBrains Mono', href: 'JetBrains+Mono:wght@400;700', category: 'mono', preview: 'The quick brown fox' },
  { family: 'Fira Code', href: 'Fira+Code:wght@400;500', category: 'mono', preview: 'The quick brown fox' },
  { family: 'Source Code Pro', href: 'Source+Code+Pro:wght@400;600', category: 'mono', preview: 'The quick brown fox' },
]

const LOADED_FONTS = new Set<string>()

/** Inject a Google Fonts <link> tag for the given font (no-op if already loaded). */
export function loadGoogleFont(family: string): void {
  if (LOADED_FONTS.has(family)) return
  const def = GOOGLE_FONTS.find((f) => f.family === family)
  if (!def) return
  const id = `gf-${def.family.replace(/[^a-z0-9]+/gi, '-')}`
  if (document.getElementById(id)) { LOADED_FONTS.add(family); return }
  const link = document.createElement('link')
  link.id = id
  link.rel = 'stylesheet'
  link.href = `https://fonts.googleapis.com/css2?family=${def.href}&display=swap`
  document.head.appendChild(link)
  LOADED_FONTS.add(family)
}

/** Find a Google Font definition by family. */
export function findFont(family: string | undefined): FontDef | null {
  if (!family) return null
  return GOOGLE_FONTS.find((f) => f.family === family) || null
}

