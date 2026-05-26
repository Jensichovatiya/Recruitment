import { useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Separator } from '@/components/ui/separator'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  ArrowLeft, Save, Plus, Trash2, ChevronDown, ChevronRight,
  Building2, Users, Briefcase, GripVertical, Palette,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

/* ── Types ─────────────────────────────────────────────────────────────── */
interface OrgUnit {
  id: string
  title: string
  type: 'person' | 'department'
  name?: string
  email?: string
  employeeCount?: number
  color: string
  children: OrgUnit[]
}

/* ── Colors ─────────────────────────────────────────────────────────────── */
const COLORS = ['#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#f97316', '#ec4899', '#06b6d4', '#6366f1', '#ef4444', '#84cc16']

/* ── Default structure ─────────────────────────────────────────────────── */
const DEFAULT_ROOT: OrgUnit = {
  id: '1', title: 'CEO', type: 'person', name: '', email: '', color: '#f59e0b', children: [
    { id: '2', title: 'Department 1', type: 'department', employeeCount: 0, color: '#10b981', children: [] },
    { id: '3', title: 'Department 2', type: 'department', employeeCount: 0, color: '#3b82f6', children: [] },
  ],
}

/* ── Tree node editor ──────────────────────────────────────────────────── */
function UnitEditor({ unit, depth, onUpdate, onRemove, onAddChild }: {
  unit: OrgUnit; depth: number; onUpdate: (patch: Partial<OrgUnit>) => void
  onRemove: () => void; onAddChild: () => void
}) {
  const [expanded, setExpanded] = useState(true)
  const hasChildren = unit.children.length > 0

  return (
    <div>
      <div className="flex items-start gap-2 py-2 group" style={{ paddingLeft: `${depth * 28}px` }}>
        {/* Expand/collapse */}
        <button onClick={() => setExpanded(!expanded)} className="mt-2.5 shrink-0">
          {hasChildren ? (expanded ? <ChevronDown className="h-4 w-4 text-muted-foreground" /> : <ChevronRight className="h-4 w-4 text-muted-foreground" />) : <span className="w-4" />}
        </button>

        {/* Color dot */}
        <div className="mt-3 h-3 w-3 rounded-full shrink-0" style={{ backgroundColor: unit.color }} />

        {/* Fields */}
        <div className="flex-1 rounded-lg border p-3 space-y-2 transition-colors hover:border-primary/30">
          <div className="flex items-center gap-2">
            <Input value={unit.title} onChange={(e) => onUpdate({ title: e.target.value })} placeholder="Title / Role" className="h-8 text-sm font-semibold flex-1" />
            <Select value={unit.type} onValueChange={(v) => onUpdate({ type: v as any })}>
              <SelectTrigger className="h-8 text-xs w-[120px]"><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="person">Person</SelectItem><SelectItem value="department">Department</SelectItem></SelectContent>
            </Select>
            <Input type="color" value={unit.color} onChange={(e) => onUpdate({ color: e.target.value })} className="h-8 w-10 p-0.5 cursor-pointer" />
          </div>

          {unit.type === 'person' && (
            <div className="grid grid-cols-2 gap-2">
              <Input value={unit.name || ''} onChange={(e) => onUpdate({ name: e.target.value })} placeholder="Full name" className="h-7 text-xs" />
              <Input value={unit.email || ''} onChange={(e) => onUpdate({ email: e.target.value })} placeholder="Email" className="h-7 text-xs" />
            </div>
          )}
          {unit.type === 'department' && (
            <Input type="number" value={unit.employeeCount || 0} onChange={(e) => onUpdate({ employeeCount: parseInt(e.target.value) || 0 })} placeholder="Employee count" className="h-7 text-xs w-32" />
          )}

          {/* Actions */}
          <div className="flex items-center gap-1 pt-1">
            <Button variant="ghost" size="sm" className="text-[10px] h-6 px-2" onClick={onAddChild}><Plus className="h-3 w-3 mr-1" />Add Sub-unit</Button>
            {depth > 0 && <Button variant="ghost" size="sm" className="text-[10px] h-6 px-2 text-destructive opacity-0 group-hover:opacity-100" onClick={onRemove}><Trash2 className="h-3 w-3 mr-1" />Remove</Button>}
          </div>
        </div>
      </div>

      {/* Children */}
      {hasChildren && expanded && unit.children.map((child, i) => (
        <UnitEditor
          key={child.id}
          unit={child}
          depth={depth + 1}
          onUpdate={(patch) => {
            const updated = unit.children.map((c, j) => j === i ? { ...c, ...patch } : c)
            onUpdate({ children: updated })
          }}
          onRemove={() => onUpdate({ children: unit.children.filter((_, j) => j !== i) })}
          onAddChild={() => {
            const newChild: OrgUnit = { id: `u${Date.now()}`, title: 'New Unit', type: 'department', employeeCount: 0, color: COLORS[Math.floor(Math.random() * COLORS.length)], children: [] }
            const updated = unit.children.map((c, j) => j === i ? { ...c, children: [...c.children, newChild] } : c)
            onUpdate({ children: updated })
          }}
        />
      ))}
    </div>
  )
}

