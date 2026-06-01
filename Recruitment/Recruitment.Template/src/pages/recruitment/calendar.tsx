import { useState, useMemo, useEffect, useCallback } from 'react'
import { format, differenceInHours, differenceInMinutes, startOfMonth, endOfMonth, startOfWeek, endOfWeek, startOfDay, endOfDay } from 'date-fns'
import { FullCalendar, type CalendarEvent as FullCalendarEvent } from '@/components/ui/full-calendar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'

import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Sheet, SheetContent, SheetTitle, SheetDescription } from '@/components/ui/sheet'
import { DatePicker } from '@/components/ui/date-picker'
import { TimePicker } from '@/components/ui/time-picker'
import { RichEditor } from '@/components/ui/rich-editor'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import {
  Plus, Video, Clock, Phone,
  Calendar, Users, CheckSquare, UserPlus, AlertCircle, MessageSquare,
  ChevronDown, Loader2, Pencil,
  Mail, MapPin, Briefcase, GraduationCap, Star, ExternalLink, CheckCircle2, ArrowRight, Link as LinkIcon
} from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import calendarService from '@/Recruitment.API/master/calendarService'
import candidateService from '@/Recruitment.API/master/candidateService'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'

/* ── Legend ─────────────────────────────────────────────────────────────── */
function LegendDot({ color, label, checked, onToggle }: { color: string; label: string; checked: boolean; onToggle: () => void }) {
  return (
    <label className="flex items-center gap-1.5 cursor-pointer">
      <Checkbox checked={checked} onCheckedChange={onToggle} className="h-3.5 w-3.5" />
      <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: color }} />
      <span className="text-xs text-muted-foreground">{label}</span>
    </label>
  )
}

import { CreateEventForm, EVENT_TYPES, COLORS } from '@/components/recruitment/CreateEventForm'


function fmtDuration(start: Date, end: Date) {
  const h = differenceInHours(end, start); const m = differenceInMinutes(end, start) % 60
  return h > 0 ? `${h}h${m > 0 ? ` ${m}m` : ''}` : `${m}m`
}



const parseNumericId = (id: string | number): number => {
  if (typeof id === 'number') return id;
  const match = id ? id.toString().match(/\d+$/) : null;
  return match ? Number(match[0]) : 0;
};

const parseEventIdString = (id: string | number): string => {
  if (!id) return '';
  const str = id.toString();
  const match = str.match(/^[a-zA-Z]+_(.+)$/);
  return match ? match[1] : str;
};

const STAGE_COLORS: Record<string, string> = {
  applied: '#3b82f6',
  screening: '#f59e0b',
  'phone interview': '#6da815',
  'technical round': '#00bcd4',
  'hr round': '#e91e63',
  'final interview': '#8b5cf6',
  offer: '#f97316',
  hired: '#10b981',
  rejected: '#ef4444',
}

function Stars({ count, max = 5 }: { count: number; max?: number }) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: max }, (_, i) => (
        <Star key={i} className={cn('h-3 w-3', i < count ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/30')} />
      ))}
    </div>
  )
}

function DetailField({ icon: Icon, label, value, isLink }: {
  icon: React.ComponentType<{ className?: string }>; label: string; value: string; isLink?: boolean
}) {
  return (
    <div className="flex items-start gap-2.5">
      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded bg-muted">
        <Icon className="h-3.5 w-3.5 text-muted-foreground" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[9px] text-muted-foreground uppercase tracking-wider font-semibold">{label}</p>
        {isLink && value ? (
          <a href={value.startsWith('http') ? value : `mailto:${value}`} target="_blank" rel="noreferrer" className="text-xs text-primary hover:underline truncate block">{value}</a>
        ) : (
          <p className="text-xs font-medium mt-0.5 truncate">{value || '—'}</p>
        )}
      </div>
    </div>
  )
}

