import { useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Progress } from '@/components/ui/progress'
import { Sheet, SheetContent } from '@/components/ui/sheet'
import {
  ArrowRight, Plus, Trash2, Settings2, BarChart2, Clock, Users,
  CheckCircle2, XCircle, AlertTriangle, Zap, Mail, Video,
  Brain, Calendar, ChevronRight, GripVertical, Eye, Pencil,
  Timer, Target, TrendingUp, ArrowDown, ArrowUp, Bell,
} from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

/* ══════════════════════════════════════════════════════════════════════════
   TYPES
   ══════════════════════════════════════════════════════════════════════════ */

interface PipelineStage {
  id: string; name: string; color: string; order: number
  slaHours: number; autoRejectDays: number
  requireQuiz: boolean; quizId?: string
  requireInterview: boolean; interviewType?: string
  requireApproval: boolean; approver?: string
  autoEmail: boolean; emailTemplate?: string
  candidateCount: number; avgTimeInStage: number
}

interface StageCandidate {
  id: string; name: string; initials: string; appliedFor: string
  daysInStage: number; score: number; flagged: boolean
}

/* ── Demo data ─────────────────────────────────────────────────────────── */
const STAGES: PipelineStage[] = [
  { id: 's1', name: 'Applied', color: '#3b82f6', order: 1, slaHours: 48, autoRejectDays: 30, requireQuiz: false, requireInterview: false, requireApproval: false, autoEmail: true, emailTemplate: 'application-received', candidateCount: 45, avgTimeInStage: 2.5 },
  { id: 's2', name: 'Screening', color: '#f59e0b', order: 2, slaHours: 72, autoRejectDays: 14, requireQuiz: true, quizId: 'q1', requireInterview: false, requireApproval: false, autoEmail: true, emailTemplate: 'screening-started', candidateCount: 22, avgTimeInStage: 3.2 },
  { id: 's3', name: 'Interview', color: '#8b5cf6', order: 3, slaHours: 120, autoRejectDays: 21, requireQuiz: false, requireInterview: true, interviewType: 'video', requireApproval: false, autoEmail: true, emailTemplate: 'interview-scheduled', candidateCount: 12, avgTimeInStage: 5.1 },
  { id: 's4', name: 'Technical Round', color: '#06b6d4', order: 4, slaHours: 96, autoRejectDays: 14, requireQuiz: true, quizId: 'q2', requireInterview: true, interviewType: 'in-person', requireApproval: true, approver: 'Tech Lead', autoEmail: false, candidateCount: 6, avgTimeInStage: 4.3 },
  { id: 's5', name: 'Offer', color: '#f97316', order: 5, slaHours: 48, autoRejectDays: 7, requireQuiz: false, requireInterview: false, requireApproval: true, approver: 'HR Manager', autoEmail: true, emailTemplate: 'offer-letter', candidateCount: 3, avgTimeInStage: 2.8 },
  { id: 's6', name: 'Hired', color: '#10b981', order: 6, slaHours: 0, autoRejectDays: 0, requireQuiz: false, requireInterview: false, requireApproval: false, autoEmail: true, emailTemplate: 'welcome-onboard', candidateCount: 2, avgTimeInStage: 0 },
]

const STAGE_CANDIDATES: Record<string, StageCandidate[]> = {
  s1: [
    { id: 'c1', name: 'Priya Sharma', initials: 'PS', appliedFor: 'UI Designer', daysInStage: 1, score: 0, flagged: false },
    { id: 'c2', name: 'James Park', initials: 'JP', appliedFor: 'Frontend Dev', daysInStage: 3, score: 0, flagged: true },
    { id: 'c3', name: 'Sarah Chen', initials: 'SC', appliedFor: 'UI Designer', daysInStage: 0, score: 0, flagged: false },
  ],
  s2: [
    { id: 'c4', name: 'Cody Fisher', initials: 'CF', appliedFor: 'UI/UX Designer', daysInStage: 2, score: 72, flagged: false },
    { id: 'c5', name: 'Alex Kim', initials: 'AK', appliedFor: 'Backend Dev', daysInStage: 5, score: 85, flagged: true },
  ],
  s3: [
    { id: 'c6', name: 'Devon Lane', initials: 'DL', appliedFor: 'Product Designer', daysInStage: 3, score: 88, flagged: false },
    { id: 'c7', name: 'Emma Wilson', initials: 'EW', appliedFor: 'Data Analyst', daysInStage: 7, score: 76, flagged: true },
  ],
  s4: [{ id: 'c8', name: 'Rahul Singh', initials: 'RS', appliedFor: 'Senior Dev', daysInStage: 2, score: 92, flagged: false }],
  s5: [{ id: 'c9', name: 'Anita Desai', initials: 'AD', appliedFor: 'UX Researcher', daysInStage: 1, score: 90, flagged: false }],
  s6: [{ id: 'c10', name: 'Mike Johnson', initials: 'MJ', appliedFor: 'Frontend Dev', daysInStage: 0, score: 95, flagged: false }],
}

