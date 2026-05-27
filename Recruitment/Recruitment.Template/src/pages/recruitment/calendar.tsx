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
  ChevronDown, Loader2,
} from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import calendarService from '@/Recruitment.API/master/calendarService'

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

/* ── Colors ─────────────────────────────────────────────────────────────── */
const COLORS: Record<string, string> = {
  interview: '#3b82f6',
  appointment: '#8b5cf6',
  todo: '#f59e0b',
  onboarding: '#10b981',
  deadline: '#ef4444',
  meeting: '#ec4899',
}

const EVENT_TYPES = [
  { key: 'interview', label: 'Interview', icon: Users, color: COLORS.interview },
  { key: 'appointment', label: 'Appointment', icon: Video, color: COLORS.appointment },
  { key: 'todo', label: 'Todo', icon: CheckSquare, color: COLORS.todo },
  { key: 'onboarding', label: 'Onboarding', icon: UserPlus, color: COLORS.onboarding },
  { key: 'deadline', label: 'Deadline', icon: AlertCircle, color: COLORS.deadline },
  { key: 'meeting', label: 'Meeting', icon: MessageSquare, color: COLORS.meeting },
]


function fmtDuration(start: Date, end: Date) {
  const h = differenceInHours(end, start); const m = differenceInMinutes(end, start) % 60
  return h > 0 ? `${h}h${m > 0 ? ` ${m}m` : ''}` : `${m}m`
}



function EventDetail({ event, onEdit }: { event: FullCalendarEvent; onEdit: (e: FullCalendarEvent) => void }) {
  const end = event.end ?? new Date(event.start.getTime() + 3600000)
  const typeInfo = EVENT_TYPES.find((t) => t.key === (event as any).type) || EVENT_TYPES[0]

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-5 py-4 border-b">
        <h2 className="text-base font-semibold">Event Details</h2>
        <Button variant="ghost" size="icon" onClick={() => onEdit(event)}><Plus className="h-4 w-4 rotate-45" /></Button>
      </div>
      <ScrollArea className="flex-1">
        <div className="px-5 py-4 space-y-5">
          <div>
            <Badge className="text-[10px] mb-2" style={{ backgroundColor: typeInfo.color, color: '#fff' }}>{typeInfo.label}</Badge>
            <h3 className="text-sm font-semibold">{event.title}</h3>
            <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
              <span className="flex items-center gap-1"><Calendar className="h-3 w-3" />{format(event.start, 'EEE, MMM d, yyyy')}</span>
              <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{format(event.start, 'hh:mm a')} - {format(end, 'hh:mm a')}</span>
              <Badge variant="outline" className="text-[10px]">{fmtDuration(event.start, end)}</Badge>
            </div>
          </div>
          {event.description && <><Separator /><div><p className="text-xs font-semibold mb-1">Description</p><p className="text-xs text-muted-foreground">{event.description}</p></div></>}
          <Separator />
          <div className="flex gap-2">
            <Button size="sm" className="flex-1 text-xs"><Video className="mr-1.5 h-3.5 w-3.5" />Join Call</Button>
            <Button variant="outline" size="sm" className="flex-1 text-xs"><Phone className="mr-1.5 h-3.5 w-3.5" />Notify</Button>
          </div>
        </div>
      </ScrollArea>
    </div>
  )
}


