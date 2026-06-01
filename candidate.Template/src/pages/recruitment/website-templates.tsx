/**
 * Website Templates — list of starter templates for the website builder.
 * Each card shows a live preview pulled from the template's saved draft
 * (or the seed if untouched). Clicking "Edit Template" opens the builder
 * loaded with that template; saving in the builder is reflected back here.
 */
import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Pencil, RotateCcw, Search, Globe, Sparkles, Plus, LayoutGrid,
} from 'lucide-react'
import { toast } from 'sonner'
import {
  WEBSITE_TEMPLATES, resolveTemplateProject, hasTemplateEdits, clearTemplateDraft,
  createSite,
  type WebsiteTemplate, type WebElement, type WebsiteProject,
} from '@/features/website-builder'

/* ── Helpers ────────────────────────────────────────────────────────── */

function findFirst(els: WebElement[], type: string, tag?: string): WebElement | null {
  for (const el of els) {
    if (el.type === type && (!tag || el.tag === tag)) return el
    if (el.children) {
      const found = findFirst(el.children, type, tag)
      if (found) return found
    }
  }
  return null
}

interface PreviewSummary {
  heroHeading: string
  heroParagraph: string
  ctaText: string
}

function summarize(project: WebsiteProject): PreviewSummary {
  const heading = findFirst(project.elements, 'heading', 'h1') || findFirst(project.elements, 'heading')
  const paragraphs = (() => {
    const out: WebElement[] = []
    const walk = (els: WebElement[]) => els.forEach((el) => {
      if (el.type === 'paragraph') out.push(el)
      if (el.children) walk(el.children)
    })
    walk(project.elements)
    return out
  })()
  const heroPara = paragraphs.find((p) => (p.fontSize || '').includes('px') && parseFloat(p.fontSize || '0') >= 16) || paragraphs[1] || paragraphs[0]
  const button = findFirst(project.elements, 'button')
  return {
    heroHeading: (heading?.content || project.settings.name || 'Untitled').replace(/\n/g, ' '),
    heroParagraph: (heroPara?.content || project.settings.metaDescription || '').replace(/\n/g, ' '),
    ctaText: button?.content || 'Get Started',
  }
}

/* ── Mini preview card ─────────────────────────────────────────────── */

function TemplatePreview({ project, accent }: { project: WebsiteProject; accent: string }) {
  const { theme } = project
  const summary = summarize(project)
  return (
    <div
      className="relative h-44 w-full overflow-hidden border-b"
      style={{ backgroundColor: theme.bgColor, color: theme.textColor, fontFamily: `${theme.fontFamily}, system-ui, sans-serif` }}
    >
      {/* faux navbar */}
      <div className="flex items-center justify-between px-4 py-2 border-b" style={{ borderColor: `${accent}22` }}>
        <span className="text-[11px] font-bold tracking-tight" style={{ color: theme.textColor }}>
          {project.settings.name}
        </span>
        <div className="flex gap-2">
          <span className="text-[9px] opacity-60">Home</span>
          <span className="text-[9px] opacity-60">About</span>
          <span
            className="text-[9px] font-semibold rounded px-2 py-0.5"
            style={{ backgroundColor: accent, color: '#fff' }}
          >
            {summary.ctaText.length > 12 ? 'Start' : summary.ctaText}
          </span>
        </div>
      </div>
      {/* hero summary */}
      <div className="flex flex-col gap-1.5 px-4 py-3">
        <span
          className="text-[8px] font-bold tracking-widest uppercase"
          style={{ color: accent }}
        >
          {project.settings.pageTitle.split('—')[0].trim()}
        </span>
        <p
          className="text-[15px] font-bold leading-tight line-clamp-2"
          style={{ letterSpacing: '-0.02em', color: theme.textColor, fontFamily: `${theme.headingFont}, system-ui, sans-serif` }}
        >
          {summary.heroHeading}
        </p>
        <p
          className="text-[10px] line-clamp-2 leading-snug"
          style={{ color: theme.textColor, opacity: 0.65 }}
        >
          {summary.heroParagraph}
        </p>
      </div>
      {/* color swatches */}
      <div className="absolute bottom-2 left-4 flex gap-1">
        {[theme.primaryColor, theme.accentColor, theme.mutedColor, theme.textColor].map((c, i) => (
          <span
            key={i}
            className="h-3 w-3 rounded-full border"
            style={{ backgroundColor: c, borderColor: 'rgba(0,0,0,0.1)' }}
          />
        ))}
      </div>
    </div>
  )
}

/* ── Card ──────────────────────────────────────────────────────────── */

