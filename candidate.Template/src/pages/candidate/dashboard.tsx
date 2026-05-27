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
import { useState, useEffect } from 'react'
import {
  useCandidateProfile, setCandidateProfile, getProfileCompleteness,
} from '@/lib/candidate-profile-store'

const ACTIONS = [
  { to: '/candidate/profile', icon: User, title: 'Build Profile', desc: 'Add experience & skills', color: 'text-blue-500 bg-blue-500/10' },
  { to: '/candidate/resume', icon: FileText, title: 'Resume Builder', desc: 'Craft a polished resume', color: 'text-violet-500 bg-violet-500/10' },
  { to: '/candidate/interests', icon: Heart, title: 'Job Interests', desc: 'Set your preferences', color: 'text-pink-500 bg-pink-500/10' },
  { to: '/candidate/mock-tests', icon: BookOpen, title: 'Mock Tests', desc: 'Practice and improve', color: 'text-amber-500 bg-amber-500/10' },
  { to: '/candidate/courses', icon: GraduationCap, title: 'Browse Courses', desc: 'Learn from top tutors', color: 'text-green-500 bg-green-500/10' },
  { to: '/candidate/certificates', icon: Award, title: 'Certificates', desc: 'Showcase your wins', color: 'text-orange-500 bg-orange-500/10' },
]

import { useDynamicCandidateId } from '@/hooks/use-dynamic-candidate'

