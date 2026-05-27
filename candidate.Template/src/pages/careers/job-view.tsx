import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import {
  Briefcase, MapPin, Clock, DollarSign, GraduationCap, Building2,
  ArrowLeft, CheckCircle2, Users, Calendar, Share2,
} from 'lucide-react'
import { Link, useParams } from 'react-router-dom'

import { useState, useEffect } from 'react'

export default function JobViewPage() {
  const { id } = useParams()
  const [job, setJob] = useState<any>(null)

  useEffect(() => {
    if (!id) return
    fetch(`${import.meta.env.VITE_RECRUITMENT_API_URL}/api/Job/GetJobDetailsForCareerSite/${id}`)
      .then(res => res.json())
      .then(res => {
        if (res.success && res.data) {
          const d = res.data
          const mappedJob = {
            id: d.jobId.toString(),
            title: d.jobTitle || 'No Title',
            dept: d.department || 'General',
            location: d.location || 'Remote',
            type: d.employmentType || 'Full Time',
            salary: 'Not Disclosed',
            experience: d.experience || 'Not Specified',
            education: "Not Specified",
            openings: d.openings || 1,
            posted: 'Recently',
            closing: d.closingDate ? new Date(d.closingDate).toLocaleDateString() : 'Open',
            applicants: 0,
            description: d.jobDescription || 'No description provided.',
            responsibilities: d.responsibilities ? d.responsibilities.split('\n').filter(Boolean) : [],
            requirements: d.requirements ? d.requirements.split('\n').filter(Boolean) : [],
            benefits: d.benefits ? d.benefits.split('\n').filter(Boolean) : [],
            skills: d.skills || []
          }
          setJob(mappedJob)
        }
      })
      .catch(err => console.error('Error fetching job details:', err))
  }, [id])

  if (!job) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Loading job details...</p>
      </div>
    )
  }

  const JOB = job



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
              <Badge variant="outline" className="text-xs mb-2">{JOB.dept}</Badge>
              <h1 className="text-2xl font-bold">{JOB.title}</h1>
              <div className="flex items-center gap-4 mt-2 flex-wrap text-sm text-muted-foreground">
                <span className="flex items-center gap-1"><MapPin className="h-4 w-4" />{JOB.location}</span>
                <span className="flex items-center gap-1"><Clock className="h-4 w-4" />{JOB.type}</span>
                <span className="flex items-center gap-1"><DollarSign className="h-4 w-4" />{JOB.salary}</span>
              </div>
            </div>

            <Separator />

            <div><h2 className="text-base font-semibold mb-3">About the Role</h2><p className="text-sm text-muted-foreground leading-relaxed">{JOB.description}</p></div>

            <div>
              <h2 className="text-base font-semibold mb-3">Responsibilities</h2>
              <ul className="space-y-2">{JOB.responsibilities.map((r: string, i: number) => <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground"><CheckCircle2 className="h-4 w-4 text-primary mt-0.5 shrink-0" />{r}</li>)}</ul>
            </div>

            <div>
              <h2 className="text-base font-semibold mb-3">Requirements</h2>
              <ul className="space-y-2">{JOB.requirements.map((r: string, i: number) => <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground"><CheckCircle2 className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />{r}</li>)}</ul>
            </div>

            <div>
              <h2 className="text-base font-semibold mb-3">Benefits</h2>
              <div className="flex gap-2 flex-wrap">{JOB.benefits.map((b: string) => <Badge key={b} variant="secondary" className="text-xs">{b}</Badge>)}</div>
            </div>

            <div>
              <h2 className="text-base font-semibold mb-3">Skills</h2>
              <div className="flex gap-2 flex-wrap">{JOB.skills.map((s: string) => <Badge key={s} className="text-xs">{s}</Badge>)}</div>
            </div>

            <Separator />

            <Button size="lg" className="w-full" asChild><Link to={`/careers/jobs/${id}/apply`}>Apply for this Position<ArrowLeft className="ml-2 h-4 w-4 rotate-180" /></Link></Button>
          </div>

          {/* Sidebar */}
          <div>
            <Card className="sticky top-6">
              <CardContent className="p-5 space-y-4">
                <h3 className="text-sm font-semibold">Job Details</h3>
                {[
                  { icon: Building2, label: 'Department', value: JOB.dept },
                  { icon: MapPin, label: 'Location', value: JOB.location },
                  { icon: Briefcase, label: 'Type', value: JOB.type },
                  { icon: Clock, label: 'Experience', value: JOB.experience },
                  { icon: DollarSign, label: 'Salary', value: JOB.salary },
                  { icon: GraduationCap, label: 'Education', value: JOB.education },
                  { icon: Users, label: 'Openings', value: `${JOB.openings}` },
                  { icon: Calendar, label: 'Posted', value: JOB.posted },
                  { icon: Calendar, label: 'Closing', value: JOB.closing },
                ].map(({ icon: Icon, label, value }) => (
                  <div key={label} className="flex items-start gap-3">
                    <div className="h-8 w-8 rounded-md bg-muted flex items-center justify-center shrink-0"><Icon className="h-4 w-4 text-muted-foreground" /></div>
                    <div><p className="text-[10px] text-muted-foreground uppercase tracking-wide">{label}</p><p className="text-sm font-medium">{value}</p></div>
                  </div>
                ))}
                <Separator />
                <p className="text-xs text-muted-foreground">{JOB.applicants} people have applied</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

