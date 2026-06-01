import { useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Sheet, SheetContent } from '@/components/ui/sheet'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Inbox, Mail, MailOpen, Star, Archive, Trash2, Search,
  Users, Calendar, Video, CheckCircle2, AlertCircle, Clock,
  Bell, UserPlus, Briefcase, FileText, MessageSquare,
  ChevronRight, ExternalLink, Eye,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'

/* ══════════════════════════════════════════════════════════════════════════
   NOTIFICATION TYPES
   ══════════════════════════════════════════════════════════════════════════ */

type NotifType = 'application' | 'interview' | 'meeting' | 'reminder' | 'offer' | 'stage-move' | 'onboarding' | 'system' | 'message'

interface Notification {
  id: string
  type: NotifType
  title: string
  description: string
  from: string
  fromInitials: string
  time: string
  read: boolean
  starred: boolean
  actionUrl?: string
  actionLabel?: string
  meta?: Record<string, string>
}

const TYPE_CONFIG: Record<NotifType, { icon: React.ComponentType<{ className?: string }>; color: string; label: string }> = {
  application: { icon: UserPlus, color: '#3b82f6', label: 'Application' },
  interview: { icon: Video, color: '#8b5cf6', label: 'Interview' },
  meeting: { icon: Calendar, color: '#ec4899', label: 'Meeting' },
  reminder: { icon: Bell, color: '#f59e0b', label: 'Reminder' },
  offer: { icon: FileText, color: '#10b981', label: 'Offer' },
  'stage-move': { icon: ChevronRight, color: '#06b6d4', label: 'Pipeline' },
  onboarding: { icon: Briefcase, color: '#f97316', label: 'Onboarding' },
  system: { icon: AlertCircle, color: '#6b7280', label: 'System' },
  message: { icon: MessageSquare, color: '#3b82f6', label: 'Message' },
}

