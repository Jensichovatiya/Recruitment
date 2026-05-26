import { useState, useEffect } from 'react'
import designationService from '@/Recruitment.API/master/designationService'
import { DesignationDetailDto, DesignationRequest } from '@/Recruitment.API/master/designationTypes'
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

interface HierarchyNode extends DesignationDetailDto {
  children?: HierarchyNode[];
  label?: string;
  expanded?: boolean;
}

function buildHierarchy(list: DesignationDetailDto[]): HierarchyNode[] {
  const map: Record<string | number, HierarchyNode> = {};
  const roots: HierarchyNode[] = [];

  // Map all nodes
  list.forEach(item => {
    map[item.designationId] = { 
      ...item, 
      children: [],
      label: item.designationName,
      expanded: true
    };
  });

  // Build tree
  list.forEach(item => {
    const node = map[item.designationId];
    
    // As requested: Only null/falsy is a root.
    if (!item.reportsToId) {
      roots.push(node);
    } 
    // Else attach under parent
    else if (map[item.reportsToId]) {
      map[item.reportsToId].children!.push(node);
    }
  });

  return roots;
}

/* ── Org chart node ────────────────────────────────────────────────────── */
/* ── Org chart node ────────────────────────────────────────────────────── */
function ChartNode({ desg, onEdit }: { desg: HierarchyNode; onEdit: (d: DesignationDetailDto) => void }) {
  const [expanded, setExpanded] = useState(true)
  const children = desg.children || []

  return (
    <div className="flex flex-col items-center">
      <div className="rounded-lg border-2 bg-background shadow-sm px-4 py-3 min-w-[150px] max-w-[180px] cursor-pointer hover:shadow-md transition-shadow relative"
        style={{ borderColor: desg.color }} onClick={() => onEdit(desg)}>
        <div className="absolute top-0 left-0 right-0 h-1 rounded-t-md" style={{ backgroundColor: desg.color }} />
        <p className="text-xs font-bold mt-1">{desg.designationName}</p>
        <p className="text-[9px] text-muted-foreground">{desg.level || `Level ${desg.levelId}`}</p>
        <div className="flex items-center gap-1.5 mt-1.5">
          <div className="h-6 w-6 rounded-full flex items-center justify-center" style={{ backgroundColor: `${desg.color}20` }}>
            <Briefcase className="h-3 w-3" style={{ color: desg.color }} />
          </div>
          <span className="text-[10px] font-medium">{desg.headcount} people</span>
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
          <div className="flex items-start relative">
            {children.map((c, idx) => (
              <div key={c.designationId || c.id} className="flex flex-col items-center relative px-2">
                {children.length > 1 && (
                  <div className="absolute top-0 h-px" 
                       style={{ 
                         backgroundColor: `${desg.color}30`,
                         left: idx === 0 ? '50%' : 0, 
                         right: idx === children.length - 1 ? '50%' : 0 
                       }} 
                  />
                )}
                <div className="w-px h-4" style={{ backgroundColor: `${desg.color}30` }} />
                <ChartNode desg={c} onEdit={onEdit} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

/* ── List node ─────────────────────────────────────────────────────────── */
function ListItem({ desg, depth, onEdit, onDelete }: {
  desg: HierarchyNode; depth: number; onEdit: (d: DesignationDetailDto) => void; onDelete: (id: string | number) => void
}) {
  const [expanded, setExpanded] = useState(true)
  const children = desg.children || []
  return (
    <div>
      <div className="flex items-center gap-3 py-2 group" style={{ paddingLeft: `${depth * 24 + 8}px` }}>
        {children.length > 0 ? <button onClick={() => setExpanded(!expanded)}>{expanded ? <ChevronDown className="h-4 w-4 text-muted-foreground" /> : <ChevronRight className="h-4 w-4 text-muted-foreground" />}</button> : <span className="w-4" />}
        <div className="h-3 w-3 rounded-full" style={{ backgroundColor: desg.color }} />
        <div className="flex-1"><p className="text-sm font-medium">{desg.designationName}</p><p className="text-[10px] text-muted-foreground">{desg.level} · {desg.departmentName} · {desg.salaryRange}</p></div>
        <Badge variant="outline" className="text-[9px]"><Users className="h-3 w-3 mr-1" />{desg.headcount}</Badge>
        <div className="flex gap-0.5 opacity-0 group-hover:opacity-100"><Button variant="ghost" size="icon-sm" onClick={() => onEdit(desg)}><Pencil className="h-3.5 w-3.5 text-muted-foreground" /></Button><Button variant="ghost" size="icon-sm" onClick={() => onDelete(desg.designationId)}><Trash2 className="h-3.5 w-3.5 text-muted-foreground" /></Button></div>
      </div>
      {expanded && children.map((c) => <ListItem key={c.designationId || c.id} desg={c} depth={depth + 1} onEdit={onEdit} onDelete={onDelete} />)}
    </div>
  )
}

/* ══════════════════════════════════════════════════════════════════════════
   MAIN PAGE
   ══════════════════════════════════════════════════════════════════════════ */

export default function DesignationsPage() {
  const [designations, setDesignations] = useState<DesignationDetailDto[]>([])
  const [editing, setEditing] = useState<DesignationDetailDto | null>(null)
  const [creating, setCreating] = useState(false)
  const [view, setView] = useState<'chart' | 'list'>('chart')
  const [search, setSearch] = useState('')

  useEffect(() => {
    fetchDesignations()
  }, [])

  const fetchDesignations = async () => {
    try {
      const res = await designationService.getAll()
      if (res.success) {
        setDesignations(res.data || [])
      } else {
        toast.error(res.message || 'Failed to fetch designations')
      }
    } catch (error: any) {
      toast.error('Failed to fetch designations')
    }
  }

  const roots = buildHierarchy(designations)

  const handleSave = async (d: any) => {
    try {
      const request: DesignationRequest = {
        id: d.id,
        designationId: d.designationId || 0,
        designationName: d.designationName,
        designationCode: d.designationCode || '',
        departmentId: d.departmentId,
        reportsToId: d.reportsToId,
        levelId: d.levelId,
        color: d.color,
        headcount: d.headcount,
        salaryRange: d.salaryRange,
        description: d.description,
        isActive: true,
      }
      const res = await designationService.save(request)
      if (res.success) {
        toast.success('Designation saved')
        fetchDesignations()
        setEditing(null)
        setCreating(false)
      }
    } catch (error) {
      toast.error('Error saving designation')
    }
  }

  const handleEdit = async (id: string | number) => {
    try {
      const res = await designationService.getById(id)
      if (res.success && res.data) {
        setEditing(res.data)
      } else {
        toast.error('Failed to fetch designation details')
      }
    } catch (error) {
      toast.error('Error fetching details')
    }
  }

  const handleDelete = async (id: string | number) => {
    try {
      const res = await designationService.delete(id)
      if (res.success) {
        toast.success('Removed')
        fetchDesignations()
      }
    } catch (error) {
      toast.error('Error deleting designation')
    }
  }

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

      {designations.length > 0 ? (
        view === 'chart' ? (
          <Card className="w-full overflow-hidden">
            <CardContent className="p-8 overflow-x-auto">
              <div className="w-max mx-auto flex justify-center" style={{ minHeight: '400px', background: 'radial-gradient(circle, hsl(var(--muted)/0.3) 1px, transparent 1px)', backgroundSize: '20px 20px' }}>
                <div className="flex gap-8 justify-center min-w-max">
                  {roots.map((r) => <ChartNode key={r.designationId || r.id} desg={r} onEdit={(d) => handleEdit(d.designationId)} />)}
                </div>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card><CardContent className="p-4">{roots.map((r) => <ListItem key={r.designationId || r.id} desg={r} depth={0} onEdit={(d) => handleEdit(d.designationId)} onDelete={handleDelete} />)}</CardContent></Card>
        )
      ) : (
        <Card><CardContent className="p-12 text-center text-muted-foreground italic">No designations found.</CardContent></Card>
      )}

      {/* Dialog */}
      <Sheet open={!!editing || creating} onOpenChange={(o) => { if (!o) { setEditing(null); setCreating(false) } }}>
        <SheetContent side="right" className="w-[420px] sm:max-w-[420px] p-0 flex flex-col">
          <div className="px-5 py-4 border-b shrink-0">
            <h2 className="text-base font-semibold">{editing ? 'Edit Designation' : 'Add Designation'}</h2>
            <p className="text-xs text-muted-foreground mt-0.5">Define role hierarchy and details</p>
          </div>
          <ScrollArea className="flex-1">
            <DesignationForm initial={editing || {} as any} onSave={handleSave} onClose={() => { setEditing(null); setCreating(false) }} designations={designations} />
          </ScrollArea>
        </SheetContent>
      </Sheet>
    </div>
  )
}

function DesignationForm({ initial, onSave, onClose, designations = [] }: { initial: DesignationDetailDto; onSave: (d: any) => void; onClose: () => void; designations?: DesignationDetailDto[] }) {
  const [form, setForm] = useState(initial)
  const [lookups, setLookups] = useState<any>(null)

  useEffect(() => {
    setForm(initial)
  }, [initial])

  useEffect(() => {
    designationService.getLookups().then(res => {
      if (res.success) setLookups(res.data)
    })
  }, [])

  const u = (p: Partial<DesignationDetailDto>) => setForm((prev) => ({ ...prev, ...p }))

  const filteredReportsTo = designations.filter(d => 
    d.departmentId === form.departmentId && d.designationId !== form.designationId
  );

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <ScrollArea className="flex-1">
        <div className="space-y-4 px-5 py-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5"><Label className="text-xs">Title *</Label><Input value={form.designationName || ''} onChange={(e) => u({ designationName: e.target.value })} placeholder="e.g., Senior Developer" /></div>
            <div className="space-y-1.5"><Label className="text-xs">Level</Label>
              <Select 
                value={form.levelId !== null && form.levelId !== undefined ? String(form.levelId) : ""} 
                onValueChange={(v) => u({ levelId: parseInt(v) })}
              >
                <SelectTrigger><SelectValue placeholder="Select Level" /></SelectTrigger>
                <SelectContent>
                  {lookups?.levels?.map((l: any) => <SelectItem key={l.id} value={String(l.id)}>{l.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5"><Label className="text-xs">Department</Label>
              <Select 
                value={form.departmentId !== null && form.departmentId !== undefined ? String(form.departmentId) : ""} 
                onValueChange={(v) => {
                  const newDeptId = parseInt(v);
                  if (form.departmentId !== newDeptId) {
                    u({ departmentId: newDeptId, reportsToId: null });
                  }
                }}
              >
                <SelectTrigger><SelectValue placeholder="Select Department" /></SelectTrigger>
                <SelectContent>
                  {lookups?.departments?.map((d: any) => <SelectItem key={d.id} value={String(d.id)}>{d.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5"><Label className="text-xs">Reports To</Label>
              <Select 
                value={form.reportsToId ? String(form.reportsToId) : "none"} 
                onValueChange={(v) => u({ reportsToId: v === 'none' ? null : parseInt(v) })}
              >
                <SelectTrigger><SelectValue placeholder="None (Top)" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None (Top)</SelectItem>
                  {filteredReportsTo.map((d: any) => (
                    <SelectItem key={d.designationId} value={String(d.designationId)}>{d.designationName}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1.5"><Label className="text-xs">Color</Label><Input type="color" value={form.color || '#3b82f6'} onChange={(e) => u({ color: e.target.value })} className="h-9 w-full p-1" /></div>
            <div className="space-y-1.5"><Label className="text-xs">Headcount</Label><Input type="number" value={form.headcount || 0} onChange={(e) => u({ headcount: parseInt(e.target.value) || 0 })} /></div>
            <div className="space-y-1.5"><Label className="text-xs">Salary Range</Label><Input value={form.salaryRange || ''} onChange={(e) => u({ salaryRange: e.target.value })} placeholder="₹10L - ₹15L" /></div>
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between"><Label className="text-xs">Description</Label><span className={`text-[10px] ${(form.description || '').replace(/<[^>]*>/g, '').length > 500 ? 'text-destructive' : 'text-muted-foreground'}`}>{(form.description || '').replace(/<[^>]*>/g, '').length}/500</span></div>
            <RichEditor variant="rich" value={form.description || ''} onChange={(v) => { if (v.replace(/<[^>]*>/g, '').length <= 500) u({ description: v }) }} placeholder="Role description..." />
          </div>
        </div>
      </ScrollArea>
      <div className="border-t px-5 py-3 flex gap-2 shrink-0">
        <Button variant="outline" className="flex-1" onClick={onClose}>Cancel</Button>
        <Button className="flex-1" onClick={() => { if (!form.designationName) { toast.error('Title required'); return }; onSave(form) }}>Save Designation</Button>
      </div>
    </div>
  )
}
