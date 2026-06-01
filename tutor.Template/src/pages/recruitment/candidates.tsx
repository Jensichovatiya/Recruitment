import { useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Sheet, SheetContent } from '@/components/ui/sheet'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Progress } from '@/components/ui/progress'
import {
  Plus, Mail, Phone, Globe, MapPin, Briefcase, GraduationCap,
  Star, Send, Calendar, Clock, FileText, Download,
  Search, ExternalLink, CheckCircle2, ArrowRight, MoreHorizontal, Eye, Pencil, Trash2 as TrashIcon, Users
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

/* ══════════════════════════════════════════════════════════════════════════
   DATA
   ══════════════════════════════════════════════════════════════════════════ */

interface Candidate {
  id: string; name: string; email: string; phone: string; appliedFor: string
  source: string; stage: string; score: number; experience: string
  location: string; appliedDate: string; tags: string[]
  // Detail fields
  origin: string; website: string; candidateId: string
  address: string; currentJobTitle: string; highestQualification: string
  expectedSalary: string; currentSalary: string; skills: string[]
  resumeUrl: string; stageHistory: { stage: string; date: string; by: string }[]
  interviews: { id: string; date: string; time: string; type: string; round: string; interviewer: string; room: string; status: string }[]
  notes: { id: string; user: string; initials: string; date: string; text: string; replies?: { user: string; initials: string; date: string; text: string }[] }[]
}

const STAGE_COLORS: Record<string, string> = {
  applied: '#3b82f6', screening: '#f59e0b', interview: '#8b5cf6', offer: '#f97316', hired: '#10b981', rejected: '#ef4444',
}
const PIPELINE_STAGES = ['applied', 'screening', 'interview', 'offer', 'hired']

const candidates: Candidate[] = [
  {
    id: 'CND-001', name: 'Cody Fisher', email: 'codyfisherpolaakes@email.com', phone: '+62 7883-9769', appliedFor: 'UI/UX Designer',
    source: 'linkedin', stage: 'screening', score: 85, experience: '3 Year', location: 'Purwokerto', appliedDate: '2026-03-22',
    tags: ['Communication', 'Leadership', 'Design Thinking'], origin: 'THL_S_CPR', website: 'www.hello-cody.com',
    candidateId: 'CND-001', address: '683 Coventry Court, Gulfport, USA, Mississippi, 39501',
    currentJobTitle: 'UI/UX Designer', highestQualification: 'Bachelors in Engineering',
    expectedSalary: '', currentSalary: '', skills: ['Communication', 'Leadership', 'Design Thinking'],
    resumeUrl: 'Cody_Fisher_Resume.pdf',
    stageHistory: [
      { stage: 'applied', date: 'Mar 1, 2026', by: 'System' },
      { stage: 'screening', date: 'Mar 5, 2026', by: 'Sneha Patel' },
    ],
    interviews: [
      { id: 'i1', date: 'Mar 16, 2021 (Tuesday)', time: '3:30 - 4:00PM', type: 'Written Test - Grade', round: '1-hour Interview', interviewer: 'Amit Patel', room: 'Summit Room III', status: 'upcoming' },
    ],
    notes: [
      { id: 'n1', user: 'Amit Patel', initials: 'BF', date: '13 Mar 2021 • 04:23 PM', text: 'Completed successfully interview for this stage.',
        replies: [{ user: 'Andi R. Hardiansyah', initials: 'AH', date: '8 Mar 2021 • 10:23 PM', text: 'Submitted for client review. Needs to move based on the decision.' }] },
    ],
  },
  { id: 'CND-002', name: 'Darlene Robertson', email: 'darlene@email.com', phone: '+1 555-0102', appliedFor: 'Senior React Developer', source: 'referral', stage: 'screening', score: 78, experience: '4 years', location: 'Chicago', appliedDate: '2026-03-20', tags: [], origin: '', website: '', candidateId: 'CND-002', address: '', currentJobTitle: 'React Developer', highestQualification: 'Masters', expectedSalary: '', currentSalary: '', skills: ['React', 'TypeScript'], resumeUrl: '', stageHistory: [], interviews: [], notes: [] },
  { id: 'CND-003', name: 'Jenny Wilson', email: 'jenny@email.com', phone: '+1 555-0103', appliedFor: 'DevOps Engineer', source: 'career-page', stage: 'interview', score: 88, experience: '5 years', location: 'Remote', appliedDate: '2026-03-19', tags: ['strong'], origin: '', website: '', candidateId: 'CND-003', address: '', currentJobTitle: 'DevOps Lead', highestQualification: 'Bachelors', expectedSalary: '', currentSalary: '', skills: ['AWS', 'Docker', 'K8s'], resumeUrl: '', stageHistory: [], interviews: [], notes: [] },
  { id: 'CND-004', name: 'Ahmad Rafi S.', email: 'ahmad@email.com', phone: '+62 555-0104', appliedFor: 'Product Manager', source: 'linkedin', stage: 'applied', score: 72, experience: '6 years', location: 'Jakarta', appliedDate: '2026-03-18', tags: [], origin: '', website: '', candidateId: 'CND-004', address: '', currentJobTitle: 'Product Manager', highestQualification: 'MBA', expectedSalary: '', currentSalary: '', skills: ['Product Strategy'], resumeUrl: '', stageHistory: [], interviews: [], notes: [] },
  { id: 'CND-005', name: 'Brooklyn Simmons', email: 'brooklyn@email.com', phone: '+1 555-0105', appliedFor: 'Marketing Manager', source: 'job-board', stage: 'applied', score: 80, experience: '3 years', location: 'LA', appliedDate: '2026-03-17', tags: [], origin: '', website: '', candidateId: 'CND-005', address: '', currentJobTitle: 'Marketing Lead', highestQualification: 'Bachelors', expectedSalary: '', currentSalary: '', skills: ['SEO', 'Content'], resumeUrl: '', stageHistory: [], interviews: [], notes: [] },
  { id: 'CND-006', name: 'Bessie Cooper', email: 'bessie@email.com', phone: '+1 555-0106', appliedFor: 'Data Analyst', source: 'agency', stage: 'interview', score: 82, experience: '4 years', location: 'NY', appliedDate: '2026-03-16', tags: [], origin: '', website: '', candidateId: 'CND-006', address: '', currentJobTitle: 'Analyst', highestQualification: 'Masters', expectedSalary: '', currentSalary: '', skills: ['SQL', 'Python'], resumeUrl: '', stageHistory: [], interviews: [], notes: [] },
  { id: 'CND-007', name: 'Marvin McKinney', email: 'marvin@email.com', phone: '+1 555-0107', appliedFor: 'Backend Developer', source: 'referral', stage: 'screening', score: 86, experience: '5 years', location: 'Remote', appliedDate: '2026-03-15', tags: ['strong'], origin: '', website: '', candidateId: 'CND-007', address: '', currentJobTitle: 'Backend Dev', highestQualification: 'Bachelors', expectedSalary: '', currentSalary: '', skills: ['Node.js', 'Go'], resumeUrl: '', stageHistory: [], interviews: [], notes: [] },
  { id: 'CND-008', name: 'Jacob Jones', email: 'jacob@email.com', phone: '+1 555-0108', appliedFor: 'QA Engineer', source: 'linkedin', stage: 'applied', score: 74, experience: '2 years', location: 'Seattle', appliedDate: '2026-03-14', tags: [], origin: '', website: '', candidateId: 'CND-008', address: '', currentJobTitle: 'QA', highestQualification: 'Bachelors', expectedSalary: '', currentSalary: '', skills: ['Selenium', 'Jest'], resumeUrl: '', stageHistory: [], interviews: [], notes: [] },
  { id: 'CND-009', name: 'Theresa Webb', email: 'theresa@email.com', phone: '+1 555-0109', appliedFor: 'Graphic Designer', source: 'career-page', stage: 'interview', score: 90, experience: '7 years', location: 'Portland', appliedDate: '2026-03-13', tags: ['strong'], origin: '', website: '', candidateId: 'CND-009', address: '', currentJobTitle: 'Senior Designer', highestQualification: 'MFA', expectedSalary: '', currentSalary: '', skills: ['Figma', 'AI', 'PS'], resumeUrl: '', stageHistory: [], interviews: [], notes: [] },
  { id: 'CND-010', name: 'Diana Jane', email: 'diana@email.com', phone: '+1 555-0110', appliedFor: 'Content Writer', source: 'walk-in', stage: 'applied', score: 68, experience: '1 year', location: 'Austin', appliedDate: '2026-03-12', tags: [], origin: '', website: '', candidateId: 'CND-010', address: '', currentJobTitle: 'Writer', highestQualification: 'BA English', expectedSalary: '', currentSalary: '', skills: ['Writing', 'SEO'], resumeUrl: '', stageHistory: [], interviews: [], notes: [] },
]

/* Stars */
function Stars({ count, max = 5 }: { count: number; max?: number }) {
  return <div className="flex gap-0.5">{Array.from({ length: max }, (_, i) => <Star key={i} className={cn('h-3 w-3', i < count ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/30')} />)}</div>
}

/* ══════════════════════════════════════════════════════════════════════════
   CANDIDATE TABLE ROW
   ══════════════════════════════════════════════════════════════════════════ */

/* Candidate table row — full width with columns */

/* ══════════════════════════════════════════════════════════════════════════
   DETAIL PANEL — 4 TABS
   ══════════════════════════════════════════════════════════════════════════ */

/* Tab 1: Details */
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
          <a href="#" className="text-sm text-primary hover:underline">{value}</a>
        ) : (
          <p className={cn('text-sm font-medium mt-0.5', isPrimary && 'text-primary')}>{value || '—'}</p>
        )}
      </div>
    </div>
  )
}

function DetailsTab({ c, onMoveStage, onSwitchTab }: { c: Candidate; onMoveStage: () => void; onSwitchTab: (tab: string) => void }) {
  return (
    <div className="p-5 space-y-6">
      {/* Basic Information */}
      <div>
        <h4 className="text-sm font-semibold mb-4">Basic Information</h4>
        <div className="grid grid-cols-2 gap-4">
          <DetailField icon={Star} label="Name" value={c.name} />
          <DetailField icon={Mail} label="Email" value={c.email} isLink />
          <DetailField icon={MapPin} label="Origin" value={c.origin || 'Not specified'} />
          <DetailField icon={Phone} label="Sourced" value={c.phone} />
          <DetailField icon={FileText} label="Candidate ID" value={c.candidateId} />
          <DetailField icon={Globe} label="Website" value={c.website || 'Not provided'} isLink={!!c.website} />
        </div>
        {c.address && (
          <div className="mt-4 flex items-start gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-muted"><MapPin className="h-4 w-4 text-muted-foreground" /></div>
            <div><p className="text-[10px] text-muted-foreground uppercase tracking-wide font-medium">Address</p><p className="text-sm font-medium mt-0.5">{c.address}</p></div>
          </div>
        )}
      </div>

      <Separator />

      {/* Professional Details */}
      <div>
        <h4 className="text-sm font-semibold mb-4">Professional Details</h4>
        <div className="grid grid-cols-2 gap-4">
          <DetailField icon={Briefcase} label="Current Job Title" value={c.currentJobTitle || '—'} />
          <DetailField icon={GraduationCap} label="Highest Qualification" value={c.highestQualification || '—'} />
          <DetailField icon={Star} label="Expected Salary" value={c.expectedSalary || 'Not Set'} />
          <DetailField icon={Star} label="Current Salary" value={c.currentSalary || 'Not Set'} />
          <DetailField icon={Clock} label="Experience in Years" value={c.experience} isPrimary />
          <DetailField icon={FileText} label="Source ID" value={`${c.id.toLowerCase().replace('cnd-00', '')}_${c.name.split(' ')[1]?.toLowerCase() || 'user'}`} />
        </div>
      </div>

      <Separator />

      {/* About / Skill Set */}
      <div>
        <h4 className="text-sm font-semibold mb-3">About Info</h4>
        <p className="text-xs text-muted-foreground leading-relaxed mb-4">
          Highly knowledgeable about the company's applications and processes. Experienced {c.currentJobTitle || 'professional'} with {c.experience} in the industry.
        </p>
        <h4 className="text-sm font-semibold mb-2">Skill Set</h4>
        <div className="flex gap-2 flex-wrap">
          {c.skills.length > 0 ? c.skills.map((s) => (
            <Badge key={s} className="text-xs px-3 py-1">{s}</Badge>
          )) : (
            <p className="text-xs text-muted-foreground">No skills listed</p>
          )}
        </div>
      </div>

      <Separator />

      {/* Quick Actions — all functional */}
      <div>
        <h4 className="text-sm font-semibold mb-3">Quick Actions</h4>
        <div className="grid grid-cols-2 gap-2">
          <Button variant="outline" size="sm" className="text-xs justify-start" onClick={() => { window.open(`mailto:${c.email}?subject=Regarding your application for ${c.appliedFor}`); toast.success('Opening email client') }}>
            <Mail className="mr-2 h-3.5 w-3.5" />Send Email
          </Button>
          <Button variant="outline" size="sm" className="text-xs justify-start" onClick={() => { window.open(`tel:${c.phone}`); toast.success('Initiating call') }}>
            <Phone className="mr-2 h-3.5 w-3.5" />Call
          </Button>
          <Button variant="outline" size="sm" className="text-xs justify-start" onClick={() => onSwitchTab('interviews')}>
            <Calendar className="mr-2 h-3.5 w-3.5" />Schedule Interview
          </Button>
          <Button variant="outline" size="sm" className="text-xs justify-start" onClick={onMoveStage}>
            <ArrowRight className="mr-2 h-3.5 w-3.5" />Move Stage
          </Button>
          <Button variant="outline" size="sm" className="text-xs justify-start" onClick={() => onSwitchTab('resume')}>
            <FileText className="mr-2 h-3.5 w-3.5" />View Resume
          </Button>
          <Button variant="outline" size="sm" className="text-xs justify-start" onClick={() => onSwitchTab('pipeline')}>
            <CheckCircle2 className="mr-2 h-3.5 w-3.5" />View Pipeline
          </Button>
        </div>
      </div>
    </div>
  )
}

/* Tab 2: Resume */
function ResumeTab({ c }: { c: Candidate }) {
  return (
    <div className="p-4 space-y-4">
      {c.resumeUrl && (
        <div className="flex items-center gap-2 rounded-md border px-3 py-2 overflow-hidden bg-muted/20">
          <FileText className="h-4 w-4 text-primary shrink-0" />
          <span className="text-sm font-medium flex-1 truncate min-w-0" title={c.resumeUrl}>{c.resumeUrl.split('/').pop() || 'Resume'}</span>
          <Button size="sm" className="shrink-0 whitespace-nowrap" asChild>
            <a href={c.resumeUrl} target="_blank" download rel="noreferrer">
              <Download className="mr-1.5 h-3.5 w-3.5" /> Download
            </a>
          </Button>
        </div>
      )}
      <Card><CardContent className="p-6 space-y-4">
        <h3 className="text-lg font-bold">{c.name}</h3>
        <p className="text-sm text-muted-foreground">{c.currentJobTitle} with Human Centered Design Approach</p>
        <Separator />
        <div><p className="font-semibold text-sm mb-1">Profile</p><p className="text-xs text-muted-foreground leading-relaxed">Experienced {c.currentJobTitle} with {c.experience} of experience in creating user-centric digital products. Strong background in design thinking, prototyping, and cross-functional collaboration.</p></div>
        <div><p className="font-semibold text-sm mb-1">Experience</p>
          <div className="space-y-2">
            <div><p className="text-xs font-medium">Senior {c.currentJobTitle} · Current Company</p><p className="text-[10px] text-muted-foreground">2023 - Present</p><p className="text-xs text-muted-foreground mt-0.5">Led design initiatives across multiple product lines.</p></div>
            <div><p className="text-xs font-medium">{c.currentJobTitle} · Previous Company</p><p className="text-[10px] text-muted-foreground">2020 - 2023</p><p className="text-xs text-muted-foreground mt-0.5">Designed and shipped key product features.</p></div>
          </div>
        </div>
        <div><p className="font-semibold text-sm mb-1">Education</p><p className="text-xs">{c.highestQualification || 'Bachelor\'s Degree'}</p><p className="text-[10px] text-muted-foreground">University · 2016 - 2020</p></div>
      </CardContent></Card>
    </div>
  )
}

/* Tab 3: Hiring Pipeline */
/* ── Per-stage evaluation data ─────────────────────────────────────────── */
const STAGE_EVAL: Record<string, { note: string; rating: number; by: string; date: string; action?: string }> = {
  applied: { note: 'Application received via career page. Resume looks strong.', rating: 4, by: 'System', date: 'Apr 10, 2026' },
  screening: { note: 'Phone screening completed. Good communication, meets basic requirements.', rating: 3, by: 'Kavita Joshi', date: 'Apr 12, 2026', action: 'interview' },
  interview: { note: 'Technical interview scheduled. Candidate showed strong problem-solving skills.', rating: 4, by: 'Amit Patel', date: 'Apr 15, 2026', action: 'quiz' },
  offer: { note: 'Offer letter prepared. Salary negotiation in progress.', rating: 5, by: 'Sneha Patel', date: 'Apr 18, 2026' },
  hired: { note: 'Offer accepted. Onboarding scheduled for next Monday.', rating: 5, by: 'HR System', date: 'Apr 20, 2026' },
}

function HiringPipelineTab({ c, onMoveStage }: { c: Candidate; onMoveStage: () => void }) {
  const currentIdx = PIPELINE_STAGES.indexOf(c.stage)
  const [newNote, setNewNote] = useState('')
  const [stageNotes, setStageNotes] = useState<Record<string, { text: string; by: string; date: string }[]>>({})
  const [showSchedule, setShowSchedule] = useState(false)

  const nextStage = PIPELINE_STAGES[currentIdx + 1] || null
  const nextNeedsInterview = nextStage === 'interview' || nextStage === 'offer'
  const nextNeedsQuiz = nextStage === 'screening' || nextStage === 'interview'

  const addNote = (stage: string) => {
    if (!newNote.trim()) return
    const existing = stageNotes[stage] || []
    setStageNotes({ ...stageNotes, [stage]: [...existing, { text: newNote, by: 'You', date: 'Just now' }] })
    setNewNote('')
    toast.success('Note added')
  }

  return (
    <div className="p-4 space-y-5">
      {/* Header */}
      <div className="text-xs text-muted-foreground">
        Pipeline for <span className="font-medium text-foreground">{c.appliedFor}</span> · <span className="font-medium text-foreground">{c.name}</span>
      </div>

      {/* Pipeline bar */}
      <div className="flex rounded-lg overflow-hidden">
        {PIPELINE_STAGES.map((s, i) => (
          <div key={s} className={cn('flex-1 py-2.5 text-center text-[10px] font-medium capitalize transition-colors', i <= currentIdx ? 'text-white' : 'text-muted-foreground bg-muted')}
            style={i <= currentIdx ? { backgroundColor: STAGE_COLORS[s] } : undefined}>
            {s}
          </div>
        ))}
      </div>

      {/* Current stage info */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Badge style={{ backgroundColor: STAGE_COLORS[c.stage] }} className="text-white text-[10px] capitalize">{c.stage}</Badge>
              <span className="text-xs font-medium">Current Stage</span>
            </div>
            <Button variant="outline" size="sm" onClick={onMoveStage} disabled={c.stage === 'hired' || c.stage === 'rejected'} className="text-xs">
              {c.stage === 'hired' ? 'Hired' : c.stage === 'rejected' ? 'Rejected' : <><ArrowRight className="mr-1.5 h-3.5 w-3.5" />Move to {nextStage ? nextStage.charAt(0).toUpperCase() + nextStage.slice(1) : 'Next'}</>}
            </Button>
          </div>

          {/* Next stage actions */}
          {nextStage && c.stage !== 'hired' && c.stage !== 'rejected' && (
            <div className="rounded-md border border-primary/20 bg-primary/5 p-3 space-y-2">
              <p className="text-xs font-semibold">Before moving to {nextStage}:</p>
              <div className="flex gap-2 flex-wrap">
                {nextNeedsInterview && (
                  <Button size="sm" variant="outline" className="text-xs h-7" onClick={() => { setShowSchedule(!showSchedule) }}>
                    <Calendar className="mr-1.5 h-3 w-3" />Schedule Interview
                  </Button>
                )}
                {nextNeedsQuiz && (
                  <Button size="sm" variant="outline" className="text-xs h-7" asChild>
                    <Link to="/recruitment/integrations" target="_blank"><CheckCircle2 className="mr-1.5 h-3 w-3" />Assign Quiz</Link>
                  </Button>
                )}
                <Button size="sm" variant="outline" className="text-xs h-7" onClick={() => { window.open(`mailto:${c.email}?subject=Update on your application for ${c.appliedFor}`) }}>
                  <Send className="mr-1.5 h-3 w-3" />Send Update
                </Button>
              </div>

              {/* Quick schedule form */}
              {showSchedule && (
                <div className="mt-2 rounded-md border p-3 space-y-2 bg-background">
                  <p className="text-xs font-medium">Quick Schedule</p>
                  <div className="grid grid-cols-2 gap-2">
                    <Button size="sm" variant="outline" className="text-xs h-8 justify-start" onClick={() => { toast.success('Video call scheduled'); setShowSchedule(false) }}>
                      <ExternalLink className="mr-1.5 h-3 w-3" />Video Call (Meet)
                    </Button>
                    <Button size="sm" variant="outline" className="text-xs h-8 justify-start" onClick={() => { toast.success('In-person meeting scheduled'); setShowSchedule(false) }}>
                      <Users className="mr-1.5 h-3 w-3" />In-Person Meeting
                    </Button>
                    <Button size="sm" variant="outline" className="text-xs h-8 justify-start" onClick={() => { toast.success('Phone interview scheduled'); setShowSchedule(false) }}>
                      <Phone className="mr-1.5 h-3 w-3" />Phone Interview
                    </Button>
                    <Button size="sm" variant="outline" className="text-xs h-8 justify-start" asChild>
                      <Link to="/recruitment/calendar">
                        <Calendar className="mr-1.5 h-3 w-3" />Open Calendar
                      </Link>
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      <Separator />

      {/* Per-stage evaluation timeline */}
      <div>
        <p className="text-sm font-semibold mb-3">Stage Evaluation History</p>
        <div className="space-y-3">
          {PIPELINE_STAGES.map((stage, i) => {
            const eval_ = STAGE_EVAL[stage]
            const isCompleted = i < currentIdx
            const isCurrent = i === currentIdx
            const isFuture = i > currentIdx
            const extraNotes = stageNotes[stage] || []

            return (
              <div key={stage} className={cn('rounded-lg border p-3 transition-colors', isCurrent && 'border-primary/30 bg-primary/5', isFuture && 'opacity-40')}>
                {/* Stage header */}
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className={cn('h-6 w-6 rounded-full flex items-center justify-center text-[9px] font-bold',
                      isCompleted ? 'bg-primary text-primary-foreground' :
                      isCurrent ? 'bg-primary/20 text-primary ring-2 ring-primary/30' :
                      'bg-muted text-muted-foreground'
                    )}>
                      {isCompleted ? <CheckCircle2 className="h-3.5 w-3.5" /> : i + 1}
                    </div>
                    <span className="text-xs font-semibold capitalize">{stage}</span>
                    {isCurrent && <Badge variant="outline" className="text-[8px]">Current</Badge>}
                  </div>
                  {(isCompleted || isCurrent) && eval_ && (
                    <div className="flex items-center gap-1">
                      <Stars count={eval_.rating} />
                      <span className="text-[10px] text-muted-foreground ml-1">{eval_.rating}/5</span>
                    </div>
                  )}
                </div>

                {/* Evaluation content */}
                {(isCompleted || isCurrent) && eval_ && (
                  <div className="ml-8 space-y-2">
                    <p className="text-xs text-muted-foreground">{eval_.note}</p>
                    <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                      <span className="font-medium text-foreground">{eval_.by}</span>
                      <span>·</span>
                      <span>{eval_.date}</span>
                    </div>

                    {/* Extra notes added by user */}
                    {extraNotes.map((n, ni) => (
                      <div key={ni} className="rounded-md bg-muted/50 p-2 mt-1">
                        <p className="text-xs">{n.text}</p>
                        <p className="text-[10px] text-muted-foreground mt-0.5">{n.by} · {n.date}</p>
                      </div>
                    ))}

                    {/* Add note for this stage */}
                    {isCurrent && (
                      <div className="flex gap-2 mt-2">
                        <Input value={newNote} onChange={(e) => setNewNote(e.target.value)} placeholder="Add a note for this stage..." className="h-7 text-xs flex-1"
                          onKeyDown={(e) => { if (e.key === 'Enter') addNote(stage) }} />
                        <Button size="sm" className="h-7 text-xs px-2" onClick={() => addNote(stage)} disabled={!newNote.trim()}>Add</Button>
                      </div>
                    )}
                  </div>
                )}

                {/* Future stage — empty */}
                {isFuture && <p className="ml-8 text-[10px] text-muted-foreground italic">Pending — not yet reached</p>}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

/* Tab 4: Interviews */
function InterviewsTab({ c }: { c: Candidate }) {
  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold">Interview List</p>
        <Button size="sm" variant="outline" className="text-xs"><Plus className="mr-1 h-3.5 w-3.5" />Add Schedule Interview</Button>
      </div>
      {c.interviews.length > 0 ? c.interviews.map((iv) => (
        <div key={iv.id} className="space-y-2">
          <p className="text-xs text-muted-foreground font-medium">{iv.date}</p>
          <div className="flex items-center gap-4 rounded-lg border p-3">
            <Avatar size="sm"><AvatarFallback className="text-[10px]">{iv.interviewer.split(' ').map((n) => n[0]).join('')}</AvatarFallback></Avatar>
            <div className="flex-1">
              <p className="text-sm font-medium">{iv.interviewer}</p>
              <p className="text-xs text-muted-foreground">{iv.round}</p>
            </div>
            <div className="text-right shrink-0">
              <p className="text-sm font-semibold">{iv.time}</p>
              <p className="text-[10px] text-muted-foreground">{iv.room}</p>
            </div>
            <Button size="sm" variant="outline" className="text-xs shrink-0">Submit Feedback</Button>
          </div>
        </div>
      )) : (
        <div className="text-center py-8 text-xs text-muted-foreground">No interviews scheduled</div>
      )}
    </div>
  )
}

/* ══════════════════════════════════════════════════════════════════════════
   DETAIL PANEL
   ══════════════════════════════════════════════════════════════════════════ */

/* Detail panel rendered inside a Sheet overlay */

/* ══════════════════════════════════════════════════════════════════════════
   MAIN PAGE
   ══════════════════════════════════════════════════════════════════════════ */

export default function CandidatesPage() {
  const [candidateList, setCandidateList] = useState(candidates)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [stageFilter, setStageFilter] = useState<string>('all')
  const [activeTab, setActiveTab] = useState('details')

  const selected = selectedId ? candidateList.find((c) => c.id === selectedId) : null

  const moveStage = (id: string) => {
    const next: Record<string, string> = { applied: 'screening', screening: 'interview', interview: 'offer', offer: 'hired' }
    setCandidateList((prev) => prev.map((c) => c.id === id && next[c.stage] ? { ...c, stage: next[c.stage] } : c))
    const c = candidateList.find((c) => c.id === id)
    if (c) { const nextStage = next[c.stage]; if (nextStage) toast.success(`${c.name} moved to ${nextStage.charAt(0).toUpperCase() + nextStage.slice(1)}`) }
  }

  const filtered = candidateList.filter((c) => {
    if (search && !c.name.toLowerCase().includes(search.toLowerCase()) && !c.appliedFor.toLowerCase().includes(search.toLowerCase())) return false
    if (stageFilter !== 'all' && c.stage !== stageFilter) return false
    return true
  })

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{filtered.length} Candidates</h1>
          <p className="text-muted-foreground text-sm">All applicants across jobs and sourcing channels</p>
        </div>
        <div className="flex gap-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search candidates..." className="h-9 text-xs pl-8 w-[200px]" />
          </div>
          <Button size="sm" asChild><Link to="/recruitment/candidates/new"><Plus className="mr-2 h-3.5 w-3.5" />Add Candidate</Link></Button>
        </div>
      </div>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          <table className="w-full">
            <thead>
              <tr className="border-b text-left">
                <th className="px-4 py-3 text-xs font-medium text-muted-foreground">Candidate</th>
                <th className="px-4 py-3 text-xs font-medium text-muted-foreground">Stage</th>
                <th className="px-4 py-3 text-xs font-medium text-muted-foreground">Rating</th>
                <th className="px-4 py-3 text-xs font-medium text-muted-foreground">Applied</th>
                <th className="px-4 py-3 text-xs font-medium text-muted-foreground">Email</th>
                <th className="px-4 py-3 text-xs font-medium text-muted-foreground w-10"></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => (
                <tr key={c.id}
                  onClick={() => setSelectedId(c.id)}
                  className={cn('border-b last:border-0 cursor-pointer transition-colors', selectedId === c.id ? 'bg-primary/5' : 'hover:bg-muted/50')}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <Avatar size="sm"><AvatarFallback className="text-[10px]">{c.name.split(' ').map((n) => n[0]).join('')}</AvatarFallback></Avatar>
                      <span className="text-sm font-medium">{c.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant="outline" className="text-[10px] gap-1.5">
                      <div className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: STAGE_COLORS[c.stage] }} />
                      {c.stage.charAt(0).toUpperCase() + c.stage.slice(1)}
                    </Badge>
                  </td>
                  <td className="px-4 py-3"><Stars count={Math.round(c.score / 20)} /></td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{c.appliedDate}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{c.email}</td>
                  <td className="px-4 py-3">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild><Button variant="ghost" size="icon-sm" onClick={(e) => e.stopPropagation()}><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => setSelectedId(c.id)}><Eye className="mr-2 h-4 w-4" />View Profile</DropdownMenuItem>
                        <DropdownMenuItem><Pencil className="mr-2 h-4 w-4" />Edit</DropdownMenuItem>
                        <DropdownMenuItem><Mail className="mr-2 h-4 w-4" />Send Email</DropdownMenuItem>
                        <DropdownMenuItem><Phone className="mr-2 h-4 w-4" />Call</DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive"><TrashIcon className="mr-2 h-4 w-4" />Delete</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && <div className="text-center py-12 text-sm text-muted-foreground">No candidates found</div>}
        </CardContent>
      </Card>

      {/* Right overlay panel (Sheet) */}
      <Sheet open={!!selected} onOpenChange={(open) => { if (!open) setSelectedId(null) }}>
        <SheetContent side="right" className="w-[520px] sm:max-w-[520px] p-0 flex flex-col gap-0">
          {selected && (
            <>
              {/* ── Profile Header ── */}
              <div className="shrink-0 bg-gradient-to-br from-primary/5 to-primary/10 px-6 pt-5 pb-4 border-b">
                <div className="flex items-start gap-4">
                  <Avatar className="h-16 w-16 border-2 border-background shadow-md">
                    <AvatarFallback className="text-xl bg-primary/20 text-primary font-bold">
                      {selected.name.split(' ').map((n) => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0 pt-1">
                    <div className="flex items-center gap-2 mb-0.5">
                      <h3 className="text-lg font-bold truncate">{selected.name}</h3>
                      <Badge className="text-[10px] px-2 py-0.5 shrink-0" style={{ backgroundColor: STAGE_COLORS[selected.stage], color: '#fff' }}>
                        {selected.stage.charAt(0).toUpperCase() + selected.stage.slice(1)}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{selected.appliedFor}</p>
                    <div className="flex items-center gap-3 mt-2">
                      <div className="flex items-center gap-1 text-xs text-muted-foreground"><Mail className="h-3 w-3" />{selected.email}</div>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground"><Phone className="h-3 w-3" />{selected.phone}</div>
                    </div>
                  </div>
                </div>
                {/* Action bar — all functional */}
                <div className="flex items-center gap-2 mt-4">
                  <Button size="sm" className="text-xs" onClick={() => { window.open(`mailto:${selected.email}?subject=Regarding your application for ${selected.appliedFor}`); toast.success('Opening email client') }}>
                    <Send className="mr-1.5 h-3.5 w-3.5" />Send Message
                  </Button>
                  <Button variant="outline" size="sm" className="text-xs" onClick={() => setActiveTab('interviews')}>
                    <Calendar className="mr-1.5 h-3.5 w-3.5" />Schedule
                  </Button>
                  <Button variant="outline" size="sm" className="text-xs" onClick={() => moveStage(selected.id)}
                    disabled={selected.stage === 'hired' || selected.stage === 'rejected'}>
                    <ArrowRight className="mr-1.5 h-3.5 w-3.5" />{selected.stage === 'hired' ? 'Hired' : 'Move Stage'}
                  </Button>
                  <div className="flex-1" />
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild><Button variant="ghost" size="icon-sm"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => { setSelectedId(null); window.location.href = `/recruitment/candidates/${selected.id}` }}><Pencil className="mr-2 h-4 w-4" />Edit Candidate</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setActiveTab('resume')}><FileText className="mr-2 h-4 w-4" />View Resume</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => { window.open(`mailto:${selected.email}`); toast.success('Opening email') }}><Mail className="mr-2 h-4 w-4" />Send Email</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => { window.open(`tel:${selected.phone}`) }}><Phone className="mr-2 h-4 w-4" />Call</DropdownMenuItem>
                      <DropdownMenuItem className="text-destructive" onClick={() => {
                        setCandidateList((prev) => prev.map((c) => c.id === selected.id ? { ...c, stage: 'rejected' } : c))
                        toast.success(`${selected.name} has been rejected`)
                      }}><TrashIcon className="mr-2 h-4 w-4" />Reject</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>

              {/* ── Score/Rating strip ── */}
              <div className="shrink-0 flex items-center gap-4 px-6 py-2.5 border-b bg-muted/30">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">Score</span>
                  <div className="flex items-center gap-1">
                    <Progress value={selected.score} className="h-1.5 w-16" />
                    <span className="text-xs font-semibold">{selected.score}%</span>
                  </div>
                </div>
                <Separator orientation="vertical" className="h-4" />
                <div className="flex items-center gap-1.5">
                  <span className="text-xs text-muted-foreground">Rating</span>
                  <Stars count={Math.round(selected.score / 20)} />
                </div>
                <Separator orientation="vertical" className="h-4" />
                <div className="flex items-center gap-1">
                  <Clock className="h-3 w-3 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">{selected.experience} exp</span>
                </div>
                <div className="flex-1" />
                <Badge variant="outline" className="text-[10px]">{selected.source}</Badge>
              </div>

              {/* ── Tabs ── */}
              <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col overflow-hidden">
                <div className="px-6 pt-3 shrink-0">
                  <TabsList className="w-auto inline-flex">
                    <TabsTrigger value="details" className="text-xs">Details</TabsTrigger>
                    <TabsTrigger value="resume" className="text-xs">Resume</TabsTrigger>
                    <TabsTrigger value="pipeline" className="text-xs">Hiring Pipeline</TabsTrigger>
                    <TabsTrigger value="interviews" className="text-xs">Interviews</TabsTrigger>
                  </TabsList>
                </div>
                <ScrollArea className="flex-1">
                  <TabsContent value="details" className="mt-0"><DetailsTab c={selected} onMoveStage={() => moveStage(selected.id)} onSwitchTab={setActiveTab} /></TabsContent>
                  <TabsContent value="resume" className="mt-0"><ResumeTab c={selected} /></TabsContent>
                  <TabsContent value="pipeline" className="mt-0"><HiringPipelineTab c={selected} onMoveStage={() => moveStage(selected.id)} /></TabsContent>
                  <TabsContent value="interviews" className="mt-0"><InterviewsTab c={selected} /></TabsContent>
                </ScrollArea>
              </Tabs>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  )
}
