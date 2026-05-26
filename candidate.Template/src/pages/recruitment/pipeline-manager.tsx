import { useState, useMemo, useEffect } from 'react'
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
  Plus, Trash2, Settings2, Timer, Users,
  CheckCircle2, Mail, Video,
  Brain, Pencil, Clock, TrendingUp, AlertTriangle,
  ArrowUp, ArrowDown, Bell,
} from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import jobService, { JobListItem } from '@/operation/api/jobService'
import pipelineManagerService from '@/operation/api/pipelineManagerService'
import { Loader2 } from 'lucide-react'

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
  candidates?: StageCandidate[]
  sla?: string
}

interface StageCandidate {
  id: string; name: string; initials: string; appliedFor: string
  daysInStage: number | string; score: number | string; flagged: boolean
  role?: string
  isOverdue?: boolean
}

/* ══════════════════════════════════════════════════════════════════════════
   ANALYTICS CARDS
   ══════════════════════════════════════════════════════════════════════════ */

function AnalyticsSection({ analytics }: { analytics: any }) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <Card><CardContent className="p-4">
        <div className="flex items-center gap-3"><div className="h-10 w-10 rounded-lg bg-blue-500/10 flex items-center justify-center"><Users className="h-5 w-5 text-blue-500" /></div>
          <div><p className="text-2xl font-bold">{analytics?.totalCandidates || 0}</p><p className="text-[10px] text-muted-foreground">Total in Pipeline</p></div></div>
      </CardContent></Card>
      <Card><CardContent className="p-4">
        <div className="flex items-center gap-3"><div className="h-10 w-10 rounded-lg bg-green-500/10 flex items-center justify-center"><TrendingUp className="h-5 w-5 text-green-500" /></div>
          <div><p className="text-2xl font-bold">{analytics?.conversionRate || '0%'}</p><p className="text-[10px] text-muted-foreground">Hire Rate</p></div></div>
      </CardContent></Card>
      <Card><CardContent className="p-4">
        <div className="flex items-center gap-3"><div className="h-10 w-10 rounded-lg bg-amber-500/10 flex items-center justify-center"><Timer className="h-5 w-5 text-amber-500" /></div>
          <div><p className="text-2xl font-bold">{analytics?.avgTime || '0d'}</p><p className="text-[10px] text-muted-foreground">Avg. Time per Stage</p></div></div>
      </CardContent></Card>
      <Card><CardContent className="p-4">
        <div className="flex items-center gap-3"><div className="h-10 w-10 rounded-lg bg-red-500/10 flex items-center justify-center"><AlertTriangle className="h-5 w-5 text-red-500" /></div>
          <div><p className="text-2xl font-bold">{analytics?.bottleneck || 'N/A'}</p><p className="text-[10px] text-muted-foreground">Bottleneck Stage</p></div></div>
      </CardContent></Card>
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
        const dropoffPct = i > 0 && stages[i - 1].candidateCount > 0 ? Math.round((dropoff / stages[i - 1].candidateCount) * 100) : 0
        return (
          <div key={stage.id || stage.name} className="flex items-center gap-3">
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



function StageEditor({ stage, onSave, onDelete, onClose, isNew, allStages }: {
  stage: any;
  onSave: (s: any) => void;
  onDelete?: (id: any) => void;
  onClose: () => void;
  isNew?: boolean;
  allStages?: any[];
}) {
  return (
    <div className="p-5 space-y-4">
      <h3 className="text-base font-semibold">{isNew ? 'Add Stage' : `Configure: ${stage.name}`}</h3>
      <div className="flex gap-2">
        <Button variant="outline" onClick={onClose}>Cancel</Button>
        <Button onClick={() => onSave(stage)}>Save</Button>
        {!isNew && onDelete && <Button variant="destructive" onClick={() => onDelete(stage.id)}>Delete</Button>}
      </div>
    </div>
  )
}

export default function PipelineManagerPage() {
  const [jobList, setJobList] = useState<JobListItem[]>([])
  const [selectedJobId, setSelectedJobId] = useState<string>('')
  const [dashboardData, setDashboardData] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [viewTab, setViewTab] = useState('kanban')
  const [showSettings, setShowSettings] = useState(false)
  const [editingStage, setEditingStage] = useState<PipelineStage | null>(null)
  const [showAddStage, setShowAddStage] = useState(false)

  useEffect(() => {
    fetchJobs()
  }, [])

  useEffect(() => {
    fetchDashboardSummary(selectedJobId)
  }, [selectedJobId])

  const fetchJobs = async () => {
    try {
      const res = await jobService.getAll()
      if (res.success && res.data) {
        setJobList(res.data)
        if (res.data.length > 0) setSelectedJobId(String(res.data[0].jobId))
      }
    } catch (e) {
      toast.error('Failed to load jobs')
    }
  }

  const fetchDashboardSummary = async (jobId?: string) => {
    setLoading(true)
    try {
      // If no jobId is selected, it will fetch the default pipeline dashboard
      const res = await pipelineManagerService.getDashboardSummary(undefined, jobId || undefined)
      if (res.success && res.data) {
        setDashboardData(res.data)
      } else {
        console.error('API Error:', res.message)
      }
    } catch (e) {
      console.error('Fetch Error:', e)
      toast.error('Failed to load dashboard data')
    } finally {
      setLoading(false)
    }
  }

  const stages = useMemo(() => {
    if (!dashboardData?.board) return []
    return dashboardData.board.map((s: any, i: number) => {
      // Priority: API color -> API colorCode -> Default based on index
      const stageColor = (s.color && s.color !== "") ? s.color : 
                        (s.colorCode && s.colorCode !== "") ? s.colorCode : 
                        '#3b82f6';
      
      return {
        id: s.stageName,
        name: s.stageName,
        color: stageColor,
        order: i + 1,
        candidateCount: s.count || 0,
        sla: s.sla,
        candidates: s.candidates?.map((c: any) => ({
          id: String(c.id),
          name: c.name,
          initials: c.name.split(' ').map((n: string) => n[0]).join('').toUpperCase(),
          appliedFor: c.role || 'Role',
          daysInStage: c.daysInStage || '0d',
          score: c.score || 0,
          isOverdue: c.isOverdue || false
        })) || []
      }
    })
  }, [dashboardData])

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Pipeline Manager</h1>
          <p className="text-sm text-muted-foreground">Real-time candidate tracking and management</p>
        </div>
        <div className="flex gap-2">
          <Select value={selectedJobId} onValueChange={setSelectedJobId}>
            <SelectTrigger className="w-[200px] h-9">
              <SelectValue placeholder="Select Job" />
            </SelectTrigger>
            <SelectContent>
              {jobList.map(j => (
                <SelectItem key={j.jobId} value={String(j.jobId)}>{j.jobTitle}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" onClick={() => setShowSettings(true)}><Settings2 className="mr-2 h-3.5 w-3.5" />Settings</Button>
        </div>
      </div>

      {/* Analytics */}
      <AnalyticsSection analytics={dashboardData?.analytics} />

      {/* Views */}
      <Tabs value={viewTab} onValueChange={setViewTab}>
        <div className="flex items-center justify-between">
          <TabsList className="w-auto inline-flex">
            <TabsTrigger value="kanban" className="text-xs">Kanban Board</TabsTrigger>
            <TabsTrigger value="jobs" className="text-xs">Jobs Overview</TabsTrigger>
            <TabsTrigger value="funnel" className="text-xs">Funnel View</TabsTrigger>
            <TabsTrigger value="stages" className="text-xs">Config</TabsTrigger>
          </TabsList>
          <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
            <span className="flex items-center gap-1"><Brain className="h-3 w-3 text-purple-500" />Quiz Required</span>
            <span className="flex items-center gap-1"><Video className="h-3 w-3 text-blue-500" />Interview Required</span>
            <span className="flex items-center gap-1"><AlertTriangle className="h-3 w-3 text-amber-500" />SLA Warning</span>
          </div>
        </div>

        <TabsContent value="kanban" className="w-full overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="h-10 w-10 animate-spin text-primary/40" />
            </div>
          ) : (
            <div className="w-full overflow-x-auto pb-4 -mx-1 px-1">
              <div className="flex gap-4 pb-2 w-max min-w-full">
                {stages.map((stage: PipelineStage) => (
                  <div key={stage.id} className="w-[240px] shrink-0 flex flex-col">
                    <div className="flex items-center justify-between mb-2 px-1">
                      <div className="flex items-center gap-2">
                        <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: stage.color }} />
                        <span className="text-xs font-semibold">{stage.name}</span>
                        <Badge variant="outline" className="text-[9px]">{stage.candidateCount}</Badge>
                      </div>
                    </div>
                    <div className="space-y-1.5 flex-1 min-h-[500px]">
                      {stage.candidates?.map((c: StageCandidate) => (
                        <div key={c.id} className={cn(
                          "rounded-lg border bg-background p-2.5 hover:shadow-sm transition-shadow cursor-pointer",
                          c.isOverdue && "border-amber-200 bg-amber-50/30"
                        )}>
                          <div className="flex items-center gap-2">
                            <Avatar className="h-7 w-7"><AvatarFallback className="text-[9px]">{c.initials}</AvatarFallback></Avatar>
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-medium truncate">{c.name}</p>
                              <p className="text-[9px] text-muted-foreground">{c.appliedFor}</p>
                            </div>
                            {c.isOverdue && <AlertTriangle className="h-3 w-3 text-amber-500 shrink-0" />}
                          </div>
                          <div className="flex items-center justify-between mt-1.5">
                            <span className="text-[9px] text-muted-foreground flex items-center gap-0.5"><Clock className="h-2.5 w-2.5" />{c.daysInStage}</span>
                            {c.score !== '0' && <Badge variant="outline" className="text-[8px] h-4 px-1">{c.score}%</Badge>}
                          </div>
                        </div>
                      ))}
                      {stage.candidateCount === 0 && (
                        <div className="rounded-lg border border-dashed p-4 text-center text-[10px] text-muted-foreground">No candidates</div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </TabsContent>

        {/* Jobs Tab */}
        <TabsContent value="jobs">
          <Card>
            <CardContent className="p-0">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left bg-muted/20">
                    <th className="px-4 py-3 font-medium text-muted-foreground">Job Title</th>
                    <th className="px-4 py-3 font-medium text-muted-foreground">Department</th>
                    <th className="px-4 py-3 font-medium text-muted-foreground">Status</th>
                    <th className="px-4 py-3 font-medium text-muted-foreground">Applicants</th>
                  </tr>
                </thead>
                <tbody>
                  {jobList.map(j => (
                    <tr key={j.jobId} className="border-b last:border-0 hover:bg-muted/30 cursor-pointer" onClick={() => { setSelectedJobId(String(j.jobId)); setViewTab('kanban') }}>
                      <td className="px-4 py-3 font-medium">{j.jobTitle}</td>
                      <td className="px-4 py-3 text-muted-foreground text-xs">{j.department}</td>
                      <td className="px-4 py-3">
                        <Badge variant="outline" className="text-[10px]">{j.status}</Badge>
                      </td>
                      <td className="px-4 py-3 text-xs font-bold">{j.applicants}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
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
                {stages.map((stage: PipelineStage) => (
                  <tr key={stage.id} className="border-b last:border-0 hover:bg-muted/50">
                    <td className="px-4 py-3"><div className="flex items-center gap-2"><div className="h-3 w-3 rounded-full" style={{ backgroundColor: stage.color }} /><span className="text-sm font-medium">{stage.name}</span></div></td>
                    <td className="px-4 py-3"><Badge variant="outline" className="text-[10px]">{stage.candidateCount}</Badge></td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{stage.avgTimeInStage > 0 ? `${stage.avgTimeInStage}d` : '—'}</td>
                    <td className="px-4 py-3 text-xs">{stage.sla ? <span className="flex items-center gap-1"><Timer className="h-3 w-3 text-muted-foreground" />{stage.sla}</span> : <span className="text-muted-foreground">—</span>}</td>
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
      <Sheet open={!!editingStage} onOpenChange={(o: boolean) => { if (!o) setEditingStage(null) }}>
        <SheetContent side="right" className="w-[450px] sm:max-w-[450px] p-0 flex flex-col">
          {editingStage && (
            <StageEditor 
              stage={editingStage} 
              onSave={(s: any) => {
                // Logic to update stage in local state or API
                setEditingStage(null);
                toast.success(`Stage "${s.name}" updated`);
              }} 
              onDelete={(id: any) => {
                // Logic to delete stage
                setEditingStage(null);
                toast.success('Stage deleted');
              }}
              onClose={() => setEditingStage(null)} 
              allStages={stages} 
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
              id: `s${Date.now()}`, name: '', color: '#6b7280', order: stages.length + 1,
              slaHours: 48, autoRejectDays: 14,
              requireQuiz: false, requireInterview: false, requireApproval: false,
              autoEmail: false, candidateCount: 0, avgTimeInStage: 0,
            }}
            onSave={(s: any) => { 
              setShowAddStage(false); 
              toast.success(`"${s.name}" stage added at position ${s.order}`) 
            }}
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
                  {stages.map((stage: any, i: number) => (
                    <div key={stage.id} className="flex items-center gap-2 rounded-md border px-3 py-2 group">
                      <div className="flex flex-col gap-0.5 shrink-0">
                        <button onClick={() => {}} disabled={i === 0} className={cn('text-muted-foreground hover:text-foreground', i === 0 && 'opacity-20 cursor-not-allowed')}><ArrowUp className="h-3 w-3" /></button>
                        <button onClick={() => {}} disabled={i === stages.length - 1} className={cn('text-muted-foreground hover:text-foreground', i === stages.length - 1 && 'opacity-20 cursor-not-allowed')}><ArrowDown className="h-3 w-3" /></button>
                      </div>
                      <Badge variant="outline" className="text-[8px] w-5 h-5 flex items-center justify-center p-0 shrink-0">{i + 1}</Badge>
                      <div className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: stage.color }} />
                      <span className="text-xs font-medium flex-1">{stage.name}</span>
                      <Badge variant="outline" className="text-[8px]">{stage.candidateCount} candidates</Badge>
                      <Button variant="ghost" size="icon-sm" className="h-5 w-5 opacity-0 group-hover:opacity-100" onClick={() => { setShowSettings(false); setEditingStage(stage) }}>
                        <Pencil className="h-3 3" />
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
