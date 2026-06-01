import { Link } from 'react-router-dom'
import {
  User, FileText, Heart, BookOpen, GraduationCap, Award,
  TrendingUp, CheckCircle2, Clock, ArrowRight, Briefcase,
  Target, Flame, Star,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { CandidatePortalLayout } from '@/components/layout/candidate-portal-layout'

const STATS = [
  { label: 'Profile Strength', value: '72%', icon: User, hint: '4 sections to complete' },
  { label: 'Applications', value: '12', icon: Briefcase, hint: '3 active' },
  { label: 'Courses Enrolled', value: '4', icon: GraduationCap, hint: '2 in progress' },
  { label: 'Certificates', value: '6', icon: Award, hint: '+2 this month' },
]

const ACTIONS = [
  { to: '/candidate/profile', icon: User, title: 'Build Profile', desc: 'Add experience & skills', color: 'text-blue-500 bg-blue-500/10' },
  { to: '/candidate/resume', icon: FileText, title: 'Resume Builder', desc: 'Craft a polished resume', color: 'text-violet-500 bg-violet-500/10' },
  { to: '/candidate/interests', icon: Heart, title: 'Job Interests', desc: 'Set your preferences', color: 'text-pink-500 bg-pink-500/10' },
  { to: '/candidate/mock-tests', icon: BookOpen, title: 'Mock Tests', desc: 'Practice and improve', color: 'text-amber-500 bg-amber-500/10' },
  { to: '/candidate/courses', icon: GraduationCap, title: 'Browse Courses', desc: 'Learn from top tutors', color: 'text-green-500 bg-green-500/10' },
  { to: '/candidate/certificates', icon: Award, title: 'Certificates', desc: 'Showcase your wins', color: 'text-orange-500 bg-orange-500/10' },
]

const ENROLLED = [
  { id: 'c1', title: 'React.js — From Zero to Pro', tutor: 'Aman S.', progress: 64, next: 'Lesson 18: Suspense' },
  { id: 'c2', title: 'Data Structures in Java', tutor: 'Pooja R.', progress: 32, next: 'Lesson 9: AVL Trees' },
  { id: 'c4', title: 'System Design Foundations', tutor: 'Karthik V.', progress: 12, next: 'Lesson 3: Caching' },
]

const RECOMMENDED_TESTS = [
  { id: 't1', title: 'JavaScript Fundamentals', q: 25, time: '30 min', diff: 'Easy' },
  { id: 't2', title: 'SQL Joins & Subqueries', q: 20, time: '25 min', diff: 'Medium' },
  { id: 't3', title: 'Aptitude — Quant', q: 30, time: '35 min', diff: 'Medium' },
]

export default function CandidateDashboardPage() {
  return (
    <CandidatePortalLayout
      title="Welcome back, Jane"
      subtitle="Keep building — you're 28% away from a recruiter-ready profile"
      actions={<Button asChild size="sm"><Link to="/candidate/profile">Continue Profile</Link></Button>}
    >
      {/* Profile completion banner */}
      <Card className="mb-6 border-primary/20 bg-primary/5">
        <CardContent className="p-4 flex flex-col md:flex-row md:items-center gap-4">
          <Avatar className="h-14 w-14">
            <AvatarFallback className="bg-primary/15 text-primary">JD</AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-semibold">Profile strength</p>
              <span className="text-xs font-semibold text-primary">72%</span>
            </div>
            <Progress value={72} className="h-1.5 mt-2" />
            <p className="text-[11px] text-muted-foreground mt-2">
              Add 1 project, 2 skills, and your resume summary to reach 100%.
            </p>
          </div>
          <Button size="sm" variant="outline" asChild><Link to="/candidate/profile">Improve</Link></Button>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 mb-6">
        {STATS.map((s) => {
          const Icon = s.icon
          return (
            <Card key={s.label}>
              <CardContent className="p-4 flex items-center gap-3">
                <div className="h-9 w-9 rounded-md bg-primary/10 text-primary flex items-center justify-center">
                  <Icon className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">{s.label}</p>
                  <p className="text-lg font-bold leading-tight">{s.value}</p>
                  <p className="text-[10px] text-muted-foreground">{s.hint}</p>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Quick actions */}
      <Card className="mb-6">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm">Quick actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {ACTIONS.map((a) => {
              const Icon = a.icon
              return (
                <Link key={a.to} to={a.to} className="group flex items-center gap-3 p-3 rounded-lg border hover:border-primary/40 hover:bg-accent transition-colors">
                  <div className={`h-9 w-9 rounded-md flex items-center justify-center ${a.color}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium">{a.title}</p>
                    <p className="text-[10px] text-muted-foreground">{a.desc}</p>
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 text-muted-foreground group-hover:text-foreground" />
                </Link>
              )
            })}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Continue learning */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <CardTitle className="text-sm">Continue learning</CardTitle>
            <Button asChild variant="ghost" size="sm" className="h-7 text-xs">
              <Link to="/candidate/courses">View all</Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {ENROLLED.map((c) => (
              <Link
                key={c.id}
                to={`/candidate/courses/${c.id}/learn`}
                className="flex items-center gap-3 p-3 rounded-lg border hover:border-primary/40 hover:bg-accent transition-colors"
              >
                <div className="h-12 w-12 rounded-md bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <GraduationCap className="h-5 w-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{c.title}</p>
                  <p className="text-[10px] text-muted-foreground">by {c.tutor} · Next: {c.next}</p>
                  <div className="flex items-center gap-2 mt-1.5">
                    <Progress value={c.progress} className="h-1 flex-1" />
                    <span className="text-[10px] text-muted-foreground">{c.progress}%</span>
                  </div>
                </div>
                <Button size="sm" variant="ghost" className="h-7 text-xs shrink-0">Resume</Button>
              </Link>
            ))}
          </CardContent>
        </Card>

        {/* Streak + recommended tests */}
        <div className="space-y-6">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-orange-500/15 text-orange-500 flex items-center justify-center">
                  <Flame className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Practice streak</p>
                  <p className="text-lg font-bold leading-tight">7 days</p>
                </div>
              </div>
              <div className="grid grid-cols-7 gap-1 mt-3">
                {[1,1,1,1,1,1,1].map((v, i) => (
                  <div key={i} className={`h-2 rounded ${v ? 'bg-orange-500' : 'bg-muted'}`} />
                ))}
              </div>
              <p className="text-[10px] text-muted-foreground mt-2">Take a test today to keep it alive</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <CardTitle className="text-sm">Recommended tests</CardTitle>
              <Button asChild variant="ghost" size="sm" className="h-7 text-xs">
                <Link to="/candidate/mock-tests">All</Link>
              </Button>
            </CardHeader>
            <CardContent className="space-y-2">
              {RECOMMENDED_TESTS.map((t) => (
                <Link
                  key={t.id}
                  to={`/candidate/mock-tests/${t.id}`}
                  className="flex items-center justify-between gap-2 p-2.5 rounded-md border hover:bg-accent"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-medium truncate">{t.title}</p>
                    <p className="text-[10px] text-muted-foreground">{t.q} Q · {t.time}</p>
                  </div>
                  <Badge variant="outline" className="text-[10px] shrink-0">{t.diff}</Badge>
                </Link>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </CandidatePortalLayout>
  )
}