/* ══════════════════════════════════════════════════════════════════════════
   ANALYTICS CARDS
   ══════════════════════════════════════════════════════════════════════════ */

function AnalyticsSection({ stages }: { stages: PipelineStage[] }) {
  const totalCandidates = stages.reduce((s, st) => s + st.candidateCount, 0)
  const avgTime = stages.filter((s) => s.avgTimeInStage > 0).reduce((s, st) => s + st.avgTimeInStage, 0) / stages.filter((s) => s.avgTimeInStage > 0).length
  const conversionRate = stages.length > 1 ? Math.round((stages[stages.length - 1].candidateCount / stages[0].candidateCount) * 100) : 0
  const bottleneck = [...stages].sort((a, b) => b.avgTimeInStage - a.avgTimeInStage)[0]

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <Card><CardContent className="p-4">
        <div className="flex items-center gap-3"><div className="h-10 w-10 rounded-lg bg-blue-500/10 flex items-center justify-center"><Users className="h-5 w-5 text-blue-500" /></div>
          <div><p className="text-2xl font-bold">{totalCandidates}</p><p className="text-[10px] text-muted-foreground">Total in Pipeline</p></div></div>
      </CardContent></Card>
      <Card><CardContent className="p-4">
        <div className="flex items-center gap-3"><div className="h-10 w-10 rounded-lg bg-green-500/10 flex items-center justify-center"><TrendingUp className="h-5 w-5 text-green-500" /></div>
          <div><p className="text-2xl font-bold">{conversionRate}%</p><p className="text-[10px] text-muted-foreground">Conversion Rate</p></div></div>
      </CardContent></Card>
      <Card><CardContent className="p-4">
        <div className="flex items-center gap-3"><div className="h-10 w-10 rounded-lg bg-amber-500/10 flex items-center justify-center"><Timer className="h-5 w-5 text-amber-500" /></div>
          <div><p className="text-2xl font-bold">{avgTime.toFixed(1)}d</p><p className="text-[10px] text-muted-foreground">Avg. Time per Stage</p></div></div>
      </CardContent></Card>
      <Card><CardContent className="p-4">
        <div className="flex items-center gap-3"><div className="h-10 w-10 rounded-lg bg-red-500/10 flex items-center justify-center"><AlertTriangle className="h-5 w-5 text-red-500" /></div>
          <div><p className="text-2xl font-bold">{bottleneck?.name}</p><p className="text-[10px] text-muted-foreground">Bottleneck ({bottleneck?.avgTimeInStage}d avg)</p></div></div>
      </CardContent></Card>
    </div>
  )
}

/* ══════════════════════════════════════════════════════════════════════════
   KANBAN VIEW
   ══════════════════════════════════════════════════════════════════════════ */

