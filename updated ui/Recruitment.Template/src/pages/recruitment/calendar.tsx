import { useState, useMemo } from 'react'
import { format, differenceInHours, differenceInMinutes } from 'date-fns'
import { FullCalendar, type CalendarEvent } from '@/components/ui/full-calendar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Progress } from '@/components/ui/progress'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Sheet, SheetContent } from '@/components/ui/sheet'
import { DatePicker } from '@/components/ui/date-picker'
import { TimePicker } from '@/components/ui/time-picker'
import { RichEditor } from '@/components/ui/rich-editor'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import {
  Plus, Video, X, Clock, Copy, Star, Phone, Send,
  Calendar, Users, CheckSquare, UserPlus, AlertCircle, MessageSquare,
  ChevronDown,
} from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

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

/* ── Demo events ───────────────────────────────────────────────────────── */
function weekDate(d: number, h: number, m = 0): Date {
  const now = new Date(); const s = new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay())
  return new Date(s.getFullYear(), s.getMonth(), s.getDate() + d, h, m)
}

const INITIAL_EVENTS: CalendarEvent[] = [
  { id: 'e1', title: 'Interview - Senior Designer', start: weekDate(1, 9), end: weekDate(1, 10), color: COLORS.interview, description: 'Technical round', type: 'interview' },
  { id: 'e2', title: 'Design consultation', start: weekDate(1, 11), end: weekDate(1, 12), color: COLORS.appointment, description: 'Design review', type: 'appointment' },
  { id: 'e3', title: 'Review applications', start: weekDate(2, 9), end: weekDate(2, 9, 45), color: COLORS.todo, description: 'Screen 5 new applications', type: 'todo' },
  { id: 'e4', title: 'Onboarding - New member', start: weekDate(2, 14), end: weekDate(2, 15, 30), color: COLORS.onboarding, description: 'Product team orientation', type: 'onboarding' },
  { id: 'e5', title: 'Weekly standup', start: weekDate(3, 10), end: weekDate(3, 10, 30), color: COLORS.meeting, description: 'Team sync', type: 'meeting' },
  { id: 'e6', title: 'Offer deadline - James', start: weekDate(4, 9), end: weekDate(4, 9, 30), color: COLORS.deadline, description: 'Offer expires today', type: 'deadline' },
  { id: 'e7', title: 'Panel Interview - Analyst', start: weekDate(4, 14), end: weekDate(4, 15, 30), color: COLORS.interview, description: 'Engineering + PM panel', type: 'interview' },
  { id: 'e8', title: 'HR Round - Priya', start: weekDate(5, 10), end: weekDate(5, 11), color: COLORS.interview, description: 'Final HR round', type: 'interview' },
  { id: 'e9', title: 'Send offer letters', start: weekDate(5, 14), end: weekDate(5, 14, 30), color: COLORS.todo, description: 'UX Designer offers', type: 'todo' },
  { id: 'e10', title: 'Client meeting', start: weekDate(1, 15), end: weekDate(1, 16), color: COLORS.meeting, description: 'Outsourcing discussion', type: 'meeting' },
]

/* ── Duration helper ───────────────────────────────────────────────────── */
function fmtDuration(start: Date, end: Date) {
  const h = differenceInHours(end, start); const m = differenceInMinutes(end, start) % 60
  return h > 0 ? `${h}h${m > 0 ? ` ${m}m` : ''}` : `${m}m`
}

/* ══════════════════════════════════════════════════════════════════════════
   EVENT DETAIL PANEL
   ══════════════════════════════════════════════════════════════════════════ */

