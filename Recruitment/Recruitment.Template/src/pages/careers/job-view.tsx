import { useEffect, useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import {
  Briefcase, MapPin, Clock, DollarSign, GraduationCap, Building2,
  ArrowLeft, CheckCircle2, Users, Calendar, Share2, Loader2,
} from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import careerSiteService from '@/Recruitment.API/master/careerSiteService'
import { JobDetailDto } from '@/Recruitment.API/master/careerSiteTypes'

export default function JobViewPage() {
  const { id } = useParams()
  const [loading, setLoading] = useState(true)
  const [job, setJob] = useState<JobDetailDto | null>(null)

  useEffect(() => {
    if (id) {
      careerSiteService.getJobDetails(id).then(res => {
        if (res.success) {
          setJob(res.data)
        }
        setLoading(false)
      })
    }
  }, [id])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!job) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center space-y-4">
        <p className="text-muted-foreground text-lg">Job not found or no longer active.</p>
        <Button asChild><Link to="/careers">Back to Job Board</Link></Button>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <header className="border-b bg-card">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/careers" className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-lg bg-primary flex items-center justify-center"><Briefcase className="h-5 w-5 text-primary-foreground" /></div>
            <span className="text-lg font-bold">Tracket</span>
          </Link>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm"><Share2 className="mr-2 h-3.5 w-3.5" />Share</Button>
            <Button size="sm" asChild><Link to={`/careers/jobs/${id}/apply`}>Apply Now</Link></Button>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-6 py-8">
        <Link to="/careers" className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-6"><ArrowLeft className="h-4 w-4" />Back to all jobs</Link>

        <div className="grid gap-8 lg:grid-cols-3">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-6">
            <div>
              <Badge variant="outline" className="text-xs mb-2">{job.department}</Badge>
              <h1 className="text-2xl font-bold">{job.jobTitle}</h1>
              <div className="flex items-center gap-4 mt-2 flex-wrap text-sm text-muted-foreground">
                <span className="flex items-center gap-1"><MapPin className="h-4 w-4" />{job.location}</span>
                <span className="flex items-center gap-1"><Clock className="h-4 w-4" />{job.employmentType}</span>
                {/* <span className="flex items-center gap-1"><DollarSign className="h-4 w-4" />{job.salary}</span> */}
              </div>
            </div>

            <Separator />

            <div><h2 className="text-base font-semibold mb-3">About the Role</h2><p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">{job.jobDescription}</p></div>

            {job.responsibilities && (
              <div>
                <h2 className="text-base font-semibold mb-3">Responsibilities</h2>
                <ul className="space-y-2">
                  {job.responsibilities.split('\n').filter(r => r.trim()).map((r, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground"><CheckCircle2 className="h-4 w-4 text-primary mt-0.5 shrink-0" />{r}</li>
                  ))}
                </ul>
              </div>
            )}

            {job.requirements && (
              <div>
                <h2 className="text-base font-semibold mb-3">Requirements</h2>
                <ul className="space-y-2">
                  {job.requirements.split('\n').filter(r => r.trim()).map((r, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground"><CheckCircle2 className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />{r}</li>
                  ))}
                </ul>
              </div>
            )}

            {job.benefits && (
              <div>
                <h2 className="text-base font-semibold mb-3">Benefits</h2>
                <div className="flex gap-2 flex-wrap">
                  {job.benefits.split(',').filter(b => b.trim()).map((b) => <Badge key={b} variant="secondary" className="text-xs">{b}</Badge>)}
                </div>
              </div>
            )}

            {job.skills && job.skills.length > 0 && (
              <div>
                <h2 className="text-base font-semibold mb-3">Skills</h2>
                <div className="flex gap-2 flex-wrap">{job.skills.map((s) => <Badge key={s} className="text-xs">{s}</Badge>)}</div>
              </div>
            )}

            <Separator />

            <Button size="lg" className="w-full" asChild><Link to={`/careers/jobs/${id}/apply`}>Apply for this Position<ArrowLeft className="ml-2 h-4 w-4 rotate-180" /></Link></Button>
          </div>

          {/* Sidebar */}
          <div>
            <Card className="sticky top-6">
              <CardContent className="p-5 space-y-4">
                <h3 className="text-sm font-semibold">Job Details</h3>
                {[
                  { icon: Building2, label: 'Department', value: job.department },
                  { icon: MapPin, label: 'Location', value: job.location },
                  { icon: Briefcase, label: 'Type', value: job.employmentType },
                  { icon: Clock, label: 'Experience', value: job.experience },
                  // { icon: DollarSign, label: 'Salary', value: job.salary },
                  { icon: Users, label: 'Openings', value: `${job.openings}` },
                  { icon: Calendar, label: 'Closing', value: job.closingDate ? new Date(job.closingDate).toLocaleDateString() : 'N/A' },
                ].map(({ icon: Icon, label, value }) => (
                  <div key={label} className="flex items-start gap-3">
                    <div className="h-8 w-8 rounded-md bg-muted flex items-center justify-center shrink-0"><Icon className="h-4 w-4 text-muted-foreground" /></div>
                    <div><p className="text-[10px] text-muted-foreground uppercase tracking-wide">{label}</p><p className="text-sm font-medium">{value}</p></div>
                  </div>
                ))}
                <Separator />
                {/* <p className="text-xs text-muted-foreground">{job.applicants} people have applied</p> */}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
