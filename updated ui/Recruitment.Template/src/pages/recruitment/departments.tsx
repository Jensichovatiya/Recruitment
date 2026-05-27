import { useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { RichEditor } from '@/components/ui/rich-editor'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Sheet, SheetContent } from '@/components/ui/sheet'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  Plus, Pencil, Trash2, Building2, Users, ChevronDown, ChevronRight,
  Search, LayoutGrid, List, Briefcase, MapPin,
} from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

interface Department {
  id: string; code: string; name: string; head: string; headInitials: string; parentId: string | null
  color: string; employeeCount: number; location: string; description: string
}

const MANAGERS = [
  { id: 'm1', name: 'Rahul Mehta' }, { id: 'm2', name: 'Sneha Patel' }, { id: 'm3', name: 'Amit Patel' },
  { id: 'm4', name: 'Kavita Joshi' }, { id: 'm5', name: 'Arjun Reddy' }, { id: 'm6', name: 'Nina Patel' },
]

const INITIAL: Department[] = [
  { id: 'd1', code: 'DEPT-ENG', name: 'Engineering', head: 'Rahul Mehta', headInitials: 'RM', parentId: null, color: '#3b82f6', employeeCount: 15, location: 'Purwokerto', description: 'Software development and infrastructure' },
  { id: 'd2', code: 'DEPT-FE', name: 'Frontend', head: 'Amit Patel', headInitials: 'AP', parentId: 'd1', color: '#06b6d4', employeeCount: 5, location: 'Remote', description: 'UI development' },
  { id: 'd3', code: 'DEPT-BE', name: 'Backend', head: 'Sneha Patel', headInitials: 'SP', parentId: 'd1', color: '#10b981', employeeCount: 6, location: 'Purwokerto', description: 'API and server development' },
  { id: 'd4', code: 'DEPT-DO', name: 'DevOps', head: 'Vikram Singh', headInitials: 'VS', parentId: 'd1', color: '#f59e0b', employeeCount: 4, location: 'Remote', description: 'Infrastructure and CI/CD' },
  { id: 'd5', code: 'DEPT-DSN', name: 'Design', head: 'Kavita Joshi', headInitials: 'KJ', parentId: null, color: '#8b5cf6', employeeCount: 8, location: 'Purwokerto', description: 'Product and visual design' },
  { id: 'd6', code: 'DEPT-MKT', name: 'Marketing', head: 'Arjun Reddy', headInitials: 'AR', parentId: null, color: '#ec4899', employeeCount: 6, location: 'Mumbai', description: 'Marketing and growth' },
  { id: 'd7', code: 'DEPT-HR', name: 'HR', head: 'Sneha Patel', headInitials: 'SP', parentId: null, color: '#f97316', employeeCount: 4, location: 'Purwokerto', description: 'People operations' },
  { id: 'd8', code: 'DEPT-FIN', name: 'Finance', head: 'Nina Patel', headInitials: 'NP', parentId: null, color: '#6366f1', employeeCount: 3, location: 'Purwokerto', description: 'Accounting and finance' },
]