function KanbanView({ stages, onEditStage }: { stages: PipelineStage[]; onEditStage: (s: PipelineStage) => void }) {
  return (
    <div className="flex gap-4 pb-2 w-max min-w-full">
      {stages.map((stage) => {
        const candidates = STAGE_CANDIDATES[stage.id] || []
        const slaWarning = candidates.some((c) => c.daysInStage * 24 > stage.slaHours && stage.slaHours > 0)
        return (
          <div key={stage.id} className="w-[240px] shrink-0 flex flex-col">
            {/* Column header */}
            <div className="flex items-center justify-between mb-2 px-1">
              <div className="flex items-center gap-2">
                <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: stage.color }} />
                <span className="text-xs font-semibold">{stage.name}</span>
                <Badge variant="outline" className="text-[9px]">{candidates.length}</Badge>
              </div>
              <div className="flex items-center gap-0.5">
                {slaWarning && <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />}
                {stage.requireQuiz && <Brain className="h-3.5 w-3.5 text-purple-500" />}
                {stage.requireInterview && <Video className="h-3.5 w-3.5 text-blue-500" />}
                <Button variant="ghost" size="icon-sm" className="h-5 w-5" onClick={() => onEditStage(stage)}><Settings2 className="h-3 w-3" /></Button>
              </div>
            </div>

            {/* SLA bar */}
            {stage.slaHours > 0 && (
              <div className="mb-2 px-1">
                <div className="flex items-center justify-between text-[9px] text-muted-foreground mb-0.5">
                  <span>SLA: {stage.slaHours}h</span>
                  {slaWarning && <span className="text-amber-500 font-medium">Overdue!</span>}
                </div>
                <Progress value={slaWarning ? 100 : 60} className="h-1" />
              </div>
            )}

            {/* Automation badges */}
            <div className="flex gap-1 flex-wrap mb-2 px-1">
              {stage.autoEmail && <Badge variant="secondary" className="text-[8px] h-4 px-1"><Mail className="h-2 w-2 mr-0.5" />Auto Email</Badge>}
              {stage.requireApproval && <Badge variant="secondary" className="text-[8px] h-4 px-1"><CheckCircle2 className="h-2 w-2 mr-0.5" />Approval</Badge>}
            </div>

            {/* Candidates */}
            <div className="space-y-1.5 flex-1">
              {candidates.map((c) => (
                <div key={c.id} className={cn('rounded-lg border bg-background p-2.5 hover:shadow-sm transition-shadow cursor-pointer', c.flagged && 'border-amber-300 bg-amber-50/50')}>
                  <div className="flex items-center gap-2">
                    <Avatar className="h-7 w-7"><AvatarFallback className="text-[9px]">{c.initials}</AvatarFallback></Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium truncate">{c.name}</p>
                      <p className="text-[9px] text-muted-foreground">{c.appliedFor}</p>
                    </div>
                    {c.flagged && <AlertTriangle className="h-3 w-3 text-amber-500 shrink-0" />}
                  </div>
                  <div className="flex items-center justify-between mt-1.5">
                    <span className="text-[9px] text-muted-foreground flex items-center gap-0.5"><Clock className="h-2.5 w-2.5" />{c.daysInStage}d</span>
                    {c.score > 0 && <Badge variant="outline" className="text-[8px] h-4 px-1">{c.score}%</Badge>}
                  </div>
                </div>
              ))}
              {candidates.length === 0 && (
                <div className="rounded-lg border border-dashed p-4 text-center text-[10px] text-muted-foreground">No candidates</div>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}

/* ══════════════════════════════════════════════════════════════════════════
   FUNNEL VIEW
   ══════════════════════════════════════════════════════════════════════════ */

function FunnelView({ stages }: { stages: PipelineStage[] }) {
  const maxCount = Math.max(...stages.map((s) => s.candidateCount), 1)
  return (
    <div className="space-y-2 max-w-2xl mx-auto">
      {stages.map((stage, i) => {
        const width = Math.max(30, (stage.candidateCount / maxCount) * 100)
        const dropoff = i > 0 ? stages[i - 1].candidateCount - stage.candidateCount : 0
        const dropoffPct = i > 0 ? Math.round((dropoff / stages[i - 1].candidateCount) * 100) : 0
        return (
          <div key={stage.id} className="flex items-center gap-3">
            <div className="w-24 text-right"><span className="text-xs font-medium">{stage.name}</span></div>
            <div className="flex-1">
              <div className="rounded-md h-10 flex items-center px-3 transition-all" style={{ width: `${width}%`, backgroundColor: stage.color, minWidth: '80px' }}>
                <span className="text-white text-xs font-bold">{stage.candidateCount}</span>
              </div>
            </div>
            <div className="w-20">
              {dropoff > 0 && (
                <span className="text-[10px] text-red-500 flex items-center gap-0.5"><ArrowDown className="h-3 w-3" />-{dropoff} ({dropoffPct}%)</span>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}

/* ══════════════════════════════════════════════════════════════════════════
   STAGE EDITOR DRAWER
   ══════════════════════════════════════════════════════════════════════════ */

function StageEditor({ stage, onSave, onDelete, onClose, isNew, allStages }: { stage: PipelineStage; onSave: (s: PipelineStage) => void; onDelete?: (id: string) => void; onClose: () => void; isNew?: boolean; allStages?: PipelineStage[] }) {
  const [form, setForm] = useState(stage)
  const u = (p: Partial<PipelineStage>) => setForm((prev) => ({ ...prev, ...p }))

  return (
    <div className="flex flex-col h-full">
      <div className="px-5 py-4 border-b shrink-0">
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 rounded-full" style={{ backgroundColor: form.color }} />
          <h2 className="text-base font-semibold">Configure: {form.name}</h2>
        </div>
        <p className="text-xs text-muted-foreground mt-0.5">Set rules, automation, and requirements for this stage</p>
      </div>
      <ScrollArea className="flex-1">
        <div className="px-5 py-4 space-y-5">
          {/* Basic */}
          <div className="space-y-3">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Basic</p>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5"><Label className="text-xs">Stage Name *</Label><Input value={form.name} onChange={(e) => u({ name: e.target.value })} placeholder="e.g., Technical Round" className="h-8 text-xs" /></div>
              <div className="space-y-1.5"><Label className="text-xs">Color</Label><Input type="color" value={form.color} onChange={(e) => u({ color: e.target.value })} className="h-8 w-full p-1" /></div>
            </div>
            {isNew && allStages && allStages.length > 0 && (
              <div className="space-y-1.5">
                <Label className="text-xs">Insert After</Label>
                <Select value={String(form.order - 1)} onValueChange={(v) => u({ order: parseInt(v) + 1 })}>
                  <SelectTrigger className="h-8 text-xs"><SelectValue placeholder="Select position" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0">At the beginning (Position 1)</SelectItem>
                    {allStages.map((s, i) => (
                      <SelectItem key={s.id} value={String(i + 1)}>After {s.name} (Position {i + 2})</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-[9px] text-muted-foreground">New stage will be inserted at position {form.order}</p>
              </div>
            )}
          </div>

          <Separator />

          {/* SLA & Auto-reject */}
          <div className="space-y-3">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">SLA & Time Limits</p>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5"><Label className="text-xs">SLA (hours)</Label><Input type="number" value={form.slaHours} onChange={(e) => u({ slaHours: parseInt(e.target.value) || 0 })} className="h-8 text-xs" /><p className="text-[9px] text-muted-foreground">Alert when candidate exceeds this time</p></div>
              <div className="space-y-1.5"><Label className="text-xs">Auto-reject (days)</Label><Input type="number" value={form.autoRejectDays} onChange={(e) => u({ autoRejectDays: parseInt(e.target.value) || 0 })} className="h-8 text-xs" /><p className="text-[9px] text-muted-foreground">Auto-reject if no action taken</p></div>
            </div>
          </div>

          <Separator />

          {/* Requirements */}
          <div className="space-y-3">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Stage Requirements</p>
            <div className="space-y-3">
              <div className="flex items-center justify-between rounded-md border px-3 py-2.5">
                <div className="flex items-center gap-2"><Brain className="h-4 w-4 text-purple-500" /><div><Label className="text-xs">Require Quiz/Assessment</Label><p className="text-[9px] text-muted-foreground">Candidate must complete a quiz before moving</p></div></div>
                <Switch checked={form.requireQuiz} onCheckedChange={(c) => u({ requireQuiz: c })} />
              </div>
              {form.requireQuiz && (
                <div className="ml-6 space-y-1.5"><Label className="text-xs">Select Quiz</Label>
                  <Select value={form.quizId || ''} onValueChange={(v) => u({ quizId: v })}>
                    <SelectTrigger className="h-8 text-xs"><SelectValue placeholder="Choose quiz" /></SelectTrigger>
                    <SelectContent><SelectItem value="q1">UI/UX Design Assessment</SelectItem><SelectItem value="q2">Technical Screening</SelectItem><SelectItem value="q3">Culture Fit</SelectItem></SelectContent>
                  </Select>
                </div>
              )}

              <div className="flex items-center justify-between rounded-md border px-3 py-2.5">
                <div className="flex items-center gap-2"><Video className="h-4 w-4 text-blue-500" /><div><Label className="text-xs">Require Interview</Label><p className="text-[9px] text-muted-foreground">Interview must be completed before advancing</p></div></div>
                <Switch checked={form.requireInterview} onCheckedChange={(c) => u({ requireInterview: c })} />
              </div>
              {form.requireInterview && (
                <div className="ml-6 space-y-1.5"><Label className="text-xs">Interview Type</Label>
                  <Select value={form.interviewType || ''} onValueChange={(v) => u({ interviewType: v })}>
                    <SelectTrigger className="h-8 text-xs"><SelectValue placeholder="Choose type" /></SelectTrigger>
                    <SelectContent><SelectItem value="video">Video Call</SelectItem><SelectItem value="in-person">In-Person</SelectItem><SelectItem value="phone">Phone</SelectItem><SelectItem value="panel">Panel Interview</SelectItem></SelectContent>
                  </Select>
                </div>
              )}

              <div className="flex items-center justify-between rounded-md border px-3 py-2.5">
                <div className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-green-500" /><div><Label className="text-xs">Require Approval</Label><p className="text-[9px] text-muted-foreground">Manager must approve before candidate moves</p></div></div>
                <Switch checked={form.requireApproval} onCheckedChange={(c) => u({ requireApproval: c })} />
              </div>
              {form.requireApproval && (
                <div className="ml-6 space-y-1.5"><Label className="text-xs">Approver Role</Label>
                  <Select value={form.approver || ''} onValueChange={(v) => u({ approver: v })}>
                    <SelectTrigger className="h-8 text-xs"><SelectValue placeholder="Who approves?" /></SelectTrigger>
                    <SelectContent><SelectItem value="HR Manager">HR Manager</SelectItem><SelectItem value="Tech Lead">Tech Lead</SelectItem><SelectItem value="Hiring Manager">Hiring Manager</SelectItem><SelectItem value="Department Head">Department Head</SelectItem></SelectContent>
                  </Select>
                </div>
              )}
            </div>
          </div>

          <Separator />

          {/* Automation */}
          <div className="space-y-3">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Automation</p>
            <div className="flex items-center justify-between rounded-md border px-3 py-2.5">
              <div className="flex items-center gap-2"><Mail className="h-4 w-4 text-blue-500" /><div><Label className="text-xs">Auto-send Email</Label><p className="text-[9px] text-muted-foreground">Send email when candidate enters this stage</p></div></div>
              <Switch checked={form.autoEmail} onCheckedChange={(c) => u({ autoEmail: c })} />
            </div>
            {form.autoEmail && (
              <div className="ml-6 space-y-1.5"><Label className="text-xs">Email Template</Label>
                <Select value={form.emailTemplate || ''} onValueChange={(v) => u({ emailTemplate: v })}>
                  <SelectTrigger className="h-8 text-xs"><SelectValue placeholder="Choose template" /></SelectTrigger>
                  <SelectContent><SelectItem value="application-received">Application Received</SelectItem><SelectItem value="screening-started">Screening Started</SelectItem><SelectItem value="interview-scheduled">Interview Scheduled</SelectItem><SelectItem value="offer-letter">Offer Letter</SelectItem><SelectItem value="welcome-onboard">Welcome Onboard</SelectItem><SelectItem value="rejection">Rejection Notice</SelectItem></SelectContent>
                </Select>
              </div>
            )}
            <div className="flex items-center justify-between rounded-md border px-3 py-2.5">
              <div className="flex items-center gap-2"><Bell className="h-4 w-4 text-amber-500" /><div><Label className="text-xs">Notify Team</Label><p className="text-[9px] text-muted-foreground">Alert hiring team when candidates enter</p></div></div>
              <Switch defaultChecked />
            </div>
          </div>
        </div>
      </ScrollArea>
      <div className="border-t px-5 py-3 flex gap-2 shrink-0">
        {!isNew && onDelete && <Button variant="destructive" size="sm" onClick={() => onDelete(form.id)}><Trash2 className="mr-2 h-3.5 w-3.5" />Delete</Button>}
        <div className="flex-1" />
        <Button variant="outline" onClick={onClose}>Cancel</Button>
        <Button onClick={() => { if (!form.name.trim()) { toast.error('Stage name required'); return } onSave(form) }}>
          <CheckCircle2 className="mr-2 h-3.5 w-3.5" />{isNew ? 'Add Stage' : 'Save Stage'}
        </Button>
      </div>
    </div>
  )
}

/* ══════════════════════════════════════════════════════════════════════════
   MAIN PAGE
   ══════════════════════════════════════════════════════════════════════════ */

export default function PipelineManagerPage() {
  const [stages, setStages] = useState(STAGES)
  const [editingStage, setEditingStage] = useState<PipelineStage | null>(null)
  const [viewTab, setViewTab] = useState('kanban')
  const [showSettings, setShowSettings] = useState(false)
  const [showAddStage, setShowAddStage] = useState(false)

  const handleSaveStage = (updated: PipelineStage) => {
    if (stages.some((s) => s.id === updated.id)) {
      setStages(stages.map((s) => s.id === updated.id ? updated : s))
    } else {
      // Insert at the specified position
      const insertIdx = Math.min(updated.order - 1, stages.length)
      const newStages = [...stages]
      newStages.splice(insertIdx, 0, updated)
      setStages(newStages.map((s, i) => ({ ...s, order: i + 1 })))
    }
    setEditingStage(null)
    setShowAddStage(false)
  }

  const handleDeleteStage = (id: string) => {
    if (stages.length <= 2) { toast.error('Pipeline must have at least 2 stages'); return }
    setStages(stages.filter((s) => s.id !== id))
    setEditingStage(null)
    toast.success('Stage removed')
  }

  const moveStageUp = (idx: number) => {
    if (idx <= 0) return
    const updated = [...stages]
    const [moved] = updated.splice(idx, 1)
    updated.splice(idx - 1, 0, moved)
    setStages(updated.map((s, i) => ({ ...s, order: i + 1 })))
  }

  const moveStageDown = (idx: number) => {
    if (idx >= stages.length - 1) return
    const updated = [...stages]
    const [moved] = updated.splice(idx, 1)
    updated.splice(idx + 1, 0, moved)
    setStages(updated.map((s, i) => ({ ...s, order: i + 1 })))
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Pipeline Manager</h1>
          <p className="text-sm text-muted-foreground">Advanced hiring pipeline with automation, SLAs, and analytics</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => setShowSettings(true)}><Settings2 className="mr-2 h-3.5 w-3.5" />Pipeline Settings</Button>
          <Button size="sm" onClick={() => setShowAddStage(true)}><Plus className="mr-2 h-3.5 w-3.5" />Add Stage</Button>
        </div>
      </div>

      {/* Analytics */}
      <AnalyticsSection stages={stages} />

      {/* Views */}
      <Tabs value={viewTab} onValueChange={setViewTab}>
        <div className="flex items-center justify-between">
          <TabsList className="w-auto inline-flex">
            <TabsTrigger value="kanban" className="text-xs">Kanban Board</TabsTrigger>
            <TabsTrigger value="funnel" className="text-xs">Funnel View</TabsTrigger>
            <TabsTrigger value="stages" className="text-xs">Stage Config</TabsTrigger>
          </TabsList>
          <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
            <span className="flex items-center gap-1"><Brain className="h-3 w-3 text-purple-500" />Quiz Required</span>
            <span className="flex items-center gap-1"><Video className="h-3 w-3 text-blue-500" />Interview Required</span>
            <span className="flex items-center gap-1"><AlertTriangle className="h-3 w-3 text-amber-500" />SLA Warning</span>
          </div>
        </div>

        {/* Kanban */}
        <TabsContent value="kanban" className="w-full overflow-hidden">
          <div className="w-full overflow-x-auto pb-4 -mx-1 px-1">
            <KanbanView stages={stages} onEditStage={setEditingStage} />
          </div>
        </TabsContent>

        {/* Funnel */}
        <TabsContent value="funnel">
          <Card><CardContent className="p-6">
            <h3 className="text-sm font-semibold mb-4">Conversion Funnel</h3>
            <FunnelView stages={stages} />
          </CardContent></Card>
        </TabsContent>

        {/* Stage Config */}
        <TabsContent value="stages">
          <Card><CardContent className="p-0">
            <table className="w-full">
              <thead><tr className="border-b text-left bg-muted/30">
                <th className="px-4 py-3 text-xs font-medium text-muted-foreground">Stage</th>
                <th className="px-4 py-3 text-xs font-medium text-muted-foreground">Candidates</th>
                <th className="px-4 py-3 text-xs font-medium text-muted-foreground">Avg. Time</th>
                <th className="px-4 py-3 text-xs font-medium text-muted-foreground">SLA</th>
                <th className="px-4 py-3 text-xs font-medium text-muted-foreground">Requirements</th>
                <th className="px-4 py-3 text-xs font-medium text-muted-foreground">Automation</th>
                <th className="px-4 py-3 text-xs font-medium text-muted-foreground"></th>
              </tr></thead>
              <tbody>
                {stages.map((stage) => (
                  <tr key={stage.id} className="border-b last:border-0 hover:bg-muted/50">
                    <td className="px-4 py-3"><div className="flex items-center gap-2"><div className="h-3 w-3 rounded-full" style={{ backgroundColor: stage.color }} /><span className="text-sm font-medium">{stage.name}</span></div></td>
                    <td className="px-4 py-3"><Badge variant="outline" className="text-[10px]">{stage.candidateCount}</Badge></td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{stage.avgTimeInStage > 0 ? `${stage.avgTimeInStage}d` : '—'}</td>
                    <td className="px-4 py-3 text-xs">{stage.slaHours > 0 ? <span className="flex items-center gap-1"><Timer className="h-3 w-3 text-muted-foreground" />{stage.slaHours}h</span> : <span className="text-muted-foreground">—</span>}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        {stage.requireQuiz && <Badge variant="secondary" className="text-[8px] h-4"><Brain className="h-2 w-2 mr-0.5" />Quiz</Badge>}
                        {stage.requireInterview && <Badge variant="secondary" className="text-[8px] h-4"><Video className="h-2 w-2 mr-0.5" />{stage.interviewType}</Badge>}
                        {stage.requireApproval && <Badge variant="secondary" className="text-[8px] h-4"><CheckCircle2 className="h-2 w-2 mr-0.5" />{stage.approver}</Badge>}
                        {!stage.requireQuiz && !stage.requireInterview && !stage.requireApproval && <span className="text-[10px] text-muted-foreground">None</span>}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        {stage.autoEmail && <Badge variant="secondary" className="text-[8px] h-4"><Mail className="h-2 w-2 mr-0.5" />Email</Badge>}
                      </div>
                    </td>
                    <td className="px-4 py-3"><Button variant="ghost" size="icon-sm" onClick={() => setEditingStage(stage)}><Pencil className="h-3.5 w-3.5" /></Button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent></Card>
        </TabsContent>
      </Tabs>

      {/* Stage Editor Drawer */}
      <Sheet open={!!editingStage} onOpenChange={(o) => { if (!o) setEditingStage(null) }}>
        <SheetContent side="right" className="w-[450px] sm:max-w-[450px] p-0 flex flex-col">
          {editingStage && <StageEditor stage={editingStage} onSave={handleSaveStage} onDelete={handleDeleteStage} onClose={() => setEditingStage(null)} allStages={stages} />}
        </SheetContent>
      </Sheet>

      {/* Add Stage Drawer */}
      <Sheet open={showAddStage} onOpenChange={setShowAddStage}>
        <SheetContent side="right" className="w-[450px] sm:max-w-[450px] p-0 flex flex-col">
          <StageEditor
            isNew
            stage={{
              id: `s${Date.now()}`, name: '', color: '#6b7280', order: stages.length + 1,
              slaHours: 48, autoRejectDays: 14,
              requireQuiz: false, requireInterview: false, requireApproval: false,
              autoEmail: false, candidateCount: 0, avgTimeInStage: 0,
            }}
            onSave={(s) => { handleSaveStage(s); toast.success(`"${s.name}" stage added at position ${s.order}`) }}
            onClose={() => setShowAddStage(false)}
            allStages={stages}
          />
        </SheetContent>
      </Sheet>

      {/* Pipeline Settings Drawer */}
      <Sheet open={showSettings} onOpenChange={setShowSettings}>
        <SheetContent side="right" className="w-[450px] sm:max-w-[450px] p-0 flex flex-col">
          <div className="px-5 py-4 border-b shrink-0">
            <h2 className="text-base font-semibold">Pipeline Settings</h2>
            <p className="text-xs text-muted-foreground mt-0.5">Global pipeline configuration and rules</p>
          </div>
          <ScrollArea className="flex-1">
            <div className="px-5 py-4 space-y-5">
              {/* General */}
              <div className="space-y-3">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">General</p>
                <div className="space-y-1.5"><Label className="text-xs">Pipeline Name</Label><Input defaultValue="Standard Hiring Pipeline" className="h-8 text-xs" /></div>
                <div className="space-y-1.5"><Label className="text-xs">Description</Label><Input defaultValue="Default pipeline for all job openings" className="h-8 text-xs" /></div>
                <div className="flex items-center justify-between rounded-md border px-3 py-2.5">
                  <div><Label className="text-xs">Set as Default Pipeline</Label><p className="text-[9px] text-muted-foreground">New jobs will use this pipeline automatically</p></div>
                  <Switch defaultChecked />
                </div>
              </div>

              <Separator />

              {/* SLA Defaults */}
              <div className="space-y-3">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">SLA Defaults</p>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5"><Label className="text-xs">Default SLA (hours)</Label><Input type="number" defaultValue="72" className="h-8 text-xs" /></div>
                  <div className="space-y-1.5"><Label className="text-xs">Default Auto-reject (days)</Label><Input type="number" defaultValue="14" className="h-8 text-xs" /></div>
                </div>
                <div className="flex items-center justify-between rounded-md border px-3 py-2.5">
                  <div><Label className="text-xs">Enable SLA Alerts</Label><p className="text-[9px] text-muted-foreground">Notify when candidates exceed SLA time</p></div>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between rounded-md border px-3 py-2.5">
                  <div><Label className="text-xs">Enable Auto-reject</Label><p className="text-[9px] text-muted-foreground">Automatically reject stale candidates</p></div>
                  <Switch />
                </div>
              </div>

              <Separator />

              {/* Notifications */}
              <div className="space-y-3">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Notifications</p>
                <div className="flex items-center justify-between rounded-md border px-3 py-2.5">
                  <div><Label className="text-xs">Email on Stage Change</Label><p className="text-[9px] text-muted-foreground">Send email to candidate when stage changes</p></div>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between rounded-md border px-3 py-2.5">
                  <div><Label className="text-xs">Notify Hiring Manager</Label><p className="text-[9px] text-muted-foreground">Alert manager on each stage transition</p></div>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between rounded-md border px-3 py-2.5">
                  <div><Label className="text-xs">Daily Pipeline Digest</Label><p className="text-[9px] text-muted-foreground">Send daily summary of pipeline activity</p></div>
                  <Switch />
                </div>
              </div>

              <Separator />

              {/* Scoring */}
              <div className="space-y-3">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Scoring & Evaluation</p>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5"><Label className="text-xs">Min Score to Advance (%)</Label><Input type="number" defaultValue="60" className="h-8 text-xs" /></div>
                  <div className="space-y-1.5"><Label className="text-xs">Auto-reject Below (%)</Label><Input type="number" defaultValue="30" className="h-8 text-xs" /></div>
                </div>
                <div className="flex items-center justify-between rounded-md border px-3 py-2.5">
                  <div><Label className="text-xs">Weighted Scoring</Label><p className="text-[9px] text-muted-foreground">Different stages contribute different weights</p></div>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between rounded-md border px-3 py-2.5">
                  <div><Label className="text-xs">Require Feedback per Stage</Label><p className="text-[9px] text-muted-foreground">Force evaluator to submit notes before advancing</p></div>
                  <Switch defaultChecked />
                </div>
              </div>

              <Separator />

              {/* Stage Order */}
              <div className="space-y-3">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Stage Order ({stages.length} stages)</p>
                <div className="space-y-1.5">
                  {stages.map((stage, i) => (
                    <div key={stage.id} className="flex items-center gap-2 rounded-md border px-3 py-2 group">
                      <div className="flex flex-col gap-0.5 shrink-0">
                        <button onClick={() => moveStageUp(i)} disabled={i === 0} className={cn('text-muted-foreground hover:text-foreground', i === 0 && 'opacity-20 cursor-not-allowed')}><ArrowUp className="h-3 w-3" /></button>
                        <button onClick={() => moveStageDown(i)} disabled={i === stages.length - 1} className={cn('text-muted-foreground hover:text-foreground', i === stages.length - 1 && 'opacity-20 cursor-not-allowed')}><ArrowDown className="h-3 w-3" /></button>
                      </div>
                      <Badge variant="outline" className="text-[8px] w-5 h-5 flex items-center justify-center p-0 shrink-0">{i + 1}</Badge>
                      <div className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: stage.color }} />
                      <span className="text-xs font-medium flex-1">{stage.name}</span>
                      <Badge variant="outline" className="text-[8px]">{stage.candidateCount} candidates</Badge>
                      <Button variant="ghost" size="icon-sm" className="h-5 w-5 opacity-0 group-hover:opacity-100" onClick={() => { setShowSettings(false); setEditingStage(stage) }}>
                        <Pencil className="h-3 w-3" />
                      </Button>
                    </div>
                  ))}
                </div>
                <Button variant="outline" size="sm" className="w-full text-xs" onClick={() => { setShowSettings(false); setShowAddStage(true) }}>
                  <Plus className="mr-2 h-3.5 w-3.5" />Add New Stage
                </Button>
              </div>

              <Separator />

              {/* Danger Zone */}
              <div className="space-y-3">
                <p className="text-xs font-semibold text-destructive uppercase tracking-wide">Danger Zone</p>
                <div className="flex items-center justify-between rounded-md border border-destructive/20 px-3 py-2.5">
                  <div><Label className="text-xs">Reset Pipeline</Label><p className="text-[9px] text-muted-foreground">Remove all candidates and reset to default stages</p></div>
                  <Button variant="destructive" size="sm" className="text-xs h-7" onClick={() => toast.error('This action requires confirmation')}>Reset</Button>
                </div>
                <div className="flex items-center justify-between rounded-md border border-destructive/20 px-3 py-2.5">
                  <div><Label className="text-xs">Delete Pipeline</Label><p className="text-[9px] text-muted-foreground">Permanently delete this pipeline configuration</p></div>
                  <Button variant="destructive" size="sm" className="text-xs h-7" onClick={() => toast.error('Cannot delete the default pipeline')}>Delete</Button>
                </div>
              </div>
            </div>
          </ScrollArea>
          <div className="border-t px-5 py-3 flex gap-2 shrink-0">
            <Button variant="outline" className="flex-1" onClick={() => setShowSettings(false)}>Cancel</Button>
            <Button className="flex-1" onClick={() => { setShowSettings(false); toast.success('Pipeline settings saved') }}><CheckCircle2 className="mr-2 h-3.5 w-3.5" />Save Settings</Button>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}
