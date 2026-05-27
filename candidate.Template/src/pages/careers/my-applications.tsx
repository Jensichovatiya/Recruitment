import { useState, useEffect } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import {
  Briefcase, MapPin, Clock, CheckCircle2, XCircle, Loader2,
  ArrowLeft, Calendar,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'

const STATUS_CONFIG: Record<string, { color: string; label: string; icon: React.ElementType }> = {
  applied: { color: '#3b82f6', label: 'Applied', icon: Clock },
  screening: { color: '#f59e0b', label: 'In Screening', icon: Loader2 },
  interview: { color: '#8b5cf6', label: 'Interview Stage', icon: Calendar },
  offer: { color: '#10b981', label: 'Offer Extended', icon: CheckCircle2 },
  hired: { color: '#10b981', label: 'Hired', icon: CheckCircle2 },
  rejected: { color: '#ef4444', label: 'Not Selected', icon: XCircle },
}

export default function MyApplicationsPage() {
  const [applications, setApplications] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchApplications()
  }, [])

  const fetchApplications = async () => {
    try {
      // 1. Get logged-in candidate's email from localStorage (either from careers login or auth object)
      let email = localStorage.getItem('candidateEmail') || ''
      if (!email) {
        const authRaw = localStorage.getItem('auth')
        if (authRaw) {
          try {
            const parsed = JSON.parse(authRaw)
            email = parsed?.email || ''
          } catch {}
        }
      }

      if (!email) {
        setApplications([])
        setLoading(false)
        return
      }

      // 2. Fetch applications using the candidate portal API
      const res = await fetch(`${import.meta.env.VITE_RECRUITMENT_API_URL}/api/CandidatePortal/my-applications?email=${encodeURIComponent(email)}`)
      if (!res.ok) {
        throw new Error(`API error: ${res.status}`)
      }
      
      const result = await res.json()
      if (result.success && result.data && result.data.applications) {
        const mappedApps = result.data.applications.map((app: any) => {
          const status = app.status ? app.status.toLowerCase() : 'applied'
          return {
            id: app.applicationId,
            jobTitle: app.jobTitle,
            company: 'Tracket',
            dept: app.department || 'Engineering',
            location: app.location || 'Remote',
            type: app.employmentType || 'Full Time',
            appliedDate: app.appliedDate || 'N/A',
            status: status,
            timeline: buildTimeline(app),
            interviews: app.interviews || []
          }
        })
        setApplications(mappedApps)
      } else {
        setApplications([])
      }
    } catch (err) {
      console.error('Error fetching applications:', err)
      setApplications([])
    } finally {
      setLoading(false)
    }
  }

  function buildTimeline(app: any) {
    if (!app.timeline || app.timeline.length === 0) {
      // Fallback: show only current stage
      return [{ stage: app.currentStage || 'Applied', date: app.appliedDate || '', status: 'current' as const }]
    }

    const currentStageId = app.currentStageId

    return app.timeline.map((h: any) => {
      let stepStatus: 'completed' | 'current' | 'pending' | 'rejected'

      if (app.status.toLowerCase() === 'rejected' && h.isCurrent) {
        stepStatus = 'rejected'
      } else if (h.isCurrent) {
        stepStatus = 'current'
      } else if (h.stageId < currentStageId || h.displayOrder < app.timeline.find((t: any) => t.isCurrent)?.displayOrder!) {
        stepStatus = 'completed'
      } else {
        stepStatus = 'pending'
      }

      return {
        stage: h.stageName,
        date: h.processedDate || '',
        status: stepStatus,
      }
    })
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/careers" className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-lg bg-primary flex items-center justify-center">
              <Briefcase className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="text-lg font-bold">Tracket</span>
          </Link>
          <Link to="/careers" className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1">
            <ArrowLeft className="h-4 w-4" />Back to Jobs
          </Link>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-6 py-8">
        <h1 className="text-2xl font-bold mb-2">My Applications</h1>
        <p className="text-sm text-muted-foreground mb-6">Track the status of your job applications</p>

        {loading && (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary/40" />
          </div>
        )}

        {!loading && (
          <div className="space-y-4">
            {applications.map((app) => {
              const statusInfo = STATUS_CONFIG[app.status] || STATUS_CONFIG.applied
              const StatusIcon = statusInfo.icon
              return (
                <Card key={app.id} className="overflow-hidden">
                  <CardContent className="p-0">
                    {/* Header */}
                    <div className="p-5 flex items-center gap-4">
                      <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                        <Briefcase className="h-6 w-6 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-base font-semibold">{app.jobTitle}</h3>
                        <div className="flex items-center gap-3 mt-0.5 text-xs text-muted-foreground flex-wrap">
                          <Badge variant="outline" className="text-[10px]">{app.dept}</Badge>
                          <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{app.location}</span>
                          <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{app.type}</span>
                          <span>Applied: {app.appliedDate}</span>
                        </div>
                      </div>
                      <Badge className="text-xs shrink-0" style={{ backgroundColor: statusInfo.color, color: '#fff' }}>
                        <StatusIcon className="mr-1.5 h-3 w-3" />{statusInfo.label}
                      </Badge>
                    </div>

                    <Separator />

                    {/* Timeline */}
                    <div className="px-5 py-4">
                      <div className="flex items-center">
                        {app.timeline.map((step: any, i: number) => {
                          const isLast = i === app.timeline.length - 1
                          return (
                            <div key={i} className={cn('flex items-center', !isLast && 'flex-1')}>
                              <div className="flex flex-col items-center">
                                <div className={cn(
                                  'h-8 w-8 rounded-full flex items-center justify-center text-[10px] font-bold',
                                  step.status === 'completed' ? 'bg-primary text-primary-foreground' :
                                  step.status === 'current'   ? 'bg-primary/20 text-primary ring-2 ring-primary/30' :
                                  step.status === 'rejected'  ? 'bg-destructive text-white' :
                                  'bg-muted text-muted-foreground'
                                )}>
                                  {step.status === 'completed' ? <CheckCircle2 className="h-4 w-4" /> :
                                   step.status === 'rejected'  ? <XCircle className="h-4 w-4" /> :
                                   step.status === 'current'   ? <Loader2 className="h-4 w-4 animate-spin" /> :
                                   i + 1}
                                </div>
                                <p className={cn('text-[10px] mt-1.5 font-medium', step.status === 'pending' && 'text-muted-foreground/50')}>{step.stage}</p>
                                {step.date && <p className="text-[9px] text-muted-foreground">{step.date}</p>}
                              </div>
                              {!isLast && (
                                <div className={cn(
                                  'flex-1 h-0.5 mx-2 mb-6 rounded',
                                  step.status === 'completed' ? 'bg-primary' :
                                  step.status === 'rejected'  ? 'bg-destructive' : 'bg-muted'
                                )} />
                              )}
                            </div>
                          )
                        })}
                      </div>
                    </div>

                    {/* Interview info (if scheduled) */}
                    {app.interviews && app.interviews.length > 0 && (
                      <>
                        <Separator />
                        <div className="px-5 py-3 bg-muted/20">
                          {app.interviews.slice(0, 1).map((iv: any) => (
                            <div key={iv.interviewId} className="flex items-center gap-2 text-xs text-muted-foreground">
                              <Calendar className="h-3.5 w-3.5 text-primary" />
                              <span className="font-medium text-foreground">Interview:</span>
                              <span>{iv.interviewDate}</span>
                              {iv.startTime && <span>· {iv.startTime}{iv.endTime ? ` – ${iv.endTime}` : ''}</span>}
                              {iv.location && <span>· {iv.location}</span>}
                              {iv.isFeedbackSubmitted && (
                                <Badge variant="outline" className="text-[9px] ml-auto">
                                  <CheckCircle2 className="h-2.5 w-2.5 mr-1 text-green-500" />Feedback Done
                                </Badge>
                              )}
                            </div>
                          ))}
                        </div>
                      </>
                    )}
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}

        {!loading && applications.length === 0 && (
          <div className="text-center py-16">
            <Briefcase className="h-12 w-12 text-muted-foreground/20 mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">No applications yet</p>
            <Button className="mt-4" asChild><Link to="/careers">Browse Jobs</Link></Button>
          </div>
        )}
      </div>
    </div>
  )
}

