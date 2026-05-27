/**
 * My Sites — list of user's sites with create / duplicate / rename / delete / publish.
 * Routes:
 *   - "New blank site"        → create + open builder
 *   - "New from template"     → /recruitment/website-templates
 *   - "Edit"                  → /recruitment/website-builder?site=<id>
 *   - "Open published"        → /site/<slug>
 */
import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu'
import {
  Plus, Pencil, Copy, Trash2, ExternalLink, Globe, MoreVertical, LayoutTemplate,
  Search, Sparkles, Upload, FileText,
} from 'lucide-react'
import { toast } from 'sonner'
import {
  listSites, createSite, duplicateSite, deleteSite, renameSite,
  publishSiteById, unpublishSiteById, type SiteSummary,
} from '@/features/website-builder'

function relativeTime(iso: string): string {
  const ms = Date.now() - new Date(iso).getTime()
  const s = Math.floor(ms / 1000); if (s < 60) return 'just now'
  const m = Math.floor(s / 60); if (m < 60) return `${m}m ago`
  const h = Math.floor(m / 60); if (h < 24) return `${h}h ago`
  const d = Math.floor(h / 24); if (d < 30) return `${d}d ago`
  const mo = Math.floor(d / 30); if (mo < 12) return `${mo}mo ago`
  return `${Math.floor(mo / 12)}y ago`
}

