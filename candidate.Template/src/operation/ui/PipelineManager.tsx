import { useState, useEffect } from 'react'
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
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet'
import {
  Plus, Trash2, Settings2, Clock, Users,
  CheckCircle2, AlertTriangle, Mail, Video,
  Brain, Pencil,
  Timer, TrendingUp, ArrowDown, Bell,
  Loader2, ChevronUp, ChevronDown,
} from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
// API Integration
import pipelineManagerService from '../api/pipelineManagerService'
import { PipelineDetailDto, PipelineStageDto, PipelineRequest } from '../api/pipelineManagerTypes'

/* ══════════════════════════════════════════════════════════════════════════
   ANALYTICS CARDS
   ══════════════════════════════════════════════════════════════════════════ */

function AnalyticsSection({ stages, pipeline }: { stages: PipelineStageDto[], pipeline: PipelineDetailDto | null }) {
  const totalCandidates = pipeline?.totalInPipeline ?? stages.reduce((s, st) => s + (st.candidateCount || 0), 0)
  const conversionRate = pipeline?.conversionRate ?? (stages.length > 1 && (stages[0].candidateCount || 0) > 0 
    ? Math.round(((stages[stages.length - 1].candidateCount || 0) / (stages[0].candidateCount || 1)) * 100) 
    : 0)
  const avgTime = pipeline?.avgTimePerStage ?? 0
  const bottleneck = pipeline?.bottleneckStageName ?? ([...stages].sort((a, b) => (b.avgTimeInStage || 0) - (a.avgTimeInStage || 0))[0]?.name || '—')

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
          <div><p className="text-2xl font-bold truncate max-w-[120px]">{bottleneck}</p><p className="text-[10px] text-muted-foreground">Bottleneck Stage</p></div></div>
      </CardContent></Card>
    </div>
  )
}

/* ══════════════════════════════════════════════════════════════════════════
   KANBAN VIEW
   ══════════════════════════════════════════════════════════════════════════ */

