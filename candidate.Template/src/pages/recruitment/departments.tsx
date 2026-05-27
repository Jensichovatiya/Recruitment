import { useState, useEffect } from 'react'
import departmentService from '@/Recruitment.API/master/departmentService'
import { DepartmentRequest, DepartmentResponse, DepartmentLookupsDto } from '@/Recruitment.API/master/departmentTypes'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { RichEditor } from '@/components/ui/rich-editor'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  Plus, Pencil, Trash2, Users, ChevronDown, ChevronRight,
  Search, LayoutGrid, List, MapPin, Loader2
} from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

function DeptTreeNode({ dept, allDepts, depth, onEdit, onDelete }: {
  dept: DepartmentResponse; allDepts: DepartmentResponse[]; depth: number; onEdit: (d: DepartmentResponse) => void; onDelete: (id: string | number) => void
}) {
  const [expanded, setExpanded] = useState(true)
  const children = depth < 10 ? allDepts.filter((d) => d.parentDepartmentId === dept.departmentId) : []

  return (
    <div>
      <div className="flex items-center gap-3 py-2 group" style={{ paddingLeft: `${depth * 24 + 8}px` }}>
        {children.length > 0 ? (
          <button onClick={() => setExpanded(!expanded)} className="shrink-0">{expanded ? <ChevronDown className="h-4 w-4 text-muted-foreground" /> : <ChevronRight className="h-4 w-4 text-muted-foreground" />}</button>
        ) : <span className="w-4" />}
        <div className="h-3 w-3 rounded-full shrink-0" style={{ backgroundColor: dept.color }} />
        <Avatar className="h-8 w-8 border" style={{ borderColor: dept.color }}>
          <AvatarFallback className="text-[9px] font-bold" style={{ backgroundColor: `${dept.color}15`, color: dept.color }}>
            {dept.headInitials || dept.departmentCode?.substring(0, 2) || '??'}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold">{dept.departmentName || 'Untitled Department'}</p>
          <p className="text-[10px] text-muted-foreground flex items-center gap-1.5">
            <span className="font-medium text-primary/80">{dept.headName || 'No Head'}</span>
            <span className="h-1 w-1 rounded-full bg-muted-foreground/30" />
            <span>{dept.locationName || 'Remote'}</span>
            <span className="h-1 w-1 rounded-full bg-muted-foreground/30" />
            <span className="text-[9px] opacity-70">{dept.departmentCode}</span>
          </p>
        </div>
        <Badge variant="outline" className="text-[9px] shrink-0"><Users className="h-3 w-3 mr-1" />{dept.employeeCount}</Badge>
        <div className="flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
          <Button variant="ghost" size="icon-sm" onClick={() => onEdit(dept)}><Pencil className="h-3.5 w-3.5 text-muted-foreground" /></Button>
          <Button variant="ghost" size="icon-sm" onClick={() => onDelete(dept.departmentId)}><Trash2 className="h-3.5 w-3.5 text-muted-foreground" /></Button>
        </div>
      </div>
      {expanded && children.map((c) => <DeptTreeNode key={c.departmentId || c.id} dept={c} allDepts={allDepts} depth={depth + 1} onEdit={onEdit} onDelete={onDelete} />)}
    </div>
  )
}

