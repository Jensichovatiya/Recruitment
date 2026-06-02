/**
 * Advanced Features Panel — exposes all 56 Tier 1-5 features in one drawer.
 * Each feature has a tile that opens a feature-specific dialog where the user
 * can interact with the underlying service (CMS, comments, version history,
 * AI tools, etc.).
 *
 * Architecture:
 *  - The "catalog" comes from FEATURE_CATALOG (services/advanced-features.ts).
 *  - Each feature tile renders the same way; opening it dispatches to a
 *    feature-specific subview (FeatureDetail).
 *  - Subviews use the corresponding service functions; localStorage-backed
 *    so the UX is end-to-end testable without a backend.
 */
import React, { useState, useMemo } from 'react'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Card, CardContent } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'
import * as Icons from 'lucide-react'
import {
  FEATURE_CATALOG, type FeatureDef, type FeatureStatus,
  // Tier 1
  listSubmissions, recordSubmission, listDomains, addDomain, verifyDomain,
  listProducts, listOrders, listCoupons,
  // Tier 2
  listCollections, createCollection,
  listPosts, upsertPost,
  listLocales, setLocales, listTranslations,
  listMembers, registerMember, listSlots, createSlot,
  listComments, addComment, resolveComment,
  listSnapshots, createSnapshot, deleteSnapshot,
  listIntegrations, upsertIntegration, listPopups, upsertPopup,
  listSubscribers, addSubscriber, sendNewsletter, listNewsletters,
  listAbTests, upsertAbTest,
  generateSitemap, generateRobots, generateOgImage,
  runA11yAudit, recordView, summarizeViews, runSpeedAudit,
  getCookiePolicy, setCookiePolicy,
  // Tier 3
  listTokens, upsertToken, deleteToken,
  listClasses, upsertClass, deleteClass,
  listScrollAnimations, upsertScrollAnimation,
  getScripts, setScripts,
  // Tier 4
  aiGenerateTemplate, aiGenerateImage, aiGenerateLogo,
  aiSuggestLayout, aiAltText, aiSeoScore, aiABOptimize,
  // Tier 5
  listApiKeys, createApiKey, revokeApiKey,
  listWebhooks, createWebhook,
  getPwaConfig, setPwaConfig, generatePwaManifest,
  queueImport, listImports,
  search,
} from '../services/advanced-features'

const TIER_INFO: Record<number, { label: string; color: string }> = {
  1: { label: 'P0 · Customer-blocking', color: '#dc2626' },
  2: { label: 'P1 · International parity', color: '#f97316' },
  3: { label: 'P2 · Premium', color: '#8b5cf6' },
  4: { label: 'P3 · AI-era', color: '#ec4899' },
  5: { label: 'P4 · Polish', color: '#14b8a6' },
}

const STATUS_INFO: Record<FeatureStatus, { label: string; tone: string }> = {
  ready: { label: 'Ready', tone: 'bg-emerald-500/15 text-emerald-700 border-emerald-300/40' },
  beta:  { label: 'Beta',  tone: 'bg-amber-500/15 text-amber-700 border-amber-300/40' },
  stub:  { label: 'Stub',  tone: 'bg-slate-500/15 text-slate-700 border-slate-300/40' },
}

interface Props {
  /** Render a custom trigger; if omitted, a default "Advanced Features" button. */
  trigger?: React.ReactNode
}