function SiteCard({ site, onChanged }: { site: SiteSummary; onChanged: () => void }) {
  const [renaming, setRenaming] = useState(false)
  const [name, setName] = useState(site.name)
  const [confirmDelete, setConfirmDelete] = useState(false)

  const handleRename = () => {
    if (!name.trim()) return
    renameSite(site.id, name.trim())
    setRenaming(false)
    toast.success('Site renamed')
    onChanged()
  }
  const handleDuplicate = () => {
    const newId = duplicateSite(site.id)
    if (newId) { toast.success('Site duplicated'); onChanged() }
  }
  const handleDelete = () => {
    deleteSite(site.id)
    setConfirmDelete(false)
    toast.success('Site deleted')
    onChanged()
  }
  const handlePublish = () => {
    const r = publishSiteById(site.id)
    if (r) { toast.success(`Published to ${r.url}`); onChanged() }
  }
  const handleUnpublish = () => {
    unpublishSiteById(site.id)
    toast.success('Site unpublished')
    onChanged()
  }

  return (
    <>
      <Card className="group flex flex-col overflow-hidden transition-shadow hover:shadow-lg">
        {/* Faux preview header */}
        <div
          className="relative h-32 w-full border-b flex items-end p-3"
          style={{
            background: site.thumbnailColor
              ? `linear-gradient(135deg, ${site.thumbnailColor}33 0%, ${site.thumbnailColor}11 100%)`
              : 'linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%)',
          }}
        >
          <div className="flex items-center gap-2">
            <div
              className="h-8 w-8 rounded-md flex items-center justify-center text-white font-bold text-xs"
              style={{ backgroundColor: site.thumbnailColor || '#3b82f6' }}
            >
              {site.name.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold truncate">{site.name}</p>
              <p className="text-[10px] text-muted-foreground font-mono">/site/{site.slug}</p>
            </div>
          </div>
          {site.publishedAt ? (
            <Badge className="absolute top-2 right-2 h-5 px-2 text-[10px] gap-1 bg-emerald-500/15 text-emerald-700 border-emerald-300/40 hover:bg-emerald-500/20">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Live
            </Badge>
          ) : (
            <Badge variant="outline" className="absolute top-2 right-2 h-5 px-2 text-[10px]">Draft</Badge>
          )}
        </div>

        <CardContent className="flex flex-1 flex-col gap-2 p-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
              <FileText className="h-3 w-3" />
              <span>{site.pageCount} {site.pageCount === 1 ? 'page' : 'pages'}</span>
              <span className="opacity-50">·</span>
              <span>Updated {relativeTime(site.updatedAt)}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 mt-2">
            <Button asChild size="sm" className="flex-1 gap-1.5">
              <Link to={`/recruitment/website-builder?site=${site.id}`}>
                <Pencil className="h-3.5 w-3.5" />
                Edit
              </Link>
            </Button>
            {site.publishedAt && (
              <Button asChild variant="outline" size="sm" className="gap-1.5">
                <Link to={`/site/${site.slug}`} target="_blank" title="Open published site">
                  <ExternalLink className="h-3.5 w-3.5" />
                </Link>
              </Button>
            )}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="px-2"><MoreVertical className="h-3.5 w-3.5" /></Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setRenaming(true)} className="gap-2"><Pencil className="h-3.5 w-3.5" />Rename</DropdownMenuItem>
                <DropdownMenuItem onClick={handleDuplicate} className="gap-2"><Copy className="h-3.5 w-3.5" />Duplicate</DropdownMenuItem>
                <DropdownMenuSeparator />
                {site.publishedAt ? (
                  <DropdownMenuItem onClick={handleUnpublish} className="gap-2"><Globe className="h-3.5 w-3.5" />Unpublish</DropdownMenuItem>
                ) : (
                  <DropdownMenuItem onClick={handlePublish} className="gap-2"><Upload className="h-3.5 w-3.5" />Publish</DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => setConfirmDelete(true)} className="gap-2 text-destructive focus:text-destructive">
                  <Trash2 className="h-3.5 w-3.5" />Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </CardContent>
      </Card>

      {/* Rename dialog */}
      <Dialog open={renaming} onOpenChange={setRenaming}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rename site</DialogTitle>
          </DialogHeader>
          <Input value={name} onChange={(e) => setName(e.target.value)} autoFocus
            onKeyDown={(e) => { if (e.key === 'Enter') handleRename() }} />
          <DialogFooter>
            <Button variant="outline" onClick={() => setRenaming(false)}>Cancel</Button>
            <Button onClick={handleRename}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <AlertDialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this site?</AlertDialogTitle>
            <AlertDialogDescription>
              "{site.name}" and any unpublished edits will be permanently deleted. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}

export default function WebsiteSitesPage() {
  const navigate = useNavigate()
  const [sites, setSites] = useState<SiteSummary[]>([])
  const [search, setSearch] = useState('')
  const [creating, setCreating] = useState(false)
  const [newName, setNewName] = useState('My new site')

  const refresh = () => setSites(listSites())
  useEffect(() => { refresh() }, [])

  // Refresh when returning to the tab (a save in builder updates the index)
  useEffect(() => {
    const onFocus = () => refresh()
    const onStorage = (e: StorageEvent) => { if (e.key && e.key.includes('tracket-website-sites-index')) refresh() }
    window.addEventListener('focus', onFocus)
    window.addEventListener('storage', onStorage)
    return () => { window.removeEventListener('focus', onFocus); window.removeEventListener('storage', onStorage) }
  }, [])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return sites
    return sites.filter((s) => s.name.toLowerCase().includes(q) || s.slug.includes(q))
  }, [sites, search])

  const handleCreate = () => {
    const id = createSite({ name: newName.trim() || 'Untitled Site' })
    setCreating(false)
    setNewName('My new site')
    navigate(`/recruitment/website-builder?site=${id}`)
  }

  return (
    <div className="flex flex-col gap-5 p-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            <h1 className="text-2xl font-bold tracking-tight">My Sites</h1>
            <Badge variant="secondary" className="ml-1 h-5 px-2 text-[11px]">{sites.length}</Badge>
          </div>
          <p className="text-sm text-muted-foreground mt-1 max-w-2xl">
            All of your websites in one place. Create blank sites or start from a template.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" asChild className="gap-1.5">
            <Link to="/recruitment/website-templates">
              <LayoutTemplate className="h-3.5 w-3.5" />
              Browse Templates
            </Link>
          </Button>
          <Button size="sm" onClick={() => setCreating(true)} className="gap-1.5">
            <Plus className="h-3.5 w-3.5" />
            New Site
          </Button>
        </div>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
        <Input value={search} onChange={(e) => setSearch(e.target.value)}
          placeholder="Search your sites..." className="pl-8 h-9" />
      </div>

      {/* Empty state */}
      {sites.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-muted-foreground border-2 border-dashed rounded-2xl">
          <Globe className="h-12 w-12 opacity-30 mb-4" />
          <h3 className="text-base font-semibold text-foreground mb-1">No sites yet</h3>
          <p className="text-sm mb-6 max-w-sm text-center">Create your first site from scratch or pick a template to get started instantly.</p>
          <div className="flex items-center gap-2">
            <Button onClick={() => setCreating(true)} className="gap-1.5"><Plus className="h-4 w-4" />Blank Site</Button>
            <Button variant="outline" asChild className="gap-1.5"><Link to="/recruitment/website-templates"><LayoutTemplate className="h-4 w-4" />Use Template</Link></Button>
          </div>
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
          <p className="text-sm">No sites match "{search}".</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((site) => (
            <SiteCard key={site.id} site={site} onChanged={refresh} />
          ))}
        </div>
      )}

      {/* Create dialog */}
      <Dialog open={creating} onOpenChange={setCreating}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create a new site</DialogTitle>
          </DialogHeader>
          <div className="space-y-2">
            <label className="text-xs font-medium text-muted-foreground">Site name</label>
            <Input value={newName} onChange={(e) => setNewName(e.target.value)} autoFocus
              onKeyDown={(e) => { if (e.key === 'Enter') handleCreate() }}
              placeholder="My awesome site" />
            <p className="text-[11px] text-muted-foreground">You can change this later. A blank Home page will be created automatically.</p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreating(false)}>Cancel</Button>
            <Button onClick={handleCreate} className="gap-1.5"><Plus className="h-3.5 w-3.5" />Create site</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

