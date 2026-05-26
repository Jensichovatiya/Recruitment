import { useState, useEffect } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { DatePicker } from '@/components/ui/date-picker'
import { TimePicker } from '@/components/ui/time-picker'
import { RichEditor } from '@/components/ui/rich-editor'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import {
  Video, CheckSquare, UserPlus, AlertCircle, MessageSquare,
  Users, Loader2,
} from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import calendarService from '@/Recruitment.API/master/calendarService'

export const COLORS: Record<string, string> = {
  interview: '#3b82f6',
  appointment: '#8b5cf6',
  todo: '#f59e0b',
  onboarding: '#10b981',
  deadline: '#ef4444',
  meeting: '#ec4899',
}

export const EVENT_TYPES = [
  { key: 'interview', label: 'Interview', icon: Users, color: COLORS.interview },
  { key: 'appointment', label: 'Appointment', icon: Video, color: COLORS.appointment },
  { key: 'todo', label: 'Todo', icon: CheckSquare, color: COLORS.todo },
  { key: 'onboarding', label: 'Onboarding', icon: UserPlus, color: COLORS.onboarding },
  { key: 'deadline', label: 'Deadline', icon: AlertCircle, color: COLORS.deadline },
  { key: 'meeting', label: 'Meeting', icon: MessageSquare, color: COLORS.meeting },
]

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

interface CreateEventFormProps {
  type: string
  onSave: (e: any) => void
  onClose: () => void
  initialEvent?: any
  preselectedCandidateId?: string | number
  preselectedJobId?: string | number
}

