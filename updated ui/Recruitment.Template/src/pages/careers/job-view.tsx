import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import {
  Briefcase, MapPin, Clock, DollarSign, GraduationCap, Building2,
  ArrowLeft, CheckCircle2, Users, Calendar, Share2,
} from 'lucide-react'
import { Link, useParams } from 'react-router-dom'

const JOB = {
  id: 'j1', title: 'Senior UI/UX Designer', dept: 'Design', location: 'Purwokerto', type: 'Full Time',
  salary: '₹18L - ₹25L', experience: '5+ years', education: "Bachelor's in Design", openings: 2,
  posted: 'Apr 1, 2026', closing: 'Apr 30, 2026', applicants: 12,
  description: 'We are looking for a Senior UI/UX Designer to join our design team. You will be responsible for creating world-class user experiences for our core products, mentoring junior designers, and collaborating with cross-functional teams.',
  responsibilities: [
    'Lead end-to-end design process from research to high-fidelity prototypes',
    'Conduct user research and usability testing',
    'Collaborate with product managers and engineers',
    'Establish and maintain design system components',
    'Mentor junior designers',
  ],
  requirements: [
    '5+ years of professional experience in product design',
    'Strong portfolio demonstrating UX/UI skills',
    'Proficiency in Figma or similar design tools',
    'Experience with design systems at scale',
    'Excellent communication skills',
  ],
  benefits: ['Competitive salary', 'Health insurance', 'Flexible work', 'Learning budget', 'Team retreats'],
  skills: ['Figma', 'User Research', 'Prototyping', 'Design Systems', 'Interaction Design'],
}

export default function JobViewPage() {
  const { id } = useParams()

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
              <ul className="space-y-2">{JOB.responsibilities.map((r, i) => <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground"><CheckCircle2 className="h-4 w-4 text-primary mt-0.5 shrink-0" />{r}</li>)}</ul>
            </div>

            <div>
              <h2 className="text-base font-semibold mb-3">Requirements</h2>
              <ul className="space-y-2">{JOB.requirements.map((r, i) => <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground"><CheckCircle2 className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />{r}</li>)}</ul>
            </div>

            <div>
              <h2 className="text-base font-semibold mb-3">Benefits</h2>
              <div className="flex gap-2 flex-wrap">{JOB.benefits.map((b) => <Badge key={b} variant="secondary" className="text-xs">{b}</Badge>)}</div>
            </div>

            <div>
              <h2 className="text-base font-semibold mb-3">Skills</h2>
              <div className="flex gap-2 flex-wrap">{JOB.skills.map((s) => <Badge key={s} className="text-xs">{s}</Badge>)}</div>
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