function CreateEventForm({ type, onSave, onClose, initialEvent }: { type: string; onSave: (e: any) => void; onClose: () => void; initialEvent?: FullCalendarEvent }) {
  const typeInfo = EVENT_TYPES.find((t) => t.key === type) || EVENT_TYPES[0]
  const Icon = typeInfo.icon

  const [title, setTitle] = useState(initialEvent?.title || '')
  const [date, setDate] = useState<Date | undefined>(initialEvent?.start || new Date())
  const [startTimeValue, setStartTimeValue] = useState<any>(initialEvent?.start ? { hours: initialEvent.start.getHours(), minutes: initialEvent.start.getMinutes() } : { hours: 9, minutes: 0 })
  const [endTimeValue, setEndTimeValue] = useState<any>(initialEvent?.end ? { hours: initialEvent.end.getHours(), minutes: initialEvent.end.getMinutes() } : { hours: 10, minutes: 0 })
  const [description, setDescription] = useState(initialEvent?.description || '')
  const [candidate, setCandidate] = useState('')
  const [job, setJob] = useState('')
  const [location, setLocation] = useState('video')
  const [assignee, setAssignee] = useState('')
  const [priority, setPriority] = useState('medium')
  const [allDay, setAllDay] = useState(initialEvent?.allDay || false)
  const [multiDay, setMultiDay] = useState(false)
  const [endDate, setEndDate] = useState<Date | undefined>(initialEvent?.end || undefined)
  const [recurrence, setRecurrence] = useState('none')

  // NEW: State for lookups
  const [lookups, setLookups] = useState<any>(null)
  const [loadingLookups, setLoadingLookups] = useState(false)

  useEffect(() => {
    const fetchLookups = async () => {
      setLoadingLookups(true)
      try {
        console.log(`Fetching lookups for ${type}...`);
        const res = await calendarService.getLookups(type)
        console.log(`Lookups for ${type}:`, res);
        if (res.success) {
          setLookups(res.data)
        }
      } catch (error) {
        console.error(`Failed to fetch lookups for ${type}`, error)
      } finally {
        setLoadingLookups(false)
      }
    }
    fetchLookups()
  }, [type])

  const handleSave = () => {
    if (!title.trim()) { toast.error('Title is required'); return }
    if (!date) { toast.error('Date is required'); return }
    if (multiDay && !endDate) { toast.error('End date is required for multi-day events'); return }

    const start = new Date(date)
    let end: Date

    if (multiDay && endDate) {
      start.setHours(0, 0, 0, 0)
      end = new Date(endDate); end.setHours(23, 59, 59, 999)
    } else {
      start.setHours(startTimeValue?.hours || 9, startTimeValue?.minutes || 0, 0, 0)
      end = new Date(date); end.setHours(endTimeValue?.hours || 10, endTimeValue?.minutes || 0, 0, 0)
    }

    const fmtTime = (v: any) => v ? `${String(v.hours).padStart(2, '0')}:${String(v.minutes).padStart(2, '0')}` : '00:00'

    // Prepare data based on specific event type needs
    let eventData: any = {
      id: initialEvent?.id || 0,
      title,
      description,
      allDay: allDay || multiDay,
      candidateId: candidate ? Number(candidate) : null,
      jobId: job ? Number(job) : null,
      location,
      priority,
      assignee
    }

    if (type === 'interview') {
      eventData = {
        ...eventData,
        interviewId: initialEvent?.id && !isNaN(Number(initialEvent.id)) ? Number(initialEvent.id) : 0,
        interviewDate: start.toISOString(),
        startTime: fmtTime(startTimeValue),
        endTime: fmtTime(endTimeValue)
      }
    } else if (type === 'deadline') {
      eventData = {
        ...eventData,
        deadlineId: initialEvent?.id && !isNaN(Number(initialEvent.id)) ? Number(initialEvent.id) : 0,
        deadlineDate: start.toISOString(),
        startTime: fmtTime(startTimeValue),
        endTime: fmtTime(endTimeValue)
      }
    } else if (type === 'meeting') {
      eventData = {
        ...eventData,
        meetingId: initialEvent?.id && !isNaN(Number(initialEvent.id)) ? Number(initialEvent.id) : 0,
        meetingDate: start.toISOString(),
        startTime: fmtTime(startTimeValue),
        endTime: fmtTime(endTimeValue),
        attendees: assignee,
        meetingLink: '' // Could add a state for this if needed
      }
    } else if (type === 'onboarding') {
      eventData = {
        ...eventData,
        onboardingId: initialEvent?.id && !isNaN(Number(initialEvent.id)) ? Number(initialEvent.id) : 0,
        onboardingDate: start.toISOString(),
        startTime: fmtTime(startTimeValue),
        endTime: fmtTime(endTimeValue),
        departmentName: '' // Could add a state for this if needed
      }
    } else if (type === 'todo') {
      eventData = {
        ...eventData,
        todoId: initialEvent?.id && !isNaN(Number(initialEvent.id)) ? Number(initialEvent.id) : 0,
        todoDate: start.toISOString(),
        startTime: fmtTime(startTimeValue),
        endTime: fmtTime(endTimeValue),
        relatedJobId: job ? Number(job) : null
      }
    } else {
      eventData = {
        ...eventData,
        appointmentId: initialEvent?.id && !isNaN(Number(initialEvent.id)) ? Number(initialEvent.id) : 0,
        appointmentDate: start.toISOString(),
        startDateTime: start.toISOString(),
        endDateTime: end.toISOString(),
        startTime: fmtTime(startTimeValue),
        endTime: fmtTime(endTimeValue),
        category: type
      }
    }

    onSave(eventData)
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center gap-3 px-5 py-4 border-b" style={{ backgroundColor: `${typeInfo.color}08` }}>
        <div className="h-9 w-9 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${typeInfo.color}20` }}>
          <Icon className="h-4 w-4" style={{ color: typeInfo.color }} />
        </div>
        <div className="flex-1">
          <h2 className="text-sm font-semibold">New {typeInfo.label}</h2>
          <p className="text-[10px] text-muted-foreground">Fill in the details below</p>
        </div>
        {loadingLookups && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
      </div>

      <ScrollArea className="flex-1">
        <div className="px-5 py-4 space-y-4">
          {/* Title */}
          <div className="space-y-1.5"><Label className="text-xs">Title *</Label><Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={`e.g., ${type === 'interview' ? 'Technical Interview - John' : type === 'meeting' ? 'Weekly Standup' : type === 'todo' ? 'Review applications' : type === 'deadline' ? 'Offer deadline' : type === 'onboarding' ? 'New hire orientation' : 'Consultation call'}`} /></div>

          {/* Date */}
          <div className={cn('grid gap-3', multiDay ? 'grid-cols-2' : 'grid-cols-1')}>
            <div className="space-y-1.5"><Label className="text-xs">{multiDay ? 'Start Date *' : 'Date *'}</Label><DatePicker value={date} onValueChange={setDate} placeholder="Pick date" minDate={new Date()} /></div>
            {multiDay && <div className="space-y-1.5"><Label className="text-xs">End Date *</Label><DatePicker value={endDate} onValueChange={setEndDate} placeholder="End date" minDate={date || new Date()} /></div>}
          </div>

          {/* Start + End time */}
          {!allDay && (
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5"><Label className="text-xs">Start Time</Label><TimePicker value={startTimeValue} onValueChange={setStartTimeValue} /></div>
              <div className="space-y-1.5"><Label className="text-xs">End Time</Label><TimePicker value={endTimeValue} onValueChange={setEndTimeValue} /></div>
            </div>
          )}

          {/* Toggles */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2"><Switch checked={allDay} onCheckedChange={setAllDay} /><Label className="text-xs">All day</Label></div>
            <div className="flex items-center gap-2"><Switch checked={multiDay} onCheckedChange={(c) => { setMultiDay(c); if (c) setAllDay(true) }} /><Label className="text-xs">Multi-day</Label></div>
          </div>

          {/* Recurrence */}
          <div className="space-y-1.5">
            <Label className="text-xs">Repeat</Label>
            <Select value={recurrence} onValueChange={setRecurrence}>
              <SelectTrigger><SelectValue placeholder="Select repeat" /></SelectTrigger>
              <SelectContent>
                {lookups?.repeatTypes?.map((r: any) => (
                  <SelectItem key={r.id} value={r.id.toString()}>{r.name}</SelectItem>
                ))}
                {(!lookups?.repeatTypes || lookups.repeatTypes.length === 0) && (
                  <>
                    <SelectItem value="none">Does not repeat</SelectItem>
                    <SelectItem value="daily">Daily</SelectItem>
                    <SelectItem value="weekly">Weekly</SelectItem>
                    <SelectItem value="biweekly">Every 2 weeks</SelectItem>
                    <SelectItem value="monthly">Monthly</SelectItem>
                    <SelectItem value="yearly">Yearly</SelectItem>
                    <SelectItem value="weekdays">Every weekday (Mon-Fri)</SelectItem>
                  </>
                )}
              </SelectContent>
            </Select>
          </div>

          {/* Dynamic Dropdowns based on Lookups */}
          {(type === 'interview' || type === 'appointment') && (
            <>
              <Separator />
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5"><Label className="text-xs">Candidate</Label>
                  <Select value={candidate} onValueChange={setCandidate}>
                    <SelectTrigger><SelectValue placeholder="Select candidate" /></SelectTrigger>
                    <SelectContent>
                      {lookups?.candidates?.map((c: any) => (
                        <SelectItem key={c.id || c.candidateId} value={(c.id || c.candidateId).toString()}>{c.name || c.candidateName}</SelectItem>
                      ))}
                      {(!lookups?.candidates || lookups.candidates.length === 0) && <SelectItem value="none" disabled>No candidates found</SelectItem>}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5"><Label className="text-xs">Job Position</Label>
                  <Select value={job} onValueChange={setJob}>
                    <SelectTrigger><SelectValue placeholder="Select job" /></SelectTrigger>
                    <SelectContent>
                      {lookups?.jobPositions?.map((j: any) => (
                        <SelectItem key={j.id || j.jobId} value={(j.id || j.jobId).toString()}>{j.name || j.jobTitle || j.title}</SelectItem>
                      ))}
                      {(!lookups?.jobPositions || lookups.jobPositions.length === 0) && <SelectItem value="none" disabled>No jobs found</SelectItem>}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-1.5"><Label className="text-xs">Location</Label>
                <Select value={location} onValueChange={setLocation}>
                  <SelectTrigger><SelectValue placeholder="Select location" /></SelectTrigger>
                  <SelectContent>
                    {lookups?.locations?.map((l: any) => (
                      <SelectItem key={l.id} value={l.id.toString()}>{l.name}</SelectItem>
                    ))}
                    {(!lookups?.locations || lookups.locations.length === 0) && (
                      <>
                        <SelectItem value="video">Video Call</SelectItem>
                        <SelectItem value="in-person">In-Person</SelectItem>
                        <SelectItem value="phone">Phone Call</SelectItem>
                      </>
                    )}
                  </SelectContent>
                </Select>
              </div>
            </>
          )}

          {type === 'todo' && (
            <>
              <Separator />
              <div className="space-y-1.5"><Label className="text-xs">Priority</Label>
                <Select value={priority} onValueChange={setPriority}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="low">Low</SelectItem><SelectItem value="medium">Medium</SelectItem><SelectItem value="high">High</SelectItem></SelectContent></Select>
              </div>
              <div className="space-y-1.5"><Label className="text-xs">Related Job</Label>
                <Select value={job} onValueChange={setJob}>
                  <SelectTrigger><SelectValue placeholder="Link to a job (optional)" /></SelectTrigger>
                  <SelectContent>
                    {lookups?.jobs?.map((j: any) => (
                      <SelectItem key={j.jobId || j.id} value={(j.jobId || j.id).toString()}>{j.name || j.jobTitle || j.title}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </>
          )}

          {type === 'onboarding' && (
            <>
              <Separator />
              <div className="space-y-1.5"><Label className="text-xs">New Hire</Label>
                <Select value={candidate} onValueChange={setCandidate}>
                  <SelectTrigger><SelectValue placeholder="Select employee" /></SelectTrigger>
                  <SelectContent>
                    {lookups?.newHires?.map((e: any) => (
                      <SelectItem key={e.id || e.employeeId} value={(e.id || e.employeeId).toString()}>{e.name || e.employeeName}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </>
          )}

          {type === 'meeting' && (
            <>
              <Separator />
              <div className="space-y-1.5"><Label className="text-xs">Attendees</Label><Input value={assignee} onChange={(e) => setAssignee(e.target.value)} placeholder="e.g., Sneha, Amit, Kavita" /></div>
              <div className="space-y-1.5"><Label className="text-xs">Meeting Link</Label><Input placeholder="https://meet.google.com/..." /></div>
            </>
          )}

          <Separator />
          <div className="space-y-1.5">
            <div className="flex items-center justify-between"><Label className="text-xs">Description</Label><span className={cn('text-[10px]', description.length > 500 ? 'text-destructive' : 'text-muted-foreground')}>{description.length}/500</span></div>
            <RichEditor variant="rich" value={description} onChange={(v) => { if (v.replace(/<[^>]*>/g, '').length <= 500) setDescription(v) }} placeholder="Add details..." />
          </div>
        </div>
      </ScrollArea>

      {/* Footer */}
      <div className="border-t px-5 py-3 flex gap-2">
        <Button variant="outline" className="flex-1" onClick={onClose}>Cancel</Button>
        <Button className="flex-1" onClick={handleSave} style={{ backgroundColor: typeInfo.color }}>Create {typeInfo.label}</Button>
      </div>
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
          type: e.categoryType as any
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

          {/* Detail overlay */}
          <Sheet open={!!selectedEvent && !createType} onOpenChange={(o) => { if (!o) setSelectedEvent(null) }}>
            <SheetContent side="right" className="w-[400px] sm:max-w-[400px] p-0">
              <SheetTitle className="sr-only">Event Details</SheetTitle>
              <SheetDescription className="sr-only">Details of the selected calendar event</SheetDescription>
              {selectedEvent && <EventDetail event={selectedEvent} onEdit={handleEditClick} />}
            </SheetContent>
          </Sheet>

          {/* Create overlay */}
          <Sheet open={!!createType} onOpenChange={(o) => { if (!o) { setCreateType(null); setSelectedEvent(null); } }}>
            <SheetContent side="right" className="w-[420px] sm:max-w-[420px] p-0">
              <SheetTitle className="sr-only">Create or Edit Event</SheetTitle>
              <SheetDescription className="sr-only">Form to create or edit a calendar event</SheetDescription>
              {createType && <CreateEventForm type={createType} onSave={handleSaveEvent} onClose={() => { setCreateType(null); setSelectedEvent(null); }} initialEvent={selectedEvent || undefined} />}
            </SheetContent>
          </Sheet>
        </div>
    </div>
  )
}
