import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog'
import {
  Workflow, Plus, ArrowRight, GripVertical, Trash2, Pencil,
  ChevronRight, CheckCircle2, Copy, X,
} from 'lucide-react'
import { toast } from 'sonner'

/* ── Types ──────────────────────────────────────────────────────────────── */
interface PipelineStage {
  id: string
  name: string
  color: string
}

interface Pipeline {
  id: string
  name: string
  stages: PipelineStage[]
  jobs: number
  isDefault: boolean
}

/* ── Default data ──────────────────────────────────────────────────────── */
const INITIAL_PIPELINES: Pipeline[] = [
  {
    id: 'p1', name: 'Standard Hiring Flow', isDefault: true, jobs: 8,
    stages: [
      { id: 's1', name: 'Applied', color: '#3b82f6' },
      { id: 's2', name: 'Screening', color: '#f59e0b' },
      { id: 's3', name: 'Phone Interview', color: '#8b5cf6' },
      { id: 's4', name: 'Technical Round', color: '#06b6d4' },
      { id: 's5', name: 'HR Round', color: '#ec4899' },
      { id: 's6', name: 'Offer', color: '#f97316' },
      { id: 's7', name: 'Hired', color: '#10b981' },
    ],
  },
  {
    id: 'p2', name: 'Fast Track - Engineering', isDefault: false, jobs: 3,
    stages: [
      { id: 's1', name: 'Applied', color: '#3b82f6' },
      { id: 's2', name: 'Technical Assessment', color: '#8b5cf6' },
      { id: 's3', name: 'Final Interview', color: '#06b6d4' },
      { id: 's4', name: 'Offer', color: '#f97316' },
      { id: 's5', name: 'Hired', color: '#10b981' },
    ],
  },
  {
    id: 'p3', name: 'Executive Hiring', isDefault: false, jobs: 1,
    stages: [
      { id: 's1', name: 'Sourced', color: '#6366f1' },
      { id: 's2', name: 'Initial Screen', color: '#f59e0b' },
      { id: 's3', name: 'Panel Interview', color: '#8b5cf6' },
      { id: 's4', name: 'Board Review', color: '#06b6d4' },
      { id: 's5', name: 'Offer', color: '#f97316' },
      { id: 's6', name: 'Onboarding', color: '#10b981' },
    ],
  },
  {
    id: 'p4', name: 'Internship Pipeline', isDefault: false, jobs: 2,
    stages: [
      { id: 's1', name: 'Applied', color: '#3b82f6' },
      { id: 's2', name: 'Resume Review', color: '#f59e0b' },
      { id: 's3', name: 'Group Discussion', color: '#8b5cf6' },
      { id: 's4', name: 'Interview', color: '#06b6d4' },
      { id: 's5', name: 'Selected', color: '#10b981' },
    ],
  },
]