/* ── Demo notifications ───────────────────────────────────────────────── */
const NOTIFICATIONS: Notification[] = [
  { id: 'n1', type: 'application', title: 'New application received', description: 'Priya Sharma applied for Senior UI/UX Designer position.', from: 'System', fromInitials: 'SY', time: '2 min ago', read: false, starred: false, actionUrl: '/recruitment/candidates', actionLabel: 'View Candidate', meta: { job: 'Senior UI/UX Designer', candidate: 'Priya Sharma' } },
  { id: 'n2', type: 'interview', title: 'Interview scheduled tomorrow', description: 'Technical interview with Cody Fisher for UI/UX Designer at 10:00 AM.', from: 'Amit Patel', fromInitials: 'AP', time: '15 min ago', read: false, starred: true, actionUrl: '/recruitment/calendar', actionLabel: 'View Calendar', meta: { candidate: 'Cody Fisher', time: '10:00 AM', type: 'Technical Round' } },
  { id: 'n3', type: 'meeting', title: 'Weekly standup in 30 minutes', description: 'Recruitment team weekly sync. Join via Google Meet.', from: 'Sneha Patel', fromInitials: 'SP', time: '30 min ago', read: false, starred: false, actionUrl: '/recruitment/calendar', actionLabel: 'Join Meeting', meta: { time: '11:00 AM', location: 'Google Meet' } },
  { id: 'n4', type: 'offer', title: 'Offer accepted by James Park', description: 'James Park accepted the offer for UX Designer position. Start date: April 1, 2026.', from: 'System', fromInitials: 'SY', time: '1 hr ago', read: false, starred: true, actionUrl: '/recruitment/candidates', actionLabel: 'View Details', meta: { candidate: 'James Park', position: 'UX Designer' } },
  { id: 'n5', type: 'stage-move', title: 'Candidate moved to Interview stage', description: 'Sarah Chen was moved from Screening to Interview for Senior React Developer.', from: 'Kavita Joshi', fromInitials: 'KJ', time: '2 hrs ago', read: true, starred: false, actionUrl: '/recruitment/candidates', actionLabel: 'View Pipeline', meta: { candidate: 'Sarah Chen', from: 'Screening', to: 'Interview' } },
  { id: 'n6', type: 'reminder', title: 'Offer deadline expiring', description: 'Offer for Devon Lane (Product Designer) expires in 2 days. Follow up required.', from: 'System', fromInitials: 'SY', time: '3 hrs ago', read: true, starred: false, actionUrl: '/recruitment/candidates', actionLabel: 'Take Action', meta: { candidate: 'Devon Lane', deadline: 'Apr 15, 2026' } },
  { id: 'n7', type: 'application', title: '5 new applications received', description: 'Backend Developer position received 5 new applications today.', from: 'System', fromInitials: 'SY', time: '4 hrs ago', read: true, starred: false, actionUrl: '/recruitment/jobs', actionLabel: 'Review', meta: { job: 'Backend Developer', count: '5' } },
  { id: 'n8', type: 'interview', title: 'Interview feedback submitted', description: 'Amit Patel submitted feedback for Cody Fisher\'s design challenge round.', from: 'Amit Patel', fromInitials: 'AP', time: '5 hrs ago', read: true, starred: false, meta: { candidate: 'Cody Fisher', round: 'Design Challenge', rating: '4.2/5' } },
  { id: 'n9', type: 'onboarding', title: 'Onboarding checklist created', description: 'Onboarding checklist for James Park has been auto-generated. 12 tasks pending.', from: 'System', fromInitials: 'SY', time: '6 hrs ago', read: true, starred: false, actionUrl: '/recruitment/employees', actionLabel: 'View Checklist', meta: { employee: 'James Park', tasks: '12' } },
  { id: 'n10', type: 'system', title: 'Job posting expiring soon', description: 'Senior Product Designer posting closes in 3 days. 57 applications received.', from: 'System', fromInitials: 'SY', time: '1 day ago', read: true, starred: false, actionUrl: '/recruitment/jobs', actionLabel: 'Extend Deadline', meta: { job: 'Senior Product Designer', applications: '57' } },
  { id: 'n11', type: 'meeting', title: 'Client meeting notes shared', description: 'Meeting notes from Agency XYZ discussion have been shared by Sneha Patel.', from: 'Sneha Patel', fromInitials: 'SP', time: '1 day ago', read: true, starred: false },
  { id: 'n12', type: 'reminder', title: 'Pending interview feedback', description: 'You have 3 pending interview feedbacks to submit. Please complete them.', from: 'System', fromInitials: 'SY', time: '1 day ago', read: true, starred: false, actionUrl: '/recruitment/calendar', actionLabel: 'Submit Feedback' },
  { id: 'n13', type: 'message', title: 'Message from Rahul Mehta', description: 'Can you review the technical assessment results for the backend developer candidates?', from: 'Rahul Mehta', fromInitials: 'RM', time: '2 days ago', read: true, starred: true },
  { id: 'n14', type: 'stage-move', title: 'Bulk stage update', description: '4 candidates moved from Applied to Screening for Frontend Developer position.', from: 'Kavita Joshi', fromInitials: 'KJ', time: '2 days ago', read: true, starred: false, meta: { count: '4', from: 'Applied', to: 'Screening' } },
  { id: 'n15', type: 'application', title: 'Referral application', description: 'Anita Desai was referred by Rahul Mehta for Data Analyst position.', from: 'Rahul Mehta', fromInitials: 'RM', time: '3 days ago', read: true, starred: false, actionUrl: '/recruitment/candidates', actionLabel: 'View', meta: { candidate: 'Anita Desai', referrer: 'Rahul Mehta' } },
]

/* ══════════════════════════════════════════════════════════════════════════
   NOTIFICATION ITEM
   ══════════════════════════════════════════════════════════════════════════ */

