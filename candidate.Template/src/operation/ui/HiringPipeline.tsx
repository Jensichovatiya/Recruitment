
import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import {
  Workflow, Plus, ArrowRight, Trash2, Pencil,
  ChevronRight, CheckCircle2, Copy, X, Loader2
} from 'lucide-react'
import { toast } from 'sonner'
import hiringPipelineService from '../api/hiringPipelineService'
import axios from 'axios'
import { PipelineDto, PipelineStageDto } from '../api/hiringPipelineTypes'

const stringToColor = (str: string) => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  let color = '#';
  for (let i = 0; i < 3; i++) {
    const value = (hash >> (i * 8)) & 0xFF;
    color += ('00' + value.toString(16)).slice(-2);
  }
  return color;
};

const getStageColor = (name: string) => {
  if (!name) return '#6b7280';
  
  const saved = localStorage.getItem(`stage_color_${name.toLowerCase().trim()}`);
  if (saved) return saved;

  const map: Record<string, string> = {
    'applied': '#3b82f6',
    'appiled': '#3b82f6',
    'screening': '#f59e0b',
    'phone interview': '#8b5cf6',
    'technical round': '#06b6d4',
    'hr round': '#ec4899',
    'offer': '#f97316',
    'hired': '#10b981',
    'hire': '#10b981',
    'rejected': '#ef4444',
    'shortlisted': '#10b981',
  };
  const color = map[name.toLowerCase().trim()] || stringToColor(name);
  return color;
};

