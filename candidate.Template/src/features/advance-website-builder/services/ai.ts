/**
 * Website Builder — AI Assist (text generation).
 * MVP: serves a curated bank of context-aware suggestions per element kind.
 * The signature matches typical LLM completion APIs so swapping in a real
 * Claude/OpenAI/Anthropic endpoint later is a one-line change.
 */

interface SuggestArgs {
  /** Element type — heading, paragraph, button, list, etc. */
  type: string
  /** Current content (used to bias toward similar tone/length) */
  current?: string
  /** Free-form user prompt (e.g. "more punchy") */
  prompt?: string
  /** Optional context — site name, page name, etc. */
  context?: { siteName?: string; pageName?: string }
}

const HEADINGS_BUSINESS = [
  'Build something worth shipping',
  'The smartest way to grow',
  'Made for ambitious teams',
  'Simple. Powerful. Yours.',
  'Where great ideas get built',
  'Move faster, with confidence',
  'Designed for real work',
  'Your idea. Beautifully built.',
]
const HEADINGS_ECOMM = [
  'Soft tones, bold statements',
  'Effortless style, every day',
  'Crafted for the modern wardrobe',
  'New season, fresh essentials',
  'Less is more — and made to last',
  'Pieces you\'ll wear forever',
]
const HEADINGS_AGENCY = [
  'Bold ideas. Brave brands.',
  'We design what people remember',
  'Strategy, story, and shape',
  'Big thinking for ambitious brands',
]

const PARAGRAPHS = [
  'A short, compelling pitch that hooks the reader and explains what they get — in two crisp sentences.',
  'We build elegant, fast products that feel obvious in hindsight. Made with care, shipped with confidence.',
  'Built for teams who care about the details. Simple to start, deep when you need it.',
  'Stop wrestling with tools that fight you. Start shipping with one that gets out of the way.',
  'Clear. Considered. Designed to feel inevitable.',
]

const BUTTONS = [
  'Get Started Free',
  'Start Free Trial',
  'See How It Works',
  'Talk to Sales',
  'Book a Demo',
  'Try It Now',
  'Join the Waitlist',
  'Learn More',
  'Add to Cart',
  'Shop the Collection',
]

const LISTS_FEATURES = [
  'Drag-and-drop builder\nReal-time collaboration\nOne-click publish\nCustom domains\n24/7 support',
  'Unlimited projects\n10 GB storage\nPriority support\nAdvanced analytics\nCustom branding',
  'Hand-picked materials\nSustainable packaging\nFree returns\nGlobal shipping\n10-year warranty',
]

function pick<T>(arr: T[]): T { return arr[Math.floor(Math.random() * arr.length)] }

/**
 * Returns up to N suggested rewrites/generations for the given element.
 * Synchronous so the picker can show options instantly.
 */
export function suggestText(args: SuggestArgs, count = 4): string[] {
  const out: string[] = []
  const seen = new Set<string>()
  const tries = count * 4
  for (let i = 0; i < tries && out.length < count; i++) {
    let text = ''
    if (args.type === 'heading') {
      const tone = (args.prompt || args.current || '').toLowerCase()
      if (/shop|store|product|sale|fashion|cart/.test(tone)) text = pick(HEADINGS_ECOMM)
      else if (/agency|studio|design|brand/.test(tone)) text = pick(HEADINGS_AGENCY)
      else text = pick(HEADINGS_BUSINESS)
    } else if (args.type === 'paragraph' || args.type === 'quote') {
      text = pick(PARAGRAPHS)
    } else if (args.type === 'button' || args.type === 'link') {
      text = pick(BUTTONS)
    } else if (args.type === 'list') {
      text = pick(LISTS_FEATURES)
    } else {
      text = pick(PARAGRAPHS)
    }
    if (!seen.has(text)) { seen.add(text); out.push(text) }
  }
  return out
}

/**
 * Async variant — placeholder for future Anthropic/OpenAI integration.
 * If a `window.__websiteAi` function is registered (e.g. by a deployed
 * harness), it'll be used; otherwise the local bank is returned.
 */
export async function suggestTextAsync(args: SuggestArgs, count = 4): Promise<string[]> {
  const fn = (typeof window !== 'undefined' ? (window as any).__websiteAi : null) as ((a: SuggestArgs, n: number) => Promise<string[]>) | null
  if (fn) {
    try { return await fn(args, count) } catch { /* fall through */ }
  }
  return new Promise((resolve) => setTimeout(() => resolve(suggestText(args, count)), 200))
}