function NotificationItem({ notif, onSelect, onToggleRead, onToggleStar }: {
  notif: Notification; onSelect: () => void; onToggleRead: () => void; onToggleStar: () => void
}) {
  const config = TYPE_CONFIG[notif.type]
  const Icon = config.icon

  return (
    <div onClick={onSelect} className={cn('flex gap-3 px-4 py-3.5 cursor-pointer transition-colors border-b', notif.read ? 'hover:bg-muted/50' : 'bg-primary/5 hover:bg-primary/10')}>
      {/* Type icon */}
      <div className="h-9 w-9 rounded-lg flex items-center justify-center shrink-0 mt-0.5" style={{ backgroundColor: `${config.color}15` }}>
        <Icon className="h-4 w-4" style={{ color: config.color }} />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className={cn('text-sm truncate', !notif.read && 'font-semibold')}>{notif.title}</p>
          {!notif.read && <div className="h-2 w-2 rounded-full bg-primary shrink-0" />}
        </div>
        <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{notif.description}</p>
        <div className="flex items-center gap-2 mt-1.5">
          <Badge variant="outline" className="text-[9px]" style={{ borderColor: `${config.color}40`, color: config.color }}>{config.label}</Badge>
          <span className="text-[10px] text-muted-foreground">{notif.from}</span>
          <span className="text-[10px] text-muted-foreground">·</span>
          <span className="text-[10px] text-muted-foreground">{notif.time}</span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col items-center gap-1 shrink-0">
        <button onClick={(e) => { e.stopPropagation(); onToggleStar() }}>
          <Star className={cn('h-3.5 w-3.5 transition-colors', notif.starred ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/40 hover:text-amber-400')} />
        </button>
        <button onClick={(e) => { e.stopPropagation(); onToggleRead() }}>
          {notif.read ? <Mail className="h-3.5 w-3.5 text-muted-foreground/40 hover:text-primary" /> : <MailOpen className="h-3.5 w-3.5 text-primary" />}
        </button>
      </div>
    </div>
  )
}

/* ══════════════════════════════════════════════════════════════════════════
   NOTIFICATION DETAIL
   ══════════════════════════════════════════════════════════════════════════ */

function NotificationDetail({ notif }: { notif: Notification }) {
  const config = TYPE_CONFIG[notif.type]
  const Icon = config.icon

  return (
    <div className="flex flex-col h-full">
      <ScrollArea className="flex-1">
        <div className="p-5 space-y-5">
          {/* Header */}
          <div className="flex items-start gap-3">
            <div className="h-10 w-10 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: `${config.color}15` }}>
              <Icon className="h-5 w-5" style={{ color: config.color }} />
            </div>
            <div>
              <Badge className="text-[10px] mb-1.5" style={{ backgroundColor: config.color, color: '#fff' }}>{config.label}</Badge>
              <h3 className="text-base font-semibold">{notif.title}</h3>
              <div className="flex items-center gap-2 mt-1">
                <Avatar className="h-5 w-5"><AvatarFallback className="text-[8px]">{notif.fromInitials}</AvatarFallback></Avatar>
                <span className="text-xs text-muted-foreground">{notif.from} · {notif.time}</span>
              </div>
            </div>
          </div>

          <Separator />

          {/* Description */}
          <p className="text-sm leading-relaxed">{notif.description}</p>

          {/* Meta info */}
          {notif.meta && Object.keys(notif.meta).length > 0 && (
            <>
              <Separator />
              <div className="rounded-lg border p-4 space-y-2.5">
                <p className="text-xs font-semibold text-muted-foreground">Details</p>
                {Object.entries(notif.meta).map(([key, val]) => (
                  <div key={key} className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground capitalize">{key.replace(/([A-Z])/g, ' $1').replace(/-/g, ' ')}</span>
                    <span className="text-xs font-medium">{val}</span>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* Action */}
          {notif.actionUrl && (
            <>
              <Separator />
              <Button className="w-full" asChild>
                <a href={notif.actionUrl}><ExternalLink className="mr-2 h-4 w-4" />{notif.actionLabel || 'View Details'}</a>
              </Button>
            </>
          )}
        </div>
      </ScrollArea>
    </div>
  )
}

/* ══════════════════════════════════════════════════════════════════════════
   MAIN PAGE
   ══════════════════════════════════════════════════════════════════════════ */

export default function InboxPage() {
  const [notifications, setNotifications] = useState(NOTIFICATIONS)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [tab, setTab] = useState('all')
  const [search, setSearch] = useState('')

  const selected = selectedId ? notifications.find((n) => n.id === selectedId) : null
  const unreadCount = notifications.filter((n) => !n.read).length

  const toggleRead = (id: string) => setNotifications((p) => p.map((n) => n.id === id ? { ...n, read: !n.read } : n))
  const toggleStar = (id: string) => setNotifications((p) => p.map((n) => n.id === id ? { ...n, starred: !n.starred } : n))
  const markAllRead = () => { setNotifications((p) => p.map((n) => ({ ...n, read: true }))); toast.success('All marked as read') }

  const filtered = notifications.filter((n) => {
    if (search && !n.title.toLowerCase().includes(search.toLowerCase()) && !n.description.toLowerCase().includes(search.toLowerCase())) return false
    if (tab === 'unread') return !n.read
    if (tab === 'starred') return n.starred
    if (tab === 'applications') return n.type === 'application'
    if (tab === 'interviews') return n.type === 'interview'
    if (tab === 'meetings') return n.type === 'meeting'
    if (tab === 'reminders') return n.type === 'reminder' || n.type === 'system'
    return true
  })

  // Auto-mark as read on select
  const handleSelect = (id: string) => {
    setSelectedId(id)
    setNotifications((p) => p.map((n) => n.id === id ? { ...n, read: true } : n))
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold tracking-tight">Inbox</h1>
          {unreadCount > 0 && <Badge variant="default" className="text-xs">{unreadCount} unread</Badge>}
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-muted-foreground" />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search notifications..." className="h-8 text-xs pl-8 w-[200px]" />
          </div>
          <Button variant="outline" size="sm" className="text-xs" onClick={markAllRead}><CheckCircle2 className="mr-1.5 h-3.5 w-3.5" />Mark all read</Button>
        </div>
      </div>

      {/* Filter tabs */}
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="w-auto inline-flex">
          <TabsTrigger value="all" className="text-xs">All <Badge variant="secondary" className="ml-1.5 text-[9px] px-1.5">{notifications.length}</Badge></TabsTrigger>
          <TabsTrigger value="unread" className="text-xs">Unread <Badge variant="secondary" className="ml-1.5 text-[9px] px-1.5">{unreadCount}</Badge></TabsTrigger>
          <TabsTrigger value="starred" className="text-xs">Starred</TabsTrigger>
          <TabsTrigger value="applications" className="text-xs">Applications</TabsTrigger>
          <TabsTrigger value="interviews" className="text-xs">Interviews</TabsTrigger>
          <TabsTrigger value="meetings" className="text-xs">Meetings</TabsTrigger>
          <TabsTrigger value="reminders" className="text-xs">Reminders</TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Notification list */}
      <Card>
        <CardContent className="p-0">
          {filtered.length > 0 ? filtered.map((n) => (
            <NotificationItem key={n.id} notif={n}
              onSelect={() => handleSelect(n.id)}
              onToggleRead={() => toggleRead(n.id)}
              onToggleStar={() => toggleStar(n.id)} />
          )) : (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <Inbox className="h-12 w-12 text-muted-foreground/20 mb-3" />
              <p className="text-sm font-medium text-muted-foreground">No notifications</p>
              <p className="text-xs text-muted-foreground mt-0.5">You're all caught up!</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Detail overlay */}
      <Sheet open={!!selected} onOpenChange={(o) => { if (!o) setSelectedId(null) }}>
        <SheetContent side="right" className="w-[420px] sm:max-w-[420px] p-0">
          {selected && <NotificationDetail notif={selected} />}
        </SheetContent>
      </Sheet>
    </div>
  )
}
