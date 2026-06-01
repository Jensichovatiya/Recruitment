import { Link } from 'react-router-dom'
import {
  DollarSign, Users, BookOpen, Star, TrendingUp, Eye,
  PlayCircle, MessageSquare, Award, Clock, ArrowRight, PlusCircle,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { TutorPortalLayout } from '@/components/layout/tutor-portal-layout'

const STATS = [
  { label: 'Total revenue', value: '₹4,82,300', icon: DollarSign, change: '+18% MoM', trend: 'up' },
  { label: 'Active students', value: '2,148', icon: Users, change: '+124 this week', trend: 'up' },
  { label: 'Total courses', value: '6', icon: BookOpen, change: '1 in draft', trend: 'flat' },
  { label: 'Avg rating', value: '4.82', icon: Star, change: '+0.1 vs last month', trend: 'up' },
]

const RECENT_REVIEWS = [
  { name: 'Rohan P.', rating: 5, text: 'Crystal-clear explanations, practical projects.', course: 'React.js Pro', when: '2h ago' },
  { name: 'Anita S.', rating: 5, text: 'Best React course on the internet. Period.', course: 'React.js Pro', when: '5h ago' },
  { name: 'Karan M.', rating: 4, text: 'Loved the hooks section.', course: 'TypeScript', when: '1d ago' },
]

const TOP_COURSES = [
  { id: 'c1', title: 'React.js — From Zero to Pro', students: 1248, revenue: '₹2,18,400', rating: 4.8, completion: 64 },
  { id: 'c8', title: 'TypeScript Deep Dive', students: 648, revenue: '₹97,200', rating: 4.8, completion: 58 },
  { id: 'c4', title: 'System Design Foundations', students: 252, revenue: '₹62,500', rating: 4.7, completion: 42 },
]

const QUESTIONS = [
  { student: 'Aisha N.', course: 'React.js Pro', q: 'Why does my useEffect run twice in dev mode?', when: '20 min ago' },
  { student: 'Vikram T.', course: 'TypeScript', q: 'Difference between unknown and any?', when: '1h ago' },
  { student: 'Priya M.', course: 'React.js Pro', q: 'How to lift state up?', when: '3h ago' },
]

export default function TutorDashboardPage() {
  return (
    <TutorPortalLayout
      title="Welcome back, Rohan"
      subtitle="Here's what's happening across your courses"
      actions={<Button asChild size="sm"><Link to="/tutor/courses/new"><PlusCircle className="mr-1.5 h-3.5 w-3.5" />New course</Link></Button>}
    >
      {/* Stats */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 mb-6">
        {STATS.map((s) => {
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
            <div className="space-y-3">
              {TOP_COURSES.map((c) => (
                <div key={c.id} className="flex items-center gap-3 p-3 rounded-lg border">
                  <div className="h-12 w-12 rounded-md bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <PlayCircle className="h-5 w-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <Link to={`/tutor/courses/${c.id}/edit`} className="text-sm font-medium hover:text-primary">{c.title}</Link>
                    <div className="flex items-center gap-3 text-[10px] text-muted-foreground mt-0.5">
                      <span className="flex items-center gap-0.5"><Users className="h-3 w-3" />{c.students}</span>
                      <span className="flex items-center gap-0.5"><Star className="h-3 w-3 fill-amber-400 text-amber-400" />{c.rating}</span>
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
          </CardContent>
        </Card>

        {/* Recent reviews + Q&A */}
        <div className="space-y-6">
          <Card>
            <CardHeader className="pb-3"><CardTitle className="text-sm">Recent reviews</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {RECENT_REVIEWS.map((r, i) => (
                <div key={i} className="text-xs">
                  <div className="flex items-center gap-2 mb-1">
                    <Avatar className="h-6 w-6"><AvatarFallback className="text-[9px]">{r.name.split(' ').map(s => s[0]).join('')}</AvatarFallback></Avatar>
                    <span className="font-medium">{r.name}</span>
                    <div className="flex">
                      {Array.from({ length: 5 }).map((_, ii) => (
                        <Star key={ii} className={`h-2.5 w-2.5 ${ii < r.rating ? 'fill-amber-400 text-amber-400' : 'text-muted'}`} />
                      ))}
                    </div>
                  </div>
                  <p className="text-muted-foreground">{r.text}</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">{r.course} · {r.when}</p>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <CardTitle className="text-sm">Student questions</CardTitle>
              <Badge variant="outline" className="text-[10px]">{QUESTIONS.length} unread</Badge>
            </CardHeader>
            <CardContent className="space-y-2">
              {QUESTIONS.map((q, i) => (
                <div key={i} className="p-2.5 rounded-md border text-xs hover:bg-accent cursor-pointer">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medium">{q.student}</span>
                    <span className="text-[10px] text-muted-foreground">{q.when}</span>
                  </div>
                  <p className="text-muted-foreground line-clamp-2">{q.q}</p>
                  <p className="text-[10px] text-primary mt-1">{q.course}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </TutorPortalLayout>
  )
}