function EventDetail({ event, onClose }: { event: CalendarEvent; onClose: () => void }) {
  const end = event.end ?? new Date(event.start.getTime() + 3600000)
  const typeInfo = EVENT_TYPES.find((t) => t.key === (event as any).type) || EVENT_TYPES[0]

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center px-5 py-4 border-b">
        <h2 className="text-base font-semibold">Event Details</h2>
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

/* ══════════════════════════════════════════════════════════════════════════
   CREATE EVENT FORM (type-specific)
   ══════════════════════════════════════════════════════════════════════════ */

function CreateEventForm({ type, onSave, onClose }: { type: string; onSave: (e: CalendarEvent) => void; onClose: () => void }) {
  const typeInfo = EVENT_TYPES.find((t) => t.key === type) || EVENT_TYPES[0]
  const Icon = typeInfo.icon

  const [title, setTitle] = useState('')
  const [date, setDate] = useState<Date | undefined>(new Date())
  const [startTime, setStartTime] = useState('09:00')
  const [endTime, setEndTime] = useState('10:00')
  const [description, setDescription] = useState('')
  const [candidate, setCandidate] = useState('')
  const [job, setJob] = useState('')
  const [location, setLocation] = useState('video')
  const [assignee, setAssignee] = useState('')
  const [priority, setPriority] = useState('medium')
  const [allDay, setAllDay] = useState(false)
  const [multiDay, setMultiDay] = useState(false)
  const [endDate, setEndDate] = useState<Date | undefined>(undefined)
  const [recurrence, setRecurrence] = useState('none')

  const handleSave = () => {
    if (!title.trim()) { toast.error('Title is required'); return }
    if (!date) { toast.error('Date is required'); return }
    if (multiDay && !endDate) { toast.error('End date is required for multi-day events'); return }

    const start = new Date(date)
    let end: Date

    if (multiDay && endDate) {
      start.setHours(0, 0)
      end = new Date(endDate); end.setHours(23, 59)
    } else {
      const [sh, sm] = startTime.split(':').map(Number)
      const [eh, em] = endTime.split(':').map(Number)
      start.setHours(sh || 9, sm || 0)
      end = new Date(date); end.setHours(eh || 10, em || 0)
    }

    const event: CalendarEvent = {
      id: `e${Date.now()}`, title, start, end, color: typeInfo.color,
      description, allDay: allDay || multiDay, type: type as any,
    }
    onSave(event)
    toast.success(`${typeInfo.label} created${recurrence !== 'none' ? ` (repeats ${recurrence})` : ''}`)
    onClose()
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
              <div className="space-y-1.5"><Label className="text-xs">Start Time</Label><TimePicker onChange={() => {}} /></div>
              <div className="space-y-1.5"><Label className="text-xs">End Time</Label><TimePicker onChange={() => {}} /></div>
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
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Does not repeat</SelectItem>
                <SelectItem value="daily">Daily</SelectItem>
                <SelectItem value="weekly">Weekly</SelectItem>
                <SelectItem value="biweekly">Every 2 weeks</SelectItem>
                <SelectItem value="monthly">Monthly</SelectItem>
                <SelectItem value="yearly">Yearly</SelectItem>
                <SelectItem value="weekdays">Every weekday (Mon-Fri)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Type-specific fields */}
          {(type === 'interview' || type === 'appointment') && (
            <>
              <Separator />
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5"><Label className="text-xs">Candidate</Label>
                  <Select value={candidate} onValueChange={setCandidate}><SelectTrigger><SelectValue placeholder="Select candidate" /></SelectTrigger><SelectContent><SelectItem value="cody">Cody Fisher</SelectItem><SelectItem value="priya">Priya Sharma</SelectItem><SelectItem value="james">James Park</SelectItem><SelectItem value="sarah">Sarah Chen</SelectItem></SelectContent></Select>
                </div>
                <div className="space-y-1.5"><Label className="text-xs">Job Position</Label>
                  <Select value={job} onValueChange={setJob}><SelectTrigger><SelectValue placeholder="Select job" /></SelectTrigger><SelectContent><SelectItem value="designer">UI/UX Designer</SelectItem><SelectItem value="developer">Senior Developer</SelectItem><SelectItem value="pm">Product Manager</SelectItem></SelectContent></Select>
                </div>
              </div>
              <div className="space-y-1.5"><Label className="text-xs">Location</Label>
                <Select value={location} onValueChange={setLocation}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="video">Video Call</SelectItem><SelectItem value="in-person">In-Person</SelectItem><SelectItem value="phone">Phone Call</SelectItem></SelectContent></Select>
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
                <Select value={job} onValueChange={setJob}><SelectTrigger><SelectValue placeholder="Link to a job (optional)" /></SelectTrigger><SelectContent><SelectItem value="designer">UI/UX Designer</SelectItem><SelectItem value="developer">Senior Developer</SelectItem><SelectItem value="pm">Product Manager</SelectItem></SelectContent></Select>
              </div>
            </>
          )}

          {type === 'onboarding' && (
            <>
              <Separator />
              <div className="space-y-1.5"><Label className="text-xs">New Hire</Label>
                <Select value={candidate} onValueChange={setCandidate}><SelectTrigger><SelectValue placeholder="Select employee" /></SelectTrigger><SelectContent><SelectItem value="devon">Devon Lane</SelectItem><SelectItem value="james">James Park</SelectItem></SelectContent></Select>
              </div>
              <div className="space-y-1.5"><Label className="text-xs">Department</Label>
                <Select><SelectTrigger><SelectValue placeholder="Select department" /></SelectTrigger><SelectContent><SelectItem value="engineering">Engineering</SelectItem><SelectItem value="design">Design</SelectItem><SelectItem value="marketing">Marketing</SelectItem></SelectContent></Select>
              </div>
            </>
          )}

          {type === 'deadline' && (
            <>
              <Separator />
              <div className="space-y-1.5"><Label className="text-xs">Related To</Label>
                <Select><SelectTrigger><SelectValue placeholder="What is this deadline for?" /></SelectTrigger><SelectContent><SelectItem value="offer">Offer Letter</SelectItem><SelectItem value="job-close">Job Posting Close</SelectItem><SelectItem value="probation">Probation End</SelectItem><SelectItem value="other">Other</SelectItem></SelectContent></Select>
              </div>
              <div className="space-y-1.5"><Label className="text-xs">Candidate/Employee</Label>
                <Select value={candidate} onValueChange={setCandidate}><SelectTrigger><SelectValue placeholder="Select person" /></SelectTrigger><SelectContent><SelectItem value="james">James Park</SelectItem><SelectItem value="priya">Priya Sharma</SelectItem></SelectContent></Select>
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
  const [events, setEvents] = useState<CalendarEvent[]>(INITIAL_EVENTS)
  const [filters, setFilters] = useState<Record<string, boolean>>({ interview: true, appointment: true, todo: true, onboarding: true, deadline: true, meeting: true })
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null)
  const [createType, setCreateType] = useState<string | null>(null)
  const [showCreateMenu, setShowCreateMenu] = useState(false)

  const toggleFilter = (key: string) => setFilters((p) => ({ ...p, [key]: !p[key] }))

  const filtered = useMemo(() => events.filter((e) => {
    const t = (e as any).type || 'interview'
    return filters[t] !== false
  }), [events, filters])

  const handleEventClick = (event: CalendarEvent) => {
    setSelectedEvent(event)
    setCreateType(null)
  }

  const handleCreateEvent = (event: CalendarEvent) => {
    setEvents((prev) => [...prev, event])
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
      <div className="flex gap-0">
        <div className="flex-1 min-w-0">
          <FullCalendar events={filtered} defaultView="week" onEventClick={handleEventClick} />
        </div>

        {/* Detail overlay */}
        <Sheet open={!!selectedEvent} onOpenChange={(o) => { if (!o) setSelectedEvent(null) }}>
          <SheetContent side="right" className="w-[400px] sm:max-w-[400px] p-0">
            {selectedEvent && <EventDetail event={selectedEvent} onClose={() => setSelectedEvent(null)} />}
          </SheetContent>
        </Sheet>

        {/* Create overlay */}
        <Sheet open={!!createType} onOpenChange={(o) => { if (!o) setCreateType(null) }}>
          <SheetContent side="right" className="w-[420px] sm:max-w-[420px] p-0">
            {createType && <CreateEventForm type={createType} onSave={handleCreateEvent} onClose={() => setCreateType(null)} />}
          </SheetContent>
        </Sheet>
      </div>
    </div>
  )
}
