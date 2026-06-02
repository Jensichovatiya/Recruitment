import { useState, useEffect } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import {
  Briefcase, MapPin, Clock, CheckCircle2, XCircle, Loader2,
  ArrowLeft, Calendar, ChevronRight
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { cn } from '@/lib/utils'
import { useDynamicCandidateId } from '@/hooks/use-dynamic-candidate'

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
  const candidateId = useDynamicCandidateId()
  const navigate = useNavigate()

  useEffect(() => {
    fetchApplications()
  }, [candidateId])

  const fetchApplications = async () => {
    if (!candidateId) {
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      const res = await fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/candidate/applications?candidateId=${candidateId}`)
      if (!res.ok) throw new Error(`API error: ${res.status}`)
      
      const result = await res.json()
      if (result.success && result.data) {
        setApplications(result.data)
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

        {!loading && applications.length > 0 && (
          <div className="space-y-4">
            {applications.map((app) => {
              const statusKey = app.status ? app.status.toLowerCase() : 'applied'
              const statusInfo = STATUS_CONFIG[statusKey] || STATUS_CONFIG.applied
              const StatusIcon = statusInfo.icon

              return (
                <Card 
                  key={app.applicationId} 
                  className="overflow-hidden group hover:shadow-md transition-all duration-300 border-muted"
                >
                  <CardContent className="p-0 flex flex-col md:flex-row items-stretch">
                    <div className="p-5 flex items-center gap-4 flex-1">
                      <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                        <Briefcase className="h-6 w-6 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-base font-semibold group-hover:text-primary transition-colors">
                          {app.jobTitle}
                        </h3>
                        <div className="flex items-center gap-3 mt-1.5 text-xs text-muted-foreground flex-wrap">
                          <Badge variant="outline" className="text-[10px] bg-background">
                            {app.department || 'Engineering'}
                          </Badge>
                          <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{app.location || 'Remote'}</span>
                          {app.appliedDate && (
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" /> Applied on {new Date(app.appliedDate).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="bg-muted/30 border-t md:border-t-0 md:border-l px-5 py-4 flex flex-row md:flex-col justify-between items-center md:items-end gap-3 min-w-[200px]">
                      <div className="flex flex-col items-start md:items-end w-full">
                        <span className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1 font-semibold">Current Status</span>
                        <Badge className="text-xs w-fit" style={{ backgroundColor: statusInfo.color, color: '#fff' }}>
                          <StatusIcon className="mr-1.5 h-3 w-3" />{app.stageName || statusInfo.label}
                        </Badge>
                      </div>
                      
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="w-full justify-between hover:bg-primary/10 hover:text-primary mt-auto"
                        onClick={() => navigate(`/careers/my-applications/${app.applicationId}`)}
                      >
                        <span>View Timeline</span>
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}

        {!loading && applications.length === 0 && (
          <div className="text-center py-16 bg-muted/20 rounded-xl border border-dashed">
            <Briefcase className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" />
            <h3 className="text-lg font-medium text-foreground mb-1">No applications yet</h3>
            <p className="text-sm text-muted-foreground max-w-sm mx-auto mb-6">
              You haven't applied to any roles. Browse our open positions and find your next great opportunity!
            </p>
            <Button asChild>
              <Link to="/careers">Browse Jobs</Link>
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