export default function DepartmentsPage() {
  const [depts, setDepts] = useState<DepartmentResponse[]>([])
  const [editing, setEditing] = useState<DepartmentResponse | null>(null)
  const [creating, setCreating] = useState(false)
  const [view, setView] = useState<'tree' | 'grid'>('tree')
  const [search, setSearch] = useState('')

  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDepartments()
  }, [])

  const fetchDepartments = async () => {
    try {
      setLoading(true)
      const res = await departmentService.getAll()
      if (res.success) {
        setDepts(res.data)
      }
    } catch (error) {
      toast.error('Failed to fetch departments')
    } finally {
      setLoading(false)
    }
  }

  const hasSearch = search.length > 0;
  const rootDepts = depts.filter((d) => {
    if (hasSearch) return d.departmentName.toLowerCase().includes(search.toLowerCase());
    
    const hasAnyRoot = depts.some(x => !x.parentDepartmentId);
    if (!hasAnyRoot) return true;

    // Show as root if it has no parent, OR if its parent is not in the list (orphan)
    return !d.parentDepartmentId || !depts.some(x => x.departmentId === d.parentDepartmentId);
  })

  const handleSave = async (dept: any) => {
    try {
      const request: DepartmentRequest = {
        id: dept.id,
        departmentId: dept.departmentId || 0,
        departmentName: dept.departmentName,
        departmentCode: dept.departmentCode,
        headManagerId: dept.headManagerId,
        locationId: dept.locationId,
        parentDepartmentId: dept.parentDepartmentId,
        color: dept.color,
        employeeCount: dept.employeeCount,
        description: dept.description,
        isActive: true,
        userActionBy: 'System',
        sourceFrom: 'Web'
      }
      const res = await departmentService.save(request)
      if (res.success) {
        toast.success('Department saved')
        fetchDepartments()
        setEditing(null)
        setCreating(false)
      }
    } catch (error) {
      toast.error('Error saving department')
    }
  }

  const handleDelete = async (id: string | number) => {
    try {
      if (window.confirm('Are you sure you want to delete this department?')) {
        const res = await departmentService.delete(id)
        if (res.success) {
          toast.success('Department removed')
          fetchDepartments()
        }
      }
    } catch (error) {
      toast.error('Error deleting department')
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold tracking-tight">Departments</h1><p className="text-sm text-muted-foreground">Organization structure by departments</p></div>
        <div className="flex items-center gap-2">
          <div className="relative"><Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-muted-foreground" /><Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search..." className="h-8 text-xs pl-8 w-[160px]" /></div>
          <div className="flex rounded-md border"><button onClick={() => setView('tree')} className={cn('p-1.5', view === 'tree' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted')}><List className="h-4 w-4" /></button><button onClick={() => setView('grid')} className={cn('p-1.5', view === 'grid' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted')}><LayoutGrid className="h-4 w-4" /></button></div>
          <Button size="sm" onClick={() => setCreating(true)}><Plus className="mr-2 h-3.5 w-3.5" />Add Department</Button>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 border rounded-lg bg-muted/10">
          <Loader2 className="h-8 w-8 animate-spin text-primary mb-2" />
          <p className="text-sm text-muted-foreground">Loading departments...</p>
        </div>
      ) : view === 'tree' ? (
        <Card><CardContent className="p-4">
          {rootDepts.length > 0 ? (
            rootDepts.map((d) => <DeptTreeNode key={d.id} dept={d} allDepts={depts} depth={0} onEdit={setEditing} onDelete={handleDelete} />)
          ) : (
            <div className="text-center py-10 text-muted-foreground italic">No departments found.</div>
          )}
        </CardContent></Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {depts.filter((d) => !search || d.departmentName.toLowerCase().includes(search.toLowerCase())).map((d) => (
            <Card key={d.id} className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => setEditing(d)}>
              <CardContent className="p-5">
                <div className="flex items-center gap-3 mb-3">
                  <div className="h-3 w-3 rounded-full" style={{ backgroundColor: d.color }} />
                  <h3 className="text-sm font-semibold">{d.departmentName}</h3>
                </div>
                <p className="text-xs text-muted-foreground mb-4 line-clamp-2">{d.description?.replace(/<[^>]*>/g, '') || 'Organization unit'}</p>
                
                {/* Head / Manager Info */}
                <div className="flex items-center gap-3 mb-4">
                  <Avatar className="h-8 w-8 border shadow-sm">
                    <AvatarFallback className="text-[10px] font-bold bg-muted text-muted-foreground">
                      {d.headInitials || d.departmentName?.substring(0, 2).toUpperCase() || '??'}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <p className="text-xs font-medium truncate">{d.headName || 'No Head Assigned'}</p>
                    <p className="text-[10px] text-muted-foreground">Head</p>
                  </div>
                </div>

                <Separator className="mb-3 opacity-50" />
                
                <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                  <span className="flex items-center gap-1.5 font-medium">
                    <Users className="h-3.5 w-3.5 text-primary/60" />
                    {d.employeeCount} employees
                  </span>
                  <span className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-primary/60" />
                    {d.locationName || d.departmentCode}
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Sheet open={!!editing || creating} onOpenChange={(o) => { if (!o) { setEditing(null); setCreating(false) } }}>
        <SheetContent side="right" className="w-[420px] sm:max-w-[420px] p-0 flex flex-col">
          <SheetHeader className="sr-only"><SheetTitle>Department Form</SheetTitle></SheetHeader>
          <DeptForm dept={editing || {} as any} onSave={handleSave} onClose={() => { setEditing(null); setCreating(false) }} />
        </SheetContent>
      </Sheet>
    </div>
  )
}

function DeptForm({ dept, onSave, onClose }: { dept: DepartmentResponse; onSave: (d: any) => void; onClose: () => void }) {
  const [form, setForm] = useState(dept)
  const [lookups, setLookups] = useState<DepartmentLookupsDto | null>(null)

  useEffect(() => {
    setForm(dept)
  }, [dept])

  useEffect(() => {
    departmentService.getLookups(dept?.departmentId).then(res => {
      if (res.success) setLookups(res.data)
    })
  }, [dept?.departmentId])

  const u = (p: Partial<DepartmentResponse>) => setForm((prev) => ({ ...prev, ...p }))

  return (
    <div className="flex flex-col h-full">
      <div className="px-5 py-4 border-b shrink-0">
        <h2 className="text-base font-semibold">{dept.departmentName ? 'Edit Department' : 'Add Department'}</h2>
        <p className="text-xs text-muted-foreground mt-0.5">Fill in the department details</p>
      </div>
      <ScrollArea className="flex-1">
        <div className="px-5 py-5 space-y-5">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5"><Label className="text-xs">Department Code *</Label><Input value={form.departmentCode || ''} onChange={(e) => u({ departmentCode: e.target.value.toUpperCase() })} placeholder="e.g., DEPT-ENG" /></div>
            <div className="space-y-1.5"><Label className="text-xs">Department Name *</Label><Input value={form.departmentName || ''} onChange={(e) => u({ departmentName: e.target.value })} placeholder="e.g., Engineering" /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5"><Label className="text-xs">Head / Manager</Label>
              <Select 
                value={form.headManagerId !== null && form.headManagerId !== undefined ? String(form.headManagerId) : ""} 
                onValueChange={(v) => u({ headManagerId: parseInt(v) })}
              >
                <SelectTrigger><SelectValue placeholder="Select manager" /></SelectTrigger>
                <SelectContent>
                  {lookups?.managers?.map((m) => <SelectItem key={m.id} value={String(m.id)}>{m.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5"><Label className="text-xs">Location</Label>
              <Select 
                value={form.locationId !== null && form.locationId !== undefined ? String(form.locationId) : ""} 
                onValueChange={(v) => u({ locationId: parseInt(v) })}
              >
                <SelectTrigger><SelectValue placeholder="Select location" /></SelectTrigger>
                <SelectContent>
                  {lookups?.locations?.map((l) => <SelectItem key={l.id} value={String(l.id)}>{l.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <Separator />
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5"><Label className="text-xs">Parent Department</Label>
              <Select 
                value={form.parentDepartmentId !== null && form.parentDepartmentId !== undefined ? String(form.parentDepartmentId) : "none"} 
                onValueChange={(v) => u({ parentDepartmentId: v === 'none' ? null : parseInt(v) })}
              >
                <SelectTrigger><SelectValue placeholder="None (Top-level)" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None (Top-level)</SelectItem>
                  {lookups?.parentDepartments?.map((d) => <SelectItem key={d.id} value={String(d.id)}>{d.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5"><Label className="text-xs">Color</Label><Input type="color" value={form.color || '#3b82f6'} onChange={(e) => u({ color: e.target.value })} className="h-9 w-full p-1" /></div>
          </div>
          <div className="space-y-1.5"><Label className="text-xs">Employee Count</Label><Input type="number" value={form.employeeCount || 0} onChange={(e) => u({ employeeCount: parseInt(e.target.value) || 0 })} /></div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between"><Label className="text-xs">Description</Label><span className={`text-[10px] ${(form.description || '').replace(/<[^>]*>/g, '').length > 500 ? 'text-destructive' : 'text-muted-foreground'}`}>{(form.description || '').replace(/<[^>]*>/g, '').length}/500</span></div>
            <RichEditor variant="rich" value={form.description || ''} onChange={(v) => { if (v.replace(/<[^>]*>/g, '').length <= 500) u({ description: v }) }} placeholder="Department description..." />
          </div>
        </div>
      </ScrollArea>
      <div className="border-t px-5 py-3 flex gap-2 shrink-0">
        <Button variant="outline" className="flex-1" onClick={onClose}>Cancel</Button>
        <Button className="flex-1" onClick={() => { if (!form.departmentCode) { toast.error('Department code required'); return } if (!form.departmentName) { toast.error('Name required'); return }; onSave(form) }}>Save Department</Button>
      </div>
    </div>
  )
}