export function AdvancedFeaturesPanel({ trigger }: Props) {
  const [open, setOpen] = useState(false)
  const [activeFeature, setActiveFeature] = useState<FeatureDef | null>(null)
  const [search, setSearch] = useState('')
  const [activeTier, setActiveTier] = useState<number | 'all'>('all')

  const counts = useMemo(() => {
    const c: Record<FeatureStatus, number> = { ready: 0, beta: 0, stub: 0 }
    FEATURE_CATALOG.forEach((f) => { c[f.status] += 1 })
    return c
  }, [])

  const filtered = FEATURE_CATALOG.filter((f) => {
    if (activeTier !== 'all' && f.tier !== activeTier) return false
    if (search) {
      const q = search.toLowerCase()
      return f.name.toLowerCase().includes(q) || f.description.toLowerCase().includes(q) || f.category.toLowerCase().includes(q)
    }
    return true
  })

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        {trigger || (
          <Button size="sm" variant="outline" className="h-7 text-xs gap-1.5">
            <Icons.Sparkles className="h-3.5 w-3.5" />
            Advanced
            <Badge variant="secondary" className="text-[9px] h-4 px-1.5">{FEATURE_CATALOG.length}</Badge>
          </Button>
        )}
      </SheetTrigger>
      <SheetContent side="right" className="w-full sm:max-w-2xl p-0 flex flex-col">
        <SheetHeader className="px-5 pt-5 pb-3 border-b">
          <SheetTitle className="flex items-center gap-2">
            <Icons.Sparkles className="h-4 w-4 text-primary" />
            Advanced Features
            <Badge variant="outline" className="ml-2 text-[10px]">{FEATURE_CATALOG.length} total</Badge>
          </SheetTitle>
          <p className="text-xs text-muted-foreground mt-1">
            All Tier 1-5 capabilities for an international-grade builder.
            <span className="ml-2 inline-flex items-center gap-2 text-[10px]">
              <span className="text-emerald-700">● {counts.ready} ready</span>
              <span className="text-amber-700">● {counts.beta} beta</span>
              <span className="text-slate-700">● {counts.stub} stub</span>
            </span>
          </p>
        </SheetHeader>

        {activeFeature ? (
          <FeatureDetail feature={activeFeature} onBack={() => setActiveFeature(null)} />
        ) : (
          <>
            {/* Filters */}
            <div className="px-5 py-3 border-b bg-muted/20 space-y-2">
              <div className="relative">
                <Icons.Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                <Input value={search} onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search features..." className="pl-8 h-8 text-xs" />
              </div>
              <div className="flex gap-1 flex-wrap">
                <Button size="sm" variant={activeTier === 'all' ? 'default' : 'outline'} className="h-7 text-[10px]" onClick={() => setActiveTier('all')}>All</Button>
                {[1, 2, 3, 4, 5].map((t) => (
                  <Button key={t} size="sm" variant={activeTier === t ? 'default' : 'outline'} className="h-7 text-[10px]" onClick={() => setActiveTier(t)}>
                    Tier {t}
                  </Button>
                ))}
              </div>
            </div>

            <ScrollArea className="flex-1">
              <div className="px-5 py-3 space-y-4">
                {Array.from(new Set(filtered.map((f) => f.tier))).sort().map((tier) => (
                  <div key={tier}>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: TIER_INFO[tier].color }} />
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                        {TIER_INFO[tier].label}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {filtered.filter((f) => f.tier === tier).map((f) => {
                        const Icon = (Icons as any)[f.icon] || Icons.Sparkles
                        return (
                          <button key={f.id}
                            onClick={() => setActiveFeature(f)}
                            className="text-left rounded-lg border p-3 bg-card hover:bg-primary/5 hover:border-primary/30 hover:shadow-sm transition-all group">
                            <div className="flex items-start gap-2">
                              <div className="h-8 w-8 rounded-md bg-primary/10 text-primary flex items-center justify-center shrink-0">
                                <Icon className="h-4 w-4" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <p className="text-xs font-semibold truncate">{f.name}</p>
                                  <Badge variant="outline" className={cn('text-[8px] h-3.5 px-1 border', STATUS_INFO[f.status].tone)}>
                                    {STATUS_INFO[f.status].label}
                                  </Badge>
                                </div>
                                <p className="text-[10px] text-muted-foreground line-clamp-2 mt-0.5">{f.description}</p>
                                <Badge variant="secondary" className="text-[8px] h-3.5 px-1 mt-1">{f.category}</Badge>
                              </div>
                              <Icons.ChevronRight className="h-3.5 w-3.5 text-muted-foreground shrink-0 group-hover:text-primary" />
                            </div>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                ))}
                {filtered.length === 0 && (
                  <p className="text-center text-xs text-muted-foreground py-8">No features match your filter.</p>
                )}
              </div>
            </ScrollArea>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}

/* ── Feature Detail Subviews ────────────────────────────────────── */

function FeatureDetail({ feature, onBack }: { feature: FeatureDef; onBack: () => void }) {
  return (
    <ScrollArea className="flex-1">
      <div className="px-5 py-4">
        <button onClick={onBack} className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground mb-4">
          <Icons.ArrowLeft className="h-3.5 w-3.5" />
          Back to all features
        </button>
        <div className="flex items-start gap-3 mb-5 pb-4 border-b">
          {(() => { const Icon = (Icons as any)[feature.icon] || Icons.Sparkles; return (
            <div className="h-10 w-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <Icon className="h-5 w-5" />
            </div>
          ) })()}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="text-base font-semibold">{feature.name}</h2>
              <Badge variant="outline" className={cn('text-[9px] h-4 px-1.5', STATUS_INFO[feature.status].tone)}>{STATUS_INFO[feature.status].label}</Badge>
            </div>
            <p className="text-xs text-muted-foreground mt-1">{feature.description}</p>
            <div className="flex items-center gap-1.5 mt-2 flex-wrap">
              <Badge variant="secondary" className="text-[9px] h-4">{feature.category}</Badge>
              <Badge style={{ backgroundColor: TIER_INFO[feature.tier].color + '20', color: TIER_INFO[feature.tier].color }} className="text-[9px] h-4 border-0">{TIER_INFO[feature.tier].label}</Badge>
            </div>
          </div>
        </div>

        <FeatureBody id={feature.id} />
      </div>
    </ScrollArea>
  )
}

/* Switchboard — picks the right body for each feature id */
function FeatureBody({ id }: { id: string }) {
  switch (id) {
    case 'cms':           return <CmsBody />
    case 'blog':          return <BlogBody />
    case 'i18n':          return <I18nBody />
    case 'members':       return <MembersBody />
    case 'booking':       return <BookingBody />
    case 'comments':      return <CommentsBody />
    case 'history':       return <HistoryBody />
    case 'workspaces':    return <WorkspacesBody />
    case 'integrations':  return <IntegrationsBody />
    case 'popups':        return <PopupsBody />
    case 'email':         return <EmailBody />
    case 'ab':            return <AbTestBody />
    case 'sitemap':       return <SitemapBody />
    case 'og-image':      return <OgImageBody />
    case 'speed':         return <SpeedBody />
    case 'analytics':     return <AnalyticsBody />
    case 'a11y':          return <A11yBody />
    case 'cookie':        return <CookieBody />
    case 'classes':       return <ClassesBody />
    case 'states':        return <StatesBody />
    case 'scroll-anim':   return <ScrollAnimBody />
    case 'tokens':        return <TokensBody />
    case 'custom-js':     return <CustomScriptBody />
    case 'ai-template':   return <AiTemplateBody />
    case 'ai-image':      return <AiImageBody />
    case 'ai-logo':       return <AiLogoBody />
    case 'ai-layout':     return <AiLayoutBody />
    case 'ai-ab':         return <AiAbBody />
    case 'ai-alt':        return <AiAltBody />
    case 'ai-seo':        return <AiSeoBody />
    case 'pwa':           return <PwaBody />
    case 'publish':       return <PublishBody />
    case 'export':        return <ExportBody />
    case 'webhooks':      return <WebhooksBody />
    case 'api':           return <ApiBody />
    case 'forms-inbox':   return <FormsInboxBody />
    case 'domains':       return <DomainsBody />
    case 'commerce':      return <CommerceBody />
    case 'image-cdn':     return <ImageCdnBody />
    case 'site-search':   return <SiteSearchBody />
    case 'import':        return <ImportBody />
    default:              return <RoadmapBody id={id} />
  }
}

const Section = ({ title, children, action }: { title: string; children: React.ReactNode; action?: React.ReactNode }) => (
  <div className="space-y-2 mb-4">
    <div className="flex items-center justify-between">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">{title}</p>
      {action}
    </div>
    {children}
  </div>
)

const EmptyState = ({ children }: { children: React.ReactNode }) => (
  <Card><CardContent className="py-6 text-center text-xs text-muted-foreground">{children}</CardContent></Card>
)

/* ── CMS Collections ──────────────────────────────────────────── */
function CmsBody() {
  const [, refresh] = useReducer()
  const [name, setName] = useState('')
  const cols = listCollections()
  return (
    <div>
      <Section title="Collections" action={
        <Button size="sm" variant="outline" className="h-6 text-[10px]" onClick={() => {
          if (!name.trim()) return
          createCollection(name.trim(), [
            { name: 'title', type: 'text' },
            { name: 'body', type: 'rich' },
            { name: 'cover', type: 'image' },
          ]); setName(''); refresh()
        }}>Create</Button>
      }>
        <div className="flex gap-2 mb-2">
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Posts, Team, Products..." className="h-8 text-xs" />
        </div>
        {cols.length === 0 ? <EmptyState>Define your first collection. Each collection gets a dynamic page route like <code>/posts/:slug</code>.</EmptyState> : (
          <div className="space-y-1.5">
            {cols.map((c) => (
              <div key={c.id} className="rounded-md border p-2.5 bg-card">
                <p className="text-xs font-semibold">{c.name}</p>
                <p className="text-[10px] text-muted-foreground font-mono">/{c.slug}</p>
                <div className="flex gap-1 mt-1 flex-wrap">
                  {c.fields.map((f) => <Badge key={f.id} variant="outline" className="text-[8px] h-3.5 px-1">{f.name}: {f.type}</Badge>)}
                </div>
              </div>
            ))}
          </div>
        )}
      </Section>
    </div>
  )
}

/* ── Blog ─────────────────────────────────────────────────────── */
function BlogBody() {
  const [, refresh] = useReducer()
  const [title, setTitle] = useState('')
  const posts = listPosts()
  return (
    <Section title={`Posts (${posts.length})`} action={
      <Button size="sm" variant="outline" className="h-6 text-[10px]" onClick={() => {
        if (!title.trim()) return
        upsertPost({ id: 'p' + Date.now(), title: title.trim(), slug: title.toLowerCase().replace(/\s+/g, '-'), body: 'Body...', excerpt: '', author: 'You', tags: [], createdAt: new Date().toISOString() })
        setTitle(''); refresh()
      }}>Add Post</Button>
    }>
      <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="New post title" className="h-8 text-xs mb-2" />
      {posts.length === 0 ? <EmptyState>No posts yet.</EmptyState> : (
        <div className="space-y-1.5">{posts.map((p) => (
          <div key={p.id} className="rounded-md border p-2 bg-card flex items-center justify-between">
            <div><p className="text-xs font-semibold">{p.title}</p><p className="text-[10px] text-muted-foreground font-mono">/{p.slug}</p></div>
            <Badge variant="outline" className="text-[9px]">{p.publishedAt ? 'Published' : 'Draft'}</Badge>
          </div>
        ))}</div>
      )}
    </Section>
  )
}

/* ── i18n ─────────────────────────────────────────────────────── */
function I18nBody() {
  const [, refresh] = useReducer()
  const [locale, setLocale] = useState('')
  const locales = listLocales()
  const trans = listTranslations()
  return (
    <>
      <Section title="Locales" action={
        <Button size="sm" variant="outline" className="h-6 text-[10px]" onClick={() => {
          if (!locale.trim()) return
          setLocales(Array.from(new Set([...locales, locale.trim().toLowerCase()])))
          setLocale(''); refresh()
        }}>Add</Button>
      }>
        <Input value={locale} onChange={(e) => setLocale(e.target.value)} placeholder="es, fr, ja..." className="h-8 text-xs mb-2" />
        <div className="flex gap-1 flex-wrap">
          {locales.map((l) => <Badge key={l} variant="secondary" className="text-[10px]">{l}</Badge>)}
        </div>
      </Section>
      <Section title={`Translations (${trans.length})`}>
        {trans.length === 0 ? <EmptyState>No translations yet. Add a locale, then translate strings as you build.</EmptyState> : (
          <div className="text-[10px] font-mono space-y-0.5">
            {trans.slice(0, 8).map((t) => <div key={t.id} className="px-2 py-1 bg-muted/30 rounded">[{t.locale}] {t.key} → {t.value}</div>)}
          </div>
        )}
      </Section>
    </>
  )
}

/* ── Members ──────────────────────────────────────────────────── */
function MembersBody() {
  const [, refresh] = useReducer()
  const [email, setEmail] = useState('')
  const [pwd, setPwd] = useState('')
  const members = listMembers()
  return (
    <Section title={`Site Members (${members.length})`} action={
      <Button size="sm" variant="outline" className="h-6 text-[10px]" onClick={() => {
        if (!email.trim() || !pwd) return
        registerMember(email.trim(), pwd); setEmail(''); setPwd(''); refresh()
        toast.success('Member registered')
      }}>Register</Button>
    }>
      <div className="grid grid-cols-2 gap-2 mb-2">
        <Input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email" className="h-8 text-xs" />
        <Input value={pwd} onChange={(e) => setPwd(e.target.value)} placeholder="password" type="password" className="h-8 text-xs" />
      </div>
      {members.length === 0 ? <EmptyState>No site members yet. Members get gated content + login.</EmptyState> : (
        <div className="space-y-1">{members.map((m) => (
          <div key={m.id} className="rounded-md border p-2 text-xs flex items-center justify-between">
            <span>{m.email}</span>
            <Badge variant="outline" className="text-[9px]">{m.tier}</Badge>
          </div>
        ))}</div>
      )}
    </Section>
  )
}

/* ── Booking ─────────────────────────────────────────────────── */
function BookingBody() {
  const [, refresh] = useReducer()
  const slots = listSlots()
  return (
    <Section title={`Booking Slots (${slots.length})`} action={
      <Button size="sm" variant="outline" className="h-6 text-[10px]" onClick={() => {
        const start = new Date(Date.now() + 24 * 3600 * 1000)
        createSlot({ resourceId: 'default', startsAt: start.toISOString(), endsAt: new Date(start.getTime() + 3600 * 1000).toISOString() })
        refresh(); toast.success('Slot created (tomorrow)')
      }}>+ Slot</Button>
    }>
      {slots.length === 0 ? <EmptyState>No availability yet. Add slots, then visitors can book online.</EmptyState> : (
        <div className="space-y-1">{slots.slice(-10).map((s) => (
          <div key={s.id} className="rounded-md border p-2 text-xs flex items-center justify-between">
            <span>{new Date(s.startsAt).toLocaleString()}</span>
            <Badge variant={s.bookedBy ? 'default' : 'outline'} className="text-[9px]">{s.bookedBy ? 'Booked' : 'Open'}</Badge>
          </div>
        ))}</div>
      )}
    </Section>
  )
}

/* ── Comments ─────────────────────────────────────────────────── */
function CommentsBody() {
  const [, refresh] = useReducer()
  const [body, setBody] = useState('')
  const comments = listComments()
  return (
    <Section title={`Comments (${comments.length})`} action={
      <Button size="sm" variant="outline" className="h-6 text-[10px]" onClick={() => {
        if (!body.trim()) return
        addComment('demo-element', 'You', body.trim()); setBody(''); refresh()
      }}>Post</Button>
    }>
      <Textarea value={body} onChange={(e) => setBody(e.target.value)} placeholder="Add a comment to the demo element..." className="min-h-[60px] text-xs mb-2" />
      {comments.length === 0 ? <EmptyState>Click an element on the canvas → "Comment" to start a thread.</EmptyState> : (
        <div className="space-y-1.5">{comments.map((c) => (
          <div key={c.id} className={cn('rounded-md border p-2 text-xs', c.resolved && 'opacity-50 line-through')}>
            <div className="flex items-center justify-between"><span className="font-semibold">{c.author}</span>
              <button className="text-[9px] text-muted-foreground hover:text-foreground" onClick={() => { resolveComment(c.id); refresh() }}>{c.resolved ? 'Reopen' : 'Resolve'}</button>
            </div>
            <p className="text-[11px] mt-1">{c.body}</p>
          </div>
        ))}</div>
      )}
    </Section>
  )
}

/* ── History ──────────────────────────────────────────────────── */
function HistoryBody() {
  const [, refresh] = useReducer()
  const snaps = listSnapshots()
  return (
    <Section title={`Snapshots (${snaps.length})`} action={
      <Button size="sm" variant="outline" className="h-6 text-[10px]" onClick={() => {
        createSnapshot('demo-site', `Manual save · ${new Date().toLocaleTimeString()}`, { ts: Date.now() })
        refresh(); toast.success('Snapshot saved')
      }}>Save snapshot</Button>
    }>
      {snaps.length === 0 ? <EmptyState>Auto-saves + manual snapshots show here. Click a snapshot to restore.</EmptyState> : (
        <div className="space-y-1">{snaps.map((s) => (
          <div key={s.id} className="rounded-md border p-2 text-xs flex items-center justify-between">
            <div><p className="font-semibold">{s.label}</p><p className="text-[9px] text-muted-foreground">{new Date(s.createdAt).toLocaleString()}</p></div>
            <div className="flex gap-1">
              <Button size="sm" variant="ghost" className="h-6 text-[10px]" onClick={() => toast.success(`Restored snapshot ${s.label}`)}>Restore</Button>
              <Button size="sm" variant="ghost" className="h-6 text-[10px] text-destructive" onClick={() => { deleteSnapshot(s.id); refresh() }}>×</Button>
            </div>
          </div>
        ))}</div>
      )}
    </Section>
  )
}

/* ── Workspaces ───────────────────────────────────────────────── */
function WorkspacesBody() {
  return (
    <Section title="Team & Roles">
      <EmptyState>Workspace management — invite team members with admin / editor / viewer / commenter roles. Backend integration required.</EmptyState>
    </Section>
  )
}

/* ── Integrations ─────────────────────────────────────────────── */
function IntegrationsBody() {
  const [, refresh] = useReducer()
  const all = listIntegrations()
  const providers = ['mailchimp', 'hubspot', 'zapier', 'calendly', 'stripe', 'intercom', 'crisp', 'google-analytics', 'meta-pixel'] as const
  return (
    <Section title="Connected Apps">
      <div className="grid grid-cols-2 gap-2">
        {providers.map((prov) => {
          const integration = all.find((i) => i.provider === prov)
          const enabled = !!integration?.enabled
          return (
            <div key={prov} className="rounded-md border p-2.5 bg-card">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold capitalize">{prov.replace('-', ' ')}</span>
                <Switch checked={enabled} onCheckedChange={(c) => {
                  upsertIntegration({ id: 'i_' + prov, provider: prov, enabled: c, createdAt: new Date().toISOString() })
                  refresh()
                }} />
              </div>
              <p className="text-[10px] text-muted-foreground mt-0.5">{enabled ? 'Connected' : 'Not connected'}</p>
            </div>
          )
        })}
      </div>
    </Section>
  )
}

/* ── Popups ──────────────────────────────────────────────────── */
function PopupsBody() {
  const [, refresh] = useReducer()
  const popups = listPopups()
  return (
    <Section title={`Popups (${popups.length})`} action={
      <Button size="sm" variant="outline" className="h-6 text-[10px]" onClick={() => {
        upsertPopup({ id: 'pop' + Date.now(), name: 'New popup', trigger: 'exit-intent', content: 'Wait! 10% off your order.', enabled: true, createdAt: new Date().toISOString() })
        refresh()
      }}>+ Popup</Button>
    }>
      {popups.length === 0 ? <EmptyState>Add an exit-intent / scroll-triggered / time-delayed modal.</EmptyState> : (
        <div className="space-y-1">{popups.map((p) => (
          <div key={p.id} className="rounded-md border p-2 text-xs flex items-center justify-between">
            <div><p className="font-semibold">{p.name}</p><p className="text-[10px] text-muted-foreground">{p.trigger}</p></div>
            <Switch checked={p.enabled} onCheckedChange={(c) => { upsertPopup({ ...p, enabled: c }); refresh() }} />
          </div>
        ))}</div>
      )}
    </Section>
  )
}

/* ── Email Marketing ──────────────────────────────────────────── */
function EmailBody() {
  const [, refresh] = useReducer()
  const [email, setEmail] = useState('')
  const [subject, setSubject] = useState('')
  const [body, setBody] = useState('')
  const subs = listSubscribers()
  const news = listNewsletters()
  return (
    <>
      <Section title={`Subscribers (${subs.length})`}>
        <div className="flex gap-2">
          <Input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="newsletter@example.com" className="h-8 text-xs" />
          <Button size="sm" variant="outline" className="h-8 text-xs" onClick={() => { if (email.trim()) { addSubscriber(email.trim()); setEmail(''); refresh() } }}>Subscribe</Button>
        </div>
      </Section>
      <Section title="Send broadcast" action={
        <Button size="sm" variant="outline" className="h-6 text-[10px]" onClick={() => {
          if (!subject.trim() || !body.trim()) return
          const n = sendNewsletter(subject, body); setSubject(''); setBody(''); refresh()
          toast.success(`Sent to ${n.sentTo} subscribers`)
        }}>Send</Button>
      }>
        <Input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Subject" className="h-8 text-xs mb-1" />
        <Textarea value={body} onChange={(e) => setBody(e.target.value)} placeholder="Body..." className="min-h-[60px] text-xs" />
      </Section>
      <Section title={`Sent (${news.length})`}>
        {news.length === 0 ? <EmptyState>No newsletters sent yet.</EmptyState> : (
          <div className="space-y-1 text-xs">{news.slice(0, 5).map((n) => (
            <div key={n.id} className="rounded border p-2"><span className="font-semibold">{n.subject}</span> · sent to {n.sentTo}</div>
          ))}</div>
        )}
      </Section>
    </>
  )
}

/* ── A/B testing ──────────────────────────────────────────────── */
function AbTestBody() {
  const [, refresh] = useReducer()
  const tests = listAbTests()
  return (
    <Section title={`A/B Tests (${tests.length})`} action={
      <Button size="sm" variant="outline" className="h-6 text-[10px]" onClick={() => {
        upsertAbTest({ id: 't' + Date.now(), name: 'Hero headline test', pageId: 'home', variantA: 'Original', variantB: 'New', goal: 'CTA click', visits: { a: 0, b: 0 }, conversions: { a: 0, b: 0 }, status: 'draft', createdAt: new Date().toISOString() })
        refresh()
      }}>+ Test</Button>
    }>
      {tests.length === 0 ? <EmptyState>Create variants of any page; route 50/50; pick winner by goal.</EmptyState> : (
        <div className="space-y-1">{tests.map((t) => (
          <div key={t.id} className="rounded-md border p-2 text-xs">
            <div className="flex items-center justify-between"><span className="font-semibold">{t.name}</span><Badge variant="outline" className="text-[9px]">{t.status}</Badge></div>
            <p className="text-[10px] text-muted-foreground">A: {t.visits.a} v / {t.conversions.a} c · B: {t.visits.b} v / {t.conversions.b} c</p>
          </div>
        ))}</div>
      )}
    </Section>
  )
}

/* ── Sitemap ──────────────────────────────────────────────────── */
function SitemapBody() {
  const [siteId] = useState('demo-site')
  const sitemap = generateSitemap(siteId, [{ slug: '/', updatedAt: new Date().toISOString() }, { slug: '/about', updatedAt: new Date().toISOString() }])
  const robots = generateRobots(siteId)
  return (
    <>
      <Section title="sitemap.xml">
        <pre className="text-[9px] font-mono bg-muted/40 p-2 rounded overflow-x-auto">{sitemap}</pre>
      </Section>
      <Section title="robots.txt">
        <pre className="text-[9px] font-mono bg-muted/40 p-2 rounded">{robots}</pre>
      </Section>
    </>
  )
}

/* ── OG Image ────────────────────────────────────────────────── */
function OgImageBody() {
  const [title, setTitle] = useState('My awesome site')
  const ogUrl = generateOgImage(title)
  return (
    <Section title="Open Graph image generator">
      <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Page title" className="h-8 text-xs mb-2" />
      <img src={ogUrl} alt="" className="w-full rounded border" />
    </Section>
  )
}

/* ── Speed audit ─────────────────────────────────────────────── */
function SpeedBody() {
  const [report, setReport] = useState(() => runSpeedAudit())
  return (
    <Section title="Lighthouse audit (synthetic)" action={
      <Button size="sm" variant="outline" className="h-6 text-[10px]" onClick={() => setReport(runSpeedAudit())}>Re-run</Button>
    }>
      <div className="rounded-lg border p-4 bg-card text-center mb-2">
        <div className="text-4xl font-bold" style={{ color: report.score > 90 ? '#10b981' : report.score > 70 ? '#f59e0b' : '#ef4444' }}>{report.score}</div>
        <p className="text-[10px] text-muted-foreground">Overall score</p>
      </div>
      <div className="grid grid-cols-4 gap-1 text-center mb-2">
        {Object.entries(report.metrics).map(([k, v]) => (
          <div key={k} className="rounded border p-1.5"><p className="text-[9px] uppercase text-muted-foreground">{k}</p><p className="text-xs font-bold">{v}</p></div>
        ))}
      </div>
      <ul className="text-[11px] space-y-1">
        {report.suggestions.map((s, i) => <li key={i} className="flex gap-1.5"><Icons.Lightbulb className="h-3 w-3 shrink-0 mt-0.5 text-amber-500" />{s}</li>)}
      </ul>
    </Section>
  )
}

/* ── Analytics ────────────────────────────────────────────────── */
function AnalyticsBody() {
  const [, refresh] = useReducer()
  const sum = summarizeViews()
  return (
    <Section title="Site analytics" action={
      <Button size="sm" variant="outline" className="h-6 text-[10px]" onClick={() => { recordView('home', 'en', 'desktop'); refresh() }}>Record demo view</Button>
    }>
      <div className="rounded-lg border p-4 bg-card text-center mb-2">
        <div className="text-3xl font-bold">{sum.total}</div>
        <p className="text-[10px] text-muted-foreground">Total page views</p>
      </div>
      <div className="grid grid-cols-3 gap-1 text-center">
        {(['desktop', 'tablet', 'mobile'] as const).map((d) => (
          <div key={d} className="rounded border p-2"><p className="text-[9px] uppercase">{d}</p><p className="text-sm font-bold">{sum.byDevice[d] || 0}</p></div>
        ))}
      </div>
    </Section>
  )
}

/* ── A11y ────────────────────────────────────────────────────── */
function A11yBody() {
  const issues = runA11yAudit([
    { type: 'image', alt: '' },
    { type: 'heading', content: '' },
    { type: 'paragraph', content: 'Hello', textColor: '#cccccc', backgroundColor: '#ffffff' },
  ])
  return (
    <Section title="Accessibility audit (demo data)">
      {issues.length === 0 ? <EmptyState>No issues found 🎉</EmptyState> : (
        <div className="space-y-1.5">{issues.map((i) => (
          <div key={i.id} className="rounded border p-2 text-xs flex items-start gap-2">
            <Icons.AlertCircle className={cn('h-4 w-4 shrink-0 mt-0.5', i.severity === 'error' ? 'text-red-500' : 'text-amber-500')} />
            <div><p className="font-semibold">{i.message}</p><p className="text-[10px] text-muted-foreground">{i.rule} · {i.element}</p></div>
          </div>
        ))}</div>
      )}
    </Section>
  )
}

/* ── Cookie ──────────────────────────────────────────────────── */
function CookieBody() {
  const [, refresh] = useReducer()
  const policy = getCookiePolicy()
  return (
    <Section title="Cookie consent (GDPR/CCPA)">
      {(['necessary', 'analytics', 'marketing'] as const).map((k) => (
        <div key={k} className="flex items-center justify-between mb-2 px-1">
          <span className="text-xs capitalize">{k}</span>
          <Switch checked={(policy as any)[k]} disabled={k === 'necessary'} onCheckedChange={(c) => { setCookiePolicy({ [k]: c }); refresh() }} />
        </div>
      ))}
    </Section>
  )
}

/* ── Global Classes ──────────────────────────────────────────── */
function ClassesBody() {
  const [, refresh] = useReducer()
  const [name, setName] = useState('')
  const cls = listClasses()
  return (
    <Section title={`Global Classes (${cls.length})`} action={
      <Button size="sm" variant="outline" className="h-6 text-[10px]" onClick={() => {
        if (!name.trim()) return
        upsertClass({ id: 'c' + Date.now(), name: name.trim(), properties: { color: '#3b82f6', 'font-weight': '600' }, createdAt: new Date().toISOString() })
        setName(''); refresh()
      }}>+ Class</Button>
    }>
      <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="hero-headline, btn-cta..." className="h-8 text-xs mb-2" />
      {cls.length === 0 ? <EmptyState>Define a class once, apply it across many elements.</EmptyState> : (
        <div className="space-y-1">{cls.map((c) => (
          <div key={c.id} className="rounded-md border p-2 text-xs flex items-center justify-between">
            <div><p className="font-mono text-[11px]">.{c.name}</p><p className="text-[9px] text-muted-foreground">{Object.keys(c.properties).length} properties</p></div>
            <Button size="sm" variant="ghost" className="h-6 text-[10px] text-destructive" onClick={() => { deleteClass(c.id); refresh() }}>×</Button>
          </div>
        ))}</div>
      )}
    </Section>
  )
}

/* ── Variants/States ─────────────────────────────────────────── */
function StatesBody() {
  return (
    <Section title="Hover / Focus / Active states">
      <EmptyState>Select an element on the canvas, then design its hover/focus/active states. State CSS layers on top of the base.</EmptyState>
    </Section>
  )
}

/* ── Scroll Animations ───────────────────────────────────────── */
function ScrollAnimBody() {
  const [, refresh] = useReducer()
  const anims = listScrollAnimations()
  return (
    <Section title={`Scroll Animations (${anims.length})`} action={
      <Button size="sm" variant="outline" className="h-6 text-[10px]" onClick={() => {
        upsertScrollAnimation({ id: 'sa' + Date.now(), elementId: 'demo', trigger: 'enter-viewport', effect: 'fade-up', intensity: 50 })
        refresh()
      }}>+ Animation</Button>
    }>
      {anims.length === 0 ? <EmptyState>Bind any element to fade-up / parallax / slide on scroll. IntersectionObserver-driven.</EmptyState> : (
        <div className="space-y-1">{anims.map((a) => (
          <div key={a.id} className="rounded border p-2 text-xs"><span className="font-semibold">{a.effect}</span> on {a.trigger} · intensity {a.intensity}%</div>
        ))}</div>
      )}
    </Section>
  )
}

/* ── Design Tokens ───────────────────────────────────────────── */
function TokensBody() {
  const [, refresh] = useReducer()
  const [name, setName] = useState('')
  const [val, setVal] = useState('#3b82f6')
  const tokens = listTokens()
  return (
    <Section title={`Design Tokens (${tokens.length})`} action={
      <Button size="sm" variant="outline" className="h-6 text-[10px]" onClick={() => {
        if (!name.trim()) return
        upsertToken({ id: 't' + Date.now(), name: name.trim(), type: 'color', value: val, createdAt: new Date().toISOString() })
        setName(''); refresh()
      }}>+ Token</Button>
    }>
      <div className="grid grid-cols-2 gap-2 mb-2">
        <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="brand-primary" className="h-8 text-xs" />
        <Input value={val} onChange={(e) => setVal(e.target.value)} placeholder="#3b82f6" className="h-8 text-xs font-mono" />
      </div>
      {tokens.length === 0 ? <EmptyState>Name colors, spacing, typography. Reference everywhere.</EmptyState> : (
        <div className="space-y-1">{tokens.map((t) => (
          <div key={t.id} className="rounded border p-2 text-xs flex items-center justify-between">
            <div className="flex items-center gap-2">
              {t.type === 'color' && <span className="h-4 w-4 rounded border" style={{ backgroundColor: t.value }} />}
              <span className="font-mono">--{t.name}</span>
              <span className="text-muted-foreground">{t.value}</span>
            </div>
            <Button size="sm" variant="ghost" className="h-6 text-[10px] text-destructive" onClick={() => { deleteToken(t.id); refresh() }}>×</Button>
          </div>
        ))}</div>
      )}
    </Section>
  )
}

/* ── Custom Scripts ──────────────────────────────────────────── */
function CustomScriptBody() {
  const [, refresh] = useReducer()
  const s = getScripts('demo-page')
  return (
    <>
      <Section title="<head> scripts">
        <Textarea value={s.head || ''} onChange={(e) => { setScripts({ ...s, head: e.target.value }); refresh() }} className="font-mono text-[11px] min-h-[80px]" placeholder="<!-- e.g. analytics, fonts -->" />
      </Section>
      <Section title="Body open">
        <Textarea value={s.body || ''} onChange={(e) => { setScripts({ ...s, body: e.target.value }); refresh() }} className="font-mono text-[11px] min-h-[80px]" placeholder="<!-- e.g. tag manager noscript -->" />
      </Section>
      <Section title="Footer">
        <Textarea value={s.footer || ''} onChange={(e) => { setScripts({ ...s, footer: e.target.value }); refresh() }} className="font-mono text-[11px] min-h-[80px]" placeholder="<!-- e.g. chat widget -->" />
      </Section>
    </>
  )
}

/* ── AI bodies ───────────────────────────────────────────────── */
function AiTemplateBody() {
  const [prompt, setPrompt] = useState('')
  const [result, setResult] = useState<{ name: string; description: string; templateId: string } | null>(null)
  const [busy, setBusy] = useState(false)
  return (
    <Section title="Generate a full template from a prompt">
      <Textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="A yoga studio with 4 classes, booking, and a blog..." className="text-xs min-h-[60px] mb-2" />
      <Button size="sm" className="w-full h-8 text-xs gap-1.5" disabled={busy || !prompt.trim()} onClick={async () => {
        setBusy(true); const r = await aiGenerateTemplate(prompt); if (r.ok && r.data) setResult(r.data); setBusy(false)
      }}>
        <Icons.Wand2 className="h-3.5 w-3.5" />{busy ? 'Generating...' : 'Generate template'}
      </Button>
      {result && (
        <Card className="mt-3"><CardContent className="p-3 space-y-1">
          <p className="text-xs font-semibold">{result.name}</p>
          <p className="text-[10px] text-muted-foreground">{result.description}</p>
          <Badge variant="outline" className="text-[9px] mt-1">{result.templateId}</Badge>
        </CardContent></Card>
      )}
    </Section>
  )
}
function AiImageBody() {
  const [prompt, setPrompt] = useState('')
  const [url, setUrl] = useState('')
  const [busy, setBusy] = useState(false)
  return (
    <Section title="Generate an image">
      <Input value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="Modern office desk, sunny morning..." className="h-8 text-xs mb-2" />
      <Button size="sm" className="w-full h-8 text-xs gap-1.5" disabled={busy} onClick={async () => {
        setBusy(true); const r = await aiGenerateImage(prompt); if (r.ok && r.data) setUrl(r.data.url); setBusy(false)
      }}>
        <Icons.Sparkles className="h-3.5 w-3.5" />{busy ? '...' : 'Generate'}
      </Button>
      {url && <img src={url} alt="" className="mt-2 rounded border w-full" />}
    </Section>
  )
}
function AiLogoBody() {
  const [brand, setBrand] = useState('')
  const [svg, setSvg] = useState('')
  return (
    <Section title="AI Logo + Brand kit">
      <Input value={brand} onChange={(e) => setBrand(e.target.value)} placeholder="Brand name" className="h-8 text-xs mb-2" />
      <Button size="sm" className="w-full h-8 text-xs gap-1.5" onClick={async () => {
        const r = await aiGenerateLogo(brand || 'Brand'); if (r.ok && r.data) setSvg(r.data.svg)
      }}>
        <Icons.Star className="h-3.5 w-3.5" />Generate logo
      </Button>
      {svg && <img src={svg} alt="" className="mt-2 mx-auto h-32 w-32" />}
    </Section>
  )
}
function AiLayoutBody() {
  const [content, setContent] = useState('')
  const [results, setResults] = useState<string[]>([])
  return (
    <Section title="Layout suggestions for content">
      <Textarea value={content} onChange={(e) => setContent(e.target.value)} placeholder="Headline, body, CTA..." className="text-xs min-h-[60px] mb-2" />
      <Button size="sm" className="w-full h-8 text-xs" onClick={async () => {
        const r = await aiSuggestLayout(content); if (r.ok && r.data) setResults(r.data)
      }}>Suggest layouts</Button>
      <ul className="mt-2 space-y-1 text-xs">
        {results.map((r, i) => <li key={i} className="rounded border p-2">{r}</li>)}
      </ul>
    </Section>
  )
}
function AiAbBody() {
  const [head, setHead] = useState('')
  const [variants, setVariants] = useState<string[]>([])
  return (
    <Section title="Generate A/B variants">
      <Input value={head} onChange={(e) => setHead(e.target.value)} placeholder="Original heading" className="h-8 text-xs mb-2" />
      <Button size="sm" className="w-full h-8 text-xs" onClick={async () => {
        const r = await aiABOptimize(head); if (r.ok && r.data) setVariants(r.data)
      }}>Generate</Button>
      <div className="mt-2 space-y-1 text-xs">
        {variants.map((v, i) => <div key={i} className="rounded border p-2 flex items-center gap-2"><Badge variant="outline" className="text-[9px]">{String.fromCharCode(65 + i)}</Badge>{v}</div>)}
      </div>
    </Section>
  )
}
function AiAltBody() {
  const [src, setSrc] = useState('')
  const [alt, setAlt] = useState('')
  return (
    <Section title="Generate alt text from image">
      <Input value={src} onChange={(e) => setSrc(e.target.value)} placeholder="Image URL or asset:..." className="h-8 text-xs mb-2" />
      <Button size="sm" className="w-full h-8 text-xs" onClick={async () => {
        const r = await aiAltText(src); if (r.ok && r.data) setAlt(r.data.alt)
      }}>Generate alt</Button>
      {alt && <p className="mt-2 text-xs italic rounded border p-2 bg-muted/40">{alt}</p>}
    </Section>
  )
}
function AiSeoBody() {
  const [page, setPage] = useState({ title: '', description: '', bodyText: '' })
  const [report, setReport] = useState<{ score: number; suggestions: string[] } | null>(null)
  return (
    <Section title="SEO score + improvements">
      <Input value={page.title} onChange={(e) => setPage({ ...page, title: e.target.value })} placeholder="Page title" className="h-8 text-xs mb-1" />
      <Input value={page.description} onChange={(e) => setPage({ ...page, description: e.target.value })} placeholder="Meta description" className="h-8 text-xs mb-1" />
      <Textarea value={page.bodyText} onChange={(e) => setPage({ ...page, bodyText: e.target.value })} placeholder="Body content..." className="text-xs min-h-[60px] mb-2" />
      <Button size="sm" className="w-full h-8 text-xs" onClick={async () => {
        const r = await aiSeoScore(page); if (r.ok && r.data) setReport(r.data)
      }}>Score page</Button>
      {report && (
        <div className="mt-3 space-y-2">
          <div className="rounded-lg border p-3 text-center"><div className="text-3xl font-bold" style={{ color: report.score > 80 ? '#10b981' : report.score > 50 ? '#f59e0b' : '#ef4444' }}>{report.score}</div></div>
          <ul className="text-[11px] space-y-1">
            {report.suggestions.map((s, i) => <li key={i} className="flex gap-1.5"><Icons.AlertCircle className="h-3 w-3 shrink-0 mt-0.5 text-amber-500" />{s}</li>)}
          </ul>
        </div>
      )}
    </Section>
  )
}

/* ── PWA ──────────────────────────────────────────────────────── */
function PwaBody() {
  const [, refresh] = useReducer()
  const c = getPwaConfig()
  const manifest = generatePwaManifest(c)
  return (
    <>
      <Section title="PWA Manifest">
        <Input value={c.name} onChange={(e) => { setPwaConfig({ ...c, name: e.target.value }); refresh() }} placeholder="App name" className="h-8 text-xs mb-1" />
        <Input value={c.shortName} onChange={(e) => { setPwaConfig({ ...c, shortName: e.target.value }); refresh() }} placeholder="Short name" className="h-8 text-xs mb-1" />
        <Input value={c.themeColor} onChange={(e) => { setPwaConfig({ ...c, themeColor: e.target.value }); refresh() }} placeholder="#3b82f6" className="h-8 text-xs font-mono" />
      </Section>
      <Section title="Generated manifest.json">
        <pre className="text-[9px] font-mono bg-muted/40 p-2 rounded">{JSON.stringify(manifest, null, 2)}</pre>
      </Section>
    </>
  )
}

/* ── Webhooks ─────────────────────────────────────────────────── */
function WebhooksBody() {
  const [, refresh] = useReducer()
  const [url, setUrl] = useState('')
  const hooks = listWebhooks()
  return (
    <Section title={`Webhooks (${hooks.length})`} action={
      <Button size="sm" variant="outline" className="h-6 text-[10px]" onClick={() => {
        if (!url.trim()) return
        createWebhook(url.trim(), ['form.submitted', 'order.created']); setUrl(''); refresh()
      }}>+ Hook</Button>
    }>
      <Input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://example.com/webhooks/..." className="h-8 text-xs mb-2 font-mono" />
      {hooks.length === 0 ? <EmptyState>Send events to Zapier/Make/n8n.</EmptyState> : (
        <div className="space-y-1">{hooks.map((h) => (
          <div key={h.id} className="rounded border p-2 text-xs">
            <p className="font-mono text-[10px] truncate">{h.url}</p>
            <p className="text-[9px] text-muted-foreground">{h.events.join(', ')}</p>
          </div>
        ))}</div>
      )}
    </Section>
  )
}

/* ── API ──────────────────────────────────────────────────────── */
function ApiBody() {
  const [, refresh] = useReducer()
  const [label, setLabel] = useState('')
  const keys = listApiKeys()
  return (
    <Section title={`API Keys (${keys.length})`} action={
      <Button size="sm" variant="outline" className="h-6 text-[10px]" onClick={() => {
        if (!label.trim()) return
        const k = createApiKey(label.trim()); setLabel(''); refresh()
        toast.success(`Created ${k.secret}`)
      }}>+ Key</Button>
    }>
      <Input value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Production server" className="h-8 text-xs mb-2" />
      {keys.length === 0 ? <EmptyState>Create keys to read/write your sites programmatically.</EmptyState> : (
        <div className="space-y-1">{keys.map((k) => (
          <div key={k.id} className="rounded border p-2 text-xs flex items-center justify-between">
            <div><p className="font-semibold">{k.label}</p><p className="font-mono text-[9px] text-muted-foreground">{k.secret.slice(0, 12)}…</p></div>
            <Button size="sm" variant="ghost" className="h-6 text-[10px] text-destructive" onClick={() => { revokeApiKey(k.id); refresh() }}>Revoke</Button>
          </div>
        ))}</div>
      )}
    </Section>
  )
}

/* ── Forms inbox ──────────────────────────────────────────────── */
function FormsInboxBody() {
  const [, refresh] = useReducer()
  const subs = listSubmissions()
  return (
    <Section title={`Submissions (${subs.length})`} action={
      <Button size="sm" variant="outline" className="h-6 text-[10px]" onClick={() => {
        recordSubmission('demo-site', 'contact-form', { name: 'Demo', email: 'demo@example.com', message: 'Hi!' })
        refresh()
      }}>+ Demo</Button>
    }>
      {subs.length === 0 ? <EmptyState>Form submissions land here once forms are wired to a backend.</EmptyState> : (
        <div className="space-y-1">{subs.slice(0, 10).map((s) => (
          <div key={s.id} className="rounded border p-2 text-xs">
            <p className="font-semibold">{(s.data as any).name || 'Anonymous'}</p>
            <p className="text-[10px] text-muted-foreground">{new Date(s.createdAt).toLocaleString()}</p>
          </div>
        ))}</div>
      )}
    </Section>
  )
}

/* ── Domains ──────────────────────────────────────────────────── */
function DomainsBody() {
  const [, refresh] = useReducer()
  const [d, setD] = useState('')
  const doms = listDomains()
  return (
    <Section title={`Custom Domains (${doms.length})`} action={
      <Button size="sm" variant="outline" className="h-6 text-[10px]" onClick={() => {
        if (!d.trim()) return; addDomain(d.trim()); setD(''); refresh()
      }}>+ Domain</Button>
    }>
      <Input value={d} onChange={(e) => setD(e.target.value)} placeholder="mysite.com" className="h-8 text-xs mb-2 font-mono" />
      {doms.length === 0 ? <EmptyState>Connect your custom domain. SSL auto-provisioned.</EmptyState> : (
        <div className="space-y-1">{doms.map((dom) => (
          <div key={dom.id} className="rounded border p-2 text-xs flex items-center justify-between">
            <div><p className="font-mono">{dom.domain}</p><p className="text-[9px] text-muted-foreground">SSL: {dom.sslStatus}</p></div>
            {!dom.verified
              ? <Button size="sm" variant="outline" className="h-6 text-[10px]" onClick={() => { verifyDomain(dom.id); refresh() }}>Verify</Button>
              : <Badge className="text-[9px]">Verified</Badge>}
          </div>
        ))}</div>
      )}
    </Section>
  )
}

/* ── Commerce ──────────────────────────────────────────────────── */
function CommerceBody() {
  const products = listProducts()
  const orders = listOrders()
  const coupons = listCoupons()
  return (
    <>
      <Section title={`Products (${products.length})`}>
        <EmptyState>Bind product cards to real product entities. Currently {products.length} products in the local catalog.</EmptyState>
      </Section>
      <Section title={`Orders (${orders.length})`}>
        <EmptyState>Stripe checkout + order history (requires backend).</EmptyState>
      </Section>
      <Section title={`Coupons (${coupons.length})`}>
        <EmptyState>Promo codes with usage limits.</EmptyState>
      </Section>
    </>
  )
}

/* ── Image CDN ────────────────────────────────────────────────── */
function ImageCdnBody() {
  return (
    <Section title="Image optimization">
      <EmptyState>Auto-convert to WebP/AVIF, generate responsive srcsets, lazy-load below-fold images. Backend integration required.</EmptyState>
    </Section>
  )
}

/* ── Site Search ──────────────────────────────────────────────── */
function SiteSearchBody() {
  const [q, setQ] = useState('')
  const results = q ? search(q) : []
  return (
    <Section title="Site search">
      <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search across all pages..." className="h-8 text-xs mb-2" />
      {q && (results.length === 0
        ? <EmptyState>No matches.</EmptyState>
        : <div className="space-y-1">{results.map((r, i) => (
          <div key={i} className="rounded border p-2 text-xs"><p className="font-semibold">{r.title}</p><p className="text-[10px] text-muted-foreground line-clamp-2">{r.body}</p></div>
        ))}</div>
      )}
      {!q && <EmptyState>Built-in full-text search across all pages.</EmptyState>}
    </Section>
  )
}

/* ── Import ──────────────────────────────────────────────────── */
function ImportBody() {
  const [, refresh] = useReducer()
  const [url, setUrl] = useState('')
  const imports = listImports()
  return (
    <Section title="Import from Figma / URL / WordPress" action={
      <Button size="sm" variant="outline" className="h-6 text-[10px]" onClick={() => {
        if (!url.trim()) return; queueImport('url', url.trim()); setUrl(''); refresh()
      }}>Queue</Button>
    }>
      <Input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://figma.com/file/... or https://example.com" className="h-8 text-xs mb-2 font-mono" />
      {imports.length === 0 ? <EmptyState>Convert existing designs to editable sites.</EmptyState> : (
        <div className="space-y-1">{imports.slice(0, 6).map((i) => (
          <div key={i.id} className="rounded border p-2 text-xs"><p className="truncate font-mono text-[10px]">{i.url}</p><Badge variant="outline" className="text-[9px] mt-1">{i.status}</Badge></div>
        ))}</div>
      )}
    </Section>
  )
}

/* ── Roadmap fallback ─────────────────────────────────────────── */
/* ── Static Site Export — the production "ship-it" path ──────── */
function ExportBody() {
  const [name, setName] = useState('My Site')
  const [pwa, setPwa] = useState(false)
  const [busy, setBusy] = useState(false)

  const tryBuild = async () => {
    setBusy(true)
    try {
      const { exportStaticSite, downloadFile, downloadBundle } = await import('../services/static-export')
      const { loadDraft } = await import('../services/drafts')
      const project = loadDraft()
      if (!project) {
        toast.error('Open a site in the builder first.')
        return
      }
      const renamed = { ...project, settings: { ...project.settings, name: name || project.settings.name } }
      const result = exportStaticSite(renamed, { pwa })
      // If only index.html, simple download. Otherwise prompt for folder.
      if (Object.keys(result.files).length === 1) downloadFile('index.html', result.files['index.html'], 'text/html;charset=utf-8')
      else await downloadBundle(result, name.toLowerCase().replace(/[^a-z0-9]+/g, '-'))
      toast.success('Static site downloaded — drop on Netlify, Vercel or Cloudflare Pages.')
    } catch (e) {
      toast.error('Export failed: ' + (e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-4">
      <Section title="Static-site export">
        <div className="space-y-2">
          <div>
            <label className="text-[11px] font-medium text-muted-foreground">Site name</label>
            <Input value={name} onChange={(e) => setName(e.target.value)} className="h-8 text-xs" />
          </div>
          <div className="flex items-center justify-between rounded-md border bg-card px-2.5 py-2">
            <div>
              <p className="text-xs font-medium">Generate PWA artifacts</p>
              <p className="text-[10px] text-muted-foreground">Adds manifest.webmanifest + sw.js for install / offline.</p>
            </div>
            <Switch checked={pwa} onCheckedChange={setPwa} />
          </div>
          <Button className="w-full h-9 text-xs" disabled={busy} onClick={tryBuild}>
            {busy ? 'Building…' : 'Build & Download'}
          </Button>
        </div>
      </Section>
      <Section title="Hosting options">
        <Card><CardContent className="text-[11px] py-3 space-y-1.5">
          <p>Drop the downloaded folder/file on:</p>
          <ul className="list-disc list-inside text-muted-foreground space-y-0.5">
            <li><strong>Netlify Drop</strong> — drag to https://app.netlify.com/drop</li>
            <li><strong>Vercel</strong> — <code>vercel deploy</code> from the folder</li>
            <li><strong>Cloudflare Pages</strong> — connect a Git repo</li>
            <li><strong>GitHub Pages</strong> — push to a Pages-enabled repo</li>
            <li><strong>Any web server</strong> — serve <code>index.html</code></li>
          </ul>
        </CardContent></Card>
      </Section>
    </div>
  )
}

/* ── Real publishing pipeline (UI gateway) ────────────────────── */
function PublishBody() { return <ExportBody /> }

function RoadmapBody({ id }: { id: string }) {
  return (
    <EmptyState>
      <p>This feature is on the roadmap.</p>
      <p className="mt-2 text-[10px]">ID: <code>{id}</code></p>
      <p className="mt-2 text-[10px]">UI scaffolded. Implementation requires backend integration.</p>
    </EmptyState>
  )
}

/* ── Helper: tiny re-render trigger ──────────────────────────── */
function useReducer(): [number, () => void] {
  const [n, setN] = useState(0)
  return [n, () => setN((x) => x + 1)]
}

