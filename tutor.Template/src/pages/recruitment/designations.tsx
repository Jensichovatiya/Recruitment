import { useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Sheet, SheetContent } from '@/components/ui/sheet'
import { ScrollArea } from '@/components/ui/scroll-area'
import { RichEditor } from '@/components/ui/rich-editor'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  Plus, Pencil, Trash2, Users, ChevronDown, ChevronRight,
  Search, LayoutGrid, List, Briefcase, Minus,
} from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

interface Designation {
  id: string; title: string; level: number; department: string
  parentId: string | null; color: string; employeeCount: number
  salaryRange: string; description: string
}

const LEVELS = ['C-Suite', 'VP', 'Director', 'Manager', 'Lead', 'Senior', 'Mid', 'Junior', 'Intern']

const INITIAL: Designation[] = [
  { id: 'dg1', title: 'CEO', level: 0, department: 'Executive', parentId: null, color: '#f59e0b', employeeCount: 1, salaryRange: '₹50L+', description: 'Chief Executive Officer' },
  { id: 'dg2', title: 'CTO', level: 1, department: 'Engineering', parentId: 'dg1', color: '#3b82f6', employeeCount: 1, salaryRange: '₹40L - ₹50L', description: 'Chief Technology Officer' },
  { id: 'dg3', title: 'Engineering Manager', level: 3, department: 'Engineering', parentId: 'dg2', color: '#06b6d4', employeeCount: 2, salaryRange: '₹25L - ₹35L', description: 'Manages engineering teams' },
  { id: 'dg4', title: 'Tech Lead', level: 4, department: 'Engineering', parentId: 'dg3', color: '#10b981', employeeCount: 3, salaryRange: '₹20L - ₹28L', description: 'Technical team lead' },
  { id: 'dg5', title: 'Senior Developer', level: 5, department: 'Engineering', parentId: 'dg4', color: '#8b5cf6', employeeCount: 5, salaryRange: '₹15L - ₹22L', description: 'Senior software developer' },
  { id: 'dg6', title: 'Developer', level: 6, department: 'Engineering', parentId: 'dg5', color: '#6366f1', employeeCount: 8, salaryRange: '₹8L - ₹15L', description: 'Software developer' },
  { id: 'dg7', title: 'Junior Developer', level: 7, department: 'Engineering', parentId: 'dg6', color: '#ec4899', employeeCount: 4, salaryRange: '₹4L - ₹8L', description: 'Junior developer' },
  { id: 'dg8', title: 'Design Director', level: 2, department: 'Design', parentId: 'dg1', color: '#f97316', employeeCount: 1, salaryRange: '₹30L - ₹40L', description: 'Head of Design' },
  { id: 'dg9', title: 'UI Designer', level: 5, department: 'Design', parentId: 'dg8', color: '#8b5cf6', employeeCount: 3, salaryRange: '₹10L - ₹18L', description: 'User interface designer' },
  { id: 'dg10', title: 'HR Manager', level: 3, department: 'HR', parentId: 'dg1', color: '#ec4899', employeeCount: 1, salaryRange: '₹18L - ₹25L', description: 'Human resources manager' },
]

