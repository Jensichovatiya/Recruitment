import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import {
  Briefcase, MapPin, Clock, CheckCircle2, XCircle, Loader2,
  ArrowLeft, Calendar, ChevronRight, Eye,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'

const APPLICATIONS = [
  {
    id: 'a1', jobTitle: 'Senior UI/UX Designer', company: 'Tracket', dept: 'Design',
    location: 'Purwokerto', type: 'Full Time', appliedDate: 'Apr 10, 2026',
    status: 'interview' as const,
    timeline: [
      { stage: 'Applied', date: 'Apr 10, 2026', status: 'completed' as const },
      { stage: 'Screening', date: 'Apr 12, 2026', status: 'completed' as const },
      { stage: 'Interview', date: 'Apr 15, 2026', status: 'current' as const },
      { stage: 'Offer', date: '', status: 'pending' as const },
      { stage: 'Hired', date: '', status: 'pending' as const },
    ],
  },
  {
    id: 'a2', jobTitle: 'Frontend Developer', company: 'Tracket', dept: 'Engineering',
    location: 'Remote', type: 'Full Time', appliedDate: 'Apr 5, 2026',
    status: 'screening' as const,
    timeline: [
      { stage: 'Applied', date: 'Apr 5, 2026', status: 'completed' as const },
      { stage: 'Screening', date: 'Apr 8, 2026', status: 'current' as const },
      { stage: 'Interview', date: '', status: 'pending' as const },
      { stage: 'Offer', date: '', status: 'pending' as const },
    ],
  },
  {
    id: 'a3', jobTitle: 'Product Manager', company: 'Tracket', dept: 'Management',
    location: 'Mumbai', type: 'Full Time', appliedDate: 'Mar 20, 2026',
    status: 'rejected' as const,
    timeline: [
      { stage: 'Applied', date: 'Mar 20, 2026', status: 'completed' as const },
      { stage: 'Screening', date: 'Mar 25, 2026', status: 'completed' as const },
      { stage: 'Rejected', date: 'Mar 28, 2026', status: 'rejected' as const },
    ],
  },
]

const STATUS_CONFIG = {
  applied: { color: '#3b82f6', label: 'Applied', icon: Clock },
  screening: { color: '#f59e0b', label: 'In Screening', icon: Loader2 },
  interview: { color: '#8b5cf6', label: 'Interview Stage', icon: Calendar },
  offer: { color: '#10b981', label: 'Offer Extended', icon: CheckCircle2 },
  hired: { color: '#10b981', label: 'Hired', icon: CheckCircle2 },
  rejected: { color: '#ef4444', label: 'Not Selected', icon: XCircle },
}

export default function MyApplicationsPage() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/careers" className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-lg bg-primary flex items-center justify-center"><Briefcase className="h-5 w-5 text-primary-foreground" /></div>
            <span className="text-lg font-bold">Tracket</span>
          </Link>
          <Link to="/careers" className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1"><ArrowLeft className="h-4 w-4" />Back to Jobs</Link>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-6 py-8">
        <h1 className="text-2xl font-bold mb-2">My Applications</h1>
        <p className="text-sm text-muted-foreground mb-6">Track the status of your job applications</p>

        <div className="space-y-4">
          {APPLICATIONS.map((app) => {
            const statusInfo = STATUS_CONFIG[app.status]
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
                      {app.timeline.map((step, i) => {
                        const isLast = i === app.timeline.length - 1
                        return (
                          <div key={i} className={cn('flex items-center', !isLast && 'flex-1')}>
                            <div className="flex flex-col items-center">
                              <div className={cn('h-8 w-8 rounded-full flex items-center justify-center text-[10px] font-bold',
                                step.status === 'completed' ? 'bg-primary text-primary-foreground' :
                                step.status === 'current' ? 'bg-primary/20 text-primary ring-2 ring-primary/30' :
                                step.status === 'rejected' ? 'bg-destructive text-white' :
                                'bg-muted text-muted-foreground')}>
                                {step.status === 'completed' ? <CheckCircle2 className="h-4 w-4" /> :
                                 step.status === 'rejected' ? <XCircle className="h-4 w-4" /> :
                                 step.status === 'current' ? <Loader2 className="h-4 w-4" /> : i + 1}
                              </div>
                              <p className={cn('text-[10px] mt-1.5 font-medium', step.status === 'pending' && 'text-muted-foreground/50')}>{step.stage}</p>
                              {step.date && <p className="text-[9px] text-muted-foreground">{step.date}</p>}
                            </div>
                            {!isLast && (
                              <div className={cn('flex-1 h-0.5 mx-2 mb-6 rounded',
                                step.status === 'completed' ? 'bg-primary' :
                                step.status === 'rejected' ? 'bg-destructive' : 'bg-muted')} />
                            )}
                          </div>
                        )
                      })}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {APPLICATIONS.length === 0 && (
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