/* ── Preview node ──────────────────────────────────────────────────────── */
function PreviewNode({ unit, depth }: { unit: OrgUnit; depth: number }) {
  return (
    <div>
      <div className="flex items-center gap-2 py-1.5" style={{ paddingLeft: `${depth * 20}px` }}>
        <div className="h-2 w-2 rounded-full" style={{ backgroundColor: unit.color }} />
        {unit.type === 'person' ? (
          <Avatar className="h-6 w-6" style={{ borderColor: unit.color }}>
            <AvatarFallback className="text-[8px]" style={{ backgroundColor: `${unit.color}20`, color: unit.color }}>{(unit.name || unit.title).split(' ').map((n) => n[0]).join('').slice(0, 2)}</AvatarFallback>
          </Avatar>
        ) : (
          <div className="h-6 w-6 rounded-full flex items-center justify-center" style={{ backgroundColor: `${unit.color}15` }}><Briefcase className="h-3 w-3" style={{ color: unit.color }} /></div>
        )}
        <span className="text-xs font-medium">{unit.title}</span>
        {unit.name && <span className="text-[10px] text-muted-foreground">({unit.name})</span>}
        {unit.employeeCount !== undefined && unit.employeeCount > 0 && <Badge variant="outline" className="text-[8px]">{unit.employeeCount}</Badge>}
      </div>
      {unit.children.map((c) => <PreviewNode key={c.id} unit={c} depth={depth + 1} />)}
    </div>
  )
}

/* ══════════════════════════════════════════════════════════════════════════
   MAIN PAGE
   ══════════════════════════════════════════════════════════════════════════ */

export default function StructureEditorPage() {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [root, setRoot] = useState<OrgUnit>(JSON.parse(JSON.stringify(DEFAULT_ROOT)))

  const updateRoot = (patch: Partial<OrgUnit>) => setRoot((prev) => ({ ...prev, ...patch }))

  const handleSave = () => {
    if (!name.trim()) { toast.error('Structure name is required'); return }
    toast.success('Organization structure saved')
    navigate('/recruitment/structures')
  }

  // Count all nodes
  const countNodes = (node: OrgUnit): number => 1 + node.children.reduce((s, c) => s + countNodes(c), 0)
  const totalNodes = countNodes(root)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon-sm" asChild><Link to="/recruitment/structures"><ArrowLeft className="h-4 w-4" /></Link></Button>
          <div>
            <h1 className="text-xl font-bold tracking-tight">New Organization Structure</h1>
            <p className="text-xs text-muted-foreground">Build your company hierarchy</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" asChild><Link to="/recruitment/structures">Cancel</Link></Button>
          <Button size="sm" onClick={handleSave}><Save className="mr-2 h-3.5 w-3.5" />Save Structure</Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left: Editor */}
        <div className="lg:col-span-2 space-y-4">
          {/* Name */}
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10"><Building2 className="h-4 w-4 text-primary" /></div>
                <div className="flex-1">
                  <Label className="text-xs">Structure Name *</Label>
                  <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g., Engineering Division" className="h-8 text-sm mt-1" />
                </div>
                <Badge variant="outline" className="text-[10px] shrink-0">{totalNodes} units</Badge>
              </div>
            </CardContent>
          </Card>

          {/* Tree editor */}
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold">Hierarchy</h3>
                <Button variant="outline" size="sm" className="text-xs h-7" onClick={() => {
                  const newChild: OrgUnit = { id: `u${Date.now()}`, title: 'New Unit', type: 'department', employeeCount: 0, color: COLORS[Math.floor(Math.random() * COLORS.length)], children: [] }
                  updateRoot({ children: [...root.children, newChild] })
                }}><Plus className="h-3 w-3 mr-1" />Add Top-level Unit</Button>
              </div>

              <UnitEditor
                unit={root}
                depth={0}
                onUpdate={updateRoot}
                onRemove={() => {}}
                onAddChild={() => {
                  const newChild: OrgUnit = { id: `u${Date.now()}`, title: 'New Unit', type: 'department', employeeCount: 0, color: COLORS[Math.floor(Math.random() * COLORS.length)], children: [] }
                  updateRoot({ children: [...root.children, newChild] })
                }}
              />
            </CardContent>
          </Card>
        </div>

        {/* Right: Preview */}
        <div>
          <Card className="sticky top-4">
            <CardContent className="p-4">
              <h3 className="text-sm font-semibold mb-3">Preview</h3>
              <div className="rounded-lg border p-3 bg-muted/20 min-h-[200px]">
                <PreviewNode unit={root} depth={0} />
              </div>
              <Separator className="my-3" />
              <div className="space-y-2 text-xs text-muted-foreground">
                <div className="flex justify-between"><span>Total Units</span><span className="font-medium text-foreground">{totalNodes}</span></div>
                <div className="flex justify-between"><span>Max Depth</span><span className="font-medium text-foreground">{(() => { const d = (n: OrgUnit, l: number): number => n.children.length ? Math.max(...n.children.map((c) => d(c, l + 1))) : l; return d(root, 1) })()}</span></div>
                <div className="flex justify-between"><span>Departments</span><span className="font-medium text-foreground">{(() => { const c = (n: OrgUnit): number => (n.type === 'department' ? 1 : 0) + n.children.reduce((s, ch) => s + c(ch), 0); return c(root) })()}</span></div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
