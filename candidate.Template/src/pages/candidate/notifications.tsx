import { useState, useEffect } from 'react'
import {
  Bell, Briefcase, Award, GraduationCap, MessageSquare, Heart,
  CheckCheck, Settings,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { CandidatePortalLayout } from '@/components/layout/candidate-portal-layout'
import { Link } from 'react-router-dom'

interface N { id: string; type: 'job'|'course'|'cert'|'message'|'match'; title: string; body: string; when: string; unread?: boolean }

const ICONS: Record<string, any> = { job: Briefcase, course: GraduationCap, cert: Award, message: MessageSquare, match: Heart }
const COLORS: Record<string, string> = {
  job: 'text-blue-500 bg-blue-500/10', course: 'text-violet-500 bg-violet-500/10',
  cert: 'text-amber-500 bg-amber-500/10', message: 'text-pink-500 bg-pink-500/10',
  match: 'text-green-500 bg-green-500/10',
}

const getDynamicCandidateId = (): string => {
  if (typeof window === 'undefined') return ''
  const params = new URLSearchParams(window.location.search)
  const queryId = params.get('candidateId')
  if (queryId) {
    window.localStorage.setItem('candidateId', queryId)
    return queryId
  }
  const savedId = window.localStorage.getItem('candidateId')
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
  return ''
}

export default function NotificationsPage() {
  const candidateId = getDynamicCandidateId()
  const [tab, setTab] = useState('all')
  const [items, setItems] = useState<N[]>([])

  useEffect(() => {
    if (!candidateId) return

    const fetchTimeline = fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/GetActivityTimeline/${candidateId}`).then(res => res.json())
    const fetchCourses = fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Course/GetActiveCourses`).then(res => res.json())
    const fetchCart = fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Course/GetCartItems/${candidateId}`).then(res => res.json())

    Promise.all([fetchTimeline, fetchCourses, fetchCart])
      .then(([timelineRes, coursesRes, cartRes]) => {
        const combinedItems: N[] = []
        let idCounter = 1

        // Process timeline data (Jobs)
        if (timelineRes.success && timelineRes.data) {
          timelineRes.data.forEach((item: any) => {
            combinedItems.push({
              id: (idCounter++).toString(),
              type: 'job',
              title: item.title,
              body: item.description,
              when: 'Just now',
              unread: true
            })
          })
        }

        // Process courses data (Courses)
        if (coursesRes.success && coursesRes.data) {
          coursesRes.data.slice(0, 3).forEach((item: any) => {
            combinedItems.push({
              id: (idCounter++).toString(),
              type: 'course',
              title: `Course Recommendation: ${item.title}`,
              body: `Expand your skills with our ${item.level} level course in ${item.category}.`,
              when: 'Today',
              unread: true
            })
          })
        }

        // Process cart data (Messages/Cart)
        if (cartRes.success && cartRes.data && cartRes.data.length > 0) {
          combinedItems.push({
            id: (idCounter++).toString(),
            type: 'message',
            title: `Items waiting in your cart`,
            body: `You have ${cartRes.data.length} item(s) in your cart. Complete your purchase to start learning!`,
            when: '1h ago',
            unread: true
          })
        }

        setItems(combinedItems)
      })
      .catch(err => console.error('Error fetching combined notifications:', err))
  }, [candidateId])

  const filtered = items.filter(n => tab === 'all' || (tab === 'unread' && n.unread) || tab === n.type)
  const markAll = () => setItems(items.map(n => ({ ...n, unread: false })))

  return (
    <CandidatePortalLayout
      title="Notifications"
      subtitle={`${items.filter(n => n.unread).length} unread`}
      actions={
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={markAll}><CheckCheck className="mr-1.5 h-3.5 w-3.5" />Mark all read</Button>
          <Button size="sm" variant="outline" asChild><Link to="/candidate/settings"><Settings className="mr-1.5 h-3.5 w-3.5" />Settings</Link></Button>
        </div>
      }
    >
      <Tabs value={tab} onValueChange={setTab} className="mb-4">
        <TabsList>
          <TabsTrigger value="all" className="text-xs">All</TabsTrigger>
          <TabsTrigger value="unread" className="text-xs">Unread</TabsTrigger>
          <TabsTrigger value="job" className="text-xs">Jobs</TabsTrigger>
          <TabsTrigger value="course" className="text-xs">Courses</TabsTrigger>
          <TabsTrigger value="cert" className="text-xs">Certificates</TabsTrigger>
          <TabsTrigger value="message" className="text-xs">Messages</TabsTrigger>
        </TabsList>
      </Tabs>

      <div className="space-y-2">
        {filtered.map((n) => {
          const Icon = ICONS[n.type]
          return (
            <Card key={n.id} className={n.unread ? 'border-primary/30 bg-primary/5' : ''}>
              <CardContent className="p-4 flex gap-3">
                <div className={`h-9 w-9 rounded-md flex items-center justify-center shrink-0 ${COLORS[n.type]}`}>
                  <Icon className="h-4 w-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium">{n.title}</p>
                    <span className="text-[10px] text-muted-foreground shrink-0">{n.when}</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">{n.body}</p>
                </div>
                {n.unread && <span className="h-2 w-2 rounded-full bg-primary shrink-0 mt-2" />}
              </CardContent>
            </Card>
          )
        })}
        {filtered.length === 0 && (
          <div className="text-center py-12">
            <Bell className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">All caught up</p>
          </div>
        )}
      </div>
    </CandidatePortalLayout>
  )
}

