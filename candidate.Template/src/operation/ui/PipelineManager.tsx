import { useState, useEffect, useRef } from 'react'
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
  ChevronLeft, ChevronRight, Star,
} from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
// API Integration
import pipelineManagerService from '../api/pipelineManagerService'
import { PipelineDetailDto, PipelineStageDto, PipelineRequest } from '../api/pipelineManagerTypes'

/* ══════════════════════════════════════════════════════════════════════════
   1. METRICS HEADER (Sticky Top Analytics Section)
   ══════════════════════════════════════════════════════════════════════════ */
export function MetricsHeader({ stages, pipeline }: { stages: PipelineStageDto[], pipeline: PipelineDetailDto | null }) {
  const totalCandidates = pipeline?.totalInPipeline ?? stages.reduce((s, st) => s + (st.candidateCount || 0), 0)
  const conversionRate = pipeline?.conversionRate ?? (stages.length > 1 && (stages[0].candidateCount || 0) > 0 
    ? Math.round(((stages[stages.length - 1].candidateCount || 0) / (stages[0].candidateCount || 1)) * 100) 
    : 0)
  const avgTime = pipeline?.avgTimePerStage ?? 0
  const bottleneck = pipeline?.bottleneckStageName ?? ([...stages].sort((a, b) => (b.avgTimeInStage || 0) - (a.avgTimeInStage || 0))[0]?.name || '—')

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <Card className="border border-border/80 bg-card/60 backdrop-blur-sm shadow-sm hover:shadow transition-all duration-200">
        <CardContent className="p-4 flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-blue-500/10 dark:bg-blue-500/20 flex items-center justify-center shrink-0">
            <Users className="h-5 w-5 text-blue-500 dark:text-blue-400" />
          </div>
          <div className="min-w-0">
            <p className="text-xl font-bold text-foreground leading-none tracking-tight">{totalCandidates}</p>
            <p className="text-[10px] text-muted-foreground mt-1 font-medium">Total Candidates</p>
          </div>
        </CardContent>
      </Card>

      <Card className="border border-border/80 bg-card/60 backdrop-blur-sm shadow-sm hover:shadow transition-all duration-200">
        <CardContent className="p-4 flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-green-500/10 dark:bg-green-500/20 flex items-center justify-center shrink-0">
            <TrendingUp className="h-5 w-5 text-green-500 dark:text-green-400" />
          </div>
          <div className="min-w-0">
            <p className="text-xl font-bold text-foreground leading-none tracking-tight">{conversionRate}%</p>
            <p className="text-[10px] text-muted-foreground mt-1 font-medium">Conversion Rate</p>
          </div>
        </CardContent>
      </Card>

      <Card className="border border-border/80 bg-card/60 backdrop-blur-sm shadow-sm hover:shadow transition-all duration-200">
        <CardContent className="p-4 flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-amber-500/10 dark:bg-amber-500/20 flex items-center justify-center shrink-0">
            <Timer className="h-5 w-5 text-amber-500 dark:text-amber-400" />
          </div>
          <div className="min-w-0">
            <p className="text-xl font-bold text-foreground leading-none tracking-tight">{avgTime.toFixed(1)}d</p>
            <p className="text-[10px] text-muted-foreground mt-1 font-medium">Avg. Time per Stage</p>
          </div>
        </CardContent>
      </Card>

      <Card className="border border-border/80 bg-card/60 backdrop-blur-sm shadow-sm hover:shadow transition-all duration-200">
        <CardContent className="p-4 flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-red-500/10 dark:bg-red-500/20 flex items-center justify-center shrink-0">
            <AlertTriangle className="h-5 w-5 text-red-500 dark:text-red-400" />
          </div>
          <div className="min-w-0">
            <p className="text-xl font-bold text-foreground leading-none tracking-tight truncate max-w-[120px]">
              {bottleneck}
            </p>
            <p className="text-[10px] text-muted-foreground mt-1 font-medium">Bottleneck Stage</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

/* ══════════════════════════════════════════════════════════════════════════
   2. BOARD TOOLBAR
   ══════════════════════════════════════════════════════════════════════════ */
export function BoardToolbar({
  viewTab,
  onViewTabChange,
  onSettingsClick,
  onAddStageClick,
  onScrollClick
}: {
  viewTab: string
  onViewTabChange: (v: string) => void
  onSettingsClick: () => void
  onAddStageClick: () => void
  onScrollClick?: (direction: 'left' | 'right') => void
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-muted/20 dark:bg-muted/5 p-3 rounded-xl border border-border/60 backdrop-blur-sm shrink-0">
      <div className="flex items-center gap-2">
        <Tabs value={viewTab} onValueChange={onViewTabChange} className="w-auto">
          <TabsList className="grid grid-cols-3 w-[260px] h-8 p-1">
            <TabsTrigger value="kanban" className="text-[11px] h-6">Board</TabsTrigger>
            <TabsTrigger value="funnel" className="text-[11px] h-6">Funnel</TabsTrigger>
            <TabsTrigger value="stages" className="text-[11px] h-6">Stages</TabsTrigger>
          </TabsList>
        </Tabs>

        {viewTab === 'kanban' && onScrollClick && (
          <div className="flex items-center gap-0.5 bg-muted dark:bg-slate-900/60 p-0.5 rounded-lg border border-border/40 shrink-0">
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-muted-foreground hover:text-foreground hover:bg-background"
              onClick={() => onScrollClick('left')}
              title="Scroll Left"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-muted-foreground hover:text-foreground hover:bg-background"
              onClick={() => onScrollClick('right')}
              title="Scroll Right"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2">
        <div className="hidden md:flex items-center gap-3 text-[10px] text-muted-foreground mr-2">
          <span className="flex items-center gap-1"><Brain className="h-3 w-3 text-purple-500" />Quiz</span>
          <span className="flex items-center gap-1"><Video className="h-3 w-3 text-blue-500" />Interview</span>
          <span className="flex items-center gap-1"><AlertTriangle className="h-3 w-3 text-amber-500" />SLA Delay</span>
        </div>
        
        <Button 
          variant="outline" 
          size="sm" 
          onClick={onSettingsClick} 
          className="h-8 text-xs font-semibold px-3 bg-background border-border/80 hover:bg-accent/40"
        >
          <Settings2 className="mr-1.5 h-3.5 w-3.5 text-muted-foreground" />
          Settings
        </Button>
        <Button 
          size="sm" 
          onClick={onAddStageClick} 
          className="h-8 text-xs font-semibold px-3 bg-primary text-primary-foreground hover:bg-primary/90"
        >
          <Plus className="mr-1.5 h-3.5 w-3.5" />
          Add Stage
        </Button>
      </div>
    </div>
  )
}

/* Stars */
function Stars({ count, max = 5 }: { count: number; max?: number }) {
  return (
    <div className="flex gap-0.5" title={`Rating: ${count}/${max}`}>
      {Array.from({ length: max }, (_, i) => (
        <Star 
          key={i} 
          className={cn(
            'h-2.5 w-2.5 transition-colors', 
            i < count ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/20'
          )} 
        />
      ))}
    </div>
  )
}

/* ══════════════════════════════════════════════════════════════════════════
   3. CANDIDATE CARD
   ══════════════════════════════════════════════════════════════════════════ */
export function CandidateCard({ 
  candidate, 
  stage,
  onClick 
}: { 
  candidate: any
  stage: PipelineStageDto
  onClick?: () => void 
}) {
  const daysInStage = Number(candidate.daysInStage) || 0
  const isOverdue = daysInStage * 24 > (stage.slaHours || 0) && (stage.slaHours || 0) > 0

  return (
    <Card 
      onClick={onClick}
      className={cn(
        "group relative bg-card hover:bg-accent/30 border border-border/70 hover:border-primary/30 shadow-sm hover:shadow transition-all duration-200 cursor-pointer rounded-lg p-3 select-none",
        isOverdue && "border-amber-200/80 bg-amber-50/20 dark:bg-amber-950/10 hover:bg-amber-50/30 dark:hover:bg-amber-950/20",
        candidate.flagged && "border-red-200/80 bg-red-50/20 dark:bg-red-950/10"
      )}
    >
      <div className="flex items-start gap-2.5">
        <Avatar className="h-8 w-8 rounded-full border border-border shadow-sm shrink-0">
          <AvatarFallback className="text-[10px] font-semibold bg-primary/10 text-primary">
            {candidate.initials}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <h4 className="text-xs font-semibold text-foreground truncate group-hover:text-primary transition-colors">
            {candidate.name}
          </h4>
          <p className="text-[10px] text-muted-foreground truncate mt-0.5">
            {candidate.appliedFor}
          </p>
        </div>
        {candidate.flagged && (
          <AlertTriangle className="h-3.5 w-3.5 text-red-500 shrink-0" />
        )}
      </div>

      <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-border/60">
        {daysInStage > 0 ? (
          <span className="text-[9px] text-muted-foreground flex items-center gap-1">
            <Clock className="h-3 w-3 text-muted-foreground/70" />
            {daysInStage}d
          </span>
        ) : (
          <span />
        )}
        <div className="flex items-center gap-2">
          {candidate.rating >= 0 && candidate.rating <= 5 && (
            <Stars count={candidate.rating} />
          )}
          {candidate.score > 5 && (
            <Badge 
              variant="secondary" 
              className={cn(
                "text-[9px] font-bold px-1.5 py-0 h-4.5 rounded",
                candidate.score >= 80 ? "bg-green-500/10 text-green-700 dark:text-green-400" :
                candidate.score >= 50 ? "bg-blue-500/10 text-blue-700 dark:text-blue-400" :
                "bg-amber-500/10 text-amber-700 dark:text-amber-400"
              )}
            >
              {candidate.score}%
            </Badge>
          )}
        </div>
      </div>
    </Card>
  )
}

/* ══════════════════════════════════════════════════════════════════════════
   4. PIPELINE COLUMN
   ══════════════════════════════════════════════════════════════════════════ */
export function PipelineColumn({ 
  stage, 
  candidates, 
  onEditStage,
  onCandidateClick 
}: { 
  stage: PipelineStageDto
  candidates: any[]
  onEditStage: (s: PipelineStageDto) => void
  onCandidateClick?: (c: any) => void
}) {
  const stageCandidates = candidates.filter((c) => Number(c.stageId) === Number(stage.id))
  const isSlaWarning = stageCandidates.some((c) => {
    const days = Number(c.daysInStage) || 0
    return days * 24 > (stage.slaHours || 0) && (stage.slaHours || 0) > 0
  })

  return (
    <div className="w-[300px] shrink-0 flex flex-col bg-muted/30 dark:bg-muted/10 rounded-xl border border-border/60 h-full max-h-full overflow-hidden">
      {/* Sticky Header Section */}
      <div className="sticky top-0 bg-background/95 backdrop-blur z-10 p-3 pb-2 border-b border-border/40 rounded-t-xl shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 min-w-0">
            <div className="h-3 w-3 rounded-full shrink-0" style={{ backgroundColor: stage.color || '#6b7280' }} />
            <span className="text-xs font-bold text-foreground truncate max-w-[150px]">{stage.name}</span>
            <Badge variant="secondary" className="text-[10px] font-semibold h-5 px-1.5 bg-muted-foreground/10 hover:bg-muted-foreground/10 shrink-0">
              {stageCandidates.length}
            </Badge>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            {isSlaWarning && <AlertTriangle className="h-3.5 w-3.5 text-amber-500 animate-pulse" />}
            {stage.requireQuiz && <Brain className="h-3.5 w-3.5 text-purple-500" />}
            {stage.requireInterview && <Video className="h-3.5 w-3.5 text-blue-500" />}
            <Button 
              variant="ghost" 
              size="icon" 
              className="h-6 w-6 text-muted-foreground hover:text-foreground hover:bg-muted-foreground/10" 
              onClick={() => onEditStage(stage)}
            >
              <Settings2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>

        {/* SLA Progress Bar */}
        {(stage.slaHours || 0) > 0 && (
          <div className="mt-2">
            <div className="flex items-center justify-between text-[9px] text-muted-foreground mb-1">
              <span className="flex items-center gap-0.5"><Timer className="h-2.5 w-2.5" /> SLA: {stage.slaHours}h</span>
              {isSlaWarning && <span className="text-amber-500 font-semibold animate-pulse">Overdue</span>}
            </div>
            <Progress value={isSlaWarning ? 100 : 40} className="h-1 bg-muted-foreground/10" />
          </div>
        )}

        {/* Automation Badges */}
        {(stage.autoEmail || stage.requireApproval) && (
          <div className="flex gap-1 flex-wrap mt-2">
            {stage.autoEmail && (
              <Badge variant="outline" className="text-[8px] h-4.5 px-1.5 font-normal bg-blue-500/5 text-blue-600 border-blue-500/20">
                <Mail className="h-2.5 w-2.5 mr-0.5 shrink-0" /> Email
              </Badge>
            )}
            {stage.requireApproval && (
              <Badge variant="outline" className="text-[8px] h-4.5 px-1.5 font-normal bg-green-500/5 text-green-600 border-green-500/20">
                <CheckCircle2 className="h-2.5 w-2.5 mr-0.5 shrink-0" /> Appr.
              </Badge>
            )}
          </div>
        )}
      </div>

      {/* Candidate Cards List - Scrollable */}
      <div className="flex-1 overflow-y-auto p-3 pt-2 space-y-2 custom-scrollbar">
        {stageCandidates.map((candidate) => (
          <CandidateCard 
            key={candidate.id} 
            candidate={candidate} 
            stage={stage}
            onClick={() => onCandidateClick?.(candidate)}
          />
        ))}
        {stageCandidates.length === 0 && (
          <div className="flex flex-col items-center justify-center py-8 px-4 rounded-lg border border-dashed border-muted-foreground/15 text-center bg-muted/10">
            <p className="text-[10px] text-muted-foreground font-medium">No candidates</p>
          </div>
        )}
      </div>
    </div>
  )
}

/* ══════════════════════════════════════════════════════════════════════════
   5. PIPELINE BOARD
   ══════════════════════════════════════════════════════════════════════════ */
export function PipelineBoard({ 
  stages, 
  candidates, 
  onEditStage,
  onCandidateClick,
  containerRef
}: { 
  stages: PipelineStageDto[]
  candidates: any[]
  onEditStage: (s: PipelineStageDto) => void
  onCandidateClick?: (c: any) => void
  containerRef?: React.RefObject<HTMLDivElement>
}) {
  return (
    <div ref={containerRef} className="w-full h-full overflow-x-auto overflow-y-hidden pb-2 custom-scrollbar scroll-smooth">
      <div className="flex flex-row flex-nowrap gap-4 pb-2 w-max min-w-full h-full">
        {stages.map((stage) => (
          <PipelineColumn 
            key={stage.id} 
            stage={stage} 
            candidates={candidates}
            onEditStage={onEditStage}
            onCandidateClick={onCandidateClick}
          />
        ))}
      </div>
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
            <div className="w-24 text-right"><span className="text-xs font-medium text-foreground">{stage.name}</span></div>
            <div className="flex-1">
              <div className="rounded-md h-10 flex items-center px-3 transition-all shadow-sm" style={{ width: `${width}%`, backgroundColor: stage.color, minWidth: '80px' }}>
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
    <div className="flex flex-col h-full bg-background text-foreground">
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
              <div className="space-y-1.5"><Label className="text-xs">Color</Label><Input type="color" value={form.color} onChange={(e) => u({ color: e.target.value })} className="h-8 w-full p-1 cursor-pointer bg-background" /></div>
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
      <div className="border-t px-5 py-3 flex gap-2 shrink-0 bg-background/95">
        {!isNew && onDelete && <Button variant="destructive" size="sm" onClick={() => onDelete(form.id)}><Trash2 className="mr-2 h-3.5 w-3.5" />Delete</Button>}
        <div className="flex-1" />
        <Button variant="outline" size="sm" onClick={onClose}>Cancel</Button>
        <Button size="sm" onClick={() => { if (!form.name.trim()) { toast.error('Stage name required'); return } onSave(form) }}>
          <CheckCircle2 className="mr-2 h-3.5 w-3.5" />{isNew ? 'Add Stage' : 'Save Stage'}
        </Button>
      </div>
    </div>
  )
}

/* ══════════════════════════════════════════════════════════════════════════
   MAIN PIPELINE PAGE COMPONENT
   ══════════════════════════════════════════════════════════════════════════ */
export function PipelinePage() {
  const [pipelines, setPipelines] = useState<any[]>([])
  const [selectedPipeline, setSelectedPipeline] = useState<PipelineDetailDto | null>(null)
  const [stages, setStages] = useState<PipelineStageDto[]>([])
  const [candidates, setCandidates] = useState<any[]>([])
  const [editingStage, setEditingStage] = useState<PipelineStageDto | null>(null)
  const [viewTab, setViewTab] = useState('kanban')
  const [showSettings, setShowSettings] = useState(false)
  const [showAddStage, setShowAddStage] = useState(false)
  const [loading, setLoading] = useState(true)
  const [lookups, setLookups] = useState<any>(null)

  const boardRef = useRef<HTMLDivElement>(null)

  const handleScroll = (direction: 'left' | 'right') => {
    if (boardRef.current) {
      const scrollAmount = 320 // Column width (300px) + Gap (16px) + Padding
      boardRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      })
    }
  }

  useEffect(() => {
    fetchPipelines()
    fetchLookups()
  }, [])

  const fetchLookups = async () => {
    try {
      const res = await pipelineManagerService.getLookups()
      
      let fetchedQuizzes: any[] = []
      try {
        const qRes = await fetch(`${import.meta.env.VITE_RECRUITMENT_API_URL}/api/Assessment`)
        const qData = await qRes.json()
        if (qData.success && qData.data) {
          fetchedQuizzes = qData.data.map((q: any) => ({ id: q.assessmentId, name: q.title }))
        }
      } catch (err) {
        console.error("Failed to fetch assessments", err)
      }

      if (res.success) {
        setLookups({ ...res.data, quizzes: fetchedQuizzes.length > 0 ? fetchedQuizzes : (res.data?.quizzes || []) })
      } else {
        setLookups({ quizzes: fetchedQuizzes })
      }
    } catch (e) {
      console.error("Failed to fetch lookups", e)
    }
  }

  const handlePipelineChange = async (pipe: any) => {
    setSelectedPipeline(pipe)
    localStorage.setItem('lastPipelineId', String(pipe.pipelineId))
    
    // Map stages of this pipeline only
    const rawStages = pipe.stages || []
    const mappedStages = rawStages.map((s: any) => {
      const sid = s.stageId || s.id || s.Id
      return {
        id: sid,
        name: s.stageName || s.name || s.Name,
        color: s.colorCode || s.color || s.Color || '#6b7280',
        order: s.displayOrder || s.order || 0,
        slaHours: s.slaHours || s.SlaHours || 0,
        autoRejectDays: s.autoRejectDays || s.AutoRejectDays || 0,
        requireQuiz: s.requireQuiz || s.requireQuizAssessment || false,
        quizId: s.quizId || null,
        requireInterview: s.requireInterview || false,
        interviewType: s.interviewType || null,
        requireApproval: s.requireApproval || false,
        approver: s.approver || null,
        autoEmail: s.autoEmail || s.autoSendEmail || false,
        emailTemplate: s.emailTemplate || null,
        candidateCount: s.candidateCount || 0,
        avgTimeInStage: s.avgTimeInStage || 0
      }
    }).sort((a: any, b: any) => a.order - b.order)
    setStages(mappedStages)

    // Map candidates of this pipeline only
    const rawCandidates: any[] = []
    if (pipe.candidates) {
      rawCandidates.push(...pipe.candidates)
    }
    if (pipe.stages) {
      pipe.stages.forEach((s: any) => {
        if (s.candidates) {
          const mapped = s.candidates.map((c: any) => ({
            ...c,
            id: c.id || c.candidateId || c.CandidateId,
            name: c.name || `${c.firstName || ''} ${c.lastName || ''}`.trim() || 'Unknown',
            initials: c.initials || `${c.firstName?.[0] || ''}${c.lastName?.[0] || ''}`.toUpperCase() || '?',
            score: c.score || c.rating || 0,
            stageId: s.stageId || s.id,
            appliedFor: c.appliedFor || pipe.pipelineName || 'Position',
            daysInStage: c.daysInStage || 0
          }))
          rawCandidates.push(...mapped)
        }
      })
    }

    const candidateMap = new Map()
    rawCandidates.forEach((c: any) => {
      const cid = c.id || c.CandidateId || c.candidateId
      if (cid && !candidateMap.has(cid)) {
        candidateMap.set(cid, c)
      }
    })
    setCandidates(Array.from(candidateMap.values()))

    // Fetch real dashboard metrics from backend
    try {
      const dashRes = await pipelineManagerService.getDashboardSummary(pipe.pipelineId)
      if (dashRes.success && dashRes.data && dashRes.data.analytics) {
        const metrics = dashRes.data.analytics
        const updatedPipe = {
          ...pipe,
          totalInPipeline: Number(metrics.totalCandidates || 0),
          conversionRate: Number(String(metrics.conversionRate || '0').replace('%', '')),
          avgTimePerStage: Number(String(metrics.avgTime || '0').replace('d', '')),
          bottleneckStageName: metrics.bottleneck || ''
        }
        setSelectedPipeline(updatedPipe)
      }
    } catch (dashErr) {
      console.error("Failed to fetch dashboard metrics", dashErr)
    }
  }

  const fetchPipelines = async () => {
    setLoading(true)
    try {
      const res = await pipelineManagerService.getAll(`?t=${new Date().getTime()}`)
      if (res.success && res.data) {
        setPipelines(res.data)
        if (res.data.length > 0) {
          const savedId = localStorage.getItem('lastPipelineId')
          const initialPipe = res.data.find((p: any) => String(p.pipelineId) === savedId) || res.data[0]
          await handlePipelineChange(initialPipe)
        }
      }
    } catch (error) {
      toast.error('Failed to fetch pipelines')
    } finally {
      setLoading(false)
    }
  }

  const mapPipelineToRequest = (pipeline: PipelineDetailDto, stageList: PipelineStageDto[]): any => {
    return {
      pipelineId: Number(pipeline.pipelineId || (pipeline as any).id || 0),
      name: pipeline.name || (pipeline as any).pipelineName || "",
      description: pipeline.description || "",
      isDefaultPipeline: !!(pipeline.isDefaultPipeline || (pipeline as any).isDefault),
      isActive: pipeline.isActive ?? true,
      defaultSlaHours: Number(pipeline.defaultSlaHours || 0),
      autoRejectAfterDays: Number(pipeline.autoRejectAfterDays || 0),
      enableSlaAlerts: !!pipeline.enableSlaAlerts,
      enableAutoReject: !!pipeline.enableAutoReject,
      emailOnStageChange: !!pipeline.emailOnStageChange,
      notifyHiringManager: !!pipeline.notifyHiringManager,
      dailyPipelineDigest: !!pipeline.dailyPipelineDigest,
      minScoreToAdvance: Number(pipeline.minScoreToAdvance || 0),
      autoRejectBelowScore: Number(pipeline.autoRejectBelowScore || 0),
      weightedScoring: !!pipeline.weightedScoring,
      requireFeedbackPerStage: !!pipeline.requireFeedbackPerStage,
      stages: stageList.map(s => ({
        pipelineId: pipeline.pipelineId,
        stageId: Number(s.id || (s as any).stageId || 0),
        name: s.name,
        colorCode: s.color || (s as any).colorCode || "#6b7280",
        displayOrder: Number(s.order || (s as any).displayOrder || 0),
        slaHours: Number(s.slaHours || 0),
        autoRejectDays: Number(s.autoRejectDays || 0),
        requireQuiz: !!s.requireQuiz,
        quizId: s.quizId ? String(s.quizId) : null,
        requireInterview: !!s.requireInterview,
        interviewType: s.interviewType || null,
        requireApproval: !!s.requireApproval,
        approver: s.approver || null,
        autoEmail: !!s.autoEmail,
        emailTemplate: s.emailTemplate || null
      }))
    }
  }

  const handleSavePipelineSettings = async (updated: Partial<PipelineDetailDto>) => {
    if (!selectedPipeline) return
    try {
      const mergedPipeline = {
        ...selectedPipeline,
        ...updated
      }
      const request = mapPipelineToRequest(mergedPipeline, stages)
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
      const request = mapPipelineToRequest(selectedPipeline, newStages)
      const res = await pipelineManagerService.save(request)
      if (res.success) {
        toast.success(updated.id ? 'Stage updated' : 'Stage added')
        window.location.reload()
      } else {
        toast.error(res.message || 'Error saving stage')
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
      const request = mapPipelineToRequest(selectedPipeline, newStages)
      const res = await pipelineManagerService.save(request)
      if (res.success) {
        toast.success('Stage removed')
        window.location.reload()
      } else {
        toast.error(res.message || 'Error deleting stage')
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
    <div className="flex flex-col w-0 min-w-full overflow-hidden h-[calc(100vh-130px)] min-h-[550px] space-y-4 text-foreground bg-background p-1">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 shrink-0">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Pipeline Manager</h1>
          <p className="text-xs text-muted-foreground">Advanced hiring pipeline with automation, SLAs, and analytics</p>
        </div>
        {/* Pipeline Selector */}
        {pipelines.length > 0 && (
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <span className="text-xs font-medium text-muted-foreground">Active Pipeline:</span>
            <Select 
              value={String(selectedPipeline?.pipelineId || '')} 
              onValueChange={(val) => {
                const targetPipe = pipelines.find(p => String(p.pipelineId) === val)
                if (targetPipe) {
                  handlePipelineChange(targetPipe)
                }
              }}
            >
              <SelectTrigger className="w-[200px] h-8 text-xs bg-background">
                <SelectValue placeholder="Select Pipeline" />
              </SelectTrigger>
              <SelectContent>
                {pipelines.map((p) => (
                  <SelectItem key={p.pipelineId} value={String(p.pipelineId)}>
                    {p.pipelineName || p.name} {p.isDefault ? '(Default)' : ''}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
      </div>

      {/* Metrics Section */}
      <MetricsHeader stages={stages} pipeline={selectedPipeline} />

      {/* Toolbar Section */}
      <BoardToolbar 
        viewTab={viewTab} 
        onViewTabChange={setViewTab}
        onSettingsClick={() => setShowSettings(true)}
        onAddStageClick={() => setShowAddStage(true)}
        onScrollClick={handleScroll}
      />

      {/* Main Board Viewport */}
      <div className="flex-1 min-h-0 w-0 min-w-full overflow-hidden bg-muted/10 border border-border/40 rounded-xl p-3 flex flex-col">
        {/* Kanban Board View */}
        {viewTab === 'kanban' && (
          <PipelineBoard 
            stages={stages} 
            candidates={candidates}
            onEditStage={setEditingStage}
            containerRef={boardRef}
          />
        )}

        {/* Funnel View */}
        {viewTab === 'funnel' && (
          <div className="h-full overflow-y-auto pr-1 custom-scrollbar">
            <Card className="border border-border/80 bg-card/60 backdrop-blur-sm p-6">
              <h3 className="text-sm font-semibold mb-6">Conversion Funnel</h3>
              <FunnelView stages={stages} />
            </Card>
          </div>
        )}

        {/* Stage Config Table */}
        {viewTab === 'stages' && (
          <div className="h-full overflow-y-auto pr-1 custom-scrollbar">
            <Card className="border border-border/80 bg-card/60 backdrop-blur-sm p-0 overflow-hidden">
              <div className="overflow-x-auto custom-scrollbar">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-border/60 bg-muted/40 text-xs font-semibold text-muted-foreground">
                      <th className="px-4 py-3">Stage</th>
                      <th className="px-4 py-3">Candidates</th>
                      <th className="px-4 py-3">Avg. Time</th>
                      <th className="px-4 py-3">SLA</th>
                      <th className="px-4 py-3">Requirements</th>
                      <th className="px-4 py-3">Automation</th>
                      <th className="px-4 py-3 w-[80px]"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {stages.map((stage) => (
                      <tr key={stage.id} className="border-b border-border/40 last:border-0 hover:bg-muted/30 text-xs transition-colors">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <div className="h-3 w-3 rounded-full shrink-0" style={{ backgroundColor: stage.color }} />
                            <span className="font-semibold">{stage.name}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant="outline" className="text-[10px] font-medium bg-background px-1.5 py-0.5">
                            {stage.candidateCount}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">
                          {stage.avgTimeInStage !== undefined && stage.avgTimeInStage !== null ? `${Number(stage.avgTimeInStage).toFixed(1)}d` : '—'}
                        </td>
                        <td className="px-4 py-3">
                          {(stage.slaHours || 0) > 0 ? (
                            <span className="flex items-center gap-1 font-medium">
                              <Timer className="h-3.5 w-3.5 text-muted-foreground" />
                              {stage.slaHours}h
                            </span>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex gap-1 flex-wrap">
                            {stage.requireQuiz && (
                              <Badge variant="secondary" className="text-[9px] font-normal h-5 px-1.5 bg-purple-500/5 text-purple-600 dark:text-purple-400 border border-purple-500/10">
                                <Brain className="h-2.5 w-2.5 mr-0.5" /> Quiz
                              </Badge>
                            )}
                            {stage.requireInterview && (
                              <Badge variant="secondary" className="text-[9px] font-normal h-5 px-1.5 bg-blue-500/5 text-blue-600 dark:text-blue-400 border border-blue-500/10">
                                <Video className="h-2.5 w-2.5 mr-0.5" /> {stage.interviewType || 'Interview'}
                              </Badge>
                            )}
                            {stage.requireApproval && (
                              <Badge variant="secondary" className="text-[9px] font-normal h-5 px-1.5 bg-green-500/5 text-green-600 dark:text-green-400 border border-green-500/10">
                                <CheckCircle2 className="h-2.5 w-2.5 mr-0.5" /> {stage.approver || 'Approval'}
                              </Badge>
                            )}
                            {!stage.requireQuiz && !stage.requireInterview && !stage.requireApproval && (
                              <span className="text-muted-foreground">—</span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex gap-1 flex-wrap">
                            {stage.autoEmail && (
                              <Badge variant="secondary" className="text-[9px] font-normal h-5 px-1.5 bg-blue-500/5 text-blue-600 dark:text-blue-400 border border-blue-500/10">
                                <Mail className="h-2.5 w-2.5 mr-0.5" /> Email
                              </Badge>
                            )}
                            {!stage.autoEmail && (
                              <span className="text-muted-foreground">—</span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-1">
                            <Button variant="ghost" size="icon" className="h-7 w-7 hover:bg-muted-foreground/10 text-muted-foreground hover:text-foreground" onClick={() => setEditingStage(stage)}>
                              <Pencil className="h-3.5 w-3.5" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-7 w-7 text-red-500 hover:text-red-600 hover:bg-red-500/10" onClick={() => handleDeleteStage(stage.id)}>
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        )}
      </div>

      {/* Stage Editor Drawer */}
      <Sheet open={!!editingStage} onOpenChange={(o) => { if (!o) setEditingStage(null) }}>
        <SheetContent side="right" className="w-[450px] sm:max-w-[450px] p-0 flex flex-col border-l border-border/80">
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
        <SheetContent side="right" className="w-[450px] sm:max-w-[450px] p-0 flex flex-col border-l border-border/80">
          <StageEditor
            isNew
            stage={{
              id: 0, name: '', color: '#3b82f6', order: stages.length + 1,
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
        <SheetContent side="right" className="w-[450px] sm:max-w-[450px] p-0 flex flex-col border-l border-border/80 bg-background text-foreground">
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
                    className="h-8 text-xs bg-background" 
                    placeholder="e.g. Standard Hiring Pipeline"
                  />
                </div>
                <div className="space-y-1.5"><Label className="text-xs">Description</Label>
                  <Input 
                    value={selectedPipeline?.description || ""} 
                    onChange={(e) => setSelectedPipeline(prev => prev ? {...prev, description: e.target.value} : null)}
                    className="h-8 text-xs bg-background" 
                    placeholder="e.g. Default pipeline for all job openings"
                  />
                </div>
                <div className="flex items-center justify-between rounded-md border px-3 py-2.5 bg-muted/10 border-border/60">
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
                      className="h-8 text-xs bg-background" 
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs">Default Auto-reject (days)</Label>
                    <Input 
                      type="number" 
                      value={selectedPipeline?.autoRejectAfterDays ?? ""} 
                      onChange={(e) => setSelectedPipeline(prev => prev ? {...prev, autoRejectAfterDays: parseInt(e.target.value)} : null)}
                      className="h-8 text-xs bg-background" 
                    />
                  </div>
                </div>
                <div className="flex items-center justify-between rounded-md border px-3 py-2.5 bg-muted/10 border-border/60">
                  <div><Label className="text-xs">Enable SLA Alerts</Label><p className="text-[9px] text-muted-foreground">Notify when candidates exceed SLA time</p></div>
                  <Switch 
                    checked={selectedPipeline?.enableSlaAlerts || false} 
                    onCheckedChange={(c) => setSelectedPipeline(prev => prev ? {...prev, enableSlaAlerts: c} : null)}
                  />
                </div>
                <div className="flex items-center justify-between rounded-md border px-3 py-2.5 bg-muted/10 border-border/60">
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
                <div className="flex items-center justify-between rounded-md border px-3 py-2.5 bg-muted/10 border-border/60">
                  <div><Label className="text-xs">Email on Stage Change</Label><p className="text-[9px] text-muted-foreground">Send email to candidate when stage changes</p></div>
                  <Switch 
                    checked={selectedPipeline?.emailOnStageChange || false} 
                    onCheckedChange={(c) => setSelectedPipeline(prev => prev ? {...prev, emailOnStageChange: c} : null)}
                  />
                </div>
                <div className="flex items-center justify-between rounded-md border px-3 py-2.5 bg-muted/10 border-border/60">
                  <div><Label className="text-xs">Notify Hiring Manager</Label><p className="text-[9px] text-muted-foreground">Alert manager on each stage transition</p></div>
                  <Switch 
                    checked={selectedPipeline?.notifyHiringManager || false} 
                    onCheckedChange={(c) => setSelectedPipeline(prev => prev ? {...prev, notifyHiringManager: c} : null)}
                  />
                </div>
                <div className="flex items-center justify-between rounded-md border px-3 py-2.5 bg-muted/10 border-border/60">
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
                      className="h-8 text-xs bg-background" 
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs">Auto-reject Below (%)</Label>
                    <Input 
                      type="number" 
                      value={selectedPipeline?.autoRejectBelowScore ?? ""} 
                      onChange={(e) => setSelectedPipeline(prev => prev ? {...prev, autoRejectBelowScore: parseInt(e.target.value)} : null)}
                      className="h-8 text-xs bg-background" 
                    />
                  </div>
                </div>
                <div className="flex items-center justify-between rounded-md border px-3 py-2.5 bg-muted/10 border-border/60">
                  <div><Label className="text-xs">Weighted Scoring</Label><p className="text-[9px] text-muted-foreground">Different stages contribute different weights</p></div>
                  <Switch 
                    checked={selectedPipeline?.weightedScoring || false} 
                    onCheckedChange={(c) => setSelectedPipeline(prev => prev ? {...prev, weightedScoring: c} : null)}
                  />
                </div>
                <div className="flex items-center justify-between rounded-md border px-3 py-2.5 bg-muted/10 border-border/60">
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
                        <Button variant="ghost" size="icon" className="h-4 w-4"><ChevronUp className="h-3 w-3" /></Button>
                        <Button variant="ghost" size="icon" className="h-4 w-4"><ChevronDown className="h-3 w-3" /></Button>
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
                  <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-white" onClick={() => handleSavePipelineSettings({})}>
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

// Alias for router compatibility
export { PipelinePage as PipelineManagerPage }
export default PipelinePage