function EventDetail({ event, onEdit }: { event: FullCalendarEvent; onEdit: (e: FullCalendarEvent) => void }) {
  const [detailedEvent, setDetailedEvent] = useState<any>(null)
  const [candidateData, setCandidateData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('details')

  const end = event.end ?? new Date(event.start.getTime() + 3600000)
  const typeInfo = EVENT_TYPES.find((t) => t.key === (event as any).type) || EVENT_TYPES[0]

  useEffect(() => {
    const loadDetails = async () => {
      setLoading(true)
      try {
        const eventType = (event as any).type
        const eventId = eventType === 'interview' ? parseEventIdString(event.id) : parseNumericId(event.id)
        
        const resEvent = await calendarService.getEventDetails(eventType, eventId)
        if (resEvent.success && resEvent.data) {
          setDetailedEvent(resEvent.data)
          
          const candidateId = resEvent.data.candidateId || resEvent.data.employeeId
          if (candidateId) {
            const resCandidate = await candidateService.getById(candidateId)
            if (resCandidate.success) {
              setCandidateData(resCandidate.data)
              setActiveTab('candidate')
            }
          }
        }
      } catch (error) {
        console.error("Failed to load event details:", error)
      } finally {
        setLoading(false)
      }
    }
    
    if (event?.id) loadDetails()
  }, [event])

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-full space-y-3 p-10">
        <Loader2 className="h-6 w-6 animate-spin text-primary opacity-40" />
        <p className="text-xs text-muted-foreground animate-pulse">Fetching event context...</p>
      </div>
    )
  }

  const eventType = (event as any).type
  const isInterview = eventType === 'interview'
  const isMeeting = eventType === 'meeting'
  const isTodo = eventType === 'todo'
  const isOnboarding = eventType === 'onboarding'
  const isDeadline = eventType === 'deadline'

  return (
    <div className="flex flex-col h-full bg-background text-foreground">
      {/* Event Header */}
      <div className="shrink-0 px-5 py-4 border-b" style={{ background: `linear-gradient(135deg, ${typeInfo.color}12, ${typeInfo.color}06)` }}>
        <div className="flex items-start justify-between">
          <div>
            <Badge className="text-[10px] px-2 mb-1.5" style={{ backgroundColor: typeInfo.color, color: '#fff' }}>{typeInfo.label}</Badge>
            <h3 className="text-base font-bold tracking-tight leading-tight">{event.title}</h3>
            <div className="flex items-center gap-3 mt-1.5 text-xs text-muted-foreground">
              <span className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5" />{format(event.start, 'EEE, MMM d')}</span>
              <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{format(event.start, 'h:mm a')} - {format(end, 'h:mm a')}</span>
            </div>
            {/* Job name chip under title */}
            {detailedEvent?.jobName && (
              <div className="flex items-center gap-1.5 mt-2">
                <Briefcase className="h-3 w-3 text-muted-foreground" />
                <span className="text-xs text-muted-foreground font-medium">{detailedEvent.jobName}</span>
              </div>
            )}
          </div>
          <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-muted" onClick={() => onEdit(event)}>
            <Pencil className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col overflow-hidden">
        <div className="px-5 pt-3 shrink-0">
          <TabsList className="w-full justify-start border-b rounded-none bg-transparent h-9 p-0 space-x-4">
            <TabsTrigger value="details" className="text-xs rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-1 pb-2">Event Info</TabsTrigger>
            {candidateData && (
              <>
                <TabsTrigger value="candidate" className="text-xs rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-1 pb-2">Candidate Profile</TabsTrigger>
                <TabsTrigger value="history" className="text-xs rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-1 pb-2">Pipeline History</TabsTrigger>
              </>
            )}
          </TabsList>
        </div>

        <ScrollArea className="flex-1">
          {/* ── EVENT INFO TAB ─────────────────────────────── */}
          <TabsContent value="details" className="mt-0 p-5 space-y-4">
            {event.description && (
              <div>
                <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider mb-1">Description</p>
                <p className="text-xs leading-relaxed text-muted-foreground" dangerouslySetInnerHTML={{ __html: event.description }} />
              </div>
            )}

            {/* Job Position — shown for all types */}
            {detailedEvent?.jobName && (
              <DetailField icon={Briefcase} label="Job Position" value={detailedEvent.jobName} />
            )}

            {/* INTERVIEW-SPECIFIC */}
            {isInterview && detailedEvent?.interviewerName?.trim() && (
              <DetailField icon={Users} label="Interviewer" value={detailedEvent.interviewerName.trim()} />
            )}
            {isInterview && (detailedEvent?.locationName || detailedEvent?.location) && (
              <DetailField icon={MapPin} label="Location" value={detailedEvent.locationName || detailedEvent.location} />
            )}

            {/* APPOINTMENT-SPECIFIC */}
            {!isInterview && (detailedEvent?.locationName || detailedEvent?.location) && (
              <DetailField icon={MapPin} label="Location" value={detailedEvent.locationName || detailedEvent.location} />
            )}

            {/* MEETING-SPECIFIC */}
            {isMeeting && detailedEvent?.meetingLink && (
              <DetailField icon={Video} label="Meeting Link" value={detailedEvent.meetingLink} isLink />
            )}
            {isMeeting && detailedEvent?.attendees && (
              <DetailField icon={Users} label="Attendees" value={detailedEvent.attendees} />
            )}

            {/* TODO-SPECIFIC */}
            {isTodo && detailedEvent?.priority && (
              <div className="flex items-center gap-2">
                <AlertCircle className="h-3.5 w-3.5 text-muted-foreground" />
                <span className="text-xs text-muted-foreground">Priority:</span>
                <Badge variant="outline" className={cn('text-[10px] px-2', {
                  'border-red-400 text-red-600': detailedEvent.priority?.toLowerCase() === 'high',
                  'border-amber-400 text-amber-600': detailedEvent.priority?.toLowerCase() === 'medium',
                  'border-green-400 text-green-600': detailedEvent.priority?.toLowerCase() === 'low',
                })}>
                  {detailedEvent.priority.charAt(0).toUpperCase() + detailedEvent.priority.slice(1)}
                </Badge>
              </div>
            )}

            {/* ONBOARDING-SPECIFIC */}
            {isOnboarding && detailedEvent?.departmentName && (
              <DetailField icon={GraduationCap} label="Department" value={detailedEvent.departmentName} />
            )}

            {/* DEADLINE-SPECIFIC */}
            {isDeadline && detailedEvent?.relatedTo && (
              <DetailField icon={AlertCircle} label="Related To" value={detailedEvent.relatedTo} />
            )}

            <Separator className="my-1" />

            {/* Candidate quick-link */}
            {candidateData && (
              <div className="flex items-center gap-2.5 p-2.5 rounded-lg bg-muted/30 border cursor-pointer hover:bg-muted/50 transition-colors" onClick={() => setActiveTab('candidate')}>
                <Avatar className="h-8 w-8 border">
                  <AvatarFallback className="bg-primary/10 text-primary text-xs font-bold">
                    {candidateData.headInitials || candidateData.initials || '??'}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold truncate">{candidateData.firstName} {candidateData.lastName}</p>
                  <p className="text-[10px] text-muted-foreground truncate">{candidateData.currentStage || 'Applied'} · {candidateData.totalExperience || '0'} yrs exp</p>
                </div>
                <ArrowRight className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
              </div>
            )}

            <div className="flex gap-2">
              {isMeeting && detailedEvent?.meetingLink && (
                <Button variant="outline" size="sm" className="flex-1 text-xs" onClick={() => window.open(detailedEvent.meetingLink, '_blank')}>
                  <Video className="mr-1.5 h-3.5 w-3.5" />Join Call
                </Button>
              )}
              <Button variant="outline" size="sm" className="flex-1 text-xs" onClick={() => toast.success('Notification sent successfully')}>
                <Phone className="mr-1.5 h-3.5 w-3.5" />Notify
              </Button>
            </div>
          </TabsContent>

          {/* ── CANDIDATE PROFILE TAB ──────────────────────── */}
          {candidateData && (
            <TabsContent value="candidate" className="mt-0 p-5 space-y-5">
              <div className="flex items-center gap-3">
                <Avatar className="h-12 w-12 border shadow-sm">
                  <AvatarFallback className="bg-primary/10 text-primary font-bold text-base">
                    {candidateData.headInitials || candidateData.initials || ''}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <h4 className="text-sm font-bold truncate">{candidateData.firstName} {candidateData.lastName}</h4>
                    <Badge className="text-[9px] px-1.5 py-0.5" style={{ backgroundColor: STAGE_COLORS[candidateData.currentStage?.toLowerCase() || 'applied'] || '#6b7280', color: '#fff' }}>
                      {candidateData.currentStage || 'Applied'}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5 truncate">{candidateData.currentJobTitle || 'Candidate'}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 bg-muted/20 p-3 rounded-lg border">
                <div className="text-center border-r">
                  <p className="text-[10px] text-muted-foreground font-semibold">RATING</p>
                  <div className="flex justify-center mt-1"><Stars count={candidateData.rating || 0} /></div>
                </div>
                <div className="text-center">
                  <p className="text-[10px] text-muted-foreground font-semibold">EXPERIENCE</p>
                  <p className="text-xs font-bold mt-0.5">{candidateData.totalExperience || '0'} Years</p>
                </div>
              </div>

              <div className="space-y-3.5">
                <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Contact & Job Information</p>
                <div className="grid grid-cols-1 gap-3">
                  <DetailField icon={Mail} label="Email" value={candidateData.email} isLink />
                  <DetailField icon={Phone} label="Phone" value={candidateData.phone} />
                  {detailedEvent?.jobName && (
                    <DetailField icon={Briefcase} label="Applied For" value={detailedEvent.jobName} />
                  )}
                  {candidateData.expectedSalary && (
                    <DetailField icon={Star} label="Expected Salary" value={`₹ ${candidateData.expectedSalary.toLocaleString()}`} />
                  )}
                  {candidateData.linkedInUrl && (
                    <DetailField icon={LinkIcon} label="LinkedIn Profile" value={candidateData.linkedInUrl} isLink />
                  )}
                </div>
              </div>

              {/* Work Experience History */}
              {candidateData.experience?.length > 0 && (
                <div className="space-y-2">
                  <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Work Experience</p>
                  <div className="space-y-2.5">
                    {candidateData.experience.slice(0, 3).map((exp: any, i: number) => (
                      <div key={i} className="flex gap-2.5 p-2.5 rounded-lg bg-muted/20 border">
                        <div className="h-7 w-7 shrink-0 flex items-center justify-center rounded bg-primary/10">
                          <Briefcase className="h-3.5 w-3.5 text-primary" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold truncate">{exp.jobTitle}</p>
                          <p className="text-[10px] text-muted-foreground truncate">{exp.company}</p>
                          <p className="text-[10px] text-muted-foreground">
                            {exp.fromDate ? format(new Date(exp.fromDate), 'MMM yyyy') : ''} –{' '}
                            {exp.isCurrent ? 'Present' : (exp.toDate ? format(new Date(exp.toDate), 'MMM yyyy') : '')}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Education */}
              {candidateData.highestQualification && (
                <div className="space-y-1.5">
                  <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Education</p>
                  <div className="flex gap-2.5 p-2.5 rounded-lg bg-muted/20 border">
                    <div className="h-7 w-7 shrink-0 flex items-center justify-center rounded bg-primary/10">
                      <GraduationCap className="h-3.5 w-3.5 text-primary" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold">{candidateData.highestQualification}</p>
                      {candidateData.locationName && <p className="text-[10px] text-muted-foreground">{candidateData.locationName}</p>}
                    </div>
                  </div>
                </div>
              )}

              {/* Skills */}
              {candidateData.skills?.length > 0 && (
                <div className="space-y-2">
                  <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Skills</p>
                  <div className="flex flex-wrap gap-1.5">
                    {candidateData.skills.slice(0, 8).map((skill: string, i: number) => (
                      <Badge key={i} variant="secondary" className="text-[10px] px-2 py-0.5">{skill}</Badge>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex gap-2 pt-1">
                {candidateData.email && (
                  <Button variant="outline" size="sm" className="flex-1 text-xs" onClick={() => window.open(`mailto:${candidateData.email}`)}>
                    <Mail className="mr-1.5 h-3.5 w-3.5" />Email
                  </Button>
                )}
                <Button variant="outline" size="sm" className="flex-1 text-xs" onClick={() => window.open(`/recruitment/candidates/${candidateData.candidateId || candidateData.id}`, '_blank')}>
                  <ExternalLink className="mr-1.5 h-3.5 w-3.5" />Full Profile
                </Button>
              </div>
            </TabsContent>
          )}

          {/* ── PIPELINE HISTORY TAB ───────────────────────── */}
          {candidateData && (
            <TabsContent value="history" className="mt-0 p-5 space-y-4">
              <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider mb-2">Stage Evaluation & Comments</p>
              {candidateData.evaluationHistory?.length > 0 ? (
                <div className="space-y-3">
                  {candidateData.evaluationHistory.slice(0, 5).map((hist: any, i: number) => (
                    <div key={i} className="relative pl-5 border-l-2 border-muted last:border-l-0 pb-3">
                      <div className="absolute -left-[5px] top-1.5 h-2 w-2 rounded-full bg-primary" />
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold capitalize">{hist.stageName}</span>
                        <span className="text-[9px] text-muted-foreground">{hist.timestamp ? format(new Date(hist.timestamp), 'MMM d, yyyy') : 'Just now'}</span>
                      </div>
                      {hist.feedback && (
                        <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{hist.feedback}</p>
                      )}
                      {hist.notes?.map((n: any) => (
                        <div key={n.noteId} className="rounded-md bg-muted/40 p-2 mt-1.5 text-[11px] leading-relaxed">
                          <p>{n.noteText}</p>
                          <p className="text-[9px] text-muted-foreground mt-0.5">{n.createdBy} · {format(new Date(n.createdDate), 'MMM d h:mm a')}</p>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <CheckCircle2 className="h-8 w-8 text-muted-foreground/30 mb-2" />
                  <p className="text-xs text-muted-foreground">No pipeline history yet</p>
                </div>
              )}
            </TabsContent>
          )}
        </ScrollArea>
      </Tabs>
    </div> 

  )
}




/* ══════════════════════════════════════════════════════════════════════════
   MAIN PAGE
   ══════════════════════════════════════════════════════════════════════════ */

export default function CalendarPage() {
  const [events, setEvents] = useState<FullCalendarEvent[]>([])
  const [filters, setFilters] = useState<Record<string, boolean>>({ interview: true, appointment: true, todo: true, onboarding: true, deadline: true, meeting: true })
  const [selectedEvent, setSelectedEvent] = useState<FullCalendarEvent | null>(null)
  const [createType, setCreateType] = useState<string | null>(null)
  const [showCreateMenu, setShowCreateMenu] = useState(false)
  const [loading, setLoading] = useState(true)
  const [view, setView] = useState<'day' | 'week' | 'month'>('week')
  const [currentDate, setCurrentDate] = useState(new Date())

  const fetchEvents = useCallback(async () => {
    setLoading(true)
    try {
      let start: Date, end: Date
      if (view === 'day') {
        start = startOfDay(currentDate); end = endOfDay(currentDate)
      } else if (view === 'week') {
        start = startOfWeek(currentDate); end = endOfWeek(currentDate)
      } else {
        start = startOfMonth(currentDate); end = endOfMonth(currentDate)
      }

      const activeCats = Object.entries(filters).filter(([_, v]) => v).map(([k]) => k).join(',')
      const res = await calendarService.getEvents({
        startDate: start.toISOString(),
        endDate: end.toISOString(),
        categories: activeCats
      })

      if (res.success && res.data) {
        const mapped: FullCalendarEvent[] = res.data.map(e => ({
          id: e.id,
          title: e.title,
          start: new Date(e.startDateTime),
          end: e.endDateTime ? new Date(e.endDateTime) : new Date(new Date(e.startDateTime).getTime() + 3600000),
          color: e.colorCode,
          allDay: e.allDay,
          description: e.description || '',
          type: e.categoryType as any,
          candidateId: (e as any).candidateId,
          jobId: (e as any).jobId
        }))
        setEvents(mapped)
      }
    } catch (error) {
      toast.error('Failed to fetch events')
    } finally {
      setLoading(false)
    }
  }, [currentDate, view, filters])

  useEffect(() => {
    fetchEvents()
  }, [fetchEvents])

  const toggleFilter = (key: string) => setFilters((p) => ({ ...p, [key]: !p[key] }))

  const filtered = useMemo(() => events, [events]) // Already filtered by API or local state logic

  const handleEventClick = (event: FullCalendarEvent) => {
    setSelectedEvent(event)
    setCreateType(null)
  }

  const handleSaveEvent = async (eventData: any) => {
    try {
      const type = createType || (selectedEvent as any)?.type;
      if (!type) {
        toast.error('Unknown event type');
        return;
      }

      console.log(`Saving ${type} event:`, eventData);
      const res = await calendarService.saveAddEdit(type, eventData);
      console.log(`Save response for ${type}:`, res);

      if (res.success) {
        // Sync event update/creation with candidate pipeline activity timeline notes
        if (eventData.candidateId) {
          try {
            console.log(`Syncing event to candidate ${eventData.candidateId} notes...`);
            const candRes = await candidateService.getById(eventData.candidateId);
            if (candRes.success && candRes.data) {
              const stageId = candRes.data.stageId || 1; // Fallback to 1 (Applied)
              
              const typeLabel = type.charAt(0).toUpperCase() + type.slice(1);
              const eventDate = eventData.interviewDate || eventData.meetingDate || eventData.onboardingDate || eventData.todoDate || eventData.deadlineDate || eventData.appointmentDate || eventData.startDateTime;
              const eventTime = eventData.startTime;
              
              const actionLabel = selectedEvent ? 'Updated' : 'Scheduled';
              const noteText = `[${actionLabel} Event] ${typeLabel}: ${eventData.title}` +
                (eventDate ? ` on ${new Date(eventDate).toLocaleDateString()}` : '') +
                (eventTime ? ` at ${eventTime}` : '');

              await candidateService.addNote({
                candidateId: Number(eventData.candidateId),
                stageId,
                noteText,
                createdBy: 'Admin'
              });
              console.log('Successfully synced event to candidate notes.');
            }
          } catch (logErr) {
            console.error('Failed to log event in candidate history:', logErr);
          }
        }

        toast.success(selectedEvent ? 'Event updated' : 'Event created')
        setCreateType(null)
        setSelectedEvent(null)
        fetchEvents()
      } else {
        toast.error(res.message || 'Operation failed')
      }
    } catch (error) {
      toast.error('Error saving event')
    }
  }

  const handleEditClick = (e: FullCalendarEvent) => {
    setCreateType((e as any).type)
    setSelectedEvent(e)
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Calendar</h1>
        <div className="relative">
          <Button size="sm" onClick={() => setShowCreateMenu(!showCreateMenu)}>
            <Plus className="mr-2 h-4 w-4" />New Event<ChevronDown className="ml-2 h-3.5 w-3.5" />
          </Button>
          {showCreateMenu && (
            <div className="absolute right-0 top-10 z-50 w-48 rounded-md border bg-popover p-1 shadow-lg">
              {EVENT_TYPES.map((t) => {
                const Icon = t.icon
                return (
                  <button key={t.key} onClick={() => { setCreateType(t.key); setShowCreateMenu(false); setSelectedEvent(null) }}
                    className="flex w-full items-center gap-2.5 rounded-sm px-3 py-2 text-sm hover:bg-accent transition-colors">
                    <div className="h-2 w-2 rounded-full" style={{ backgroundColor: t.color }} />
                    <Icon className="h-3.5 w-3.5 text-muted-foreground" />
                    {t.label}
                  </button>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Legend filters */}
      <div className="flex items-center gap-5 flex-wrap">
        {EVENT_TYPES.map((t) => (
          <LegendDot key={t.key} color={t.color} label={`${t.label}s`} checked={filters[t.key]} onToggle={() => toggleFilter(t.key)} />
        ))}
        <Badge variant="outline" className="text-[10px] ml-auto">{filtered.length} events</Badge>
      </div>

        {/* Calendar + Side panel */}
        <div className="flex gap-0 relative">
          {loading && (
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-background/50 backdrop-blur-sm rounded-lg">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <FullCalendar 
              events={filtered} 
              defaultView="week" 
              onEventClick={handleEventClick}
              onViewChange={(v: any) => setView(v)}
              onDateChange={(d: any) => setCurrentDate(d)}
            />
          </div>

          {/* Unified Event details and Edit/Create overlay */}
          <Sheet open={!!selectedEvent || !!createType} onOpenChange={(o) => { if (!o) { setSelectedEvent(null); setCreateType(null); } }}>
            <SheetContent side="right" className={cn(createType ? "w-[420px] sm:max-w-[420px]" : "w-[400px] sm:max-w-[400px]", "p-0")}>
              <SheetTitle className="sr-only">{createType ? "Create or Edit Event" : "Event Details"}</SheetTitle>
              <SheetDescription className="sr-only">{createType ? "Form to create or edit a calendar event" : "Details of the selected calendar event"}</SheetDescription>
              {createType ? (
                <CreateEventForm type={createType} onSave={handleSaveEvent} onClose={() => { setCreateType(null); setSelectedEvent(null); }} initialEvent={selectedEvent || undefined} />
              ) : selectedEvent ? (
                <EventDetail event={selectedEvent} onEdit={handleEditClick} />
              ) : null}
            </SheetContent>
          </Sheet>
        </div>
    </div>
  )
}
