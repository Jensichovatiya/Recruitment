import { useState, useMemo, useEffect } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Sheet, SheetContent } from '@/components/ui/sheet'
import {
  Plus, Settings2, Timer, Users,
  CheckCircle2, Video, Brain, Clock, TrendingUp, AlertTriangle, Star
} from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import pipelineManagerService from '@/operation/api/pipelineManagerService'
import candidateService from '@/Recruitment.API/master/candidateService'
import { Loader2 } from 'lucide-react'

/* ══════════════════════════════════════════════════════════════════════════
   TYPES & CONSTANTS
   ══════════════════════════════════════════════════════════════════════════ */

interface PipelineStage {
  id: string
  stageId: number
  name: string
  color: string
  order: number
  candidateCount: number
  candidates?: StageCandidate[]
}

interface StageCandidate {
  id: string
  name: string
  initials: string
  appliedFor: string
  pipelineName: string
  stageName: string
  rating: number
  daysInStage: string
  isOverdue?: boolean
}

interface RecentMovement {
  id: number
  candidateId: number
  candidateName: string
  stageName: string
  notes: string
  processedBy: string
  timestamp: string
  jobTitle: string
}

const GLOBAL_STAGES = [
  { id: '1', stageId: 1, name: 'Applied', color: '#3b82f6' },
  { id: '2', stageId: 2, name: 'Screening', color: '#f59e0b' },
  { id: '3', stageId: 3, name: 'Phone Interview', color: '#6da815' },
  { id: '4', stageId: 4, name: 'Technical Round', color: '#00bcd4' },
  { id: '5', stageId: 5, name: 'HR Round', color: '#e91e63' },
  { id: '16', stageId: 16, name: 'Final Interview', color: '#8b5cf6' },
  { id: '17', stageId: 17, name: 'Offer', color: '#f97316' },
  { id: '9', stageId: 9, name: 'Hired', color: '#10b981' }
]

/* Stars component */
function Stars({ count, max = 5 }: { count: number; max?: number }) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: max }, (_, i) => (
        <Star
          key={i}
          className={cn(
            'h-2.5 w-2.5',
            i < count ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/20'
          )}
        />
      ))}
    </div>
  )
}

