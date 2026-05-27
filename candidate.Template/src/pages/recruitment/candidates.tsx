import { useState, useEffect } from 'react'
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
  Star, Send, Calendar, Clock, FileText,
  Search, ExternalLink, CheckCircle2, MoreHorizontal, Eye, Pencil, Trash2 as TrashIcon, Users,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { candidateService } from '@/operation/api/candidateService'

/* ══════════════════════════════════════════════════════════════════════════
   DATA
   ══════════════════════════════════════════════════════════════════════════ */

interface Candidate {
  id: string; name: string; email: string; phone: string; appliedFor: string
  source: string; stage: string; score: number; experience: string
  location: string; appliedDate: string; tags: string[]
  // Detail fields
  origin: string; website: string; candidateId: string | number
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

const STAGE_ID_MAP: Record<string, number> = {
  applied: 1,
  screening: 2,
  interview: 16,
  'phone interview': 3,
  'technical round': 4,
  'hr round': 5,
  offer: 17,
  hired: 18,
  hire: 18,
}

const candidates: Candidate[] = []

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

function DetailsTab({ c, onSwitchTab }: { c: Candidate; onSwitchTab: (tab: string) => void }) {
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
          <DetailField icon={FileText} label="Candidate ID" value={String(c.candidateId)} />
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

function ResumeTab({ c }: { c: Candidate }) {
  const experiences = Array.isArray(c.experience) ? c.experience : ((c as any).experienceList || []);
  const educations = (c as any).educationList || [];

  const loadScript = (src: string): Promise<void> => {
    return new Promise((resolve, reject) => {
      if (document.querySelector(`script[src="${src}"]`)) {
        resolve()
        return
      }
      const script = document.createElement('script')
      script.src = src
      script.onload = () => resolve()
      script.onerror = () => reject(new Error(`Failed to load script ${src}`))
      document.head.appendChild(script)
    })
  }

  const handleDownloadPDF = async () => {
    const fullName = c.name.trim()
    const contact = [c.email, c.phone, c.origin || c.source, c.website].filter(Boolean).join(' · ')
    const esc = (s: string) => (s || '').replace(/[<>&]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c]!))

    const expSection = experiences && experiences.length > 0
      ? `
          <h3 style="font-size: 13px; text-transform: uppercase; letter-spacing: .06em; color: #3b82f6; border-bottom: 1px solid rgba(59, 130, 246, 0.25); padding-bottom: 4px; margin: 18px 0 8px;">Work Experience</h3>
          ${experiences.map((exp: any) => {
            const fromYear = exp.fromDate ? new Date(exp.fromDate).getFullYear() : '—'
            const toYear = exp.isCurrent ? 'Present' : (exp.toDate ? new Date(exp.toDate).getFullYear() : '—')
            return `
              <div style="margin-bottom: 12px; font-size: 12px;">
                <div style="display: flex; justify-content: space-between; gap: 12px;">
                  <strong>${esc(exp.jobTitle)}</strong>
                  <span style="font-size: 11px; color: #6b7280; font-weight: normal;">${fromYear} – ${toYear}</span>
                </div>
                <div style="color: #3b82f6; font-size: 11px; margin-bottom: 2px; font-weight: 500;">${esc(exp.company)}</div>
                ${exp.description ? `<p style="margin: 4px 0; font-size: 12px; color: #4b5563;">${esc(exp.description)}</p>` : ''}
              </div>
            `
          }).join('')}
        `
      : ''

    const eduSection = educations && educations.length > 0
      ? `
          <h3 style="font-size: 13px; text-transform: uppercase; letter-spacing: .06em; color: #3b82f6; border-bottom: 1px solid rgba(59, 130, 246, 0.25); padding-bottom: 4px; margin: 18px 0 8px;">Education</h3>
          ${educations.map((edu: any) => {
            const startYear = edu.startDate ? new Date(edu.startDate).getFullYear() : '—'
            const endYear = edu.isCurrentlyStudying ? 'Present' : (edu.endDate ? new Date(edu.endDate).getFullYear() : '—')
            return `
              <div style="margin-bottom: 12px; font-size: 12px;">
                <div style="display: flex; justify-content: space-between; gap: 12px;">
                  <strong>${esc(edu.degree)}${edu.fieldOfStudy ? ' in ' + esc(edu.fieldOfStudy) : ''}</strong>
                  <span style="font-size: 11px; color: #6b7280; font-weight: normal;">${startYear} – ${endYear}</span>
                </div>
                <div style="color: #3b82f6; font-size: 11px; margin-bottom: 2px; font-weight: 500;">${esc(edu.institutionName)}</div>
                ${edu.grade ? `<p style="font-size: 10px; color: #4b5563; margin: 4px 0;">Grade: ${esc(edu.grade)}</p>` : ''}
              </div>
            `
          }).join('')}
         `
      : ''

    const aboutSection = c.origin || c.currentJobTitle || c.experience
      ? `
          <h3 style="font-size: 13px; text-transform: uppercase; letter-spacing: .06em; color: #3b82f6; border-bottom: 1px solid rgba(59, 130, 246, 0.25); padding-bottom: 4px; margin: 18px 0 8px;">About</h3>
          <p style="margin: 4px 0; font-size: 12px; color: #4b5563;">
            ${c.origin ? `Located in ${esc(c.origin)}. ` : ''}
            ${c.currentJobTitle ? `${esc(c.currentJobTitle)} with expertise in building modern products. ` : ''}
            ${c.experience && typeof c.experience === 'string' ? `Has ${esc(c.experience)} of experience. ` : ''}
          </p>
         `
      : ''

    const html = `
      <div style="font-family: system-ui, -apple-system, sans-serif; padding: 32px; color: #1f2937; line-height: 1.5; background-color: white;">
        <div style="text-align: center; margin-bottom: 20px;">
          <h1 style="font-size: 26px; margin: 0 0 6px; color: #3b82f6; font-weight: 700;">${esc(fullName)}</h1>
          <div style="font-size: 13px; color: #4b5563; font-weight: 500;">${esc(c.currentJobTitle || 'Candidate')}</div>
          <div style="font-size: 11px; color: #6b7280; margin-top: 6px;">${esc(contact)}</div>
        </div>
        ${aboutSection}
        ${expSection}
        ${eduSection}
      </div>
    `

    try {
      toast.loading('Generating PDF...', { id: 'pdf-toast' })
      await loadScript('https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js')
      
      // @ts-ignore
      const html2pdf = window.html2pdf
      if (!html2pdf) {
        throw new Error('html2pdf library not loaded')
      }

      const container = document.createElement('div')
      container.style.position = 'absolute'
      container.style.left = '-9999px'
      container.style.top = '-9999px'
      container.style.width = '794px' // Standard A4 width at 96 DPI
      container.style.backgroundColor = 'white'
      container.innerHTML = html
      document.body.appendChild(container)

      const opt = {
        margin:       [10, 10, 10, 10],
        filename:     `${c.name.split(' ').join('-')}-resume.pdf`.toLowerCase().replace(/\s+/g, '-'),
        image:        { type: 'jpeg', quality: 0.98 },
        html2canvas:  { scale: 2, useCORS: true, logging: false, letterRendering: true },
        jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
      }

      await html2pdf().from(container).set(opt).save()
      document.body.removeChild(container)
      toast.success('Resume downloaded as PDF', { id: 'pdf-toast' })
    } catch (err) {
      console.error(err)
      toast.error('Failed to generate PDF. Please try again.', { id: 'pdf-toast' })
    }
  }