export default function CandidateDashboardPage() {
  const profile = useCandidateProfile()
  const [enrolledCourses, setEnrolledCourses] = useState<any[]>([])
  const [mockTests, setMockTests] = useState<any[]>([])
  const candidateId = useDynamicCandidateId()

  useEffect(() => {
    if (!candidateId) return
    // Fetch Profile
    fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/GetProfile?candidateId=${candidateId}`)
      .then(res => res.json())
      .then(resData => {
        if (resData.success && resData.data) {
          const data = resData.data;
          setCandidateProfile({
            firstName: data.firstName || '', lastName: data.lastName || '',
            email: data.email || '', phone: data.phone || '',
            location: data.location || '', dob: data.dob || '',
            headline: data.headline || '', about: data.about || '',
            website: data.website || '', linkedin: data.linkedin || '',
            github: data.github || '', portfolio: data.portfolio || '',
          })
        }
      })

    // Fetch Experience
    fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/GetExperienceByCandidateId?candidateId=${candidateId}`)
      .then(res => res.json())
      .then(r => { if (r.success && r.data) setCandidateProfile({ experience: r.data.map((item: any) => ({ id: item.experienceId.toString(), role: item.role, company: item.company, from: item.fromDate, to: item.toDate, current: item.isCurrent, desc: item.description })) }) })

    // Fetch Education
    fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/GetEducationByCandidateId?candidateId=${candidateId}`)
      .then(res => res.json())
      .then(r => { if (r.success && r.data) setCandidateProfile({ education: r.data.map((item: any) => ({ id: item.educationId.toString(), degree: item.degree, school: item.school, field: item.field, from: item.fromDate, to: item.toDate, current: item.isCurrent, grade: item.grade, desc: item.description })) }) })

    // Fetch Projects
    fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/GetProjectsByCandidateId?candidateId=${candidateId}`)
      .then(res => res.json())
      .then(r => { if (r.success && r.data) setCandidateProfile({ projects: r.data.map((item: any) => ({ id: item.projectId.toString(), title: item.title, tech: item.tech, link: item.link, completedOn: item.completedOn, desc: item.description })) }) })

    // Fetch Skills
    fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/GetSkillsByCandidateId?candidateId=${candidateId}`)
      .then(res => res.json())
      .then(r => { if (r.success && r.data) setCandidateProfile({ skills: r.data }) })

    // Fetch Enrolled Courses
    fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/GetEnrolledCourses?candidateId=${candidateId}`)
      .then(res => res.json())
      .then(data => {
        if (data.success && data.data) {
          setEnrolledCourses(data.data)
        }
      })
      .catch(error => console.error('Failed to fetch courses:', error))

    fetch(`${import.meta.env.VITE_TUTOR_API_URL}/api/MockTest/GetAll?candidateId=${candidateId}`)
      .then(res => res.json())
      .then(resData => {
        if (resData.success && resData.data) {
          setMockTests(resData.data)
        }
      })
      .catch(error => console.error('Failed to fetch mock tests:', error))
  }, [candidateId])

  const { score, checklist } = getProfileCompleteness(profile)
  const missingCount = checklist.filter(c => !c.done).length

  const totalAttempts = mockTests.reduce((sum, t) => sum + (t.attemptsCount || 0), 0)

  const dynamicStats = [
    { label: 'Profile Strength', value: `${score}%`, icon: User, hint: `${missingCount} section${missingCount === 1 ? '' : 's'} to complete` },
    { label: 'Mock Test Attempts', value: totalAttempts.toString(), icon: BookOpen, hint: 'Total timed mock tests taken' },
    { label: 'Courses Enrolled', value: enrolledCourses.length.toString(), icon: GraduationCap, hint: `${enrolledCourses.filter(c => (c.progress || c.Progress || 0) < 100).length} in progress` },
    { label: 'Side Projects', value: (profile.projects?.length || 0).toString(), icon: Briefcase, hint: 'Active portfolio projects' },
  ]

  const initials = `${profile.firstName?.[0] || 'C'}${profile.lastName?.[0] || ''}`.toUpperCase() || 'C'
  const incompleteItems = checklist.filter(c => !c.done).map(c => c.label.toLowerCase())

  const recommendedTests = mockTests
    .filter((t: any) => !t.attemptsCount || t.attemptsCount === 0)
    .slice(0, 3)
    .map((t: any) => ({
      id: t.testID?.toString() || t.testId?.toString() || 't1',
      title: t.title || 'Practice Test',
      q: t.questionsCount || 10,
      time: `${t.durationMinutes || 15} min`,
      diff: t.difficulty || 'Medium',
    }))

  const testsToDisplay = recommendedTests.length > 0 
    ? recommendedTests 
    : mockTests.slice(0, 3).map((t: any) => ({
        id: t.testID?.toString() || t.testId?.toString() || 't1',
        title: t.title || 'Practice Test',
        q: t.questionsCount || 10,
        time: `${t.durationMinutes || 15} min`,
        diff: t.difficulty || 'Medium',
      }))

  const allDates: string[] = []
  mockTests.forEach((t: any) => {
    if (t.attemptDates || t.AttemptDates) {
      const dates = (t.attemptDates || t.AttemptDates).split(',')
      dates.forEach((d: string) => {
        const trimmed = d.trim()
        if (trimmed) allDates.push(trimmed)
      })
    }
  })

  const uniqueDates = Array.from(new Set(allDates)).sort().reverse()

  let streakDays = 0
  let hasToday = false
  let hasYesterday = false

  const formatDate = (d: Date) => {
    const year = d.getFullYear()
    const month = String(d.getMonth() + 1).padStart(2, '0')
    const day = String(d.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
  }

  const todayStr = formatDate(new Date())
  const yesterday = new Date()
  yesterday.setDate(yesterday.getDate() - 1)
  const yesterdayStr = formatDate(yesterday)

  hasToday = uniqueDates.includes(todayStr)
  hasYesterday = uniqueDates.includes(yesterdayStr)

  if (hasToday || hasYesterday) {
    let checkDate = hasToday ? new Date() : yesterday
    let isConsecutive = true
    
    while (isConsecutive) {
      const checkStr = formatDate(checkDate)
      if (uniqueDates.includes(checkStr)) {
        streakDays++
        checkDate.setDate(checkDate.getDate() - 1)
      } else {
        isConsecutive = false
      }
    }
  }

  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (6 - i))
    const dateStr = formatDate(d)
    const isCompleted = uniqueDates.includes(dateStr)
    const label = d.toLocaleDateString('en-US', { weekday: 'narrow' })
    return { dateStr, isCompleted, label }
  })

  const streakHint = streakDays === 0
    ? "Attempt a mock test today to start your consecutive day streak!"
    : hasToday
      ? "Great job! Today's practice is complete. Keep it up tomorrow!"
      : `Complete a test today to maintain your ${streakDays}-day streak!`

  return (
    <CandidatePortalLayout
      title={profile.firstName ? `Welcome back, ${profile.firstName}` : "Welcome back, Candidate"}
      subtitle={`Keep building — you're ${100 - score}% away from a recruiter-ready profile`}
      actions={<Button asChild size="sm"><Link to="/candidate/profile">Continue Profile</Link></Button>}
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
              <span className="text-xs font-semibold text-primary">{score}%</span>
            </div>
            <Progress value={score} className="h-1.5 mt-2" />
            <p className="text-[11px] text-muted-foreground mt-2">
              {score === 100 
                ? "Great job! Your profile is 100% recruiter-ready." 
                : `Add ${incompleteItems.join(', ')} to reach 100%.`}
            </p>
          </div>
          <Button size="sm" variant="outline" asChild><Link to="/candidate/profile">Improve</Link></Button>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 mb-6">
        {dynamicStats.map((s) => {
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
            {enrolledCourses.length === 0 ? (
              <p className="text-sm text-muted-foreground">You are not enrolled in any courses yet.</p>
            ) : (
              enrolledCourses.map((c, idx) => (
                <Link
                  key={`${c.id || c.CourseId || c.courseId || 'course'}-${idx}`}
                  to={`/candidate/courses/${c.id || c.CourseId || c.courseId}/learn`}
                  className="flex items-center gap-3 p-3 rounded-lg border hover:border-primary/40 hover:bg-accent transition-colors"
                >
                  <div className="h-12 w-12 rounded-md bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <GraduationCap className="h-5 w-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{c.title || c.Title || c.CourseTitle || c.courseTitle}</p>
                    <p className="text-[10px] text-muted-foreground">by {c.tutor || c.TutorName || c.tutorName || "Instructor"} · Next: {c.next || "Next Lesson"}</p>
                    <div className="flex items-center gap-2 mt-1.5">
                      <Progress value={c.progress || c.Progress || 0} className="h-1 flex-1" />
                      <span className="text-[10px] text-muted-foreground">{c.progress || c.Progress || 0}%</span>
                    </div>
                  </div>
                  <Button size="sm" variant="ghost" className="h-7 text-xs shrink-0">Resume</Button>
                </Link>
              ))
            )}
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
                  <p className="text-lg font-bold leading-tight">{streakDays} days</p>
                </div>
              </div>
              <div className="grid grid-cols-7 gap-1.5 mt-3">
                {last7Days.map((day, i) => (
                  <div key={i} className="flex flex-col items-center gap-1">
                    <div 
                      className={`h-2 w-full rounded transition-all duration-300 ${day.isCompleted ? 'bg-orange-500 shadow-[0_0_8px_rgba(249,115,22,0.5)]' : 'bg-muted'}`} 
                      title={day.dateStr}
                    />
                    <span className="text-[9px] font-semibold text-muted-foreground uppercase">{day.label}</span>
                  </div>
                ))}
              </div>
              <p className="text-[10px] text-muted-foreground mt-3">{streakHint}</p>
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
              {testsToDisplay.length === 0 ? (
                <p className="text-xs text-muted-foreground">No recommended tests available.</p>
              ) : (
                testsToDisplay.map((t, idx) => (
                  <Link
                    key={`${t.id || 'test'}-${idx}`}
                    to={`/candidate/mock-tests/${t.id}`}
                    className="flex items-center justify-between gap-2 p-2.5 rounded-md border hover:bg-accent"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-medium truncate">{t.title}</p>
                      <p className="text-[10px] text-muted-foreground">{t.q} Q · {t.time}</p>
                    </div>
                    <Badge variant="outline" className="text-[10px] shrink-0">{t.diff}</Badge>
                  </Link>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </CandidatePortalLayout>
  )
}
