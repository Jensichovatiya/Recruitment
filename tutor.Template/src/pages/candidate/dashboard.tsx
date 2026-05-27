import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  User, FileText, Heart, BookOpen, GraduationCap, Award,
  ArrowRight, Briefcase, Flame,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { CandidatePortalLayout } from '@/components/layout/candidate-portal-layout'
import { API_BASE_URL } from '@/lib/config'

interface DashboardData {
  profile: {
    candidateId: number
    firstName?: string
    lastName?: string
    email?: string
    phone?: string
    location?: string
    dob?: string
    headline?: string
    about?: string
    website?: string
    linkedin?: string
    github?: string
    portfolio?: string
    skills?: string
    languages?: string
  } | null
  stats: {
    profileStrength: number
    profileStrengthHint?: string
    applicationsCount: number
    applicationsHint?: string
    enrolledCoursesCount: number
    enrolledCoursesHint?: string
    certificatesCount: number
    certificatesHint?: string
  } | null
  enrolledCourses: {
    id: string
    title: string
    tutor: string
    progress: number
    next: string
  }[]
  practiceStreak: number
  recommendedTests: {
    id: string
    title: string
    q: number
    time: string
    diff: string
  }[]
}

const ACTIONS = [
  { to: '/candidate/profile', icon: User, title: 'Build Profile', desc: 'Add experience & skills', color: 'text-blue-500 bg-blue-500/10' },
  { to: '/candidate/resume', icon: FileText, title: 'Resume Builder', desc: 'Craft a polished resume', color: 'text-violet-500 bg-violet-500/10' },
  { to: '/candidate/interests', icon: Heart, title: 'Job Interests', desc: 'Set your preferences', color: 'text-pink-500 bg-pink-500/10' },
  { to: '/candidate/mock-tests', icon: BookOpen, title: 'Mock Tests', desc: 'Practice and improve', color: 'text-amber-500 bg-amber-500/10' },
  { to: '/candidate/courses', icon: GraduationCap, title: 'Browse Courses', desc: 'Learn from top tutors', color: 'text-green-500 bg-green-500/10' },
  { to: '/candidate/certificates', icon: Award, title: 'Certificates', desc: 'Showcase your wins', color: 'text-orange-500 bg-orange-500/10' },
]

export default function CandidateDashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null)

  useEffect(() => {
    const candidateId = localStorage.getItem('candidateId') || '1'
    fetch(`${API_BASE_URL}/api/Student/GetDashboard/${candidateId}`)
      .then((res) => res.json())
      .then((res) => {
        if (res.success && res.data) {
          setData(res.data)
        }
      })
      .catch((err) => console.error('Error fetching candidate dashboard data:', err))
  }, [])

  const profileName = data?.profile?.firstName
    ? `${data.profile.firstName} ${data.profile.lastName || ''}`
    : 'Candidate'
  
  const initials = data?.profile?.firstName
    ? `${data.profile.firstName[0]}${data.profile.lastName ? data.profile.lastName[0] : ''}`
    : 'C'

  const profileStrength = data?.stats?.profileStrength ?? 0
  const activeApplications = data?.stats?.applicationsCount ?? 0
  const enrolledCount = data?.stats?.enrolledCoursesCount ?? 0
  const certificatesCount = data?.stats?.certificatesCount ?? 0
  const practiceStreak = data?.practiceStreak ?? 0

  const statsList = [
    { label: 'Profile Strength', value: `${profileStrength}%`, icon: User, hint: data?.stats?.profileStrengthHint ?? 'sections left' },
    { label: 'Applications', value: String(activeApplications), icon: Briefcase, hint: data?.stats?.applicationsHint ?? 'active' },
    { label: 'Courses Enrolled', value: String(enrolledCount), icon: GraduationCap, hint: data?.stats?.enrolledCoursesHint ?? 'in progress' },
    { label: 'Certificates', value: String(certificatesCount), icon: Award, hint: data?.stats?.certificatesHint ?? 'this month' },
  ]

  const enrolledCourses = data?.enrolledCourses ?? []

  const recommendedTests = data?.recommendedTests ?? []

  const streakBoxes = Array.from({ length: 7 }, (_, i) => i < practiceStreak)

  return (
    <CandidatePortalLayout
      title={`Welcome back, ${profileName}`}
      subtitle={`Keep building — you're ${100 - profileStrength}% away from a recruiter-ready profile`}
      actions={
        <Button asChild size="sm">
          <Link to="/candidate/profile">Continue Profile</Link>
        </Button>
      }
    >
      {/* Profile completion banner */}
      <Card className="mb-6 border-primary/20 bg-primary/5">
        <CardContent className="p-4 flex flex-col md:flex-row md:items-center gap-4">
          <Avatar className="h-14 w-14">
            <AvatarFallback className="bg-primary/15 text-primary">{initials}</AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-semibold">Profile strength</p>
              <span className="text-xs font-semibold text-primary">{profileStrength}%</span>
            </div>
            <Progress value={profileStrength} className="h-1.5 mt-2" />
            <p className="text-[11px] text-muted-foreground mt-2">
              Add 1 project, 2 skills, and your resume summary to reach 100%.
            </p>
          </div>
          <Button size="sm" variant="outline" asChild>
            <Link to="/candidate/profile">Improve</Link>
          </Button>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 mb-6">
        {statsList.map((s) => {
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
                <Link
                  key={a.to}
                  to={a.to}
                  className="group flex items-center gap-3 p-3 rounded-lg border hover:border-primary/40 hover:bg-accent transition-colors"
                >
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
            {enrolledCourses.map((c) => (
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
                  <p className="text-[10px] text-muted-foreground">
                    by {c.tutor} · Next: {c.next}
                  </p>
                  <div className="flex items-center gap-2 mt-1.5">
                    <Progress value={c.progress} className="h-1 flex-1" />
                    <span className="text-[10px] text-muted-foreground">{c.progress}%</span>
                  </div>
                </div>
                <Button size="sm" variant="ghost" className="h-7 text-xs shrink-0">
                  Resume
                </Button>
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
                  <p className="text-lg font-bold leading-tight">{practiceStreak} days</p>
                </div>
              </div>
              <div className="grid grid-cols-7 gap-1 mt-3">
                {streakBoxes.map((active, i) => (
                  <div
                    key={i}
                    className={`h-2 rounded ${active ? 'bg-orange-500' : 'bg-muted'}`}
                  />
                ))}
              </div>
              <p className="text-[10px] text-muted-foreground mt-2">
                Take a test today to keep it alive
              </p>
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
              {recommendedTests.map((t) => (
                <Link
                  key={t.id}
                  to={`/candidate/mock-tests/${t.id}`}
                  className="flex items-center justify-between gap-2 p-2.5 rounded-md border hover:bg-accent"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-medium truncate">{t.title}</p>
                    <p className="text-[10px] text-muted-foreground">
                      {t.q} Q · {t.time}
                    </p>
                  </div>
                  <Badge variant="outline" className="text-[10px] shrink-0">
                    {t.diff}
                  </Badge>
                </Link>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </CandidatePortalLayout>
  )
}