  return (
    <div className="p-4 space-y-4">
      {(() => {
        if (c.resumeUrl && c.resumeUrl.trim() !== '') {
          let displayResumeUrl = c.resumeUrl;
          try {
            const url = new URL(c.resumeUrl);
            if (url.hostname === 'localhost' || url.hostname === '127.0.0.1') {
              displayResumeUrl = `${window.location.origin}${url.pathname}${url.search}`;
            }
          } catch {
            if (!c.resumeUrl.startsWith('http')) {
              displayResumeUrl = `${window.location.origin}${c.resumeUrl.startsWith('/') ? c.resumeUrl : '/' + c.resumeUrl}`;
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
            <Button variant="outline" size="sm" onClick={handleDownloadPDF}>
              Download PDF
            </Button>
          </div>
        );
      })()}
      <Card className="print:shadow-none print:border-none print:m-0 print:p-0">
        <CardContent className="p-6 space-y-6 print:p-0">
        <div>
          <h3 className="text-lg font-bold">{c.name}</h3>
          <p className="text-sm text-muted-foreground mt-1">{c.currentJobTitle || 'Professional Profile'}</p>
        </div>
        <Separator />
        <div>
          <p className="font-semibold text-sm mb-1">Profile</p>
          <p className="text-xs text-muted-foreground leading-relaxed">
            {c.origin ? `Located in ${c.origin}. ` : ''}
            {c.currentJobTitle ? `${c.currentJobTitle} with expertise in building modern products. ` : ''}
            {c.experience && typeof c.experience === 'string' ? `Has ${c.experience} of experience. ` : ''}
          </p>
        </div>
        <Separator />
        <div>
          <h4 className="text-sm font-semibold mb-3 flex items-center gap-2"><Briefcase className="h-4 w-4 text-primary" /> Work Experience</h4>
          <div className="space-y-4">
            {experiences.length > 0 ? (
              experiences.map((exp: any, idx: number) => (
                <div key={idx} className="relative pl-4 before:absolute before:left-0 before:top-1 before:bottom-0 before:w-0.5 before:bg-muted">
                  <div className="flex justify-between items-start mb-1">
                    <p className="text-xs font-bold">{exp.jobTitle}</p>
                    <span className="text-[10px] text-muted-foreground">
                      {exp.fromDate ? new Date(exp.fromDate).getFullYear() : '—'} - {exp.isCurrent ? 'Present' : (exp.toDate ? new Date(exp.toDate).getFullYear() : '—')}
                    </span>
                  </div>
                  <p className="text-[11px] text-primary mb-1">{exp.company}</p>
                  <p className="text-[10px] text-muted-foreground line-clamp-3">{exp.description}</p>
                </div>
              ))
            ) : (
              <p className="text-xs text-muted-foreground italic">No work experience listed.</p>
            )}
          </div>
        </div>
        <Separator />
        <div>
          <h4 className="text-sm font-semibold mb-3 flex items-center gap-2"><GraduationCap className="h-4 w-4 text-primary" /> Education</h4>
          <div className="space-y-4">
            {educations.length > 0 ? (
              educations.map((edu: any, idx: number) => (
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

function HiringPipelineTab({ c, onRefresh }: { c: Candidate; onRefresh?: () => void }) {
  const currentIdx = PIPELINE_STAGES.findIndex(s => s.toLowerCase() === (c.stage || '').toLowerCase())
  const [newNote, setNewNote] = useState('')
  const [rating, setRating] = useState(0)
  const [showSchedule, setShowSchedule] = useState(false)

  const findHistoryForStage = (stageName: string) => {
    return (c as any).evaluationHistory?.find((h: any) => h.stageName.toLowerCase() === stageName.toLowerCase())
  }

  const nextStage = PIPELINE_STAGES[currentIdx + 1] || null
  const nextNeedsInterview = nextStage === 'interview' || nextStage === 'offer'
  const nextNeedsQuiz = nextStage === 'screening' || nextStage === 'interview'

  const handleAddNote = async (stageId: number) => {
    if (!newNote.trim()) {
      toast.error('Please enter feedback text')
      return
    }
    try {
      const res = await candidateService.addNote({
        candidateId: c.candidateId as any,
        stageId: stageId,
        noteText: newNote,
        createdBy: 'Admin'
      })
      if (res.success) {
        setNewNote('') // Clear input immediately
        toast.success('Feedback added successfully')
        if (onRefresh) await onRefresh() // Refresh from database to show in history
      }
    } catch (e) {
      toast.error('Failed to add feedback')
    }
  }

  const handleMoveWithNote = async (_stageId: number) => {
    if (!newNote.trim()) {
      toast.error('Please add feedback before moving')
      return
    }
    try {
      // Find the next stage from PIPELINE_STAGES
      const nextStageName = PIPELINE_STAGES[currentIdx + 1]
      if (!nextStageName) {
        toast.info('Candidate is already at the final stage')
        return
      }

      // Resolve the Target Stage ID:
      // 1. Check if the next stage exists in the candidate's history
      // 2. Fallback to the STAGE_ID_MAP
      const targetStageId = (c as any).evaluationHistory?.find((h: any) => h.stageName.toLowerCase() === nextStageName.toLowerCase())?.stageId || STAGE_ID_MAP[nextStageName.toLowerCase()]

      if (!targetStageId) {
        toast.error(`Target stage ID for "${nextStageName}" not found`)
        return
      }

      const res = await candidateService.moveStage({
        candidateId: c.candidateId as any,
        stageId: targetStageId,
        rating: rating,
        notes: newNote,
        processedBy: 'Admin'
      })
      if (res.success) {
        toast.success(`${c.name} moved to ${nextStageName.charAt(0).toUpperCase() + nextStageName.slice(1)}`)
        setNewNote('')
        setRating(0)
        if (onRefresh) await onRefresh()
      }
    } catch (e) {
      toast.error('Failed to move stage')
    }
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
                  {(isCompleted || isCurrent) && (
                    <div className="flex items-center gap-1">
                      {isCurrent ? (
                        <div className="flex gap-0.5">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star 
                              key={star} 
                              className={cn('h-3.5 w-3.5 cursor-pointer', star <= rating ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/30')} 
                              onClick={() => setRating(star)}
                            />
                          ))}
                          <span className="text-[10px] text-muted-foreground ml-1">{rating}/5</span>
                        </div>
                      ) : (
                        eval_ && (
                          <>
                            <Stars count={eval_.rating} />
                            <span className="text-[10px] text-muted-foreground ml-1">{eval_.rating}/5</span>
                          </>
                        )
                      )}
                    </div>
                  )}
                </div>

                {/* Evaluation content */}
                {(isCompleted || isCurrent) && (
                  <div className="ml-8 space-y-2">
                    <p className="text-xs text-muted-foreground">
                      {findHistoryForStage(stage)?.feedback || eval_?.note}
                    </p>
                    <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                      <span className="font-medium text-foreground">
                        {findHistoryForStage(stage)?.processedBy || eval_?.by || 'System'}
                      </span>
                      <span>·</span>
                      <span>
                        {findHistoryForStage(stage)?.timestamp || eval_?.date || 'Just now'}
                      </span>
                    </div>

                    {/* Extra notes from database */}
                    {(findHistoryForStage(stage)?.notes || []).map((n: any) => (
                      <div key={n.noteId} className="rounded-md bg-muted/50 p-2 mt-1">
                        <p className="text-xs">{n.noteText}</p>
                        <p className="text-[10px] text-muted-foreground mt-0.5">{n.createdBy} · {new Date(n.createdDate).toLocaleString()}</p>
                      </div>
                    ))}

                    {/* Add note for this stage (This also moves to next stage) */}
                    {isCurrent && (
                      <div className="flex gap-2 mt-2">
                        <Input 
                          value={newNote} 
                          onChange={(e) => setNewNote(e.target.value)} 
                          placeholder="Add feedback and move to next stage..." 
                          className="h-7 text-xs flex-1"
                          onKeyDown={(e) => { if (e.key === 'Enter') handleMoveWithNote(findHistoryForStage(stage)?.stageId || STAGE_ID_MAP[stage]) }} 
                        />
                        <div className="flex gap-1">
                          <Button 
                            size="sm" 
                            variant="outline"
                            className="h-7 text-[10px] px-2 font-semibold" 
                            onClick={() => handleAddNote(findHistoryForStage(stage)?.stageId || STAGE_ID_MAP[stage])} 
                            disabled={!newNote.trim()}
                          >
                            Note
                          </Button>
                          <Button 
                            size="sm" 
                            className="h-7 text-[10px] px-2 font-semibold bg-primary" 
                            onClick={() => handleMoveWithNote(findHistoryForStage(stage)?.stageId || STAGE_ID_MAP[stage])} 
                            disabled={!newNote.trim()}
                          >
                            Move
                          </Button>
                        </div>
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
  const [activeTab, setActiveTab] = useState('details')

  // Fetch all candidates on mount
  useEffect(() => {
    fetchCandidates()
  }, [])

  const fetchCandidates = async () => {
    try {
      const res = await candidateService.getAll()
      if (res.success && res.data) {
        const mapped = res.data.map((apiItem: any) => ({
          ...apiItem,
          name: apiItem.name || `${apiItem.firstName || ''} ${apiItem.lastName || ''}`.trim() || 'Unknown',
          stage: apiItem.currentStage || 'applied',
          score: apiItem.rating ? apiItem.rating * 20 : 0,
          experience: apiItem.totalExperience || '0 years',
          experienceList: apiItem.experience || [],
          appliedFor: apiItem.appliedFor || 'General Application',
          source: apiItem.source || apiItem.sourceId || 'Unknown',
          location: apiItem.locationName || apiItem.location || 'Not Specified',
          tags: apiItem.skills || [],
          skills: apiItem.skills || [],
        }))
        setCandidateList(mapped as any)
      }
    } catch (e) {
      console.error('Failed to fetch candidates', e)
    }
  }

  // Fetch full details when a candidate is selected
  const fetchDetails = async (id: string) => {
    try {
      const res = await candidateService.getById(id)
      if (res.success && res.data) {
        const apiItem: any = res.data;
        const mapped = {
          ...apiItem,
          name: apiItem.name || `${apiItem.firstName || ''} ${apiItem.lastName || ''}`.trim() || 'Unknown',
          stage: apiItem.currentStage || 'applied',
          score: apiItem.rating ? apiItem.rating * 20 : 0,
          experience: apiItem.totalExperience || '0 years',
          experienceList: apiItem.experience || [],
          appliedFor: apiItem.appliedFor || 'General Application',
          source: apiItem.source || apiItem.sourceId || 'Unknown',
          location: apiItem.locationName || apiItem.location || 'Not Specified',
          tags: apiItem.skills || [],
          skills: apiItem.skills || [],
        }
        setCandidateList(prev => prev.map(c => c.id === id ? { ...c, ...mapped } : c))
      }
    } catch (e) {
      console.error('Failed to fetch details', e)
    }
  }

  const handleSelectCandidate = (id: string) => {
    setSelectedId(id)
    fetchDetails(id)
  }

  const handleDeleteCandidate = async (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation()
    if (!confirm('Are you sure you want to delete this candidate?')) return
    
    try {
      const res = await candidateService.delete(id)
      if (res.success) {
        toast.success('Candidate deleted successfully')
        setCandidateList(prev => prev.filter(c => c.id !== id))
        if (selectedId === id) setSelectedId(null)
      } else {
        toast.error(res.message || 'Failed to delete candidate')
      }
    } catch (err) {
      toast.error('An error occurred while deleting candidate')
    }
  }

  const selected = selectedId ? candidateList.find((c) => c.id === selectedId) : null

  const filtered = candidateList.filter((c) => {
    const nameMatch = search && (c.name || '').toLowerCase().includes(search.toLowerCase());
    const appliedMatch = search && (c.appliedFor || '').toLowerCase().includes(search.toLowerCase());
    if (search && !nameMatch && !appliedMatch) return false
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
                  onClick={() => handleSelectCandidate(c.id)}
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
                        <DropdownMenuItem className="text-destructive" onClick={(e) => handleDeleteCandidate(c.id, e as any)}>
                          <TrashIcon className="mr-2 h-4 w-4" />Delete
                        </DropdownMenuItem>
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
                  <div className="flex-1" />
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild><Button variant="ghost" size="icon-sm"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => { setSelectedId(null); window.location.href = `/recruitment/candidates/${selected.id}` }}><Pencil className="mr-2 h-4 w-4" />Edit Candidate</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setActiveTab('resume')}><FileText className="mr-2 h-4 w-4" />View Resume</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => { window.open(`mailto:${selected.email}`); toast.success('Opening email') }}><Mail className="mr-2 h-4 w-4" />Send Email</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => { window.open(`tel:${selected.phone}`) }}><Phone className="mr-2 h-4 w-4" />Call</DropdownMenuItem>
                      <DropdownMenuItem className="text-destructive" onClick={() => handleDeleteCandidate(selected.id)}>
                        <TrashIcon className="mr-2 h-4 w-4" />Delete Candidate
                      </DropdownMenuItem>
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
                  <span className="text-xs text-muted-foreground">
                    {typeof selected.experience === 'string' ? selected.experience : `${(selected as any).totalExperience || '3 years'}`} exp
                  </span>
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
                  <TabsContent value="details" className="mt-0"><DetailsTab c={selected} onSwitchTab={setActiveTab} /></TabsContent>
                  <TabsContent value="resume" className="mt-0"><ResumeTab c={selected} /></TabsContent>
                  <TabsContent value="pipeline" className="mt-0"><HiringPipelineTab c={selected} onRefresh={() => fetchDetails(selected.id)} /></TabsContent>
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