function KanbanView({ stages, candidates, onEditStage }: { stages: PipelineStageDto[]; candidates: any[]; onEditStage: (s: PipelineStageDto) => void }) {
  return (
    <div className="flex gap-4 pb-2 w-max min-w-full">
      {stages.map((stage) => {
        const stageCandidates = candidates.filter((c) => Number(c.stageId) === Number(stage.id))
        const slaWarning = stageCandidates.some((c) => (c.daysInStage || 0) * 24 > (stage.slaHours || 0) && (stage.slaHours || 0) > 0)
        return (
          <div key={stage.id} className="w-[240px] shrink-0 flex flex-col">
            {/* Column header */}
            <div className="flex items-center justify-between mb-2 px-1">
              <div className="flex items-center gap-2">
                <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: stage.color }} />
                <span className="text-xs font-semibold">{stage.name}</span>
                <Badge variant="outline" className="text-[9px]">{stageCandidates.length}</Badge>
              </div>
              <div className="flex items-center gap-0.5">
                {slaWarning && <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />}
                {stage.requireQuiz && <Brain className="h-3.5 w-3.5 text-purple-500" />}
                {stage.requireInterview && <Video className="h-3.5 w-3.5 text-blue-500" />}
                <Button variant="ghost" size="icon-sm" className="h-5 w-5" onClick={() => onEditStage(stage)}><Settings2 className="h-3 w-3" /></Button>
              </div>
            </div>

            {/* SLA bar */}
            {(stage.slaHours || 0) > 0 && (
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
              {stageCandidates.map((c) => (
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

function FunnelView({ stages }: { stages: PipelineStageDto[] }) {
  const maxCount = Math.max(...stages.map((s) => s.candidateCount || 0), 1)
  return (
    <div className="space-y-2 max-w-2xl mx-auto">
      {stages.map((stage, i) => {
        const count = stage.candidateCount || 0
        const width = Math.max(30, (count / maxCount) * 100)
        const dropoff = i > 0 ? (stages[i - 1].candidateCount || 0) - count : 0
        const dropoffPct = i > 0 && (stages[i - 1].candidateCount || 0) > 0 ? Math.round((dropoff / (stages[i - 1].candidateCount || 1)) * 100) : 0
        return (
          <div key={stage.id} className="flex items-center gap-3">
            <div className="w-24 text-right"><span className="text-xs font-medium">{stage.name}</span></div>
            <div className="flex-1">
              <div className="rounded-md h-10 flex items-center px-3 transition-all" style={{ width: `${width}%`, backgroundColor: stage.color, minWidth: '80px' }}>
                <span className="text-white text-xs font-bold">{count}</span>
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

function StageEditor({ stage, onSave, onDelete, onClose, isNew, allStages, lookups }: { 
  stage: PipelineStageDto; 
  onSave: (s: PipelineStageDto) => void; 
  onDelete?: (id: number) => void; 
  onClose: () => void; 
  isNew?: boolean; 
  allStages?: PipelineStageDto[];
  lookups?: any;
}) {
  const [form, setForm] = useState(stage)

  const u = (p: Partial<PipelineStageDto>) => setForm((prev) => ({ ...prev, ...p }))

  return (
    <div className="flex flex-col h-full">
      <div className="px-5 py-4 border-b shrink-0">
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 rounded-full" style={{ backgroundColor: form.color }} />
          <h2 className="text-base font-semibold">{isNew ? 'Add Stage' : `Configure: ${form.name}`}</h2>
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
                <Select value={String((form.order || 1) - 1)} onValueChange={(v) => u({ order: parseInt(v) + 1 })}>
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
                    <SelectContent>
                      {lookups?.quizzes?.length > 0 ? (
                        lookups.quizzes.map((q: any) => <SelectItem key={q.id} value={String(q.id)}>{q.name}</SelectItem>)
                      ) : (
                        <><SelectItem value="q1">UI/UX Design Assessment</SelectItem><SelectItem value="q2">Technical Screening</SelectItem></>
                      )}
                    </SelectContent>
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
                    <SelectContent>
                      {lookups?.interviewTypes?.length > 0 ? (
                        lookups.interviewTypes.map((t: any) => <SelectItem key={t.id} value={String(t.id)}>{t.name}</SelectItem>)
                      ) : (
                        <><SelectItem value="video">Video Call</SelectItem><SelectItem value="in-person">In-Person</SelectItem><SelectItem value="phone">Phone</SelectItem></>
                      )}
                    </SelectContent>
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
                    <SelectContent>
                      {lookups?.approverRoles?.length > 0 ? (
                        lookups.approverRoles.map((r: any) => <SelectItem key={r.id} value={String(r.id)}>{r.name}</SelectItem>)
                      ) : (
                        <><SelectItem value="HR Manager">HR Manager</SelectItem><SelectItem value="Hiring Manager">Hiring Manager</SelectItem></>
                      )}
                    </SelectContent>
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
                  <SelectContent>
                    {lookups?.emailTemplates?.map((e: any) => <SelectItem key={e.id} value={e.id}>{e.name}</SelectItem>)}
                    {!lookups && <><SelectItem value="application-received">Application Received</SelectItem><SelectItem value="screening-started">Screening Started</SelectItem><SelectItem value="interview-scheduled">Interview Scheduled</SelectItem><SelectItem value="offer-letter">Offer Letter</SelectItem><SelectItem value="welcome-onboard">Welcome Onboard</SelectItem><SelectItem value="rejection">Rejection Notice</SelectItem></>}
                  </SelectContent>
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
  const [selectedPipeline, setSelectedPipeline] = useState<PipelineDetailDto | null>(null)
  const [stages, setStages] = useState<PipelineStageDto[]>([])
  const [candidates, setCandidates] = useState<any[]>([])
  const [editingStage, setEditingStage] = useState<PipelineStageDto | null>(null)
  const [viewTab, setViewTab] = useState('kanban')
  const [showSettings, setShowSettings] = useState(false)
  const [showAddStage, setShowAddStage] = useState(false)
  const [loading, setLoading] = useState(true)
  const [lookups, setLookups] = useState<any>(null)

  useEffect(() => {
    fetchPipelines()
    fetchLookups()
  }, [])

  const fetchLookups = async () => {
    try {
      const res = await pipelineManagerService.getLookups()
      if (res.success) setLookups(res.data)
    } catch (e) {
      console.error("Failed to fetch lookups", e)
    }
  }

  const fetchPipelines = async () => {
    setLoading(true)
    try {
      // Bypass cache
      const res = await pipelineManagerService.getAll(`?t=${new Date().getTime()}`)
      if (res.success && res.data) {
        if (res.data.length > 0) {
          const allRawStages = res.data.flatMap(p => p.stages || [])
          
          // Aggregate unique stages
          const stageMap = new Map()
          allRawStages.forEach((s: any) => {
            const sid = s.stageId || s.id || s.Id
            if (sid && !stageMap.has(sid)) {
              stageMap.set(sid, {
                id: sid,
                name: s.stageName || s.name || s.Name,
                color: s.colorCode || s.color || s.Color || '#6b7280',
                order: s.displayOrder || s.order || 0,
                slaHours: s.slaHours || s.SlaHours || 0,
                autoRejectDays: s.autoRejectDays || s.AutoRejectDays || 0,
                requireQuiz: s.requireQuiz || s.requireQuizAssessment || false,
                requireInterview: s.requireInterview || false,
                requireApproval: s.requireApproval || false,
                autoEmail: s.autoEmail || s.autoSendEmail || false,
                candidateCount: s.candidateCount || 0,
                avgTimeInStage: s.avgTimeInStage || 0
              })
            }
          })

          // Aggregate candidates from pipeline root AND nested stages
          const allRawCandidates: any[] = []
          res.data.forEach((p: any) => {
            // Root candidates
            if (p.candidates) allRawCandidates.push(...p.candidates)
            // Nested candidates in stages
            if (p.stages) {
              p.stages.forEach((s: any) => {
                if (s.candidates) {
                  const mapped = s.candidates.map((c: any) => ({
                    ...c,
                    id: c.id || c.candidateId || c.CandidateId,
                    name: c.name || `${c.firstName || ''} ${c.lastName || ''}`.trim() || 'Unknown',
                    initials: c.initials || `${c.firstName?.[0] || ''}${c.lastName?.[0] || ''}`.toUpperCase() || '?',
                    score: c.score || c.rating || 0,
                    stageId: s.stageId || s.id,
                    appliedFor: c.appliedFor || p.pipelineName || 'Position',
                    daysInStage: c.daysInStage || 0
                  }))
                  allRawCandidates.push(...mapped)
                }
              })
            }
          })

          // Aggregate unique candidates (to fix Duplicate Key error)
          const candidateMap = new Map()
          allRawCandidates.forEach((c: any) => {
            const cid = c.id || c.CandidateId || c.candidateId
            if (cid && !candidateMap.has(cid)) {
              candidateMap.set(cid, c)
            }
          })

          const finalStages = Array.from(stageMap.values()).sort((a: any, b: any) => a.order - b.order)
          setStages(finalStages)
          setCandidates(Array.from(candidateMap.values()))
          
          // Restore selection from localStorage if available
          const savedId = localStorage.getItem('lastPipelineId')
          const initialPipe = res.data.find((p: any) => String(p.pipelineId) === savedId) || res.data[0]
          
          setSelectedPipeline(initialPipe)
          if (initialPipe) localStorage.setItem('lastPipelineId', String(initialPipe.pipelineId))
        }
      }
    } catch (error) {
      toast.error('Failed to fetch pipelines')
    } finally {
      setLoading(false)
    }
  }


  const handleSavePipelineSettings = async (updated: Partial<PipelineDetailDto>) => {
    if (!selectedPipeline) return
    try {
      const request: any = {
        pipelineId: Number(selectedPipeline.pipelineId || (selectedPipeline as any).id || 0),
        name: updated.name || selectedPipeline.name,
        description: updated.description || selectedPipeline.description,
        isDefaultPipeline: updated.isDefaultPipeline ?? selectedPipeline.isDefaultPipeline,
        defaultSlaHours: updated.defaultSlaHours ?? selectedPipeline.defaultSlaHours,
        autoRejectAfterDays: updated.autoRejectAfterDays ?? selectedPipeline.autoRejectAfterDays,
        enableSlaAlerts: updated.enableSlaAlerts ?? selectedPipeline.enableSlaAlerts,
        enableAutoReject: updated.enableAutoReject ?? selectedPipeline.enableAutoReject,
        emailOnStageChange: updated.emailOnStageChange ?? selectedPipeline.emailOnStageChange,
        notifyHiringManager: updated.notifyHiringManager ?? selectedPipeline.notifyHiringManager,
        dailyPipelineDigest: updated.dailyPipelineDigest ?? selectedPipeline.dailyPipelineDigest,
        minScoreToAdvance: updated.minScoreToAdvance ?? selectedPipeline.minScoreToAdvance,
        autoRejectBelowScore: updated.autoRejectBelowScore ?? selectedPipeline.autoRejectBelowScore,
        weightedScoring: updated.weightedScoring ?? selectedPipeline.weightedScoring,
        requireFeedbackPerStage: updated.requireFeedbackPerStage ?? selectedPipeline.requireFeedbackPerStage,
        stages: stages.map(s => ({
          ...s,
          pipelineId: selectedPipeline.pipelineId,
          stageId: s.id,
          name: s.name,
          colorCode: s.color,
          displayOrder: s.order,
          slaHours: s.slaHours,
          autoRejectDays: s.autoRejectDays,
          requireQuiz: s.requireQuiz,
          quizId: s.quizId,
          requireInterview: s.requireInterview,
          interviewType: s.interviewType,
          requireApproval: s.requireApproval,
          approver: s.approver,
          autoEmail: s.autoEmail
        }))
      }
      const res = await pipelineManagerService.save(request)
      if (res.success) {
        toast.success('Pipeline settings updated')
        window.location.reload()
      } else {
        toast.error(res.message || 'Error saving pipeline')
      }
    } catch (error) {
      toast.error('Error saving pipeline settings')
    }
  }

  const handleDeletePipeline = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this pipeline?')) return
    try {
      const res = await pipelineManagerService.delete(id)
      if (res.success) {
        toast.success('Pipeline deleted successfully')
        window.location.reload()
      } else {
        toast.error(res.message || 'Failed to delete pipeline')
      }
    } catch (error) {
      toast.error('Error deleting pipeline')
    }
  }

  const handleSaveStage = async (updated: PipelineStageDto) => {
    if (!selectedPipeline) return
    
    let newStages = [...stages]
    if (stages.some((s) => s.id === updated.id)) {
      newStages = stages.map((s) => s.id === updated.id ? updated : s)
    } else {
      const insertIdx = Math.min(updated.order - 1, stages.length)
      newStages.splice(insertIdx, 0, updated)
      newStages = newStages.map((s, i) => ({ ...s, order: i + 1 }))
    }

    try {
      const request: PipelineRequest = {
        ...selectedPipeline,
        stages: newStages
      }
      const res = await pipelineManagerService.save(request)
      if (res.success) {
        toast.success(updated.id ? 'Stage updated' : 'Stage added')
        window.location.reload()
      }
    } catch (error) {
      toast.error('Error saving stage')
    }
  }

  const handleDeleteStage = async (id: number) => {
    if (stages.length <= 2) { toast.error('Pipeline must have at least 2 stages'); return }
    const newStages = stages.filter((s) => s.id !== id).map((s, i) => ({ ...s, order: i + 1 }))
    
    if (!selectedPipeline) return
    try {
      const request: PipelineRequest = {
        ...selectedPipeline,
        stages: newStages
      }
      const res = await pipelineManagerService.save(request)
      if (res.success) {
        toast.success('Stage removed')
        window.location.reload()
      }
    } catch (error) {
      toast.error('Error deleting stage')
    }
  }

  if (loading) {
    return (
      <div className="flex h-[400px] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="space-y-5 max-w-full overflow-hidden p-1">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Pipeline Manager</h1>
          <p className="text-sm text-muted-foreground">Advanced hiring pipeline with automation, SLAs, and analytics</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" onClick={() => setShowSettings(true)}><Settings2 className="mr-2 h-3.5 w-3.5" />Pipeline Settings</Button>
          <Button size="sm" onClick={() => setShowAddStage(true)}><Plus className="mr-2 h-3.5 w-3.5" />Add Stage</Button>
        </div>
      </div>

      {/* Analytics */}
      <AnalyticsSection stages={stages} pipeline={selectedPipeline} />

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
        <TabsContent value="kanban" className="mt-4 w-full overflow-hidden">
          <div className="w-full overflow-x-auto pb-4 -mx-1 px-1">
            <KanbanView 
              stages={stages} 
              candidates={candidates}
              onEditStage={setEditingStage} 
            />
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
                    <td className="px-4 py-3 text-xs text-muted-foreground">{(stage.avgTimeInStage || 0) > 0 ? `${stage.avgTimeInStage}d` : '—'}</td>
                    <td className="px-4 py-3 text-xs">{(stage.slaHours || 0) > 0 ? <span className="flex items-center gap-1"><Timer className="h-3 w-3 text-muted-foreground" />{stage.slaHours}h</span> : <span className="text-muted-foreground">—</span>}</td>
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
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <Button variant="ghost" size="icon-sm" onClick={() => setEditingStage(stage)}><Pencil className="h-3.5 w-3.5" /></Button>
                        <Button variant="ghost" size="icon-sm" className="text-red-500 hover:text-red-600 hover:bg-red-50" onClick={() => handleDeleteStage(stage.id)}><Trash2 className="h-3.5 w-3.5" /></Button>
                      </div>
                    </td>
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
          {editingStage && (
            <StageEditor 
              stage={editingStage} 
              onSave={handleSaveStage} 
              onDelete={handleDeleteStage} 
              onClose={() => setEditingStage(null)} 
              allStages={stages} 
              lookups={lookups}
            />
          )}
        </SheetContent>
      </Sheet>

      {/* Add Stage Drawer */}
      <Sheet open={showAddStage} onOpenChange={setShowAddStage}>
        <SheetContent side="right" className="w-[450px] sm:max-w-[450px] p-0 flex flex-col">
          <StageEditor
            isNew
            stage={{
              id: 0, name: '', color: '#6b7280', order: stages.length + 1,
              slaHours: 48, autoRejectDays: 14,
              requireQuiz: false, requireInterview: false, requireApproval: false,
              autoEmail: false, candidateCount: 0, avgTimeInStage: 0,
            }}
            onSave={(s) => { handleSaveStage(s); toast.success(`"${s.name}" stage added at position ${s.order}`) }}
            onClose={() => setShowAddStage(false)}
            allStages={stages}
            lookups={lookups}
          />
        </SheetContent>
      </Sheet>

      {/* Pipeline Settings Drawer */}
      <Sheet open={showSettings} onOpenChange={setShowSettings}>
        <SheetContent side="right" className="w-[450px] sm:max-w-[450px] p-0 flex flex-col">
          <SheetHeader className="px-5 py-4 border-b shrink-0 space-y-0.5">
            <SheetTitle className="text-base font-semibold">Pipeline Settings</SheetTitle>
            <SheetDescription className="text-[10px] text-muted-foreground">
              Global pipeline configuration and rules
            </SheetDescription>
          </SheetHeader>
          <ScrollArea className="flex-1">
            <div className="px-5 py-4 space-y-5">
              {/* General */}
              <div className="space-y-3">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">General</p>
                <div className="space-y-1.5"><Label className="text-xs">Pipeline Name</Label>
                  <Input 
                    value={selectedPipeline?.name || ""} 
                    onChange={(e) => setSelectedPipeline(prev => prev ? {...prev, name: e.target.value} : null)}
                    className="h-8 text-xs" 
                    placeholder="e.g. Standard Hiring Pipeline"
                  />
                </div>
                <div className="space-y-1.5"><Label className="text-xs">Description</Label>
                  <Input 
                    value={selectedPipeline?.description || ""} 
                    onChange={(e) => setSelectedPipeline(prev => prev ? {...prev, description: e.target.value} : null)}
                    className="h-8 text-xs" 
                    placeholder="e.g. Default pipeline for all job openings"
                  />
                </div>
                <div className="flex items-center justify-between rounded-md border px-3 py-2.5">
                  <div><Label className="text-xs">Set as Default Pipeline</Label><p className="text-[9px] text-muted-foreground">New jobs will use this pipeline automatically</p></div>
                  <Switch 
                    checked={selectedPipeline?.isDefaultPipeline || false} 
                    onCheckedChange={(c) => setSelectedPipeline(prev => prev ? {...prev, isDefaultPipeline: c} : null)}
                  />
                </div>
              </div>

              <Separator />

              {/* SLA Defaults */}
              <div className="space-y-3">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">SLA Defaults</p>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label className="text-xs">Default SLA (hours)</Label>
                    <Input 
                      type="number" 
                      value={selectedPipeline?.defaultSlaHours ?? ""} 
                      onChange={(e) => setSelectedPipeline(prev => prev ? {...prev, defaultSlaHours: parseInt(e.target.value)} : null)}
                      className="h-8 text-xs" 
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs">Default Auto-reject (days)</Label>
                    <Input 
                      type="number" 
                      value={selectedPipeline?.autoRejectAfterDays ?? ""} 
                      onChange={(e) => setSelectedPipeline(prev => prev ? {...prev, autoRejectAfterDays: parseInt(e.target.value)} : null)}
                      className="h-8 text-xs" 
                    />
                  </div>
                </div>
                <div className="flex items-center justify-between rounded-md border px-3 py-2.5">
                  <div><Label className="text-xs">Enable SLA Alerts</Label><p className="text-[9px] text-muted-foreground">Notify when candidates exceed SLA time</p></div>
                  <Switch 
                    checked={selectedPipeline?.enableSlaAlerts || false} 
                    onCheckedChange={(c) => setSelectedPipeline(prev => prev ? {...prev, enableSlaAlerts: c} : null)}
                  />
                </div>
                <div className="flex items-center justify-between rounded-md border px-3 py-2.5">
                  <div><Label className="text-xs">Enable Auto-reject</Label><p className="text-[9px] text-muted-foreground">Automatically reject stale candidates</p></div>
                  <Switch 
                    checked={selectedPipeline?.enableAutoReject || false} 
                    onCheckedChange={(c) => setSelectedPipeline(prev => prev ? {...prev, enableAutoReject: c} : null)}
                  />
                </div>
              </div>

              <Separator />

              {/* Notifications */}
              <div className="space-y-3">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Notifications</p>
                <div className="flex items-center justify-between rounded-md border px-3 py-2.5">
                  <div><Label className="text-xs">Email on Stage Change</Label><p className="text-[9px] text-muted-foreground">Send email to candidate when stage changes</p></div>
                  <Switch 
                    checked={selectedPipeline?.emailOnStageChange || false} 
                    onCheckedChange={(c) => setSelectedPipeline(prev => prev ? {...prev, emailOnStageChange: c} : null)}
                  />
                </div>
                <div className="flex items-center justify-between rounded-md border px-3 py-2.5">
                  <div><Label className="text-xs">Notify Hiring Manager</Label><p className="text-[9px] text-muted-foreground">Alert manager on each stage transition</p></div>
                  <Switch 
                    checked={selectedPipeline?.notifyHiringManager || false} 
                    onCheckedChange={(c) => setSelectedPipeline(prev => prev ? {...prev, notifyHiringManager: c} : null)}
                  />
                </div>
                <div className="flex items-center justify-between rounded-md border px-3 py-2.5">
                  <div><Label className="text-xs">Daily Pipeline Digest</Label><p className="text-[9px] text-muted-foreground">Send daily summary of pipeline activity</p></div>
                  <Switch 
                    checked={selectedPipeline?.dailyPipelineDigest || false} 
                    onCheckedChange={(c) => setSelectedPipeline(prev => prev ? {...prev, dailyPipelineDigest: c} : null)}
                  />
                </div>
              </div>

              <Separator />

              {/* Scoring & Evaluation */}
              <div className="space-y-3">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Scoring & Evaluation</p>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label className="text-xs">Min Score to Advance (%)</Label>
                    <Input 
                      type="number" 
                      value={selectedPipeline?.minScoreToAdvance ?? ""} 
                      onChange={(e) => setSelectedPipeline(prev => prev ? {...prev, minScoreToAdvance: parseInt(e.target.value)} : null)}
                      className="h-8 text-xs" 
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs">Auto-reject Below (%)</Label>
                    <Input 
                      type="number" 
                      value={selectedPipeline?.autoRejectBelowScore ?? ""} 
                      onChange={(e) => setSelectedPipeline(prev => prev ? {...prev, autoRejectBelowScore: parseInt(e.target.value)} : null)}
                      className="h-8 text-xs" 
                    />
                  </div>
                </div>
                <div className="flex items-center justify-between rounded-md border px-3 py-2.5">
                  <div><Label className="text-xs">Weighted Scoring</Label><p className="text-[9px] text-muted-foreground">Different stages contribute different weights</p></div>
                  <Switch 
                    checked={selectedPipeline?.weightedScoring || false} 
                    onCheckedChange={(c) => setSelectedPipeline(prev => prev ? {...prev, weightedScoring: c} : null)}
                  />
                </div>
                <div className="flex items-center justify-between rounded-md border px-3 py-2.5">
                  <div><Label className="text-xs">Require Feedback per Stage</Label><p className="text-[9px] text-muted-foreground">Force evaluator to submit notes before advancing</p></div>
                  <Switch 
                    checked={selectedPipeline?.requireFeedbackPerStage || false} 
                    onCheckedChange={(c) => setSelectedPipeline(prev => prev ? {...prev, requireFeedbackPerStage: c} : null)}
                  />
                </div>
              </div>

              <Separator />

              {/* Stage Order */}
              <div className="space-y-3">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Stage Order ({stages.length} Stages)</p>
                <div className="space-y-2">
                  {stages.map((s, idx) => (
                    <div key={s.id} className="flex items-center gap-3 p-2 border rounded-md bg-background/50">
                      <div className="flex flex-col gap-0.5">
                        <Button variant="ghost" size="icon-sm" className="h-4 w-4"><ChevronUp className="h-3 w-3" /></Button>
                        <Button variant="ghost" size="icon-sm" className="h-4 w-4"><ChevronDown className="h-3 w-3" /></Button>
                      </div>
                      <div className="flex-1 flex items-center gap-2">
                        <div className="flex items-center justify-center h-5 w-5 rounded border text-[10px] font-medium">{idx + 1}</div>
                        <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: s.color }} />
                        <span className="text-xs font-medium">{s.name}</span>
                      </div>
                      <Badge variant="secondary" className="text-[9px] font-normal px-2 py-0 h-5 text-muted-foreground bg-muted/30">{s.candidateCount || 0} candidates</Badge>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-between items-center pt-6">
                <Button 
                  variant="destructive" 
                  size="sm" 
                  onClick={() => selectedPipeline && handleDeletePipeline(selectedPipeline.pipelineId)}
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete Pipeline
                </Button>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => setShowSettings(false)}>Cancel</Button>
                  <Button size="sm" className="bg-blue-600 hover:bg-blue-700" onClick={() => handleSavePipelineSettings({})}>
                    <CheckCircle2 className="mr-2 h-4 w-4" />
                    Save Settings
                  </Button>
                </div>
              </div>
            </div>
          </ScrollArea>
        </SheetContent>
      </Sheet>
    </div>
  )
}