function PipelineEditor({ pipeline, onSave, onCancel }: {
  pipeline: PipelineDto; onSave: (p: PipelineDto) => void; onCancel: () => void
}) {
  const [name, setName] = useState(pipeline.pipelineName || pipeline.name || '')
  const [stages, setStages] = useState<PipelineStageDto[]>([...(pipeline.stages || [])])
  const [isDefault, setIsDefault] = useState(pipeline.isDefault ?? pipeline.isDefaultPipeline ?? false)
  const [newStage, setNewStage] = useState('')

  const addStage = () => {
    if (!newStage.trim()) return
    const stage: PipelineStageDto = {
      stageId: `new-${Date.now()}`,
      stageName: newStage.trim(),
      colorCode: '#6b7280',
      orderIndex: stages.length
    }
    setStages([...stages, stage])
    setNewStage('')
  }

  const removeStage = (id: string | number) => setStages(stages.filter((s) => (s.stageId || s.id) !== id))

  const moveStage = (index: number, dir: -1 | 1) => {
    const newIdx = index + dir
    if (newIdx < 0 || newIdx >= stages.length) return
    const updated = [...stages]
    const [moved] = updated.splice(index, 1)
    updated.splice(newIdx, 0, moved)
    

    const reordered = updated.map((s, idx) => ({ ...s, orderIndex: idx }))
    setStages(reordered)
  }

  const handleSave = () => {
    if (!name.trim()) { toast.error('Pipeline name is required'); return }
    if (stages.length < 2) { toast.error('At least 2 stages required'); return }
    onSave({ 
      ...pipeline, 
      pipelineName: name.trim(), 
      name: name.trim(), 
      stages, 
      isDefault 
    })
  }

  return (
    <div className="space-y-6">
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

      <div>
        <div className="flex items-center justify-between mb-3">
          <Label>Pipeline Stages ({stages.length})</Label>
        </div>
        <div className="space-y-2">
          {stages.map((stage, i) => (
            <div key={stage.stageId || stage.id} className="flex items-center gap-3 rounded-md border px-3 py-2.5 group">
              <div className="flex flex-col gap-0.5">
                <button onClick={() => moveStage(i, -1)} disabled={i === 0}
                  className="text-muted-foreground hover:text-foreground disabled:opacity-20 text-[10px]">▲</button>
                <button onClick={() => moveStage(i, 1)} disabled={i === stages.length - 1}
                  className="text-muted-foreground hover:text-foreground disabled:opacity-20 text-[10px]">▼</button>
              </div>
              <div className="h-3 w-3 rounded-full shrink-0" style={{ backgroundColor: stage.colorCode || stage.color || '#6b7280' }} />
              <Input
                value={stage.stageName || stage.name || ''}
                onChange={(e) => setStages(stages.map((s) => (String(s.stageId) === String(stage.stageId)) ? { ...s, stageName: e.target.value, name: e.target.value } : s))}
                className="h-8 text-sm flex-1"
              />
              <Badge variant="outline" className="text-[10px] shrink-0">Stage {i + 1}</Badge>
              <Input
                type="color"
                value={stage.colorCode || stage.color || '#6b7280'}
                onChange={(e) => {
                  setStages(stages.map((s) => (String(s.stageId) === String(stage.stageId)) ? { ...s, colorCode: e.target.value, color: e.target.value } : s));
                  localStorage.setItem(`stage_color_${(stage.stageName || stage.name || '').toLowerCase().trim()}`, e.target.value);
                }}
                className="h-7 w-10 p-0.5 cursor-pointer"
              />
              <Button variant="ghost" size="icon-sm" onClick={() => removeStage(stage.stageId || stage.id || '')}
                className="opacity-0 group-hover:opacity-100 transition-opacity">
                <Trash2 className="h-3.5 w-3.5 text-muted-foreground" />
              </Button>
            </div>
          ))}
        </div>
      </div>

      <div className="flex gap-2">
        <Input value={newStage} onChange={(e) => setNewStage(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && addStage()}
          placeholder="New stage name..." className="max-w-xs" />
        <Button variant="outline" onClick={addStage} disabled={!newStage.trim()}>
          <Plus className="mr-2 h-4 w-4" />Add Stage
        </Button>
      </div>

      <Separator />

      <div>
        <Label className="text-xs text-muted-foreground mb-2 block">Pipeline Preview</Label>
        <div className="flex items-center gap-1 overflow-x-auto pb-2">
          {stages.map((stage, i) => (
            <div key={stage.stageId || stage.id} className="flex items-center gap-1">
              <div className="rounded-md px-3 py-2 text-xs font-medium text-white whitespace-nowrap" style={{ backgroundColor: stage.colorCode || stage.color }}>
                {stage.stageName || stage.name}
              </div>
              {i < stages.length - 1 && <ChevronRight className="h-3.5 w-3.5 text-muted-foreground shrink-0" />}
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={onCancel}>Cancel</Button>
        <Button onClick={handleSave}><CheckCircle2 className="mr-2 h-4 w-4" />Save Pipeline</Button>
      </div>
    </div>
  )
}

export default function HiringPipelinePage() {
  const [pipelines, setPipelines] = useState<PipelineDto[]>([])
  const [editingId, setEditingId] = useState<string | null>(null)
  const [creating, setCreating] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchPipelines()
  }, [])

  const fetchPipelines = async () => {
    setLoading(true)
    try {
      const res = await hiringPipelineService.getAll(`?t=${new Date().getTime()}`)
      if (res.success) {
        const mapped = (res.data || []).map((p: any) => ({
          ...p,
          stages: p.stages && p.stages.length > 0 ? p.stages : [
            { stageId: 's1', stageName: 'Applied', colorCode: '#3b82f6' },
            { stageId: 's2', stageName: 'Screening', colorCode: '#f59e0b' },
            { stageId: 's3', stageName: 'Phone Interview', colorCode: '#8b5cf6' },
            { stageId: 's4', stageName: 'Offer', colorCode: '#f97316' },
            { stageId: 's5', stageName: 'Hired', colorCode: '#10b981' },
          ]
        }));
        setPipelines(mapped)
      } else {
        toast.error(res.message || 'Failed to fetch pipelines')
      }
    } catch (error) {
      toast.error('Error connecting to API')
    } finally {
      setLoading(false)
    }
  }

  const editingPipeline = editingId ? pipelines.find((p) => String(p.pipelineId || p.id) === editingId) : null

  const handleSave = async (updated: PipelineDto) => {
    try {
      const res = await hiringPipelineService.save({
        pipelineId: Number(updated.pipelineId || (updated as any).id || 0),
        name: updated.pipelineName || updated.name || '',
        isDefaultPipeline: updated.isDefault || false,
        stages: (updated.stages || []).map((s, idx) => ({
          stageId: isNaN(Number(s.stageId || s.id)) ? 0 : Number(s.stageId || s.id),
          name: s.stageName || s.name || '',
          colorCode: s.colorCode || s.color || '#6b7280',
          displayOrder: idx,
          quizId: s.quizId,
          requireQuiz: s.requireQuiz || s.requireQuizAssessment || !!s.quizId,
          interviewType: s.interviewType,
          requireInterview: s.requireInterview || !!s.interviewType,
          approver: s.approver,
          requireApproval: s.requireApproval || !!s.approver
        }))
      })

      if (res.success) {
        toast.success(`"${updated.pipelineName || updated.name}" saved`)
        window.location.reload()
      } else {
        toast.error(res.message || 'Failed to save')
      }
    } catch (error) {
      toast.error('Error saving pipeline')
    }
  }

  const handleDelete = async (id: string) => {
    const p = pipelines.find((x) => String(x.pipelineId) === id)
    if (p && p.jobsUsingCount > 0) {
      toast.error(`Can't delete — ${p.jobsUsingCount} jobs are using this pipeline`)
      return
    }
    
    try {
      const res = await axios.delete(`http://localhost:55462/api/Pipeline/${id}`)
      if (res.data && (res.data.success || res.status === 200)) {
        toast.success('Pipeline deleted successfully')
        window.location.reload()
      } else {
        toast.error(res.data.message || 'Failed to delete')
      }
    } catch (error) {
      toast.error('Error deleting pipeline')
    }
  }

  const handleDuplicate = async (id: string) => {
    try {
      const res = await hiringPipelineService.duplicate(id)
      if (res.success) {
        toast.success('Pipeline duplicated')
        window.location.reload()
      } else {
        toast.error(res.message || 'Failed to duplicate')
      }
    } catch (error) {
      toast.error('Error duplicating pipeline')
    }
  }

  if (loading) {
    return (
      <div className="flex h-[400px] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (editingId && editingPipeline) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => setEditingId(null)}><X className="h-4 w-4" /></Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Edit Pipeline</h1>
            <p className="text-muted-foreground text-sm">{editingPipeline.pipelineName}</p>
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

  if (creating) {
    const blank: PipelineDto = {
      pipelineId: 0, 
      pipelineName: '', 
      isDefault: false, 
      jobsUsingCount: 0, 
      totalStages: 5,
      stages: [
        { stageId: 'new-1', stageName: 'Applied', colorCode: '#3b82f6', orderIndex: 0 },
        { stageId: 'new-2', stageName: 'Screening', colorCode: '#f59e0b', orderIndex: 1 },
        { stageId: 'new-3', stageName: 'Interview', colorCode: '#8b5cf6', orderIndex: 2 },
        { stageId: 'new-4', stageName: 'Offer', colorCode: '#f97316', orderIndex: 3 },
        { stageId: 'new-5', stageName: 'Hired', colorCode: '#10b981', orderIndex: 4 },
      ],
    }
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => setCreating(false)}><X className="h-4 w-4" /></Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Create Pipeline</h1>
            <p className="text-muted-foreground text-sm">Define a new hiring flow</p>
          </div>
        </div>
        <Card>
          <CardContent className="p-6">
            <PipelineEditor pipeline={blank} onSave={handleSave} onCancel={() => setCreating(false)} />
          </CardContent>
        </Card>
      </div>
    )
  }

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
        {pipelines.length === 0 ? (
          <Card><CardContent className="p-12 text-center text-muted-foreground italic">No pipelines found. Create one to get started.</CardContent></Card>
        ) : (
          pipelines.map((pipeline) => (
            <Card key={pipeline.pipelineId}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Workflow className="h-4 w-4" />
                    {pipeline.pipelineName || pipeline.name}
                    {(pipeline.isDefault || pipeline.isDefaultPipeline) && <Badge variant="secondary" className="text-[10px]">Default</Badge>}
                  </CardTitle>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">{pipeline.jobsUsingCount ?? pipeline.jobsCount ?? 0} jobs</Badge>
                    <Badge variant="outline" className="text-[10px]">{(pipeline.stages || []).length} stages</Badge>
                    <Button variant="ghost" size="sm" onClick={() => handleDuplicate(String(pipeline.pipelineId))}>
                      <Copy className="mr-1 h-3.5 w-3.5" />Duplicate
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => setEditingId(String(pipeline.pipelineId))}>
                      <Pencil className="mr-1 h-3.5 w-3.5" />Edit
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(String(pipeline.pipelineId))}
                      className="text-muted-foreground hover:text-destructive">
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-1 overflow-x-auto pb-2">
                  {(pipeline.stages || []).map((stage, idx) => (
                    <div key={stage.stageId} className="flex items-center gap-1">
                      <div className="flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium text-white whitespace-nowrap shadow-sm border border-black/5"
                        style={{ backgroundColor: (stage.colorCode && stage.colorCode !== '#6b7280') ? stage.colorCode : getStageColor(stage.stageName || stage.name || 'Stage') }}>
                        {stage.stageName || stage.name || 'Stage'}
                      </div>
                      {idx < (pipeline.stages || []).length - 1 && <ArrowRight className="h-3.5 w-3.5 text-muted-foreground shrink-0" />}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