export function CreateEventForm({
  type,
  onSave,
  onClose,
  initialEvent,
  preselectedCandidateId,
  preselectedJobId,
}: CreateEventFormProps) {
  const typeInfo = EVENT_TYPES.find((t) => t.key === type) || EVENT_TYPES[0]
  const Icon = typeInfo.icon

  const [title, setTitle] = useState(initialEvent?.title || '')
  const [date, setDate] = useState<Date | undefined>(initialEvent?.start || new Date())
  const [startTimeValue, setStartTimeValue] = useState<any>(initialEvent?.start ? { hours: initialEvent.start.getHours(), minutes: initialEvent.start.getMinutes() } : { hours: 9, minutes: 0 })
  const [endTimeValue, setEndTimeValue] = useState<any>(initialEvent?.end ? { hours: initialEvent.end.getHours(), minutes: initialEvent.end.getMinutes() } : { hours: 10, minutes: 0 })
  const [description, setDescription] = useState(initialEvent?.description || '')

  // Pre-select candidate / job from props if available
  const [candidate, setCandidate] = useState(initialEvent?.candidateId?.toString() || preselectedCandidateId?.toString() || '')
  const [job, setJob] = useState(initialEvent?.jobId?.toString() || preselectedJobId?.toString() || '')

  const [location, setLocation] = useState('video')
  const [assignee, setAssignee] = useState('')
  const [priority, setPriority] = useState('medium')
  const [allDay, setAllDay] = useState(initialEvent?.allDay || false)
  const [multiDay, setMultiDay] = useState(false)
  const [endDate, setEndDate] = useState<Date | undefined>(initialEvent?.end || undefined)
  const [recurrence, setRecurrence] = useState('none')
  const [dbId, setDbId] = useState<number | string>(0)

  // State for lookups
  const [lookups, setLookups] = useState<any>(null)
  const [loadingLookups, setLoadingLookups] = useState(false)

  useEffect(() => {
    const fetchLookupsAndDetails = async () => {
      setLoadingLookups(true)
      try {
        console.log(`Fetching lookups for ${type}...`);
        const res = await calendarService.getLookups(type)
        console.log(`Lookups for ${type}:`, res);
        if (res.success) {
          setLookups(res.data)
        }

        if (initialEvent?.id) {
          const resolvedId = type === 'interview' ? parseEventIdString(initialEvent.id) : parseNumericId(initialEvent.id);
          console.log(`Fetching details for ${type} event ID ${resolvedId}...`);
          const detailsRes = await calendarService.getEventDetails(type, resolvedId);
          if (detailsRes.success && detailsRes.data) {
            const data = detailsRes.data;

            // Capture the real database ID
            const fetchedId = data.interviewId || data.appointmentId || data.todoId || data.meetingId || data.onboardingId || data.deadlineId || 0;
            setDbId(fetchedId);

            setTitle(data.title || data.eventTitle || '');
            setDescription(data.description || '');
            setAllDay(data.isAllDay || data.allDay || false);
            setMultiDay(data.isMultiDay || false);

            const eventDateStr = data.interviewDate || data.appointmentDate || data.todoDate || data.onboardingDate || data.meetingDate || data.deadlineDate || data.startDateTime;
            if (eventDateStr) {
              const parsedDate = new Date(eventDateStr);
              setDate(parsedDate);
            }

            if (data.startTime) {
              const [h, m] = data.startTime.split(':').map(Number);
              setStartTimeValue({ hours: h, minutes: m });
            }
            if (data.endTime) {
              const [h, m] = data.endTime.split(':').map(Number);
              setEndTimeValue({ hours: h, minutes: m });
            }

            // Hydrate category specific selections
            setCandidate(data.candidateId?.toString() || data.employeeId?.toString() || '');
            setJob(data.jobId?.toString() || data.relatedJobId?.toString() || '');
            setLocation(data.location || 'video');
            setAssignee(data.attendees || data.assignee || '');
            setPriority(data.priority || 'medium');
            setRecurrence(data.repeatPattern || 'none');
          }
        }
      } catch (error) {
        console.error(`Failed to fetch lookups or event details for ${type}`, error)
      } finally {
        setLoadingLookups(false)
      }
    }
    fetchLookupsAndDetails()
  }, [type, initialEvent])

  // If lookups load and we have preselected props, set them if they aren't already set
  useEffect(() => {
    if (lookups) {
      if (preselectedCandidateId && !candidate) {
        setCandidate(preselectedCandidateId.toString())
      }
      if (preselectedJobId && !job) {
        setJob(preselectedJobId.toString())
      }
    }
  }, [lookups, preselectedCandidateId, preselectedJobId])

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
    const parsedId = Number(dbId) || (initialEvent?.id ? parseNumericId(initialEvent.id) : 0);
    const rawId = initialEvent?.id ? parseEventIdString(initialEvent.id) : '';

    // Prepare data based on specific event type needs
    // candidateId/jobId: treat 0 or "0" as null ("None" selection)
    const candidateIdVal = candidate && Number(candidate) > 0 ? Number(candidate) : null;
    const jobIdVal = job && Number(job) > 0 ? Number(job) : null;

    let eventData: any = {
      id: type === 'interview' ? rawId : (rawId || null),  // appointment needs string GUID or null
      title,
      description,
      allDay: allDay || multiDay,
      candidateId: candidateIdVal,
      jobId: jobIdVal,
      location,
      priority,
      assignee
    }

    if (type === 'interview') {
      eventData = {
        ...eventData,
        interviewId: parsedId,
        interviewDate: start.toISOString(),
        startTime: fmtTime(startTimeValue),
        endTime: fmtTime(endTimeValue)
      }
    } else if (type === 'deadline') {
      eventData = {
        ...eventData,
        deadlineId: parsedId,
        deadlineDate: start.toISOString(),
        startTime: fmtTime(startTimeValue),
        endTime: fmtTime(endTimeValue)
      }
    } else if (type === 'meeting') {
      eventData = {
        ...eventData,
        meetingId: parsedId,
        meetingDate: start.toISOString(),
        startTime: fmtTime(startTimeValue),
        endTime: fmtTime(endTimeValue),
        attendees: assignee,
        meetingLink: ''
      }
    } else if (type === 'onboarding') {
      eventData = {
        ...eventData,
        onboardingId: parsedId,
        onboardingDate: start.toISOString(),
        startTime: fmtTime(startTimeValue),
        endTime: fmtTime(endTimeValue),
        departmentName: ''
      }
    } else if (type === 'todo') {
      eventData = {
        ...eventData,
        todoId: parsedId,
        todoDate: start.toISOString(),
        startTime: fmtTime(startTimeValue),
        endTime: fmtTime(endTimeValue),
        relatedJobId: job ? Number(job) : null
      }
    } else {
      // appointment — id must be string (GUID) not a number
      eventData = {
        ...eventData,
        id: rawId || null,           // GUID string or null for new
        appointmentId: parsedId,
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
    <div className="flex flex-col h-full bg-background text-foreground">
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
          <div className="space-y-1.5">
            <Label className="text-xs">Title *</Label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={`e.g., ${type === 'interview' ? 'Technical Interview - John' : type === 'meeting' ? 'Weekly Standup' : type === 'todo' ? 'Review applications' : type === 'deadline' ? 'Offer deadline' : type === 'onboarding' ? 'New hire orientation' : 'Consultation call'}`}
            />
          </div>

          {/* Date */}
          <div className={cn('grid gap-3', multiDay ? 'grid-cols-2' : 'grid-cols-1')}>
            <div className="space-y-1.5">
              <Label className="text-xs">{multiDay ? 'Start Date *' : 'Date *'}</Label>
              <DatePicker value={date} onValueChange={setDate} placeholder="Pick date" minDate={new Date()} />
            </div>
            {multiDay && (
              <div className="space-y-1.5">
                <Label className="text-xs">End Date *</Label>
                <DatePicker value={endDate} onValueChange={setEndDate} placeholder="End date" minDate={date || new Date()} />
              </div>
            )}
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

          {/* Candidate + Job Dropdowns — shown for all types that support them */}
          {(type === 'interview' || type === 'appointment' || type === 'onboarding' ||
            type === 'deadline' || type === 'meeting' || type === 'todo') && (
              <>
                <Separator />
                <div className="grid grid-cols-2 gap-3">
                  {/* Candidate dropdown — all types */}
                  <div className="space-y-1.5">
                    <Label className="text-xs">Candidate</Label>
                    <Select value={candidate} onValueChange={setCandidate}>
                      <SelectTrigger><SelectValue placeholder="Select candidate" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="0">None</SelectItem>
                        {lookups?.candidates?.map((c: any) => (
                          <SelectItem key={c.id || c.candidateId} value={(c.id || c.candidateId).toString()}>{c.name || c.candidateName}</SelectItem>
                        ))}
                        {(!lookups?.candidates || lookups.candidates.length === 0) && <SelectItem value="none" disabled>No candidates found</SelectItem>}
                      </SelectContent>
                    </Select>
                  </div>
                  {/* Job Position dropdown — all types */}
                  <div className="space-y-1.5">
                    <Label className="text-xs">Job Position</Label>
                    <Select value={job} onValueChange={setJob}>
                      <SelectTrigger><SelectValue placeholder="Select job" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="0">None</SelectItem>
                        {(lookups?.jobPositions || lookups?.jobs)?.map((j: any) => (
                          <SelectItem key={j.id || j.jobId} value={(j.id || j.jobId).toString()}>{j.name || j.jobTitle || j.title}</SelectItem>
                        ))}
                        {(!(lookups?.jobPositions || lookups?.jobs) || (lookups?.jobPositions || lookups?.jobs).length === 0) && <SelectItem value="none" disabled>No jobs found</SelectItem>}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                {/* Location — only for interview and appointment */}
                {(type === 'interview' || type === 'appointment') && (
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
                )}
              </>
            )}

          {type === 'todo' && (
            <>
              <Separator />
              <div className="space-y-1.5"><Label className="text-xs">Priority</Label>
                <Select value={priority} onValueChange={setPriority}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="low">Low</SelectItem><SelectItem value="medium">Medium</SelectItem><SelectItem value="high">High</SelectItem></SelectContent></Select>
              </div>
            </>
          )}

          {type === 'onboarding' && (
            <>
              <Separator />
              <div className="space-y-1.5"><Label className="text-xs">New Hire (Employee)</Label>
                <Select value={assignee} onValueChange={setAssignee}>
                  <SelectTrigger><SelectValue placeholder="Select employee" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0">None</SelectItem>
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
        <Button className="flex-1 text-white" onClick={handleSave} style={{ backgroundColor: typeInfo.color }}>Create {typeInfo.label}</Button>
      </div>
    </div>
  )
}
