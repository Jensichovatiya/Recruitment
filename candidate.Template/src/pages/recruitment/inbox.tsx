import { useState, useEffect, useMemo } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Sheet, SheetContent } from '@/components/ui/sheet'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Inbox, Star, Search,
  Calendar, Video, CheckCircle2, AlertCircle,
  Bell, UserPlus, Briefcase, FileText, MessageSquare,
  ChevronRight, ExternalLink, Loader2,
  Mail, Phone, Linkedin, MoreVertical, Download, Github, Plus, Globe, Clock, User, GraduationCap, Award
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'
import { candidateService } from '@/operation/api/candidateService'
import inboxService, { InboxActivity, InboxCounters } from '@/Recruitment.API/master/inboxService'
import { formatDistanceToNow } from 'date-fns'

/* ── Notification Types ─────────────────────────────────────────────────── */

const TYPE_CONFIG: Record<string, { icon: React.ComponentType<{ className?: string; color?: string }>; color: string; label: string }> = {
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

const getCategoryConfig = (category: string) => {
  const cat = category?.toLowerCase() || 'system';
  if (cat.includes('application')) return TYPE_CONFIG.application;
  if (cat.includes('interview')) return TYPE_CONFIG.interview;
  if (cat.includes('meeting')) return TYPE_CONFIG.meeting;
  if (cat.includes('offer')) return TYPE_CONFIG.offer;
  if (cat.includes('onboarding')) return TYPE_CONFIG.onboarding;
  if (cat.includes('reminder')) return TYPE_CONFIG.reminder;
  if (cat.includes('message')) return TYPE_CONFIG.message;
  return TYPE_CONFIG.system;
};

/* ── Notification Item ───────────────────────────────────────────────────── */

function NotificationItem({ notif, onSelect, onToggleStar }: {
  notif: InboxActivity; onSelect: () => void; onToggleStar: () => void
}) {
  const config = getCategoryConfig(notif.category)
  const Icon = config.icon
  const timeLabel = formatDistanceToNow(new Date(notif.time), { addSuffix: true })

  return (
    <div onClick={onSelect} className={cn('flex gap-3 px-4 py-3.5 cursor-pointer transition-colors border-b', notif.isRead ? 'hover:bg-muted/50' : 'bg-primary/5 hover:bg-primary/10')}>
      {/* Type icon */}
      <div className="h-9 w-9 rounded-lg flex items-center justify-center shrink-0 mt-0.5" style={{ backgroundColor: `${config.color}15` }}>
        <Icon className="h-4 w-4" color={config.color} />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className={cn('text-sm truncate', !notif.isRead && 'font-semibold')}>{notif.message}</p>
          {!notif.isRead && <div className="h-2 w-2 rounded-full bg-primary shrink-0" />}
        </div>
        <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{notif.category} activity</p>
        <div className="flex items-center gap-2 mt-1.5">
          <Badge variant="outline" className="text-[9px]" style={{ borderColor: `${config.color}40`, color: config.color }}>{config.label}</Badge>
          <span className="text-[10px] text-muted-foreground">{notif.userName}</span>
          <span className="text-[10px] text-muted-foreground">·</span>
          <span className="text-[10px] text-muted-foreground">{timeLabel}</span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col items-center gap-1 shrink-0">
        <button onClick={(e) => { e.stopPropagation(); onToggleStar() }}>
          <Star className={cn('h-3.5 w-3.5 transition-colors', notif.isStarred ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/40 hover:text-amber-400')} />
        </button>
      </div>
    </div>
  )
}

/* ── Notification Detail ─────────────────────────────────────────────────── */

function NotificationDetail({ notif, onViewCandidate }: { notif: InboxActivity; onViewCandidate: (id: string) => void }) {
  const config = getCategoryConfig(notif.category)
  const Icon = config.icon
  const timeLabel = formatDistanceToNow(new Date(notif.time), { addSuffix: true })
  const initials = notif.userName?.split(' ').map(n => n[0]).join('').toUpperCase() || '?'

  return (
    <div className="flex flex-col h-full">
      <ScrollArea className="flex-1">
        <div className="p-5 space-y-5">
          {/* Header */}
          <div className="flex items-start gap-3">
            <div className="h-10 w-10 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: `${config.color}15` }}>
              <Icon className="h-5 w-5" color={config.color} />
            </div>
            <div>
              <Badge className="text-[10px] mb-1.5" style={{ backgroundColor: config.color, color: '#fff' }}>{config.label}</Badge>
              <h3 className="text-base font-semibold">{notif.message}</h3>
              <div className="flex items-center gap-2 mt-1">
                <Avatar className="h-5 w-5"><AvatarFallback className="text-[8px]">{initials}</AvatarFallback></Avatar>
                <span className="text-xs text-muted-foreground">{notif.userName} · {timeLabel}</span>
              </div>
            </div>
          </div>

          <Separator />

          {/* Description */}
          <p className="text-sm leading-relaxed">{notif.message}</p>

          {/* Meta info */}
          <Separator />
          <div className="rounded-lg border p-4 space-y-2.5">
            <p className="text-xs font-semibold text-muted-foreground">Details</p>
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">Category</span>
              <span className="text-xs font-medium">{notif.category}</span>
            </div>
            {notif.candidateName && (
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Candidate</span>
                <span className="text-xs font-medium">{notif.candidateName}</span>
              </div>
            )}
             {notif.startTime && (
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Time</span>
                <span className="text-xs font-medium">{new Date(notif.startTime).toLocaleString()}</span>
              </div>
            )}
          </div>

          {/* Action */}
          {notif.candidateId && (
            <>
              <Separator />
              <Button className="w-full font-semibold" onClick={() => onViewCandidate(String(notif.candidateId))}>
                <ExternalLink className="mr-2 h-4 w-4" />View Candidate
              </Button>
            </>
          )}
        </div>
      </ScrollArea>
    </div>
  )
}

/* ── Main Page ───────────────────────────────────────────────────────────── */

export default function InboxPage() {
  const [activities, setActivities] = useState<InboxActivity[]>([])
  const [counters, setCounters] = useState<InboxCounters | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [tab, setTab] = useState('all')
  const [search, setSearch] = useState('')

  // Candidate detail drawer states
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [drawerLoading, setDrawerLoading] = useState(false)
  const [drawerError, setDrawerError] = useState(false)
  const [candidateDetail, setCandidateDetail] = useState<any>(null)

  useEffect(() => {
    fetchInbox()
  }, [])

  const fetchInbox = async () => {
    setLoading(true)
    try {
      console.log('Fetching inbox data...');
      const res = await inboxService.getInbox()
      console.log('Inbox API Response:', res);
      if (res.success && res.data) {
        setActivities(res.data.activities || [])
        setCounters(res.data.counters || null)
      } else {
        console.error('API Error Message:', res.message);
        toast.error(res.message || 'Failed to fetch inbox')
      }
    } catch (error: any) {
      console.error('Inbox Fetch Error:', error);
      toast.error('Error connecting to API: ' + (error.response?.data?.message || error.message))
    } finally {
      setLoading(false)
    }
  }

  const handleViewCandidate = async (candidateId: string) => {
    setDrawerOpen(true)
    setDrawerLoading(true)
    setDrawerError(false)
    setCandidateDetail(null)
    try {
      const res = await candidateService.getById(candidateId)
      if (res && res.success) {
        setCandidateDetail(res.data)
      } else {
        setDrawerError(true)
      }
    } catch (err) {
      console.error(err)
      setDrawerError(true)
    } finally {
      setDrawerLoading(false)
    }
  }

  const selected = selectedId ? activities.find((n) => n.id === selectedId) : null
  const unreadCount = counters?.unread || 0

  const toggleStar = (id: number) => setActivities((p) => p.map((n) => n.id === id ? { ...n, isStarred: !n.isStarred } : n))
  
  const markAllRead = async () => {
    try {
      const categoryFilter = tab === 'all' || tab === 'unread' || tab === 'starred' ? '' : tab
      const res = await inboxService.markAllAsRead({ categoryFilter, userActionBy: 'Admin' })
      if (res.success) {
        setActivities((p) => p.map((n) => ({ ...n, isRead: true })))
        setCounters(prev => prev ? { ...prev, unread: 0 } : null)
        toast.success('All marked as read')
      } else {
        toast.error(res.message || 'Failed to mark as read')
      }
    } catch (error) {
      toast.error('Error marking as read')
    }
  }

  const filtered = useMemo(() => {
    return activities.filter((n) => {
      const matchesSearch = !search || 
        n.message.toLowerCase().includes(search.toLowerCase()) || 
        n.userName.toLowerCase().includes(search.toLowerCase()) ||
        n.category.toLowerCase().includes(search.toLowerCase())

      if (!matchesSearch) return false

      if (tab === 'unread') return !n.isRead
      if (tab === 'starred') return n.isStarred
      if (tab === 'applications') return n.category.toLowerCase().includes('application')
      if (tab === 'interviews') return n.category.toLowerCase().includes('interview')
      if (tab === 'meetings') return n.category.toLowerCase().includes('meeting')
      if (tab === 'reminders') return n.isReminder
      return true
    })
  }, [activities, tab, search])

  const handleSelect = (id: number) => {
    setSelectedId(id)
    setActivities((p) => p.map((n) => n.id === id ? { ...n, isRead: true } : n))
  }

  if (loading && activities.length === 0) {
    return (
      <div className="flex h-[400px] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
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
          <TabsTrigger value="all" className="text-xs">All <Badge variant="secondary" className="ml-1.5 text-[9px] px-1.5">{activities.length}</Badge></TabsTrigger>
          <TabsTrigger value="unread" className="text-xs">Unread <Badge variant="secondary" className="ml-1.5 text-[9px] px-1.5">{unreadCount}</Badge></TabsTrigger>
          <TabsTrigger value="starred" className="text-xs">Starred</TabsTrigger>
          <TabsTrigger value="applications" className="text-xs">Applications {(counters?.applications ?? 0) > 0 && <Badge variant="secondary" className="ml-1.5 text-[9px]">{counters?.applications}</Badge>}</TabsTrigger>
          <TabsTrigger value="interviews" className="text-xs">Interviews {(counters?.interviews ?? 0) > 0 && <Badge variant="secondary" className="ml-1.5 text-[9px]">{counters?.interviews}</Badge>}</TabsTrigger>
          <TabsTrigger value="meetings" className="text-xs">Meetings {(counters?.meetings ?? 0) > 0 && <Badge variant="secondary" className="ml-1.5 text-[9px]">{counters?.meetings}</Badge>}</TabsTrigger>
          <TabsTrigger value="reminders" className="text-xs">Reminders</TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Notification list */}
      <Card>
        <CardContent className="p-0">
          {filtered.length > 0 ? filtered.map((n) => (
            <NotificationItem key={n.uniqueKey || `activity-${n.category}-${n.id}`} notif={n}
              onSelect={() => handleSelect(n.id)}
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
          {selected && <NotificationDetail notif={selected} onViewCandidate={handleViewCandidate} />}
        </SheetContent>
      </Sheet>

      {/* Candidate Detail Read-only Drawer */}
      <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
        <SheetContent side="right" className="w-[450px] sm:max-w-[500px] p-0 flex flex-col border-l-0 bg-slate-50 shadow-2xl">
          {drawerLoading ? (
            <div className="flex flex-col items-center justify-center flex-1 space-y-3 bg-white">
              <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
              <p className="text-sm font-medium text-slate-500">Loading candidate details...</p>
            </div>
          ) : drawerError ? (
            <div className="flex flex-col items-center justify-center flex-1 space-y-3 bg-white p-6">
              <div className="h-12 w-12 rounded-full bg-red-50 flex items-center justify-center">
                <AlertCircle className="h-6 w-6 text-red-500" />
              </div>
              <p className="text-sm font-semibold text-slate-900">Failed to load details</p>
              <p className="text-xs text-slate-500 text-center">Please try again or verify the candidate ID.</p>
            </div>
          ) : candidateDetail ? (
            <>
              {/* Header Section */}
              <div className="px-6 py-6 border-b border-slate-100 bg-white rounded-b-3xl z-10 shadow-sm relative">
                <div className="flex items-start mb-5">
                  <Avatar className="h-20 w-20 shadow-sm ring-4 ring-slate-50">
                    {candidateDetail.profileImage ? (
                      <img src={candidateDetail.profileImage} alt={candidateDetail.firstName || 'Candidate'} className="w-full h-full object-cover rounded-full" />
                    ) : (
                      <AvatarFallback className="text-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white font-bold">
                        {candidateDetail.firstName ? `${candidateDetail.firstName[0]}${candidateDetail.lastName?.[0] || ''}`.toUpperCase() : '??'}
                      </AvatarFallback>
                    )}
                  </Avatar>
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-900 tracking-tight">
                    {candidateDetail.fullName || `${candidateDetail.firstName || ''} ${candidateDetail.lastName || ''}`.trim() || 'Unknown Candidate'}
                  </h2>
                  <p className="text-sm text-slate-500 font-medium mt-1">{candidateDetail.currentJobTitle || 'Software Engineer'} {candidateDetail.currentCompany ? `at ${candidateDetail.currentCompany}` : ''}</p>
                  <div className="flex items-center gap-3 mt-4 flex-wrap">
                    <Badge className="bg-blue-50 text-blue-700 hover:bg-blue-100 border-0 px-2.5 py-0.5 rounded-full text-xs font-semibold">
                      {candidateDetail.currentStage || 'Applied'}
                    </Badge>
                    {candidateDetail.email && (
                      <span className="text-xs text-slate-500 flex items-center gap-1.5 font-medium"><Mail className="h-3.5 w-3.5 text-slate-400"/> {candidateDetail.email}</span>
                    )}
                    {candidateDetail.phone && (
                      <span className="text-xs text-slate-500 flex items-center gap-1.5 font-medium"><Phone className="h-3.5 w-3.5 text-slate-400"/> {candidateDetail.phone}</span>
                    )}
                  </div>
                </div>
                
                <div className="grid grid-cols-3 gap-3 mt-6">
                  <div className="bg-slate-50 rounded-2xl p-3.5 border border-slate-100">
                    <p className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider mb-1">Experience</p>
                    <p className="text-sm font-bold text-slate-900">{candidateDetail.totalExperienceYears ?? candidateDetail.totalExperience ?? '0'} Yrs</p>
                  </div>
                  <div className="bg-slate-50 rounded-2xl p-3.5 border border-slate-100">
                    <p className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider mb-1">Current</p>
                    <p className="text-sm font-bold text-slate-900">{candidateDetail.currentSalary ? `₹${(candidateDetail.currentSalary/100000).toFixed(1)}L` : '—'}</p>
                  </div>
                  <div className="bg-slate-50 rounded-2xl p-3.5 border border-slate-100">
                    <p className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider mb-1">Expected</p>
                    <p className="text-sm font-bold text-slate-900">{candidateDetail.expectedSalary ? `₹${(candidateDetail.expectedSalary/100000).toFixed(1)}L` : '—'}</p>
                  </div>
                </div>
              </div>

              {/* Scrollable Content */}
              <ScrollArea className="flex-1 px-6 py-6">
                <div className="space-y-6 pb-6">
                  {/* Basic Information */}
                  <section className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
                    <h3 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2"><User className="h-4 w-4 text-blue-500"/> Basic Information</h3>
                    <div className="space-y-0">
                      <div className="flex justify-between items-center py-3 border-b border-slate-50">
                        <span className="text-xs text-slate-500 flex items-center gap-2 font-medium"><Briefcase className="h-3.5 w-3.5 text-slate-400"/> Candidate ID</span>
                        <span className="text-xs font-semibold text-slate-900">{candidateDetail.id || candidateDetail.candidateId || '—'}</span>
                      </div>
                      <div className="flex justify-between items-center py-3 border-b border-slate-50">
                        <span className="text-xs text-slate-500 flex items-center gap-2 font-medium"><Mail className="h-3.5 w-3.5 text-slate-400"/> Email</span>
                        <span className="text-xs font-semibold text-slate-900 truncate max-w-[180px]" title={candidateDetail.email}>{candidateDetail.email || '—'}</span>
                      </div>
                      <div className="flex justify-between items-center py-3 border-b border-slate-50">
                        <span className="text-xs text-slate-500 flex items-center gap-2 font-medium"><Phone className="h-3.5 w-3.5 text-slate-400"/> Phone</span>
                        <span className="text-xs font-semibold text-slate-900">{candidateDetail.phone || '—'}</span>
                      </div>
                      <div className="flex justify-between items-center py-3 border-b border-slate-50">
                        <span className="text-xs text-slate-500 flex items-center gap-2 font-medium"><Globe className="h-3.5 w-3.5 text-slate-400"/> Origin</span>
                        <span className="text-xs font-semibold text-slate-900">{candidateDetail.origin || '—'}</span>
                      </div>
                      <div className="flex justify-between items-center py-3 border-b border-slate-50">
                        <span className="text-xs text-slate-500 flex items-center gap-2 font-medium"><UserPlus className="h-3.5 w-3.5 text-slate-400"/> Source</span>
                        <span className="text-xs font-semibold text-slate-900">{candidateDetail.sourced ? 'Sourced' : 'Applied'}</span>
                      </div>
                      <div className="flex justify-between items-center pt-3">
                        <span className="text-xs text-slate-500 flex items-center gap-2 font-medium"><ExternalLink className="h-3.5 w-3.5 text-slate-400"/> Website Link</span>
                        <span className="text-xs font-semibold text-blue-600 truncate max-w-[150px] cursor-pointer hover:underline">{candidateDetail.linkedInUrl || candidateDetail.portfolioUrl || '—'}</span>
                      </div>
                    </div>
                  </section>

                  {/* Professional Details */}
                  <section className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
                    <h3 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2"><Briefcase className="h-4 w-4 text-indigo-500"/> Professional Details</h3>
                    <div className="grid grid-cols-2 gap-y-5 gap-x-4">
                      <div>
                        <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider mb-1.5">Current Title</p>
                        <p className="text-xs font-bold text-slate-800 truncate" title={candidateDetail.currentJobTitle}>{candidateDetail.currentJobTitle || '—'}</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider mb-1.5">Highest Qual.</p>
                        <p className="text-xs font-bold text-slate-800 truncate" title={candidateDetail.highestQualification}>{candidateDetail.highestQualification || '—'}</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider mb-1.5">Experience</p>
                        <p className="text-xs font-bold text-slate-800">{candidateDetail.totalExperienceYears ?? candidateDetail.totalExperience ?? '—'} Years</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider mb-1.5">Current Salary</p>
                        <p className="text-xs font-bold text-slate-800">{candidateDetail.currentSalary ? `₹${candidateDetail.currentSalary.toLocaleString()}` : '—'}</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider mb-1.5">Expected Salary</p>
                        <p className="text-xs font-bold text-slate-800">{candidateDetail.expectedSalary ? `₹${candidateDetail.expectedSalary.toLocaleString()}` : '—'}</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider mb-1.5">Source ID</p>
                        <p className="text-xs font-bold text-slate-800 truncate">{candidateDetail.source || '—'}</p>
                      </div>
                    </div>
                  </section>
                  
                  {/* About Info */}
                  {candidateDetail.about && (
                    <section className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
                      <h3 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2"><User className="h-4 w-4 text-emerald-500"/> About Info</h3>
                      <p className="text-xs text-slate-600 leading-relaxed">{candidateDetail.about}</p>
                    </section>
                  )}

                  {/* Candidate Resume */}
                  <section className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
                    <h3 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2"><FileText className="h-4 w-4 text-rose-500"/> Candidate Resume</h3>
                    
                    {candidateDetail.resumeUrl && candidateDetail.resumeUrl.trim() !== '' ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 12px', border: '1px solid #e2e8f0', borderRadius: '6px', backgroundColor: '#f1f5f9', overflow: 'hidden' }}>
                        <FileText className="h-4 w-4 text-primary" style={{ flexShrink: 0 }} />
                        <span style={{ fontSize: '14px', fontWeight: 500, flex: '1 1 0%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', minWidth: 0 }}>
                          Candidate Resume
                        </span>
                        <Button size="sm" style={{ flexShrink: 0, whiteSpace: 'nowrap' }} asChild>
                          <a href={
                            candidateDetail.resumeUrl.startsWith('http') 
                              ? candidateDetail.resumeUrl 
                              : `${import.meta.env.VITE_RECRUITMENT_API_URL || ''}${candidateDetail.resumeUrl.startsWith('/') ? '' : '/uploads/'}${candidateDetail.resumeUrl}`
                          } target="_blank" download rel="noreferrer">
                            <Download className="mr-1.5 h-3.5 w-3.5" /> Download PDF
                          </a>
                        </Button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 rounded-md border px-4 py-3 bg-blue-50 mb-4">
                        <FileText className="h-5 w-5 text-blue-500" />
                        <div className="flex-1">
                          <p className="text-sm font-semibold">Auto-Generated Resume</p>
                          <p className="text-xs text-slate-500">Candidate hasn't uploaded a file. Showing data extracted from their profile.</p>
                        </div>
                      </div>
                    )}
                  </section>
                </div>
              </ScrollArea>
            </>
          ) : null}
        </SheetContent>
      </Sheet>
    </div>
  )
}