/* ── Org chart node ────────────────────────────────────────────────────── */
function ChartNode({ desg, all, onEdit }: { desg: Designation; all: Designation[]; onEdit: (d: Designation) => void }) {
  const [expanded, setExpanded] = useState(true)
  const children = all.filter((d) => d.parentId === desg.id)

  return (
    <div className="flex flex-col items-center">
      <div className="rounded-lg border-2 bg-background shadow-sm px-4 py-3 min-w-[150px] max-w-[180px] cursor-pointer hover:shadow-md transition-shadow relative"
        style={{ borderColor: desg.color }} onClick={() => onEdit(desg)}>
        <div className="absolute top-0 left-0 right-0 h-1 rounded-t-md" style={{ backgroundColor: desg.color }} />
        <p className="text-xs font-bold mt-1">{desg.title}</p>
        <p className="text-[9px] text-muted-foreground">{LEVELS[desg.level] || `Level ${desg.level}`}</p>
        <div className="flex items-center gap-1.5 mt-1.5">
          <div className="h-6 w-6 rounded-full flex items-center justify-center" style={{ backgroundColor: `${desg.color}20` }}>
            <Briefcase className="h-3 w-3" style={{ color: desg.color }} />
          </div>
          <span className="text-[10px] font-medium">{desg.employeeCount} people</span>
        </div>
      </div>
      {children.length > 0 && (
        <button onClick={() => setExpanded(!expanded)} className="h-5 w-5 rounded-full border bg-background flex items-center justify-center mt-1 z-10" style={{ borderColor: desg.color }}>
          {expanded ? <Minus className="h-2.5 w-2.5" style={{ color: desg.color }} /> : <Plus className="h-2.5 w-2.5" style={{ color: desg.color }} />}
        </button>
      )}
      {children.length > 0 && expanded && (
        <div className="flex flex-col items-center">
          <div className="w-px h-4" style={{ backgroundColor: `${desg.color}30` }} />
          <div className="flex gap-6 items-start">
            {children.map((c) => (
              <div key={c.id} className="flex flex-col items-center">
                <div className="w-px h-4" style={{ backgroundColor: `${desg.color}30` }} />
                <ChartNode desg={c} all={all} onEdit={onEdit} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

/* ── List node ─────────────────────────────────────────────────────────── */
function ListItem({ desg, all, depth, onEdit, onDelete }: {
  desg: Designation; all: Designation[]; depth: number; onEdit: (d: Designation) => void; onDelete: (id: string) => void
}) {
  const [expanded, setExpanded] = useState(true)
  const children = all.filter((d) => d.parentId === desg.id)
  return (
    <div>
      <div className="flex items-center gap-3 py-2 group" style={{ paddingLeft: `${depth * 24 + 8}px` }}>
        {children.length > 0 ? <button onClick={() => setExpanded(!expanded)}>{expanded ? <ChevronDown className="h-4 w-4 text-muted-foreground" /> : <ChevronRight className="h-4 w-4 text-muted-foreground" />}</button> : <span className="w-4" />}
        <div className="h-3 w-3 rounded-full" style={{ backgroundColor: desg.color }} />
        <div className="flex-1"><p className="text-sm font-medium">{desg.title}</p><p className="text-[10px] text-muted-foreground">{LEVELS[desg.level]} · {desg.department} · {desg.salaryRange}</p></div>
        <Badge variant="outline" className="text-[9px]"><Users className="h-3 w-3 mr-1" />{desg.employeeCount}</Badge>
        <div className="flex gap-0.5 opacity-0 group-hover:opacity-100"><Button variant="ghost" size="icon-sm" onClick={() => onEdit(desg)}><Pencil className="h-3.5 w-3.5 text-muted-foreground" /></Button><Button variant="ghost" size="icon-sm" onClick={() => onDelete(desg.id)}><Trash2 className="h-3.5 w-3.5 text-muted-foreground" /></Button></div>
      </div>
      {expanded && children.map((c) => <ListItem key={c.id} desg={c} all={all} depth={depth + 1} onEdit={onEdit} onDelete={onDelete} />)}
    </div>
  )
}

/* ══════════════════════════════════════════════════════════════════════════
   MAIN PAGE
   ══════════════════════════════════════════════════════════════════════════ */

export default function DesignationsPage() {
  const [designations, setDesignations] = useState(INITIAL)
  const [editing, setEditing] = useState<Designation | null>(null)
  const [creating, setCreating] = useState(false)
  const [view, setView] = useState<'chart' | 'list'>('chart')
  const [search, setSearch] = useState('')

  const roots = designations.filter((d) => d.parentId === null)
  const blank: Designation = { id: `dg${Date.now()}`, title: '', level: 6, department: '', parentId: null, color: '#3b82f6', employeeCount: 0, salaryRange: '', description: '' }

  const handleSave = (d: Designation) => {
    if (editing) { setDesignations(designations.map((x) => x.id === d.id ? d : x)) } else { setDesignations([...designations, d]) }
    setEditing(null); setCreating(false); toast.success('Designation saved')
  }
  const handleDelete = (id: string) => { setDesignations(designations.filter((d) => d.id !== id && d.parentId !== id)); toast.success('Removed') }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold tracking-tight">Designations</h1><p className="text-sm text-muted-foreground">Organization hierarchy and role definitions</p></div>
        <div className="flex items-center gap-2">
          <div className="relative"><Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-muted-foreground" /><Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search..." className="h-8 text-xs pl-8 w-[160px]" /></div>
          <div className="flex rounded-md border"><button onClick={() => setView('chart')} className={cn('p-1.5', view === 'chart' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted')}><LayoutGrid className="h-4 w-4" /></button><button onClick={() => setView('list')} className={cn('p-1.5', view === 'list' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted')}><List className="h-4 w-4" /></button></div>
          <Button size="sm" onClick={() => setCreating(true)}><Plus className="mr-2 h-3.5 w-3.5" />Add Designation</Button>
        </div>
      </div>

      {view === 'chart' ? (
        <Card className="w-full overflow-hidden">
          <CardContent className="p-8 overflow-x-auto">
            <div className="w-max mx-auto flex justify-center" style={{ minHeight: '400px', background: 'radial-gradient(circle, hsl(var(--muted)/0.3) 1px, transparent 1px)', backgroundSize: '20px 20px' }}>
              <div className="flex gap-8 justify-center min-w-max">
                {roots.map((r) => <ChartNode key={r.id} desg={r} all={designations} onEdit={setEditing} />)}
              </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card><CardContent className="p-4">{roots.map((r) => <ListItem key={r.id} desg={r} all={designations} depth={0} onEdit={setEditing} onDelete={handleDelete} />)}</CardContent></Card>
      )}

      {/* Dialog */}
      <Sheet open={!!editing || creating} onOpenChange={(o) => { if (!o) { setEditing(null); setCreating(false) } }}>
        <SheetContent side="right" className="w-[420px] sm:max-w-[420px] p-0 flex flex-col">
          <div className="px-5 py-4 border-b shrink-0">
            <h2 className="text-base font-semibold">{editing ? 'Edit Designation' : 'Add Designation'}</h2>
            <p className="text-xs text-muted-foreground mt-0.5">Define role hierarchy and details</p>
          </div>
          <ScrollArea className="flex-1">
            <DesignationForm initial={editing || blank} onSave={handleSave} onClose={() => { setEditing(null); setCreating(false) }} designations={designations} />
          </ScrollArea>
        </SheetContent>
      </Sheet>
    </div>
  )
}

function DesignationForm({ initial, onSave, onClose, designations = [] }: { initial: Designation; onSave: (d: Designation) => void; onClose: () => void; designations?: Designation[] }) {
  const [form, setForm] = useState(initial)
  const u = (p: Partial<Designation>) => setForm((prev) => ({ ...prev, ...p }))

  const filteredReportsTo = designations.filter(d => 
    d.department === form.department && d.id !== form.id
  );

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <ScrollArea className="flex-1">
        <div className="space-y-4 px-5 py-4">
          <div className="grid grid-cols-2 gap-3"><div className="space-y-1.5"><Label className="text-xs">Title *</Label><Input value={form.title} onChange={(e) => u({ title: e.target.value })} placeholder="e.g., Senior Developer" /></div>
            <div className="space-y-1.5"><Label className="text-xs">Level</Label><Select value={String(form.level)} onValueChange={(v) => u({ level: parseInt(v) })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{LEVELS.map((l, i) => <SelectItem key={i} value={String(i)}>{l}</SelectItem>)}</SelectContent></Select></div>
          </div>
          <div className="grid grid-cols-2 gap-3"><div className="space-y-1.5"><Label className="text-xs">Department</Label><Select value={form.department} onValueChange={(v) => u({ department: v, parentId: null })}><SelectTrigger><SelectValue placeholder="Select department" /></SelectTrigger><SelectContent><SelectItem value="Executive">Executive</SelectItem><SelectItem value="Engineering">Engineering</SelectItem><SelectItem value="Design">Design</SelectItem><SelectItem value="Marketing">Marketing</SelectItem><SelectItem value="HR">HR</SelectItem><SelectItem value="Finance">Finance</SelectItem><SelectItem value="Sales">Sales</SelectItem><SelectItem value="Operations">Operations</SelectItem></SelectContent></Select></div>
            <div className="space-y-1.5"><Label className="text-xs">Reports To</Label><Select value={form.parentId || 'none'} onValueChange={(v) => u({ parentId: v === 'none' ? null : v })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="none">None (Top)</SelectItem>{filteredReportsTo.map((d) => <SelectItem key={d.id} value={d.id}>{d.title}</SelectItem>)}</SelectContent></Select></div>
          </div>
          <div className="grid grid-cols-3 gap-3"><div className="space-y-1.5"><Label className="text-xs">Color</Label><Input type="color" value={form.color} onChange={(e) => u({ color: e.target.value })} className="h-9 w-full p-1" /></div>
            <div className="space-y-1.5"><Label className="text-xs">Headcount</Label><Input type="number" value={form.employeeCount} onChange={(e) => u({ employeeCount: parseInt(e.target.value) || 0 })} /></div>
            <div className="space-y-1.5"><Label className="text-xs">Salary Range</Label><Input value={form.salaryRange} onChange={(e) => u({ salaryRange: e.target.value })} placeholder="₹10L - ₹15L" /></div>
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between"><Label className="text-xs">Description</Label><span className={`text-[10px] ${(form.description || '').replace(/<[^>]*>/g, '').length > 500 ? 'text-destructive' : 'text-muted-foreground'}`}>{(form.description || '').replace(/<[^>]*>/g, '').length}/500</span></div>
            <RichEditor variant="rich" value={form.description} onChange={(v) => { if (v.replace(/<[^>]*>/g, '').length <= 500) u({ description: v }) }} placeholder="Role description..." />
          </div>
        </div>
      </ScrollArea>
      <div className="border-t px-5 py-3 flex gap-2 shrink-0">
        <Button variant="outline" className="flex-1" onClick={onClose}>Cancel</Button>
        <Button className="flex-1" onClick={() => { if (!form.title) { toast.error('Title required'); return }; onSave(form) }}>Save Designation</Button>
      </div>
    </div>
  )
}