function TemplateCard({
  template,
  refreshKey,
  onReset,
}: {
  template: WebsiteTemplate
  refreshKey: number
  onReset: (id: string) => void
}) {
  const navigate = useNavigate()
  const project = useMemo(
    () => resolveTemplateProject(template.id)!,
    // refreshKey forces re-resolve after save/reset
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [template.id, refreshKey],
  )
  const edited = useMemo(() => hasTemplateEdits(template.id), [template.id, refreshKey])

  const handleUseTemplate = () => {
    const id = createSite({ fromTemplateId: template.id, name: template.name, thumbnailColor: template.accent })
    toast.success(`Created new site from "${template.name}"`)
    navigate(`/recruitment/website-builder?site=${id}`)
  }

  return (
    <Card className="group overflow-hidden transition-shadow hover:shadow-lg flex flex-col">
      <TemplatePreview project={project} accent={template.accent} />
      <CardContent className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-semibold truncate">{template.name}</h3>
            </div>
            <p className="text-xs text-muted-foreground line-clamp-2 mt-1">
              {template.description}
            </p>
          </div>
          <Badge
            variant="outline"
            className="text-[10px] capitalize shrink-0"
            style={{ borderColor: `${template.accent}55`, color: template.accent }}
          >
            {template.category}
          </Badge>
        </div>

        <div className="flex items-center gap-2 mt-auto pt-2">
          <Button size="sm" className="flex-1 gap-1.5" onClick={handleUseTemplate}>
            <Plus className="h-3.5 w-3.5" />
            Use Template
          </Button>
          <Button
            asChild
            variant="outline"
            size="sm"
            className="gap-1.5"
            title="Open template in builder (changes are saved to the template, not a site)"
          >
            <Link to={`/recruitment/website-builder?template=${template.id}`}>
              <Pencil className="h-3.5 w-3.5" />
            </Link>
          </Button>
          {edited && (
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5"
              onClick={() => onReset(template.id)}
              title="Discard your edits and restore the original template"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

/* ── Page ──────────────────────────────────────────────────────────── */

const CATEGORIES = ['all', 'business', 'agency', 'portfolio', 'ecommerce', 'recruitment', 'restaurant'] as const
type Category = typeof CATEGORIES[number]

export default function WebsiteTemplatesPage() {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState<Category>('all')
  const [refreshKey, setRefreshKey] = useState(0)

  // Refresh previews when the user comes back to this tab from the builder.
  useEffect(() => {
    const onFocus = () => setRefreshKey((k) => k + 1)
    const onStorage = (e: StorageEvent) => {
      if (e.key && e.key.startsWith('tracket-website-template-')) {
        setRefreshKey((k) => k + 1)
      }
    }
    window.addEventListener('focus', onFocus)
    window.addEventListener('storage', onStorage)
    return () => {
      window.removeEventListener('focus', onFocus)
      window.removeEventListener('storage', onStorage)
    }
  }, [])

  const filtered = WEBSITE_TEMPLATES.filter((t) => {
    if (category !== 'all' && t.category !== category) return false
    if (search) {
      const q = search.toLowerCase()
      return t.name.toLowerCase().includes(q) || t.description.toLowerCase().includes(q)
    }
    return true
  })

  const handleReset = (id: string) => {
    clearTemplateDraft(id)
    setRefreshKey((k) => k + 1)
    toast.success('Template reset to default')
  }

  return (
    <div className="flex flex-col gap-5 p-6">
      {/* ── Header ── */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            <h1 className="text-2xl font-bold tracking-tight">Website Templates</h1>
          </div>
          <p className="text-sm text-muted-foreground mt-1 max-w-2xl">
            Click "Use Template" to spin up a new site pre-loaded with that design. Each site is independent.
          </p>
        </div>
        <Button asChild variant="outline" size="sm" className="gap-1.5">
          <Link to="/recruitment/website-sites">
            <LayoutGrid className="h-3.5 w-3.5" />
            My Sites
          </Link>
        </Button>
      </div>

      {/* ── Filters ── */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search templates..."
            className="pl-8 h-9"
          />
        </div>
        <Tabs value={category} onValueChange={(v) => setCategory(v as Category)}>
          <TabsList className="h-9">
            {CATEGORIES.map((c) => (
              <TabsTrigger key={c} value={c} className="text-xs capitalize px-3">
                {c}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      {/* ── Grid ── */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
          <Globe className="h-10 w-10 opacity-30 mb-3" />
          <p className="text-sm">No templates match your search.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((t) => (
            <TemplateCard key={t.id} template={t} refreshKey={refreshKey} onReset={handleReset} />
          ))}
        </div>
      )}
    </div>
  )
}