/* ── Pipeline Editor (same as job detail settings HiringPipelineTab) ──── */
function PipelineEditor({ pipeline, onSave, onCancel }: {
  pipeline: Pipeline; onSave: (p: Pipeline) => void; onCancel: () => void
}) {
  const [name, setName] = useState(pipeline.name)
  const [stages, setStages] = useState<PipelineStage[]>([...pipeline.stages])
  const [isDefault, setIsDefault] = useState(pipeline.isDefault)
  const [newStage, setNewStage] = useState('')

  const addStage = () => {
    if (!newStage.trim()) return
    setStages([...stages, { id: `s${Date.now()}`, name: newStage.trim(), color: '#6b7280' }])
    setNewStage('')
  }

  const removeStage = (id: string) => setStages(stages.filter((s) => s.id !== id))

  const moveStage = (index: number, dir: -1 | 1) => {
    const newIdx = index + dir
    if (newIdx < 0 || newIdx >= stages.length) return
    const updated = [...stages]
    const [moved] = updated.splice(index, 1)
    updated.splice(newIdx, 0, moved)
    setStages(updated)
  }

  const handleSave = () => {
    if (!name.trim()) { toast.error('Pipeline name is required'); return }
    if (stages.length < 2) { toast.error('At least 2 stages required'); return }
    onSave({ ...pipeline, name: name.trim(), stages, isDefault })
  }

  return (
    <div className="space-y-6">
      {/* Name + default */}
      <div className="space-y-4">
        <div className="space-y-2">
          <Label>Pipeline Name</Label>
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g., Standard Hiring Flow" />
        </div>
        <div className="flex items-center justify-between">
          <Label className="text-sm">Set as default pipeline</Label>
          <Switch checked={isDefault} onCheckedChange={setIsDefault} />
        </div>
      </div>

      <Separator />

      {/* Stages */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <Label>Pipeline Stages ({stages.length})</Label>
        </div>
        <div className="space-y-2">
          {stages.map((stage, i) => (
            <div key={stage.id} className="flex items-center gap-3 rounded-md border px-3 py-2.5 group">
              <div className="flex flex-col gap-0.5">
                <button onClick={() => moveStage(i, -1)} disabled={i === 0}
                  className="text-muted-foreground hover:text-foreground disabled:opacity-20 text-[10px]">▲</button>
                <button onClick={() => moveStage(i, 1)} disabled={i === stages.length - 1}
                  className="text-muted-foreground hover:text-foreground disabled:opacity-20 text-[10px]">▼</button>
              </div>
              <div className="h-3 w-3 rounded-full shrink-0" style={{ backgroundColor: stage.color }} />
              <Input
                value={stage.name}
                onChange={(e) => setStages(stages.map((s) => s.id === stage.id ? { ...s, name: e.target.value } : s))}
                className="h-8 text-sm flex-1"
              />
              <Badge variant="outline" className="text-[10px] shrink-0">Stage {i + 1}</Badge>
              <Input
                type="color"
                value={stage.color}
                onChange={(e) => setStages(stages.map((s) => s.id === stage.id ? { ...s, color: e.target.value } : s))}
                className="h-7 w-10 p-0.5 cursor-pointer"
              />
              <Button variant="ghost" size="icon-sm" onClick={() => removeStage(stage.id)}
                className="opacity-0 group-hover:opacity-100 transition-opacity">
                <Trash2 className="h-3.5 w-3.5 text-muted-foreground" />
              </Button>
            </div>
          ))}
        </div>
      </div>

      {/* Add stage */}
      <div className="flex gap-2">
        <Input value={newStage} onChange={(e) => setNewStage(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && addStage()}
          placeholder="New stage name..." className="max-w-xs" />
        <Button variant="outline" onClick={addStage} disabled={!newStage.trim()}>
          <Plus className="mr-2 h-4 w-4" />Add Stage
        </Button>
      </div>

      <Separator />

      {/* Preview */}
      <div>
        <Label className="text-xs text-muted-foreground mb-2 block">Pipeline Preview</Label>
        <div className="flex items-center gap-1 overflow-x-auto pb-2">
          {stages.map((stage, i) => (
            <div key={stage.id} className="flex items-center gap-1">
              <div className="rounded-md px-3 py-2 text-xs font-medium text-white whitespace-nowrap" style={{ backgroundColor: stage.color }}>
                {stage.name}
              </div>
              {i < stages.length - 1 && <ChevronRight className="h-3.5 w-3.5 text-muted-foreground shrink-0" />}
            </div>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={onCancel}>Cancel</Button>
        <Button onClick={handleSave}><CheckCircle2 className="mr-2 h-4 w-4" />Save Pipeline</Button>
      </div>
    </div>
  )
}

/* ══════════════════════════════════════════════════════════════════════════
   MAIN PAGE
   ══════════════════════════════════════════════════════════════════════════ */

export default function HiringPipelinePage() {
  const [pipelines, setPipelines] = useState<Pipeline[]>(INITIAL_PIPELINES)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [creating, setCreating] = useState(false)

  const editingPipeline = editingId ? pipelines.find((p) => p.id === editingId) : null

  const handleSave = (updated: Pipeline) => {
    if (updated.isDefault) {
      // Unset other defaults
      setPipelines(pipelines.map((p) => p.id === updated.id ? updated : { ...p, isDefault: false }))
    } else {
      setPipelines(pipelines.map((p) => p.id === updated.id ? updated : p))
    }
    setEditingId(null)
    toast.success(`"${updated.name}" saved`)
  }

  const handleCreate = (newPipeline: Pipeline) => {
    const withId = { ...newPipeline, id: `p${Date.now()}` }
    if (withId.isDefault) {
      setPipelines([...pipelines.map((p) => ({ ...p, isDefault: false })), withId])
    } else {
      setPipelines([...pipelines, withId])
    }
    setCreating(false)
    toast.success(`"${withId.name}" created`)
  }

  const handleDelete = (id: string) => {
    const p = pipelines.find((x) => x.id === id)
    if (p?.jobs && p.jobs > 0) {
      toast.error(`Can't delete — ${p.jobs} jobs are using this pipeline`)
      return
    }
    setPipelines(pipelines.filter((x) => x.id !== id))
    toast.success('Pipeline deleted')
  }

  const handleDuplicate = (id: string) => {
    const p = pipelines.find((x) => x.id === id)
    if (!p) return
    const copy: Pipeline = {
      ...p,
      id: `p${Date.now()}`,
      name: `${p.name} (copy)`,
      isDefault: false,
      jobs: 0,
      stages: p.stages.map((s) => ({ ...s, id: `s${Date.now()}-${Math.random().toString(36).slice(2, 4)}` })),
    }
    setPipelines([...pipelines, copy])
    toast.success('Pipeline duplicated')
    setEditingId(copy.id)
  }

  // If editing a pipeline, show the editor
  if (editingId && editingPipeline) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon-sm" onClick={() => setEditingId(null)}><X className="h-4 w-4" /></Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Edit Pipeline</h1>
            <p className="text-muted-foreground text-sm">{editingPipeline.name}</p>
          </div>
        </div>
        <Card>
          <CardContent className="p-6">
            <PipelineEditor pipeline={editingPipeline} onSave={handleSave} onCancel={() => setEditingId(null)} />
          </CardContent>
        </Card>
      </div>
    )
  }

  // If creating a new pipeline
  if (creating) {
    const blank: Pipeline = {
      id: '', name: '', isDefault: false, jobs: 0,
      stages: [
        { id: 's1', name: 'Applied', color: '#3b82f6' },
        { id: 's2', name: 'Screening', color: '#f59e0b' },
        { id: 's3', name: 'Interview', color: '#8b5cf6' },
        { id: 's4', name: 'Offer', color: '#f97316' },
        { id: 's5', name: 'Hired', color: '#10b981' },
      ],
    }
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon-sm" onClick={() => setCreating(false)}><X className="h-4 w-4" /></Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Create Pipeline</h1>
            <p className="text-muted-foreground text-sm">Define a new hiring flow</p>
          </div>
        </div>
        <Card>
          <CardContent className="p-6">
            <PipelineEditor pipeline={blank} onSave={handleCreate} onCancel={() => setCreating(false)} />
          </CardContent>
        </Card>
      </div>
    )
  }

  // Pipeline list
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Hiring Flow / Pipeline</h1>
          <p className="text-muted-foreground">Create and manage your recruitment pipelines</p>
        </div>
        <Button size="sm" onClick={() => setCreating(true)}><Plus className="mr-2 h-4 w-4" />New Pipeline</Button>
      </div>

      <div className="grid gap-4">
        {pipelines.map((pipeline) => (
          <Card key={pipeline.id}>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Workflow className="h-4 w-4" />
                  {pipeline.name}
                  {pipeline.isDefault && <Badge variant="secondary" className="text-[10px]">Default</Badge>}
                </CardTitle>
                <div className="flex items-center gap-2">
                  <Badge variant="outline">{pipeline.jobs} jobs</Badge>
                  <Badge variant="outline" className="text-[10px]">{pipeline.stages.length} stages</Badge>
                  <Button variant="ghost" size="sm" onClick={() => handleDuplicate(pipeline.id)}>
                    <Copy className="mr-1 h-3.5 w-3.5" />Duplicate
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => setEditingId(pipeline.id)}>
                    <Pencil className="mr-1 h-3.5 w-3.5" />Edit
                  </Button>
                  <Button variant="ghost" size="icon-sm" onClick={() => handleDelete(pipeline.id)}
                    className="text-muted-foreground hover:text-destructive">
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-1 overflow-x-auto pb-2">
                {pipeline.stages.map((stage, idx) => (
                  <div key={stage.id} className="flex items-center gap-1">
                    <div className="flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium text-white whitespace-nowrap"
                      style={{ backgroundColor: stage.color }}>
                      {stage.name}
                    </div>
                    {idx < pipeline.stages.length - 1 && <ArrowRight className="h-3.5 w-3.5 text-muted-foreground shrink-0" />}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
