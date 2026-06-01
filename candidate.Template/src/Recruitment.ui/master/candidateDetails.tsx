import { useState, useEffect } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Progress } from '@/components/ui/progress'
import {
  Mail, Phone, Globe, MapPin, Briefcase, GraduationCap,
  Star, Send, Calendar, Clock, FileText,
  ExternalLink, CheckCircle2, ArrowRight, Loader2, MoreHorizontal, Link as LinkIcon
} from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import candidateService from '@/Recruitment.API/master/candidateService'
import { CandidateResponse, MoveStageRequest } from '@/Recruitment.API/master/candidateTypes'
import { ModalManager } from '@/operation/services/ModalManager'
import { workflowService } from '@/operation/services/workflowService'

const STAGE_COLORS: Record<string, string> = {
  'new applied': '#64748b', 
  applied: '#3b82f6', 
  screening: '#f59e0b', 
  'phone interview': '#10b981',
  'technical round': '#8b5cf6', 
  'hr round': '#6366f1',
  offer: '#f97316', 
  hired: '#10b981', 
  rejected: '#ef4444',
}
const PIPELINE_STAGES = ['new applied', 'applied', 'screening', 'phone interview', 'technical round', 'hr round', 'offer', 'hired']

/* Stars */
function Stars({ count, max = 5 }: { count: number; max?: number }) {
  return <div className="flex gap-0.5">{Array.from({ length: max }, (_, i) => <Star key={i} className={cn('h-3 w-3', i < count ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/30')} />)}</div>
}

function DetailField({ icon: Icon, label, value, isLink, isPrimary }: {
  icon: React.ComponentType<{ className?: string }>; label: string; value: string; isLink?: boolean; isPrimary?: boolean
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-muted">
        <Icon className="h-4 w-4 text-muted-foreground" />
      </div>
      <div className="min-w-0">
        <p className="text-[10px] text-muted-foreground uppercase tracking-wide font-medium">{label}</p>
        {isLink ? (
          <a href="#" className="text-sm text-primary hover:underline truncate block">{value}</a>
        ) : (
          <p className={cn('text-sm font-medium mt-0.5', isPrimary && 'text-primary')}>{value || '—'}</p>
        )}
      </div>
    </div>
  )
}

// Mock data removed. Relying entirely on candidate.evaluationHistory

/* ══════════════════════════════════════════════════════════════════════════
   ASSESSMENTS TAB
   ══════════════════════════════════════════════════════════════════════════ */
function AssessmentsTab({ candidateId }: { candidateId: string | number }) {
  const [attempts, setAttempts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedAttempt, setSelectedAttempt] = useState<any>(null)
  const [scores, setScores] = useState<Record<string, number>>({})

  useEffect(() => {
    if (candidateId) {
      fetchAttempts()
    } else {
      setLoading(false)
    }
  }, [candidateId])

  const fetchAttempts = async () => {
    try {
      setLoading(true)
      const res = await fetch(`https://localhost:55461/api/Assessment/candidate/${candidateId}/attempts`)
      const data = await res.json()
      if (data.success && data.data) {
        setAttempts(data.data)
      }
    } catch (e) {
      console.error('Failed to load attempts', e)
    } finally {
      setLoading(false)
    }
  }

  const handleScoreChange = (qId: string, val: string) => {
    const num = parseFloat(val)
    setScores(prev => ({ ...prev, [qId]: isNaN(num) ? 0 : num }))
  }

  const submitGrades = async () => {
    if (!selectedAttempt) return
    const qScores = Object.entries(scores).map(([qId, s]) => ({ questionId: qId, score: s }))
    
    try {
      const res = await fetch(`https://localhost:55461/api/Assessment/attempt/${selectedAttempt.guid}/grade`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ questionScores: qScores })
      })
      const data = await res.json()
      if (data.success) {
        toast.success('Grades submitted successfully')
        setSelectedAttempt(null)
        fetchAttempts()
      } else {
        toast.error(data.message || 'Failed to submit grades')
      }
    } catch (e) {
      toast.error('An error occurred')
    }
  }

  if (loading) return <div className="p-8 text-center text-sm text-muted-foreground">Loading attempts...</div>

  if (selectedAttempt) {
    return (
      <div className="p-5 space-y-5">
        <div className="flex items-center gap-2 mb-4">
          <Button variant="ghost" size="sm" onClick={() => setSelectedAttempt(null)}>← Back</Button>
          <h4 className="text-sm font-semibold flex-1">Grading Attempt: {selectedAttempt.guid.substring(0,8)}...</h4>
        </div>
        
        {/* We assume short answers need grading. For now, we just list answers if any. */}
        <div className="space-y-4">
          {selectedAttempt.answers && selectedAttempt.answers.length > 0 ? (
            selectedAttempt.answers.map((ans: any, idx: number) => (
              <div key={idx} className="rounded-md border p-4 bg-muted/20">
                <p className="text-xs font-semibold mb-2">Question ID: {ans.questionId.substring(0,8)}...</p>
                <p className="text-sm bg-background p-2 rounded border mb-3">{ans.answerValue}</p>
                <div className="flex items-center gap-3">
                  <span className="text-xs font-medium text-muted-foreground">Add Points:</span>
                  <Input 
                    type="number" 
                    className="w-24 h-8 text-sm" 
                    value={scores[ans.questionId] || ''} 
                    onChange={e => handleScoreChange(ans.questionId, e.target.value)}
                  />
                </div>
              </div>
            ))
          ) : (
            <p className="text-xs text-muted-foreground">No answers found to grade.</p>
          )}
        </div>

        <div className="flex justify-end pt-4 border-t">
          <Button size="sm" onClick={submitGrades}>Submit Grades & Complete</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="p-5 space-y-4">
      <h4 className="text-sm font-semibold mb-2">Assessment Attempts</h4>
      {attempts.length > 0 ? (
        <div className="space-y-3">
          {attempts.map(a => (
            <div key={a.guid} className="rounded-md border p-4 flex items-center justify-between bg-card text-card-foreground">
              <div>
                <p className="text-sm font-medium">Attempt ID: {a.guid.substring(0, 8)}...</p>
                <p className="text-xs text-muted-foreground mt-1">Status: <Badge variant="outline" className="text-[10px] capitalize">{a.status}</Badge> · Score: {a.score}</p>
                <p className="text-[10px] text-muted-foreground mt-1">Date: {new Date(a.startedAt).toLocaleString()}</p>
              </div>
              {a.status === 'Pending Evaluation' ? (
                <Button size="sm" onClick={() => { setSelectedAttempt(a); setScores({}) }}>Grade Answers</Button>
              ) : (
                <Badge variant="secondary" className="text-xs">{a.status}</Badge>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-8 border rounded-md bg-muted/10">
          <p className="text-xs text-muted-foreground">No assessments taken by this candidate.</p>
        </div>
      )}
    </div>
  )
}

export function CandidateDetails({ id, onStageChange }: { id: string; onStageChange?: () => void }) {
  const [candidate, setCandidate] = useState<CandidateResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('details')
  const [moveLoading, setMoveLoading] = useState(false)
  const [newNote, setNewNote] = useState('')
  const [rating, setRating] = useState(0)
  const [localEventCreated, setLocalEventCreated] = useState(false)
  const [isModalOpen, setIsModalOpen] = useState(false)

  useEffect(() => {
    if (id) {
      fetchCandidate()
      setLocalEventCreated(false)
    }
  }, [id])

  const fetchCandidate = async () => {
    setLoading(true)
    try {
      const res = await candidateService.getById(id)
      if (res.success) {
        setCandidate(res.data)
      }
    } catch (error) {
      console.error('Error fetching candidate:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleAddNote = async () => {
    if (!candidate || !newNote.trim()) return

    const currentIdx = PIPELINE_STAGES.indexOf(candidate.currentStage?.toLowerCase() || 'applied')
    const stageName = PIPELINE_STAGES[currentIdx]
    const stageIds: Record<string, number> = { 
      'new applied': 19, applied: 1, screening: 2, 'phone interview': 3, 
      'technical round': 4, 'hr round': 5, offer: 7, hired: 9 
    }
    const stageId = stageIds[stageName]

    const newNoteObj = {
      noteId: Date.now(),
      noteText: newNote,
      createdBy: 'Admin',
      createdDate: new Date().toISOString(),
      stageId: stageId
    };

    // Optimistic Update for Notes
    setCandidate({
      ...candidate,
      evaluationHistory: (candidate.evaluationHistory || []).map(h => 
        h.stageName?.toLowerCase() === stageName.toLowerCase()
          ? { ...h, notes: [newNoteObj, ...(h.notes || [])] }
          : h
      )
    });

    const noteToSubmit = newNote;
    setNewNote('');

    setMoveLoading(true)
    try {
      const res = await candidateService.addNote({
        candidateId: candidate.candidateId,
        stageId: stageId,
        noteText: noteToSubmit,
        createdBy: 'Admin'
      })
      if (res.success) {
        toast.success("Note added successfully")
        // Removed fetchCandidate to prevent race condition overriding optimistic update
      } else {
        toast.error(res.message || "Failed to add note")
      }
    } catch (error: any) {
      console.error('Error adding note:', error)
      toast.error(error.response?.data?.message || error.message || "An error occurred")
    } finally {
      setMoveLoading(false)
    }
  }

  const handleUpdateRating = async (newRating: number) => {
    setRating(newRating);
    if (!candidate) return;

    const currentIdx = PIPELINE_STAGES.indexOf(candidate.currentStage?.toLowerCase() || 'applied');
    const stageName = PIPELINE_STAGES[currentIdx];
    const stageIds: Record<string, number> = { 
      'new applied': 19, applied: 1, screening: 2, 'phone interview': 3, 
      'technical round': 4, 'hr round': 5, offer: 7, hired: 9 
    };
    const stageId = stageIds[stageName];

    try {
      const res = await candidateService.updateStageRating({
        candidateId: candidate.candidateId,
        stageId: stageId,
        rating: newRating,
        processedBy: 'Admin'
      });
      if (res.success) {
        toast.success("Rating updated successfully");
      }
    } catch (error) {
      console.error('Error updating rating:', error);
    }
  }

  const handleMoveStage = async (targetStageId?: number, targetStageName?: string) => {
    if (!candidate) return

    let nextStageId = targetStageId
    let nextStageName = targetStageName

    if (!nextStageId) {
      const currentIdx = PIPELINE_STAGES.indexOf(candidate.currentStage?.toLowerCase() || 'applied')
      nextStageName = PIPELINE_STAGES[currentIdx + 1]
      if (!nextStageName) {
        toast.error("Candidate is already at the final stage")
        return
      }

      const stageIds: Record<string, number> = { 
        'new applied': 19, applied: 1, screening: 2, 'phone interview': 3, 
        'technical round': 4, 'hr round': 5, offer: 7, hired: 9 
      }
      nextStageId = stageIds[nextStageName]
    }

    // Progression Guard Check
    const guardRes = workflowService.checkProgression(
      candidate,
      nextStageId!,
      nextStageName,
      localEventCreated
    )
    if (!guardRes.allowed) {
      toast.warning(guardRes.message)
      return
    }

    const newHistoryObj = {
      stageId: nextStageId,
      stageName: nextStageName || '',
      statusRating: rating,
      feedback: newNote || `Moved to ${nextStageName} successfully`,
      processedBy: 'Admin',
      timestamp: new Date().toISOString(),
      notes: []
    };

    // Full Optimistic Update for Stage Movement
    if (nextStageName) {
      setCandidate({
        ...candidate,
        currentStage: nextStageName,
        evaluationHistory: [newHistoryObj, ...(candidate.evaluationHistory || [])]
      });
    }

    if (!nextStageId) {
      toast.error("Invalid stage configuration")
      return
    }

    setMoveLoading(true)
    try {
      const request: MoveStageRequest = {
        candidateId: candidate.candidateId,
        stageId: nextStageId,
        rating: rating,
        notes: newNote || `Moved to ${nextStageName} successfully`,
        processedBy: 'Admin'
      }

      const res = await candidateService.moveStage(request)
      if (res.success) {
        toast.success(`Candidate moved successfully`)
        setNewNote('')
        setRating(0)
        // Removed fetchCandidate to prevent race condition overriding optimistic update
        if (onStageChange) onStageChange()
      } else {
        toast.error(res.message || "Failed to move stage")
      }
    } catch (error) {
      console.error('Error moving stage:', error)
      toast.error("An error occurred")
    } finally {
      setMoveLoading(false)
    }
  }

  const handleSaveWorkflowEvent = async (type: string, eventData: any) => {
    if (!candidate) return

    setMoveLoading(true)
    try {
      const currentIdx = PIPELINE_STAGES.indexOf(candidate.currentStage?.toLowerCase() || 'applied')
      const stageName = PIPELINE_STAGES[currentIdx]
      const stageIds: Record<string, number> = { 
        'new applied': 19, applied: 1, screening: 2, 'phone interview': 3, 
        'technical round': 4, 'hr round': 5, offer: 7, hired: 9 
      }
      const stageId = stageIds[stageName] || 3

      const res = await workflowService.scheduleWorkflowEvent({
        eventType: type,
        eventData,
        candidateId: candidate.candidateId,
        stageId
      })

      if (res.success) {
        toast.success("Event scheduled and logged successfully")
        setLocalEventCreated(true)
        fetchCandidate()
      } else {
        toast.error(res.message || "Failed to schedule event")
      }
    } catch (err: any) {
      toast.error(err.message || "An error occurred while scheduling")
    } finally {
      setMoveLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-10 space-y-4">
        <Loader2 className="h-8 w-8 animate-spin text-primary opacity-20" />
        <p className="text-xs text-muted-foreground animate-pulse">Loading profile...</p>
      </div>
    )
  }

  if (!candidate) return null

  const currentIdx = PIPELINE_STAGES.indexOf(candidate.currentStage?.toLowerCase() || 'applied')
  const nextStage = PIPELINE_STAGES[currentIdx + 1] || null

  return (
    <div className="relative flex flex-col h-full w-full overflow-hidden bg-background">
      {/* ── Profile Header ── */}
      <div className="shrink-0 bg-gradient-to-br from-primary/5 to-primary/10 px-6 pt-5 pb-4 border-b">
        <div className="flex items-start gap-4">
          <Avatar className="h-16 w-16 border-2 border-background shadow-md">
            <AvatarFallback className="text-xl bg-primary/20 text-primary font-bold">
              {candidate.headInitials || candidate.initials || ''}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0 pt-1">
            <div className="flex items-center gap-2 mb-0.5">
              <h3 className="text-lg font-bold truncate">{candidate.firstName} {candidate.lastName}</h3>
              <Badge className="text-[10px] px-2 py-0.5 shrink-0" style={{ backgroundColor: STAGE_COLORS[candidate.currentStage?.toLowerCase() || 'applied'], color: '#fff' }}>
                {(candidate.currentStage || 'Applied')}
              </Badge>
              <div className="flex items-center gap-1.5 ml-1">
                <Button variant="ghost" size="icon-sm" className="h-6 w-6" asChild>
                  <a href={candidate.linkedInUrl || '#'} target="_blank" rel="noreferrer"><LinkIcon className="h-3 w-3 text-primary" /></a>
                </Button>
                <Badge variant="secondary" className="text-[9px] h-4.5 px-1.5 bg-muted/50 text-muted-foreground font-medium">
                  {candidate.totalExperience || '0'} Yrs
                </Badge>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">{candidate.currentJobTitle || 'Candidate'}</p>
            <div className="flex items-center gap-3 mt-2">
              <div className="flex items-center gap-1 text-xs text-muted-foreground"><Mail className="h-3 w-3" />{candidate.email}</div>
              <div className="flex items-center gap-1 text-xs text-muted-foreground"><Phone className="h-3 w-3" />{candidate.phone}</div>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 mt-4">
          <Button size="sm" className="text-xs">
            <Send className="mr-1.5 h-3.5 w-3.5" />Send Message
          </Button>
          <Button variant="outline" size="sm" className="text-xs" onClick={() => setIsModalOpen(true)}>
            <Calendar className="mr-1.5 h-3.5 w-3.5" />Schedule
          </Button>
          <Button variant="outline" size="sm" className="text-xs" onClick={() => handleMoveStage()} disabled={moveLoading || !nextStage}>
            {moveLoading ? <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" /> : <ArrowRight className="mr-1.5 h-3.5 w-3.5" />}
            Move Stage
          </Button>
          <div className="flex-1" />
          <Button variant="ghost" size="icon-sm"><MoreHorizontal className="h-4 w-4" /></Button>
        </div>
      </div>

      {/* ── Score/Rating strip ── */}
      <div className="shrink-0 flex items-center gap-4 px-6 py-2.5 border-b bg-muted/30">
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">Score</span>
          <div className="flex items-center gap-1">
            <Progress value={candidate.rating || 0} className="h-1.5 w-16" />
            <span className="text-xs font-semibold">{candidate.rating || 0}%</span>
          </div>
        </div>
        <Separator orientation="vertical" className="h-4" />
        <div className="flex items-center gap-1.5">
          <span className="text-xs text-muted-foreground">Rating</span>
          <Stars count={candidate.rating || 0} />
        </div>
        <Separator orientation="vertical" className="h-4" />
        <div className="flex items-center gap-1">
          <Clock className="h-3 w-3 text-muted-foreground" />
          <span className="text-xs text-muted-foreground">{candidate.totalExperience || '0'} years exp</span>
        </div>
        <div className="flex-1" />
        <Badge variant="outline" className="text-[10px] capitalize">{candidate.source || 'referral'}</Badge>
      </div>

      {/* ── Tabs ── */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col overflow-hidden">
        <div className="px-6 pt-3 shrink-0">
          <TabsList className="w-auto inline-flex">
            <TabsTrigger value="details" className="text-xs">Details</TabsTrigger>
            <TabsTrigger value="resume" className="text-xs">Resume</TabsTrigger>
            <TabsTrigger value="pipeline" className="text-xs">Hiring Pipeline</TabsTrigger>
            <TabsTrigger value="interviews" className="text-xs">Interviews</TabsTrigger>
            <TabsTrigger value="assessments" className="text-xs">Assessments</TabsTrigger>
          </TabsList>
        </div>
        <ScrollArea className="flex-1">
          {/* Details Tab */}
          <TabsContent value="details" className="mt-0 p-5 space-y-6">
            <div>
              <h4 className="text-sm font-semibold mb-4">Basic Information</h4>
              <div className="grid grid-cols-2 gap-4">
                <DetailField icon={Star} label="Name" value={`${candidate.firstName} ${candidate.lastName}`} />
                <DetailField icon={Mail} label="Email" value={candidate.email} isLink />
                <DetailField icon={MapPin} label="Origin" value={candidate.source || 'Not specified'} />
                <DetailField icon={Phone} label="Sourced" value={candidate.phone} />
                <DetailField icon={FileText} label="Candidate ID" value={candidate.id || `CND-${String(candidate.candidateId).padStart(3, '0')}`} />
                <DetailField icon={Globe} label="Website" value={candidate.portfolioUrl || 'Not provided'} isLink={!!candidate.portfolioUrl} />
              </div>
            </div>
            <Separator />
            <div>
              <h4 className="text-sm font-semibold mb-4">Professional Details</h4>
              <div className="grid grid-cols-2 gap-4">
                <DetailField icon={Briefcase} label="Current Job Title" value={candidate.currentJobTitle || '—'} />
                <DetailField icon={GraduationCap} label="Highest Qualification" value={candidate.highestQualification || '—'} />
                <DetailField icon={Star} label="Expected Salary" value={candidate.expectedSalary ? `₹ ${candidate.expectedSalary.toLocaleString()}` : 'Not Set'} />
                <DetailField icon={Star} label="Current Salary" value={candidate.currentSalary ? `₹ ${candidate.currentSalary.toLocaleString()}` : 'Not Set'} />
                <DetailField icon={Clock} label="Experience in Years" value={`${candidate.totalExperience || '0'} years`} isPrimary />
                <DetailField icon={FileText} label="Source ID" value={`${candidate.candidateId}_${candidate.lastName?.toLowerCase() || 'user'}`} />
              </div>
            </div>
            <Separator />
            <div>
              <h4 className="text-sm font-semibold mb-3">About Info</h4>
              <p className="text-xs text-muted-foreground leading-relaxed">
                {candidate.aboutInfo || `Highly knowledgeable about the company's applications and processes. Experienced ${candidate.currentJobTitle || 'professional'} with ${candidate.totalExperience || '0'} years in the industry.`}
              </p>
            </div>
            <Separator />
            <div>
              <h4 className="text-sm font-semibold mb-3">Quick Actions</h4>
              <div className="grid grid-cols-2 gap-2">
                <Button variant="outline" size="sm" className="text-xs justify-start" onClick={() => { window.open(`mailto:${candidate.email}`); toast.success('Opening email client') }}>
                  <Mail className="mr-2 h-3.5 w-3.5" />Send Email
                </Button>
                <Button variant="outline" size="sm" className="text-xs justify-start" onClick={() => { window.open(`tel:${candidate.phone}`) }}>
                  <Phone className="mr-2 h-3.5 w-3.5" />Call
                </Button>
                <Button variant="outline" size="sm" className="text-xs justify-start" onClick={() => setIsModalOpen(true)}>
                  <Calendar className="mr-2 h-3.5 w-3.5" />Schedule Interview
                </Button>
                <Button variant="outline" size="sm" className="text-xs justify-start" onClick={() => handleMoveStage()}>
                  <ArrowRight className="mr-2 h-3.5 w-3.5" />Move Stage
                </Button>
                <Button variant="outline" size="sm" className="text-xs justify-start" onClick={() => setActiveTab('resume')}>
                  <FileText className="mr-2 h-3.5 w-3.5" />View Resume
                </Button>
                <Button variant="outline" size="sm" className="text-xs justify-start" onClick={() => setActiveTab('pipeline')}>
                  <CheckCircle2 className="mr-2 h-3.5 w-3.5" />View Pipeline
                </Button>
              </div>
            </div>
          </TabsContent>

          {/* Resume Tab */}
          <TabsContent value="resume" className="mt-0 p-5 space-y-4">
          {(() => {
            if (candidate.resumeUrl && candidate.resumeUrl.trim() !== '') {
              let displayResumeUrl = candidate.resumeUrl;
              try {
                const url = new URL(candidate.resumeUrl);
                if (url.hostname === 'localhost' || url.hostname === '127.0.0.1') {
                  displayResumeUrl = `${window.location.origin}${url.pathname}${url.search}`;
                }
              } catch {
                if (!candidate.resumeUrl.startsWith('http')) {
                  displayResumeUrl = `${window.location.origin}${candidate.resumeUrl.startsWith('/') ? candidate.resumeUrl : '/' + candidate.resumeUrl}`;
                }
              }
              return (
                <div className="flex items-center gap-2 rounded-md border px-3 py-2 bg-muted/20">
                  <FileText className="h-4 w-4 text-primary" />
                  <span className="text-sm font-medium flex-1 truncate">{displayResumeUrl}</span>
                  <Button variant="ghost" size="sm" onClick={() => window.open(displayResumeUrl, '_blank')}>
                    <ExternalLink className="h-3.5 w-3.5 mr-1.5" /> Open
                  </Button>
                </div>
              );
            }
            
            return (
              <div className="flex items-center gap-2 rounded-md border px-4 py-3 bg-primary/5">
                <FileText className="h-5 w-5 text-primary" />
                <div className="flex-1">
                  <p className="text-sm font-semibold">Auto-Generated Resume</p>
                  <p className="text-xs text-muted-foreground">Candidate hasn't uploaded a file. Showing data extracted from their profile.</p>
                </div>
                <Button variant="outline" size="sm" onClick={() => window.print()}>
                  Download PDF
                </Button>
              </div>
            );
          })()}
            <Card className="print:shadow-none print:border-none print:m-0 print:p-0">
              <CardContent className="p-6 space-y-6 print:p-0">
              <div>
                <h3 className="text-lg font-bold">{candidate.firstName} {candidate.lastName}</h3>
                <p className="text-sm text-muted-foreground mt-1">{candidate.currentJobTitle || 'Professional Profile'}</p>
              </div>
              <Separator />
              <div>
                <h4 className="text-sm font-semibold mb-4 flex items-center gap-2"><Briefcase className="h-4 w-4 text-primary" /> Work Experience</h4>
                <div className="space-y-4">
                  {candidate.experience && candidate.experience.length > 0 ? (
                    candidate.experience.map((exp, idx) => (
                      <div key={idx} className="relative pl-4 before:absolute before:left-0 before:top-1 before:bottom-0 before:w-0.5 before:bg-muted">
                        <div className="flex justify-between items-start mb-1">
                          <p className="text-xs font-bold">{exp.jobTitle}</p>
                          <span className="text-[10px] text-muted-foreground">{new Date(exp.fromDate).getFullYear()} - {exp.isCurrent ? 'Present' : (exp.toDate ? new Date(exp.toDate).getFullYear() : '—')}</span>
                        </div>
                        <p className="text-[11px] text-primary mb-1">{exp.company}</p>
                        <p className="text-[10px] text-muted-foreground line-clamp-2">{exp.description}</p>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-muted-foreground italic">No work experience listed.</p>
                  )}
                </div>
              </div>
              <Separator />
              <div>
                <h4 className="text-sm font-semibold mb-4 flex items-center gap-2"><GraduationCap className="h-4 w-4 text-primary" /> Education</h4>
                <div className="space-y-4">
                  {candidate.educationList && candidate.educationList.length > 0 ? (
                    candidate.educationList.map((edu, idx) => (
                      <div key={idx} className="relative pl-4 before:absolute before:left-0 before:top-1 before:bottom-0 before:w-0.5 before:bg-muted">
                        <div className="flex justify-between items-start mb-1">
                          <p className="text-xs font-bold">{edu.degree} {edu.fieldOfStudy ? `in ${edu.fieldOfStudy}` : ''}</p>
                          <span className="text-[10px] text-muted-foreground">
                            {edu.startDate ? new Date(edu.startDate).getFullYear() : '—'} - {edu.isCurrentlyStudying ? 'Present' : (edu.endDate ? new Date(edu.endDate).getFullYear() : '—')}
                          </span>
                        </div>
                        <p className="text-[11px] text-primary mb-1">{edu.institutionName}</p>
                        {edu.grade && <p className="text-[10px] text-muted-foreground font-medium">Grade: {edu.grade}</p>}
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-muted-foreground italic">No education details listed.</p>
                  )}
                </div>
              </div>
            </CardContent></Card>
          </TabsContent>

          {/* Hiring Pipeline Tab */}
          <TabsContent value="pipeline" className="mt-0 p-5 space-y-5">
            <div className="text-xs text-muted-foreground">
              Pipeline for <span className="font-medium text-foreground">{candidate.currentJobTitle}</span> · <span className="font-medium text-foreground">{candidate.firstName} {candidate.lastName}</span>
            </div>
            <div className="flex rounded-lg overflow-hidden">
              {PIPELINE_STAGES.map((s, i) => (
                <div key={s} className={cn('flex-1 py-2.5 text-center text-[10px] font-medium capitalize transition-colors cursor-pointer', i <= currentIdx ? 'text-white' : 'text-muted-foreground bg-muted')}
                  style={i <= currentIdx ? { backgroundColor: STAGE_COLORS[s] } : undefined}
                  onClick={() => {
                    const stageIds: Record<string, number> = { 
                      'new applied': 19, applied: 1, screening: 2, 'phone interview': 3, 
                      'technical round': 4, 'hr round': 5, offer: 7, hired: 9 
                    }
                    const sId = stageIds[s.toLowerCase()];
                    if (sId) handleMoveStage(sId, s);
                  }}>
                  {s}
                </div>
              ))}
            </div>


            <Separator />
            
            <div className="space-y-4">
              <p className="text-sm font-semibold">Stage Evaluation History</p>
              <div className="space-y-3">
                {PIPELINE_STAGES.map((stage, i) => {
                  const hist = candidate.evaluationHistory?.find(h => h.stageName?.toLowerCase() === stage.toLowerCase())
                  const isCompleted = i < currentIdx
                  const isCurrent = i === currentIdx
                  const isFuture = i > currentIdx

                  return (
                    <div key={stage} className={cn('rounded-lg border p-3 transition-colors', isCurrent && 'border-primary/30 bg-primary/5', isFuture && 'opacity-40')}>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <div className={cn('h-6 w-6 rounded-full flex items-center justify-center text-[9px] font-bold',
                            isCompleted ? 'bg-primary text-primary-foreground' : isCurrent ? 'bg-primary/20 text-primary ring-2 ring-primary/30' : 'bg-muted text-muted-foreground'
                          )}>
                            {isCompleted ? <CheckCircle2 className="h-3.5 w-3.5" /> : i + 1}
                          </div>
                          <span className="text-xs font-semibold capitalize">{stage}</span>
                          {isCurrent && <Badge variant="outline" className="text-[8px]">Current</Badge>}
                        </div>
                        {(isCompleted || isCurrent) && (
                          <div className="flex items-center gap-1">
                            {isCurrent ? (
                              <div className="flex gap-0.5">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <Star key={star} className={cn('h-3.5 w-3.5 cursor-pointer', star <= rating ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/30')} onClick={() => handleUpdateRating(star)} />
                                ))}
                                <span className="text-[10px] text-muted-foreground ml-1">{rating}/5</span>
                              </div>
                            ) : (
                              hist && <><Stars count={hist.statusRating || 0} /><span className="text-[10px] text-muted-foreground ml-1">{hist.statusRating || 0}/5</span></>
                            )}
                          </div>
                        )}
                      </div>
                      
                      {(isCompleted || isCurrent) && (
                        <div className="ml-8 space-y-2">
                          <p className="text-xs text-muted-foreground">{hist?.feedback || (isCompleted ? 'Moved to stage successfully' : 'Pending action')}</p>
                          <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                            <span className="font-medium text-foreground">{hist?.processedBy || 'System'}</span><span>·</span><span>{hist?.timestamp ? new Date(hist.timestamp).toLocaleDateString() : 'Just now'}</span>
                          </div>

                          {/* Extra notes from database - filtered for uniqueness */}
                          {Array.from(new Set((hist?.notes || []).map((n: any) => n.noteText))).map((noteText: any) => {
                            const n = hist?.notes?.find((note: any) => note.noteText === noteText);
                            if (!n) return null;
                            return (
                              <div key={n.noteId} className="rounded-md bg-muted/50 p-2 mt-1">
                                <p className="text-xs">{n.noteText}</p>
                                <p className="text-[10px] text-muted-foreground mt-0.5">{n.createdBy} · {new Date(n.createdDate).toLocaleString()}</p>
                              </div>
                            );
                          })}

                          {/* Before moving actions for current stage */}
                          {isCurrent && nextStage && (
                            <div className="rounded-md border border-primary/20 bg-primary/5 p-3 space-y-2 mt-2">
                              <p className="text-[10px] font-semibold opacity-70 uppercase">Before moving to {nextStage}:</p>
                              <div className="flex gap-2 flex-wrap">
                                <Button size="sm" variant="outline" className="text-[10px] h-6 px-2" onClick={() => setIsModalOpen(true)}><Calendar className="mr-1 h-3 w-3" />Schedule</Button>
                                <Button size="sm" variant="outline" className="text-[10px] h-6 px-2" onClick={() => setActiveTab('assessments')}><CheckCircle2 className="mr-1 h-3 w-3" />Quiz</Button>
                                <Button size="sm" variant="outline" className="text-[10px] h-6 px-2"><Send className="mr-1 h-3 w-3" />Update</Button>
                              </div>
                            </div>
                          )}

                          {/* Add note for this stage (This also moves to next stage) */}
                          {isCurrent && (
                            <div className="flex gap-2 mt-3 pt-2 border-t border-dashed">
                              <Input 
                                value={newNote} 
                                onChange={(e) => setNewNote(e.target.value)} 
                                placeholder="Add feedback..." 
                                className="h-7 text-xs flex-1 bg-background"
                                onKeyDown={(e) => { if (e.key === 'Enter') handleAddNote() }} 
                              />
                              {newNote.trim() && (
                                <Button 
                                  size="sm" 
                                  className="h-7 text-xs px-4 font-semibold" 
                                  onClick={() => handleAddNote()} 
                                  disabled={moveLoading}
                                >
                                  {moveLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : 'Add'}
                                </Button>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                      {isFuture && <p className="ml-8 text-[10px] text-muted-foreground italic">Pending — not yet reached</p>}
                    </div>
                  )
                })}
              </div>
            </div>
          </TabsContent>

          {/* Interviews Tab */}
          <TabsContent value="interviews" className="mt-0 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold">Interview List</p>
              <Button size="sm" variant="outline" className="text-xs" onClick={() => setIsModalOpen(true)}>Schedule Interview</Button>
            </div>
            {candidate.interviewRounds?.map((iv: any, i: number) => (
              <Card key={i} className="overflow-hidden border-l-4 border-l-primary">
                <CardContent className="p-4 flex items-center gap-4">
                  <div className="flex-1">
                    <p className="text-sm font-bold">{iv.interviewerName}</p>
                    <p className="text-xs text-muted-foreground">{iv.interviewSchedule}</p>
                  </div>
                  <Badge variant="outline" className="text-[10px]">{iv.location}</Badge>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          {/* Assessments Tab */}
          <TabsContent value="assessments" className="mt-0">
            <AssessmentsTab candidateId={candidate.candidateId} />
          </TabsContent>
        </ScrollArea>
      </Tabs>
      <ModalManager
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveWorkflowEvent}
        candidateId={candidate.candidateId}
        candidateName={`${candidate.firstName} ${candidate.lastName}`}
        jobTitle={candidate.currentJobTitle}
      />
    </div>
  )
}
