/**
 * Pure data — types, defaults, catalogues. No I/O, no React state.
 *
 * - Theme & settings defaults
 * - Starter templates (generic + e-commerce)
 * - Pre-built section blocks
 * - Stock photo catalogue
 * - Google Fonts catalogue
 *
 * Anything that compiles to a static array, object, or constant lives here.
 * Anything that touches localStorage, the network, or React goes in services/.
 */
export * from './theme-presets'
export * from './templates'
export * from './ecommerce-templates'
export * from './section-blocks'
export * from './stock-images'
export * from './google-fonts'

