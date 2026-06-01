import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  DollarSign, Users, BookOpen, Star,
  PlayCircle, MessageSquare, ArrowRight, PlusCircle,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { TutorPortalLayout } from '@/components/layout/tutor-portal-layout'

const getDynamicTutorId = (): string => {
  if (typeof window === 'undefined') return '1'
  const params = new URLSearchParams(window.location.search)
  const queryId = params.get('tutorId')
  if (queryId) {
    window.localStorage.setItem('tutorId', queryId)
    return queryId
  }
  const savedId = window.localStorage.getItem('tutorId')
  if (savedId) return savedId

  const authRaw = window.localStorage.getItem('auth')
  if (authRaw) {
    try {
      const parsed = JSON.parse(authRaw)
      if (parsed?.userId) {
        return parsed.userId.toString()
      }
    } catch {}
  }
  return '1'
}

export default function TutorDashboardPage() {
  const [data, setData] = useState<{
    stats: {
      totalRevenue: string
      activeStudents: number
      totalCourses: number
      avgRating: number
    }
    topCourses: Array<{
      id: string
      title: string
      students: number
      revenue: string
      rating: number
      completion: number
    }>
    recentReviews: Array<{
      name: string
      rating: number
      text: string
      course: string
      when: string
    }>
    questions: Array<{
      student: string
      course: string
      q: string
      when: string
    }>
  } | null>(null)

  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const tutorId = getDynamicTutorId()
        const response = await fetch(`${import.meta.env.VITE_TUTOR_API_URL}/api/Analytics/GetDashboard/${tutorId}`)
        const res = await response.json()
        if (res.success && res.data) {
          setData(res.data)
        }
      } catch (e) {
        console.error(e)
      } finally {
        setLoading(false)
      }
    }
    fetchDashboard()
  }, [])

  if (loading) {
    return (
      <TutorPortalLayout
        title="Loading dashboard..."
        subtitle="Please wait while we compile your statistics"
      >
        <div className="flex h-64 items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
        </div>
      </TutorPortalLayout>
    )
  }

  const stats = data?.stats || {
    totalRevenue: '₹0',
    activeStudents: 0,
    totalCourses: 0,
    avgRating: 0.0,
  }

  const statsList = [
    { label: 'Total revenue', value: stats.totalRevenue, icon: DollarSign, change: 'Lifetime earnings', trend: 'up' },
    { label: 'Active students', value: stats.activeStudents.toLocaleString(), icon: Users, change: 'Currently enrolled', trend: 'up' },
    { label: 'Total courses', value: stats.totalCourses.toString(), icon: BookOpen, change: 'Published courses', trend: 'flat' },
    { label: 'Avg rating', value: stats.avgRating > 0 ? stats.avgRating.toFixed(2) : '0.00', icon: Star, change: 'Average student rating', trend: 'up' },
  ]

  const topCourses = data?.topCourses || []
  const recentReviews = data?.recentReviews || []
  const questions = data?.questions || []

  return (
    <TutorPortalLayout
      title="Welcome back, Tutor"
      subtitle="Here's what's happening across your courses"
      actions={<Button asChild size="sm"><Link to="/tutor/courses/new"><PlusCircle className="mr-1.5 h-3.5 w-3.5" />New course</Link></Button>}
    >
      {/* Stats */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 mb-6">
        {statsList.map((s) => {
          const Icon = s.icon
          return (
            <Card key={s.label}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="h-9 w-9 rounded-md bg-primary/10 text-primary flex items-center justify-center">
                    <Icon className="h-4 w-4" />
                  </div>
                  {s.trend === 'up' && <Badge variant="outline" className="text-[10px] text-green-600 border-green-500/30 bg-green-500/10">↑</Badge>}
                </div>
                <p className="text-xs text-muted-foreground">{s.label}</p>
                <p className="text-xl font-bold leading-tight">{s.value}</p>
                <p className="text-[10px] text-muted-foreground mt-1">{s.change}</p>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Top courses */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <CardTitle className="text-sm">Top performing courses</CardTitle>
            <Button asChild variant="ghost" size="sm" className="h-7 text-xs">
              <Link to="/tutor/courses">View all<ArrowRight className="h-3 w-3 ml-1" /></Link>
            </Button>
          </CardHeader>
          <CardContent>
            {topCourses.length === 0 ? (
              <div className="flex h-36 flex-col items-center justify-center text-xs text-muted-foreground border border-dashed rounded-lg p-4">
                <PlayCircle className="h-8 w-8 text-muted-foreground/50 mb-2" />
                <p>No courses registered yet.</p>
                <Link to="/tutor/courses/new" className="text-primary hover:underline mt-1 font-medium">Create your first course to see analytics!</Link>
              </div>
            ) : (
              <div className="space-y-3">
                {topCourses.map((c) => (
                  <div key={c.id} className="flex items-center gap-3 p-3 rounded-lg border">
                    <div className="h-12 w-12 rounded-md bg-primary/10 text-primary flex items-center justify-center shrink-0">
                      <PlayCircle className="h-5 w-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <Link to={`/tutor/courses/${c.id}/edit`} className="text-sm font-medium hover:text-primary">{c.title}</Link>
                      <div className="flex items-center gap-3 text-[10px] text-muted-foreground mt-0.5">
                        <span className="flex items-center gap-0.5"><Users className="h-3 w-3" />{c.students} student{c.students === 1 ? '' : 's'}</span>
                        <span className="flex items-center gap-0.5"><Star className="h-3 w-3 fill-amber-400 text-amber-400" />{c.rating.toFixed(1)}</span>
                        <span className="flex items-center gap-0.5"><DollarSign className="h-3 w-3" />{c.revenue}</span>
                      </div>
                      <div className="flex items-center gap-2 mt-1.5">
                        <Progress value={c.completion} className="h-1 flex-1" />
                        <span className="text-[10px] text-muted-foreground">{c.completion}% avg completion</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent reviews + Q&A */}
        <div className="space-y-6">
          <Card>
            <CardHeader className="pb-3"><CardTitle className="text-sm">Recent reviews</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {recentReviews.length === 0 ? (
                <div className="flex h-24 flex-col items-center justify-center text-xs text-muted-foreground border border-dashed rounded-lg p-2 text-center">
                  <Star className="h-6 w-6 text-muted-foreground/50 mb-1" />
                  <p>No reviews received yet.</p>
                </div>
              ) : (
                recentReviews.map((r, i) => (
                  <div key={i} className="text-xs border-b last:border-0 pb-2 last:pb-0">
                    <div className="flex items-center gap-2 mb-1">
                      <Avatar className="h-6 w-6"><AvatarFallback className="text-[9px]">{r.name ? r.name.split(' ').map(s => s[0]).join('') : 'U'}</AvatarFallback></Avatar>
                      <span className="font-medium">{r.name || 'Anonymous Student'}</span>
                      <div className="flex">
                        {Array.from({ length: 5 }).map((_, ii) => (
                          <Star key={ii} className={`h-2.5 w-2.5 ${ii < r.rating ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/30'}`} />
                        ))}
                      </div>
                    </div>
                    <p className="text-muted-foreground mt-1">{r.text}</p>
                    <p className="text-[10px] text-muted-foreground mt-1.5">{r.course} · {new Date(r.when).toLocaleDateString()}</p>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <CardTitle className="text-sm">Student questions</CardTitle>
              <Badge variant="outline" className="text-[10px]">{questions.length} unread</Badge>
            </CardHeader>
            <CardContent className="space-y-2">
              {questions.length === 0 ? (
                <div className="flex h-24 flex-col items-center justify-center text-xs text-muted-foreground border border-dashed rounded-lg p-2 text-center">
                  <MessageSquare className="h-6 w-6 text-muted-foreground/50 mb-1" />
                  <p>All caught up! No pending questions.</p>
                </div>
              ) : (
                questions.map((q, i) => (
                  <div key={i} className="p-2.5 rounded-md border text-xs hover:bg-accent cursor-pointer">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-medium">{q.student}</span>
                      <span className="text-[10px] text-muted-foreground">{new Date(q.when).toLocaleDateString()}</span>
                    </div>
                    <p className="text-muted-foreground line-clamp-2 mt-1">{q.q}</p>
                    <p className="text-[10px] text-primary mt-1.5">{q.course}</p>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </TutorPortalLayout>
  )
}
