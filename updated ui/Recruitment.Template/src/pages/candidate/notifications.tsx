import { useState } from 'react'
import {
  Bell, Briefcase, Award, GraduationCap, MessageSquare, Heart,
  CheckCheck, Settings, Filter,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { CandidatePortalLayout } from '@/components/layout/candidate-portal-layout'
import { Link } from 'react-router-dom'

interface N { id: string; type: 'job'|'course'|'cert'|'message'|'match'; title: string; body: string; when: string; unread?: boolean }

const NOTES: N[] = [
  { id: '1', type: 'match', title: 'New job match: Frontend Engineer at Netflora', body: '92% match · Bengaluru · ₹18L-₹25L', when: '5 min ago', unread: true },
  { id: '2', type: 'cert', title: 'Certificate issued', body: 'Your React.js Pro certificate is ready', when: '2h ago', unread: true },
  { id: '3', type: 'job', title: 'Application status updated', body: 'You moved to "Interview" stage at Bytewise', when: '5h ago', unread: true },
  { id: '4', type: 'message', title: 'Recruiter sent you a message', body: 'Priya from Netflora: "Loved your portfolio…"', when: '1d ago' },
  { id: '5', type: 'course', title: 'New lesson available', body: 'Aman published: useTransition deep-dive', when: '1d ago' },
  { id: '6', type: 'job', title: 'Application viewed', body: 'Your application at Acme was viewed by recruiter', when: '2d ago' },
  { id: '7', type: 'course', title: 'Course recommendation', body: 'Based on your interest: TypeScript Deep Dive', when: '3d ago' },
]

const ICONS: Record<string, any> = { job: Briefcase, course: GraduationCap, cert: Award, message: MessageSquare, match: Heart }
const COLORS: Record<string, string> = {
  job: 'text-blue-500 bg-blue-500/10', course: 'text-violet-500 bg-violet-500/10',
  cert: 'text-amber-500 bg-amber-500/10', message: 'text-pink-500 bg-pink-500/10',
  match: 'text-green-500 bg-green-500/10',
}

export default function NotificationsPage() {
  const [tab, setTab] = useState('all')
  const [items, setItems] = useState(NOTES)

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