function DeptTreeNode({ dept, allDepts, depth, onEdit, onDelete }: {
  dept: Department; allDepts: Department[]; depth: number; onEdit: (d: Department) => void; onDelete: (id: string) => void
}) {
  const [expanded, setExpanded] = useState(true)
  const children = allDepts.filter((d) => d.parentId === dept.id)
  return (
    <div>
      <div className="flex items-center gap-3 py-2 group" style={{ paddingLeft: `${depth * 24 + 8}px` }}>
        {children.length > 0 ? (
          <button onClick={() => setExpanded(!expanded)} className="shrink-0">{expanded ? <ChevronDown className="h-4 w-4 text-muted-foreground" /> : <ChevronRight className="h-4 w-4 text-muted-foreground" />}</button>
        ) : <span className="w-4" />}
        <div className="h-3 w-3 rounded-full shrink-0" style={{ backgroundColor: dept.color }} />
        <Avatar size="sm" className="border" style={{ borderColor: dept.color }}><AvatarFallback className="text-[9px] font-bold" style={{ backgroundColor: `${dept.color}15`, color: dept.color }}>{dept.headInitials}</AvatarFallback></Avatar>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium">{dept.name}</p>
          <p className="text-[10px] text-muted-foreground">{dept.head} · {dept.location}</p>
        </div>
        <Badge variant="outline" className="text-[9px] shrink-0"><Users className="h-3 w-3 mr-1" />{dept.employeeCount}</Badge>
        <div className="flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
          <Button variant="ghost" size="icon-sm" onClick={() => onEdit(dept)}><Pencil className="h-3.5 w-3.5 text-muted-foreground" /></Button>
          <Button variant="ghost" size="icon-sm" onClick={() => onDelete(dept.id)}><Trash2 className="h-3.5 w-3.5 text-muted-foreground" /></Button>
        </div>
      </div>
      {expanded && children.map((c) => <DeptTreeNode key={c.id} dept={c} allDepts={allDepts} depth={depth + 1} onEdit={onEdit} onDelete={onDelete} />)}
    </div>
  )
}