export default function PipelineManagerPage() {
  const [pipelinesList, setPipelinesList] = useState<any[]>([])
  const [selectedPipelineId, setSelectedPipelineId] = useState<string>('all')
  const [recentMovements, setRecentMovements] = useState<RecentMovement[]>([])
  const [loading, setLoading] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [isDraggingOverStage, setIsDraggingOverStage] = useState<string | null>(null)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setLoading(true)
    try {
      // 1. Fetch pipelines with stages & candidates
      const res = await pipelineManagerService.getAll()
      if (res.success && res.data) {
        setPipelinesList(res.data)
      } else {
        toast.error('Failed to load pipelines data')
      }

      // 2. Fetch recent candidate movements
      const moveRes = await pipelineManagerService.getRecentMovements()
      if (moveRes.success && moveRes.data) {
        setRecentMovements(moveRes.data)
      }
    } catch (e) {
      console.error(e)
      toast.error('An error occurred while loading data')
    } finally {
      setLoading(false)
    }
  }

  // ══════════════════════════════════════════════════════════════════════════
  // DYNAMIC GLOBAL / PIPELINE SPECIFIC CALCULATIONS
  // ══════════════════════════════════════════════════════════════════════════

  const { stages, analytics } = useMemo(() => {
    if (pipelinesList.length === 0) return { stages: [], analytics: {} }

    let activeStages: PipelineStage[] = []
    let totalCandidates = 0
    let hiredCount = 0

    if (selectedPipelineId === 'all') {
      // Global View - Build stages based on GLOBAL_STAGES
      activeStages = GLOBAL_STAGES.map((gs, idx) => {
        // Collect all candidates across all pipelines in this stage
        const candidates: StageCandidate[] = []
        pipelinesList.forEach((pipe: any) => {
          const pipeStage = pipe.stages?.find((s: any) => s.stageId === gs.stageId)
          if (pipeStage && pipeStage.candidates) {
            pipeStage.candidates.forEach((c: any) => {
              candidates.push({
                id: String(c.candidateId),
                name: c.fullName || `${c.firstName} ${c.lastName}`,
                initials: (c.fullName || `${c.firstName} ${c.lastName}`)
                  .split(' ')
                  .map((n: string) => n[0])
                  .join('')
                  .toUpperCase(),
                appliedFor: c.jobTitle || 'Unassigned Job',
                pipelineName: c.pipelineName || pipe.pipelineName,
                stageName: c.stageName || gs.name,
                rating: c.rating || 0,
                daysInStage: '0d',
                isOverdue: false
              })
            })
          }
        })

        totalCandidates += candidates.length
        if (gs.stageId === 9) {
          hiredCount += candidates.length
        }

        return {
          id: gs.id,
          stageId: gs.stageId,
          name: gs.name,
          color: gs.color,
          order: idx + 1,
          candidateCount: candidates.length,
          candidates
        }
      })
    } else {
      // Specific Pipeline View
      const pipe = pipelinesList.find((p: any) => String(p.pipelineId) === selectedPipelineId)
      if (pipe) {
        activeStages = (pipe.stages || []).map((s: any, idx: number) => {
          const candidates = (s.candidates || []).map((c: any) => {
            totalCandidates++
            if (s.stageId === 9) {
              hiredCount++
            }

            return {
              id: String(c.candidateId),
              name: c.fullName || `${c.firstName} ${c.lastName}`,
              initials: (c.fullName || `${c.firstName} ${c.lastName}`)
                .split(' ')
                .map((n: string) => n[0])
                .join('')
                .toUpperCase(),
              appliedFor: c.jobTitle || 'Unassigned Job',
              pipelineName: c.pipelineName || pipe.pipelineName,
              stageName: c.stageName || s.stageName,
              rating: c.rating || 0,
              daysInStage: '0d',
              isOverdue: false
            }
          })

          return {
            id: String(s.stageId),
            stageId: s.stageId,
            name: s.stageName,
            color: s.colorCode || '#3b82f6',
            order: s.orderNo || (idx + 1),
            candidateCount: candidates.length,
            candidates
          }
        })
      }
    }

    // Dynamic conversion rate & bottleneck
    const conversionRate = totalCandidates > 0 ? `${Math.round((hiredCount / totalCandidates) * 100)}%` : '0%'
    
    let bottleneck = 'N/A'
    let maxCount = -1
    activeStages.forEach((s) => {
      // Exclude Hired and Offer from bottleneck calculation
      if (s.stageId !== 9 && s.stageId !== 17 && s.candidateCount > maxCount) {
        maxCount = s.candidateCount
        bottleneck = s.name
      }
    })

    return {
      stages: activeStages,
      analytics: {
        totalPipelines: pipelinesList.length,
        totalCandidates,
        conversionRate,
        bottleneck
      }
    }
  }, [pipelinesList, selectedPipelineId])

  // ══════════════════════════════════════════════════════════════════════════
  // DRAG AND DROP
  // ══════════════════════════════════════════════════════════════════════════

  const handleDragStart = (e: React.DragEvent, candidateId: string) => {
    e.dataTransfer.setData('text/plain', candidateId)
    e.dataTransfer.effectAllowed = 'move'
  }

  const handleDragOver = (e: React.DragEvent, stageId: string) => {
    e.preventDefault()
    setIsDraggingOverStage(stageId)
  }

  const handleDragLeave = () => {
    setIsDraggingOverStage(null)
  }

  const handleDrop = async (e: React.DragEvent, targetStageId: number) => {
    e.preventDefault()
    setIsDraggingOverStage(null)
    const candidateId = e.dataTransfer.getData('text/plain')
    if (!candidateId) return

    try {
      const res = await candidateService.moveStage({
        candidateId: Number(candidateId),
        stageId: targetStageId,
        notes: `Candidate stage moved via Pipeline Manager Board`,
        processedBy: 'Recruiter'
      })

      if (res.success) {
        toast.success('Candidate moved successfully')
        fetchData()
      } else {
        toast.error(res.message || 'Failed to move candidate')
      }
    } catch (err) {
      console.error(err)
      toast.error('An error occurred while moving stage')
    }
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Pipeline Manager</h1>
          <p className="text-sm text-muted-foreground">Global overview and real-time movement tracking</p>
        </div>
        <div className="flex gap-2">
          <Select value={selectedPipelineId} onValueChange={setSelectedPipelineId}>
            <SelectTrigger className="w-[220px] h-9">
              <SelectValue placeholder="Select Pipeline View" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Pipelines (Global)</SelectItem>
              {pipelinesList.map((p) => (
                <SelectItem key={p.pipelineId} value={String(p.pipelineId)}>
                  {p.pipelineName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" onClick={() => setShowSettings(true)}>
            <Settings2 className="mr-2 h-3.5 w-3.5" />
            Settings
          </Button>
        </div>
      </div>

      {/* Analytics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="hover:shadow-md transition-shadow duration-300 border-l-4 border-l-blue-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                <Users className="h-5 w-5 text-blue-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{analytics.totalCandidates || 0}</p>
                <p className="text-[10px] text-muted-foreground uppercase font-semibold">Total Candidates</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="hover:shadow-md transition-shadow duration-300 border-l-4 border-l-purple-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-purple-500/10 flex items-center justify-center">
                <Timer className="h-5 w-5 text-purple-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{analytics.totalPipelines || 0}</p>
                <p className="text-[10px] text-muted-foreground uppercase font-semibold">Active Pipelines</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="hover:shadow-md transition-shadow duration-300 border-l-4 border-l-green-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-green-500/10 flex items-center justify-center">
                <TrendingUp className="h-5 w-5 text-green-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{analytics.conversionRate || '0%'}</p>
                <p className="text-[10px] text-muted-foreground uppercase font-semibold">Hire Rate</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="hover:shadow-md transition-shadow duration-300 border-l-4 border-l-red-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-red-500/10 flex items-center justify-center">
                <AlertTriangle className="h-5 w-5 text-red-500" />
              </div>
              <div>
                <p className="text-lg font-bold truncate max-w-[130px]" title={analytics.bottleneck}>
                  {analytics.bottleneck || 'N/A'}
                </p>
                <p className="text-[10px] text-muted-foreground uppercase font-semibold">Bottleneck Stage</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Grid: Left Kanban Board, Right Recent Activity */}
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
        {/* Kanban Board Container */}
        <div className="xl:col-span-3 flex flex-col min-w-0">
          {loading ? (
            <div className="flex items-center justify-center py-20 bg-background/50 rounded-xl border border-dashed">
              <Loader2 className="h-10 w-10 animate-spin text-primary/40" />
            </div>
          ) : (
            <div className="w-full overflow-x-auto pb-4">
              <div className="flex gap-4 pb-2 w-max min-w-full">
                {stages.map((stage: PipelineStage) => (
                  <div
                    key={stage.id}
                    onDragOver={(e) => handleDragOver(e, stage.id)}
                    onDragLeave={handleDragLeave}
                    onDrop={(e) => handleDrop(e, stage.stageId)}
                    className={cn(
                      "w-[260px] shrink-0 flex flex-col bg-muted/40 p-2.5 rounded-xl border transition-colors",
                      isDraggingOverStage === stage.id ? "bg-accent/40 border-primary border-dashed" : "border-transparent"
                    )}
                  >
                    {/* Stage Header */}
                    <div className="flex items-center justify-between mb-3 px-1">
                      <div className="flex items-center gap-2">
                        <div className="h-2.5 w-2.5 rounded-full shadow-sm" style={{ backgroundColor: stage.color }} />
                        <span className="text-xs font-semibold tracking-wide text-foreground/80">{stage.name}</span>
                      </div>
                      <Badge variant="secondary" className="text-[9px] font-bold px-1.5 h-4 rounded-full bg-background border shadow-xs">
                        {stage.candidateCount}
                      </Badge>
                    </div>

                    {/* Candidate Cards List */}
                    <div className="space-y-2 flex-1 min-h-[480px]">
                      {stage.candidates?.map((c: StageCandidate) => (
                        <div
                          key={c.id}
                          draggable
                          onDragStart={(e) => handleDragStart(e, c.id)}
                          className={cn(
                            "rounded-lg border bg-background p-3 hover:shadow-md hover:border-muted-foreground/30 transition-all duration-200 cursor-grab active:cursor-grabbing group",
                            c.isOverdue && "border-amber-200 bg-amber-50/20"
                          )}
                        >
                          <div className="flex items-start gap-2.5">
                            <Avatar className="h-8 w-8 rounded-md shrink-0 shadow-xs border">
                              <AvatarFallback className="text-[10px] font-bold bg-muted/60">{c.initials}</AvatarFallback>
                            </Avatar>
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-bold text-foreground/90 truncate group-hover:text-primary transition-colors">
                                {c.name}
                              </p>
                              <p className="text-[10px] text-muted-foreground font-medium truncate mt-0.5" title={c.appliedFor}>
                                {c.appliedFor}
                              </p>
                            </div>
                          </div>

                          <Separator className="my-2 opacity-60" />

                          <div className="space-y-1 text-[9px] text-muted-foreground font-semibold">
                            <div className="flex items-center justify-between">
                              <span>Pipeline:</span>
                              <span className="text-foreground/80 truncate max-w-[130px]">{c.pipelineName}</span>
                            </div>
                            <div className="flex items-center justify-between">
                              <span>Stage:</span>
                              <Badge variant="outline" className="text-[8px] h-4 px-1 rounded-sm border-primary/20 bg-primary/5 text-primary">
                                {c.stageName}
                              </Badge>
                            </div>
                          </div>

                          <div className="flex items-center justify-between mt-2.5">
                            <Stars count={c.rating} />
                            <span className="text-[8px] text-muted-foreground flex items-center gap-0.5">
                              <Clock className="h-2 w-2" />
                              {c.daysInStage}
                            </span>
                          </div>
                        </div>
                      ))}

                      {stage.candidateCount === 0 && (
                        <div className="rounded-lg border border-dashed border-muted-foreground/20 p-6 text-center text-[10px] text-muted-foreground bg-background/50">
                          No candidates
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar: Recent Candidate Movements */}
        <div className="xl:col-span-1">
          <Card className="h-full border shadow-sm flex flex-col bg-background max-h-[650px]">
            <div className="px-4 py-3 border-b flex items-center gap-2 bg-muted/10 shrink-0">
              <Timer className="h-4 w-4 text-primary" />
              <h2 className="text-xs font-bold uppercase tracking-wider text-foreground/80">Recent Movements</h2>
            </div>
            <ScrollArea className="flex-1">
              <div className="p-3 space-y-3">
                {recentMovements.length === 0 ? (
                  <p className="text-xs text-muted-foreground text-center py-6">No recent movements</p>
                ) : (
                  recentMovements.map((move) => (
                    <div
                      key={move.id}
                      className="text-xs p-2.5 rounded-lg border bg-muted/20 hover:bg-muted/40 transition-colors space-y-1.5"
                    >
                      <div className="flex justify-between items-start gap-2">
                        <span className="font-bold text-foreground">{move.candidateName}</span>
                        <span className="text-[8px] text-muted-foreground whitespace-nowrap">
                          {move.timestamp ? new Date(move.timestamp).toLocaleDateString() : ''}
                        </span>
                      </div>
                      <p className="text-[10px] leading-relaxed text-muted-foreground">
                        Moved to <span className="font-semibold text-primary">{move.stageName}</span> for{' '}
                        <span className="font-semibold text-foreground/80">{move.jobTitle || 'Role'}</span>
                      </p>
                      {move.notes && (
                        <p className="text-[9px] bg-background border px-1.5 py-0.5 rounded-sm italic text-muted-foreground/80 truncate">
                          "{move.notes}"
                        </p>
                      )}
                      <div className="text-[8px] text-muted-foreground flex justify-between">
                        <span>By: {move.processedBy}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </ScrollArea>
          </Card>
        </div>
      </div>

      {/* Settings Drawer */}
      <Sheet open={showSettings} onOpenChange={setShowSettings}>
        <SheetContent side="right" className="w-[400px] sm:max-w-[400px] p-0 flex flex-col bg-background">
          <div className="px-5 py-4 border-b shrink-0 bg-muted/10">
            <h2 className="text-base font-semibold">Pipeline Settings</h2>
            <p className="text-xs text-muted-foreground mt-0.5">Configuration and alerts rules</p>
          </div>
          <ScrollArea className="flex-1 p-5 space-y-5">
            <div className="space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Alert & SLA Thresholds</h3>
              <div className="p-3 border rounded-lg space-y-2 text-xs">
                <div className="flex justify-between"><span>Default SLA Alert:</span><span className="font-bold">48 hours</span></div>
                <div className="flex justify-between"><span>Auto-Reject Period:</span><span className="font-bold">14 days</span></div>
                <div className="flex justify-between"><span>SLA Warning Status:</span><span className="font-bold text-amber-500">Enabled</span></div>
              </div>
            </div>
            <Separator />
            <div className="space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Notification Rules</h3>
              <div className="p-3 border rounded-lg space-y-2 text-xs">
                <div className="flex justify-between"><span>Email Candidates on Stage Change:</span><span className="font-bold text-green-500">Active</span></div>
                <div className="flex justify-between"><span>Manager Digest Email:</span><span className="font-bold text-green-500">Active</span></div>
              </div>
            </div>
          </ScrollArea>
          <div className="border-t px-5 py-3 shrink-0 flex gap-2">
            <Button variant="outline" className="flex-1" onClick={() => setShowSettings(false)}>
              Cancel
            </Button>
            <Button className="flex-1" onClick={() => { setShowSettings(false); toast.success('Settings updated') }}>
              Save
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}