export default function DepartmentsPage() {
  const [depts, setDepts] = useState(INITIAL)
  const [editing, setEditing] = useState<Department | null>(null)
  const [creating, setCreating] = useState(false)
  const [view, setView] = useState<'tree' | 'grid'>('tree')
  const [search, setSearch] = useState('')

  const rootDepts = depts.filter((d) => d.parentId === null && (!search || d.name.toLowerCase().includes(search.toLowerCase())))
  const blank: Department = { id: `d${Date.now()}`, code: '', name: '', head: '', headInitials: '', parentId: null, color: '#3b82f6', employeeCount: 0, location: '', description: '' }

  const handleSave = (dept: Department) => {
    if (editing) { setDepts(depts.map((d) => d.id === dept.id ? dept : d)) } else { setDepts([...depts, dept]) }
    setEditing(null); setCreating(false); toast.success('Department saved')
  }

  const handleDelete = (id: string) => {
    setDepts(depts.filter((d) => d.id !== id && d.parentId !== id))
    toast.success('Department removed')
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

      {view === 'tree' ? (
        <Card><CardContent className="p-4">{rootDepts.map((d) => <DeptTreeNode key={d.id} dept={d} allDepts={depts} depth={0} onEdit={setEditing} onDelete={handleDelete} />)}</CardContent></Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {depts.filter((d) => !search || d.name.toLowerCase().includes(search.toLowerCase())).map((d) => (
            <Card key={d.id} className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => setEditing(d)}>
              <CardContent className="p-5">
                <div className="flex items-center gap-3 mb-3"><div className="h-3 w-3 rounded-full" style={{ backgroundColor: d.color }} /><h3 className="text-sm font-semibold">{d.name}</h3></div>
                <p className="text-xs text-muted-foreground mb-3">{d.description}</p>
                <div className="flex items-center gap-2"><Avatar size="sm"><AvatarFallback className="text-[9px]">{d.headInitials}</AvatarFallback></Avatar><div><p className="text-xs font-medium">{d.head}</p><p className="text-[10px] text-muted-foreground">Head</p></div></div>
                <Separator className="my-3" />
                <div className="flex items-center justify-between text-xs text-muted-foreground"><span className="flex items-center gap-1"><Users className="h-3 w-3" />{d.employeeCount} employees</span><span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{d.location}</span></div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Add/Edit Dialog */}
      <Sheet open={!!editing || creating} onOpenChange={(o) => { if (!o) { setEditing(null); setCreating(false) } }}>
        <SheetContent side="right" className="w-[420px] sm:max-w-[420px] p-0 flex flex-col">
          <DeptForm dept={editing || blank} allDepts={depts} onSave={handleSave} onClose={() => { setEditing(null); setCreating(false) }} />
        </SheetContent>
      </Sheet>
    </div>
  )
}

function DeptForm({ dept, allDepts, onSave, onClose }: { dept: Department; allDepts: Department[]; onSave: (d: Department) => void; onClose: () => void }) {
  const [form, setForm] = useState(dept)
  const u = (p: Partial<Department>) => setForm((prev) => ({ ...prev, ...p }))

  return (
    <div className="flex flex-col h-full">
      <div className="px-5 py-4 border-b shrink-0">
        <h2 className="text-base font-semibold">{dept.name ? 'Edit Department' : 'Add Department'}</h2>
        <p className="text-xs text-muted-foreground mt-0.5">Fill in the department details</p>
      </div>
      <ScrollArea className="flex-1">
        <div className="px-5 py-5 space-y-5">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5"><Label className="text-xs">Department Code *</Label><Input value={form.code} onChange={(e) => u({ code: e.target.value.toUpperCase() })} placeholder="e.g., DEPT-ENG" /></div>
            <div className="space-y-1.5"><Label className="text-xs">Department Name *</Label><Input value={form.name} onChange={(e) => u({ name: e.target.value })} placeholder="e.g., Engineering" /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5"><Label className="text-xs">Head / Manager</Label>
              <Select value={form.head} onValueChange={(v) => { const mgr = MANAGERS.find((m) => m.name === v); u({ head: v, headInitials: mgr ? mgr.name.split(' ').map((n) => n[0]).join('') : '' }) }}>
                <SelectTrigger><SelectValue placeholder="Select manager" /></SelectTrigger>
                <SelectContent>{MANAGERS.map((m) => <SelectItem key={m.id} value={m.name}>{m.name}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5"><Label className="text-xs">Location</Label>
              <Select value={form.location} onValueChange={(v) => u({ location: v })}>
                <SelectTrigger><SelectValue placeholder="Select location" /></SelectTrigger>
                <SelectContent><SelectItem value="Purwokerto">Purwokerto (HQ)</SelectItem><SelectItem value="Mumbai">Mumbai Office</SelectItem><SelectItem value="Bangalore">Bangalore Tech Hub</SelectItem><SelectItem value="Remote">Remote</SelectItem><SelectItem value="Jakarta">Jakarta Office</SelectItem></SelectContent>
              </Select>
            </div>
          </div>
          <Separator />
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5"><Label className="text-xs">Parent Department</Label>
              <Select value={form.parentId || 'none'} onValueChange={(v) => u({ parentId: v === 'none' ? null : v })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="none">None (Top-level)</SelectItem>{allDepts.filter((d) => d.id !== form.id).map((d) => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}</SelectContent></Select>
            </div>
            <div className="space-y-1.5"><Label className="text-xs">Color</Label><Input type="color" value={form.color} onChange={(e) => u({ color: e.target.value })} className="h-9 w-full p-1" /></div>
          </div>
          <div className="space-y-1.5"><Label className="text-xs">Employee Count</Label><Input type="number" value={form.employeeCount} onChange={(e) => u({ employeeCount: parseInt(e.target.value) || 0 })} /></div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between"><Label className="text-xs">Description</Label><span className={`text-[10px] ${(form.description || '').replace(/<[^>]*>/g, '').length > 500 ? 'text-destructive' : 'text-muted-foreground'}`}>{(form.description || '').replace(/<[^>]*>/g, '').length}/500</span></div>
            <RichEditor variant="rich" value={form.description} onChange={(v) => { if (v.replace(/<[^>]*>/g, '').length <= 500) u({ description: v }) }} placeholder="Department description..." />
          </div>
        </div>
      </ScrollArea>
      <div className="border-t px-5 py-3 flex gap-2 shrink-0">
        <Button variant="outline" className="flex-1" onClick={onClose}>Cancel</Button>
        <Button className="flex-1" onClick={() => { if (!form.code) { toast.error('Department code required'); return } if (!form.name) { toast.error('Name required'); return }; onSave(form) }}>Save Department</Button>
      </div>
    </div>
  )
}
