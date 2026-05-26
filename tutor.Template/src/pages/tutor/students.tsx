import { useMemo, useRef, useState, useEffect } from 'react'
import {
  Search, Mail, MessageSquare, MoreVertical, Users, Award, TrendingUp,
  CheckCircle2, Clock, AlertCircle, Send, Download, Eye, X, Bell,
  PlayCircle, ListChecks, ArrowUpDown, ArrowUp, ArrowDown,
  Trash2, BookOpen, Filter as FilterIcon,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '@/components/ui/dropdown-menu'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { TutorPortalLayout } from '@/components/layout/tutor-portal-layout'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

type StudentStatus = 'active' | 'completed' | 'stalled'

interface ActivityEvent {
  id: string
  type: 'lesson' | 'quiz' | 'comment' | 'enrolled'
  label: string
  detail?: string
  at: string
}

interface Student {
  id: string
  name: string
  email: string
  course: string
  joined: string
  daysSinceJoin: number
  progress: number
  lessonsCompleted: number
  totalLessons: number
  quizAvg: number
  lastActive: string
  daysSinceActive: number
  status: StudentStatus
  certificate: boolean
  activity: ActivityEvent[]
}

const COURSES = ['React.js Pro', 'TypeScript Deep Dive', 'System Design']



const STATUS_META: Record<StudentStatus, { label: string; cls: string; icon: React.ComponentType<{ className?: string }> }> = {
  active: { label: 'Active', cls: 'bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/30', icon: Clock },
  completed: { label: 'Completed', cls: 'bg-green-500/15 text-green-700 dark:text-green-400 border-green-500/30', icon: CheckCircle2 },
  stalled: { label: 'Stalled', cls: 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30', icon: AlertCircle },
}

type SortKey = 'name' | 'joined' | 'progress' | 'quiz' | 'lastActive'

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

export default function TutorStudentsPage() {
  const [students, setStudents] = useState<Student[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [courseFilter, setCourseFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState<'all' | StudentStatus>('all')
  const [sortKey, setSortKey] = useState<SortKey>('lastActive')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc')
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [detailStudent, setDetailStudent] = useState<Student | null>(null)
  const [composeRecipients, setComposeRecipients] = useState<Student[] | null>(null)
  const [removeStudent, setRemoveStudent] = useState<Student | null>(null)

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const tutorId = getDynamicTutorId()
        const response = await fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/GetAll?tutorId=${tutorId}`)
        const result = await response.json()
        if (result.success && result.data) {
          const mapped: Student[] = result.data.map((c: any) => {
            const joinedDate = new Date(c.createdDate || Date.now())
            const daysSinceJoin = Math.floor((Date.now() - joinedDate.getTime()) / (1000 * 60 * 60 * 24))
            
            return {
              id: c.candidateId.toString(),
              name: `${c.firstName} ${c.lastName}`,
              email: c.email,
              course: c.course || 'General Course', 
              joined: joinedDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
              daysSinceJoin: daysSinceJoin,
              progress: c.progress || 0,
              lessonsCompleted: c.progress === 100 ? 45 : 15,
              totalLessons: 45,
              quizAvg: 85,
              lastActive: '2h ago',
              daysSinceActive: 0,
              status: c.status || 'active',
              certificate: c.status === 'completed',
              activity: []
            }
          })
          setStudents(mapped)
        }
      } catch (error) {
        console.error('Error fetching students:', error)
        toast.error('Failed to load students')
      } finally {
        setLoading(false)
      }
    }

    fetchStudents()
  }, [])

  const filtered = useMemo(() => {
    let list = students.filter(s => {
      if (search) {
        const q = search.toLowerCase()
        if (!s.name.toLowerCase().includes(q) && !s.email.toLowerCase().includes(q)) return false
      }
      if (courseFilter !== 'all' && s.course !== courseFilter) return false
      if (statusFilter !== 'all' && s.status !== statusFilter) return false
      return true
    })
    list = [...list].sort((a, b) => {
      const dir = sortDir === 'asc' ? 1 : -1
      switch (sortKey) {
        case 'name': return a.name.localeCompare(b.name) * dir
        case 'joined': return (a.daysSinceJoin - b.daysSinceJoin) * dir
        case 'progress': return (a.progress - b.progress) * dir
        case 'quiz': return (a.quizAvg - b.quizAvg) * dir
        case 'lastActive': return (a.daysSinceActive - b.daysSinceActive) * dir
      }
    })
    return list
  }, [students, search, courseFilter, statusFilter, sortKey, sortDir])

  const stats = useMemo(() => ({
    total: students.length,
    active: students.filter(s => s.status === 'active').length,
    completed: students.filter(s => s.status === 'completed').length,
    stalled: students.filter(s => s.status === 'stalled').length,
    certs: students.filter(s => s.certificate).length,
  }), [students])

  const allSelected = filtered.length > 0 && filtered.every(s => selected.has(s.id))
  const someSelected = filtered.some(s => selected.has(s.id)) && !allSelected

  const toggleAll = () => {
    if (allSelected || someSelected) setSelected(new Set())
    else setSelected(new Set(filtered.map(s => s.id)))
  }
  const toggleOne = (id: string) => {
    setSelected(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const setSort = (key: SortKey) => {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortKey(key); setSortDir(key === 'name' ? 'asc' : 'desc') }
  }

  const handleSendMessage = (student: Student) => setComposeRecipients([student])
  const handleEmailAll = () => {
    if (filtered.length === 0) { toast.error('No students match the current filter'); return }
    setComposeRecipients(filtered)
  }
  const handleEmailSelected = () => {
    const list = students.filter(s => selected.has(s.id))
    if (list.length === 0) return
    setComposeRecipients(list)
  }
  const handleNudgeStalled = () => {
    const stalled = students.filter(s => s.status === 'stalled')
    if (stalled.length === 0) { toast('No stalled students right now'); return }
    setComposeRecipients(stalled)
  }
  const handleIssueCertificate = async (id: string) => {
    const s = students.find(x => x.id === id)
    if (!s) return

    const payload = {
      candidateID: parseInt(s.id),
      certificateName: s.course,
      issuer: "Tracket Academy",
      tutorName: "Aman S.",
      category: "Programming",
      score: s.quizAvg,
      color: "#3b82f6"
    }

    try {
      const response = await fetch(`${import.meta.env.VITE_TUTOR_API_URL}/api/Certificates/Issue`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
      const result = await response.json()
      if (result.success) {
        setStudents(prev => prev.map(st => st.id === id ? { ...st, certificate: true } : st))
        toast.success(`Certificate issued to ${s.name}`)
      } else {
        toast.error(result.message || "Failed to issue certificate")
      }
    } catch (error) {
      toast.error("Failed to issue certificate")
    }
  }
  const handleSendReminder = (id: string) => {
    const s = students.find(x => x.id === id)
    if (!s) return
    toast.success(`Nudge sent to ${s.name}`)
  }
  const handleMarkCompleted = async (id: string) => {
    try {
      const tutorId = getDynamicTutorId()
      const response = await fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/MarkCourseCompleted?candidateId=${id}&tutorId=${tutorId}`, {
        method: 'PUT'
      })
      const result = await response.json()
      
      if (result.success) {
        setStudents(prev => prev.map(s => s.id === id ? { ...s, status: 'completed', progress: 100, lessonsCompleted: s.totalLessons } : s))
        toast.success('Marked as completed and saved to database')
      } else {
        toast.error(result.message || "Failed to mark as completed")
      }
    } catch (error) {
      toast.error("Failed to mark as completed")
    }
  }
  const handleRemove = async () => {
    if (!removeStudent) return
    try {
      const tutorId = getDynamicTutorId()
      const response = await fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/RemoveFromCourse?candidateId=${removeStudent.id}&tutorId=${tutorId}`, {
        method: 'DELETE'
      })
      const result = await response.json()
      if (result.success) {
        setStudents(prev => prev.filter(s => s.id !== removeStudent.id))
        setSelected(prev => { const n = new Set(prev); n.delete(removeStudent.id); return n })
        toast.success(`${removeStudent.name} removed from ${removeStudent.course}`)
      } else {
        toast.error(result.message || "Failed to remove student")
      }
    } catch (error) {
      toast.error("Failed to remove student")
    } finally {
      setRemoveStudent(null)
    }
  }

  const handleExportCsv = () => {
    if (filtered.length === 0) { toast.error('Nothing to export'); return }
    const headers = ['Name', 'Email', 'Course', 'Joined', 'Progress %', 'Lessons completed', 'Quiz avg %', 'Status', 'Certificate', 'Last active']
    const rows = filtered.map(s => [
      s.name, s.email, s.course, s.joined, s.progress,
      `${s.lessonsCompleted}/${s.totalLessons}`, s.quizAvg, s.status,
      s.certificate ? 'Yes' : 'No', s.lastActive,
    ].map(v => `"${String(v).replace(/"/g, '""')}"`).join(','))
    const csv = [headers.join(','), ...rows].join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `students-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
    toast.success(`Exported ${filtered.length} student${filtered.length === 1 ? '' : 's'}`)
  }

  return (
    <TutorPortalLayout
      title="Students"
      subtitle="Track who's learning, who's stuck, and who's ready to be hired"
      actions={
        <div className="flex gap-2">
          {stats.stalled > 0 && (
            <Button size="sm" variant="outline" onClick={handleNudgeStalled}>
              <Bell className="mr-1.5 h-3.5 w-3.5" />Nudge {stats.stalled} stalled
            </Button>
          )}
          <Button size="sm" variant="outline" onClick={handleExportCsv}>
            <Download className="mr-1.5 h-3.5 w-3.5" />Export CSV
          </Button>
        </div>
      }
    >
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5 mb-6">
        <Stat
          icon={Users} label="Total students" value={stats.total}
          active={statusFilter === 'all'}
          onClick={() => setStatusFilter('all')}
        />
        <Stat
          icon={Clock} label="Active" value={stats.active}
          active={statusFilter === 'active'} accent="blue"
          onClick={() => setStatusFilter(statusFilter === 'active' ? 'all' : 'active')}
        />
        <Stat
          icon={AlertCircle} label="Stalled" value={stats.stalled}
          active={statusFilter === 'stalled'} accent="amber"
          onClick={() => setStatusFilter(statusFilter === 'stalled' ? 'all' : 'stalled')}
        />
        <Stat
          icon={CheckCircle2} label="Completed" value={stats.completed}
          active={statusFilter === 'completed'} accent="green"
          onClick={() => setStatusFilter(statusFilter === 'completed' ? 'all' : 'completed')}
        />
        <Stat icon={Award} label="Certificates" value={stats.certs} accent="amber" />
      </div>

      <Card className="mb-4">
        <CardContent className="p-3 flex flex-col md:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="h-3.5 w-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or email…" className="h-9 pl-8 text-xs" />
            {search && (
              <button onClick={() => setSearch('')} className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground" aria-label="Clear search">
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          <Select value={courseFilter} onValueChange={setCourseFilter}>
            <SelectTrigger className="w-[180px] h-9 text-xs"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all" className="text-xs">All courses</SelectItem>
              {COURSES.map(c => <SelectItem key={c} value={c} className="text-xs">{c}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={`${sortKey}-${sortDir}`} onValueChange={(v) => { const [k, d] = v.split('-') as [SortKey, 'asc' | 'desc']; setSortKey(k); setSortDir(d) }}>
            <SelectTrigger className="w-[180px] h-9 text-xs"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="lastActive-asc" className="text-xs">Recently active</SelectItem>
              <SelectItem value="lastActive-desc" className="text-xs">Least active</SelectItem>
              <SelectItem value="progress-desc" className="text-xs">Highest progress</SelectItem>
              <SelectItem value="progress-asc" className="text-xs">Lowest progress</SelectItem>
              <SelectItem value="joined-desc" className="text-xs">Newest joined</SelectItem>
              <SelectItem value="joined-asc" className="text-xs">Oldest joined</SelectItem>
              <SelectItem value="name-asc" className="text-xs">Name A→Z</SelectItem>
              <SelectItem value="quiz-desc" className="text-xs">Best quiz scores</SelectItem>
            </SelectContent>
          </Select>
          <Button size="sm" variant="outline" onClick={handleEmailAll}>
            <Mail className="mr-1.5 h-3.5 w-3.5" />Email filtered
          </Button>
        </CardContent>
      </Card>

      {/* Bulk action bar */}
      {selected.size > 0 && (
        <div className="mb-3 flex items-center gap-2 p-3 rounded-md border bg-primary/5 border-primary/30">
          <span className="text-xs font-medium">{selected.size} selected</span>
          <Separator orientation="vertical" className="h-5" />
          <Button size="sm" variant="outline" className="h-7 text-[10px]" onClick={handleEmailSelected}>
            <Mail className="h-3 w-3 mr-1" />Email
          </Button>
          <Button size="sm" variant="outline" className="h-7 text-[10px]" onClick={() => {
            const list = students.filter(s => selected.has(s.id))
            list.forEach(s => handleSendReminder(s.id))
            toast.success(`Reminders sent to ${list.length} student${list.length === 1 ? '' : 's'}`)
          }}>
            <Bell className="h-3 w-3 mr-1" />Send reminder
          </Button>
          <Button size="sm" variant="ghost" className="h-7 text-[10px] ml-auto" onClick={() => setSelected(new Set())}>
            Clear
          </Button>
        </div>
      )}

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-12 text-center text-sm text-muted-foreground">
              <Clock className="h-8 w-8 animate-spin mx-auto mb-3 opacity-20" />
              Loading students…
            </div>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center">
              <FilterIcon className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-sm font-medium">No students match these filters</p>
              <p className="text-xs text-muted-foreground mt-1">Try clearing search or changing the course/status filter.</p>
              <Button size="sm" variant="outline" className="mt-3" onClick={() => { setSearch(''); setCourseFilter('all'); setStatusFilter('all') }}>
                Clear filters
              </Button>
            </div>
          ) : (
            <table className="w-full">
              <thead className="bg-muted/40 border-b">
                <tr className="text-left text-[10px] uppercase text-muted-foreground">
                  <th className="px-3 py-2.5 w-8">
                    <input
                      type="checkbox"
                      checked={allSelected}
                      ref={(el) => { if (el) el.indeterminate = someSelected }}
                      onChange={toggleAll}
                      className="rounded"
                      aria-label="Select all"
                    />
                  </th>
                  <Th label="Student" sortKey="name" active={sortKey} dir={sortDir} onClick={setSort} />
                  <th className="px-4 py-2.5">Course</th>
                  <Th label="Joined" sortKey="joined" active={sortKey} dir={sortDir} onClick={setSort} />
                  <Th label="Progress" sortKey="progress" active={sortKey} dir={sortDir} onClick={setSort} />
                  <Th label="Quiz avg" sortKey="quiz" active={sortKey} dir={sortDir} onClick={setSort} />
                  <th className="px-4 py-2.5">Status</th>
                  <th className="px-4 py-2.5 w-20"></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((s) => {
                  const StatusIcon = STATUS_META[s.status].icon
                  const isSelected = selected.has(s.id)
                  return (
                    <tr
                      key={s.id}
                      className={cn('border-b last:border-0 text-xs cursor-pointer transition-colors', isSelected ? 'bg-primary/5' : 'hover:bg-muted/30')}
                      onClick={() => setDetailStudent(s)}
                    >
                      <td className="px-3 py-3" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleOne(s.id)}
                          className="rounded"
                          aria-label={`Select ${s.name}`}
                        />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Avatar className="h-7 w-7">
                            <AvatarFallback className="text-[10px]">{s.name.split(' ').map(x => x[0]).join('')}</AvatarFallback>
                          </Avatar>
                          <div className="min-w-0">
                            <p className="font-medium truncate">{s.name}</p>
                            <p className="text-[10px] text-muted-foreground truncate">{s.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">{s.course}</td>
                      <td className="px-4 py-3 text-muted-foreground">{s.joined.replace(', 2026', '')}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Progress value={s.progress} className="h-1 w-24" />
                          <span className="text-[10px] tabular-nums">{s.progress}%</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 tabular-nums">{s.quizAvg}%</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <Badge variant="outline" className={cn('text-[10px] gap-1', STATUS_META[s.status].cls)}>
                            <StatusIcon className="h-3 w-3" />{STATUS_META[s.status].label}
                          </Badge>
                          {s.certificate && (
                            <span title="Certificate issued"><Award className="h-3 w-3 text-amber-500" /></span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                        <Button
                          size="icon-sm" variant="ghost"
                          onClick={() => handleSendMessage(s)}
                          aria-label={`Message ${s.name}`}
                          title="Send message"
                        >
                          <MessageSquare className="h-3.5 w-3.5" />
                        </Button>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button size="icon-sm" variant="ghost" aria-label="More actions">
                              <MoreVertical className="h-3.5 w-3.5" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem className="text-xs" onClick={() => setDetailStudent(s)}>
                              <Eye className="h-3.5 w-3.5 mr-2" />View progress
                            </DropdownMenuItem>
                            <DropdownMenuItem className="text-xs" onClick={() => handleSendMessage(s)}>
                              <MessageSquare className="h-3.5 w-3.5 mr-2" />Send message
                            </DropdownMenuItem>
                            <DropdownMenuItem className="text-xs" onClick={() => setComposeRecipients([s])}>
                              <Mail className="h-3.5 w-3.5 mr-2" />Email
                            </DropdownMenuItem>
                            <DropdownMenuItem className="text-xs" onClick={() => handleSendReminder(s.id)}>
                              <Bell className="h-3.5 w-3.5 mr-2" />Send reminder
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            {s.status !== 'completed' && (
                              <DropdownMenuItem className="text-xs" onClick={() => handleMarkCompleted(s.id)}>
                                <CheckCircle2 className="h-3.5 w-3.5 mr-2" />Mark as completed
                              </DropdownMenuItem>
                            )}
                            {s.status === 'completed' && !s.certificate && (
                              <DropdownMenuItem className="text-xs" onClick={() => handleIssueCertificate(s.id)}>
                                <Award className="h-3.5 w-3.5 mr-2" />Issue certificate
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuSeparator />
                            <DropdownMenuItem className="text-xs text-destructive" onClick={() => setRemoveStudent(s)}>
                              <Trash2 className="h-3.5 w-3.5 mr-2" />Remove from course
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>

      <StudentDetailSheet
        student={detailStudent}
        onClose={() => setDetailStudent(null)}
        onMessage={(s) => { setDetailStudent(null); handleSendMessage(s) }}
        onIssueCert={(id) => { handleIssueCertificate(id); setDetailStudent(prev => prev && prev.id === id ? { ...prev, certificate: true } : prev) }}
        onMarkCompleted={(id) => { handleMarkCompleted(id); setDetailStudent(prev => prev && prev.id === id ? { ...prev, status: 'completed', progress: 100, lessonsCompleted: prev.totalLessons } : prev) }}
        onRemove={(s) => { setDetailStudent(null); setRemoveStudent(s) }}
      />

      <ComposeDialog
        recipients={composeRecipients}
        onClose={() => setComposeRecipients(null)}
        onSend={(count) => {
          toast.success(`Email sent to ${count} student${count === 1 ? '' : 's'}`)
          setComposeRecipients(null)
        }}
      />

      <RemoveDialog
        student={removeStudent}
        onClose={() => setRemoveStudent(null)}
        onConfirm={handleRemove}
      />
    </TutorPortalLayout>
  )
}

function Th({ label, sortKey, active, dir, onClick }: { label: string; sortKey: SortKey; active: SortKey; dir: 'asc' | 'desc'; onClick: (k: SortKey) => void }) {
  const isActive = active === sortKey
  return (
    <th className="px-4 py-2.5">
      <button
        type="button"
        onClick={() => onClick(sortKey)}
        className={cn('flex items-center gap-1 text-[10px] uppercase tracking-wider hover:text-foreground transition-colors', isActive ? 'text-foreground' : 'text-muted-foreground')}
      >
        {label}
        {isActive ? (dir === 'asc' ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />) : <ArrowUpDown className="h-3 w-3 opacity-50" />}
      </button>
    </th>
  )
}

function Stat({ icon: Icon, label, value, active, onClick, accent }: {
  icon: React.ComponentType<{ className?: string }>; label: string; value: number; active?: boolean; onClick?: () => void; accent?: 'blue' | 'green' | 'amber'
}) {
  const accentCls = accent === 'green' ? 'bg-green-500/10 text-green-700 dark:text-green-400' :
    accent === 'amber' ? 'bg-amber-500/10 text-amber-700 dark:text-amber-400' :
    accent === 'blue' ? 'bg-blue-500/10 text-blue-700 dark:text-blue-400' :
    'bg-primary/10 text-primary'
  return (
    <Card
      className={cn('transition-colors', onClick && 'cursor-pointer hover:border-primary/40', active && 'border-primary bg-primary/5')}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick() } } : undefined}
    >
      <CardContent className="p-4 flex items-center gap-3">
        <div className={cn('h-9 w-9 rounded-md flex items-center justify-center', accentCls)}>
          <Icon className="h-4 w-4" />
        </div>
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className="text-lg font-bold leading-tight">{value}</p>
        </div>
      </CardContent>
    </Card>
  )
}

function StudentDetailSheet({ student, onClose, onMessage, onIssueCert, onMarkCompleted, onRemove }: {
  student: Student | null
  onClose: () => void
  onMessage: (s: Student) => void
  onIssueCert: (id: string) => void
  onMarkCompleted: (id: string) => void
  onRemove: (s: Student) => void
}) {
  const [activities, setActivities] = useState<ActivityEvent[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!student) { setActivities([]); return }
    
    setLoading(true)
    fetch(`${import.meta.env.VITE_TUTOR_API_URL}/api/Student/GetActivity/${student.id}`)
      .then(r => r.json())
      .then(res => {
        if (res.success) setActivities(res.data)
        else setActivities([])
      })
      .catch(() => setActivities([]))
      .finally(() => setLoading(false))
  }, [student])

  if (!student) return null
  const StatusIcon = STATUS_META[student.status].icon

  return (
    <Sheet open={!!student} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="w-[480px] sm:max-w-[480px] p-0 flex flex-col">
        <SheetHeader className="px-5 py-4 border-b shrink-0">
          <div className="flex items-start gap-3">
            <Avatar className="h-12 w-12">
              <AvatarFallback>{student.name.split(' ').map(x => x[0]).join('')}</AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <SheetTitle className="text-base">{student.name}</SheetTitle>
              <SheetDescription className="text-xs">{student.email}</SheetDescription>
              <div className="flex items-center gap-2 mt-1.5">
                <Badge variant="outline" className={cn('text-[10px] gap-1', STATUS_META[student.status].cls)}>
                  <StatusIcon className="h-3 w-3" />{STATUS_META[student.status].label}
                </Badge>
                {student.certificate && (
                  <Badge variant="outline" className="text-[10px] gap-1 bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30">
                    <Award className="h-3 w-3" />Certified
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
          <div className="rounded-md border p-4 space-y-3">
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-medium">{student.course}</span>
                <span className="text-xs tabular-nums">{student.progress}%</span>
              </div>
              <Progress value={student.progress} className="h-1.5" />
            </div>
            <div className="grid grid-cols-3 gap-3 text-center">
              <MetricCell icon={<ListChecks className="h-3.5 w-3.5" />} label="Lessons" value={`${student.lessonsCompleted}/${student.totalLessons}`} />
              <MetricCell icon={<TrendingUp className="h-3.5 w-3.5" />} label="Quiz avg" value={`${student.quizAvg}%`} />
              <MetricCell icon={<Clock className="h-3.5 w-3.5" />} label="Last active" value={student.lastActive} />
            </div>
          </div>

          {student.status === 'stalled' && (
            <div className="rounded-md border border-amber-500/30 bg-amber-500/5 p-3 text-xs text-amber-700 dark:text-amber-400 flex items-start gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <div>
                <p className="font-medium">Stalled for {student.daysSinceActive} days</p>
                <p className="text-[11px] opacity-90 mt-0.5">A nudge or a personalized message often gets them back on track.</p>
              </div>
            </div>
          )}

          <Tabs defaultValue="activity">
            <TabsList className="grid grid-cols-3 w-full">
              <TabsTrigger value="activity" className="text-xs">Activity</TabsTrigger>
              <TabsTrigger value="info" className="text-xs">Info</TabsTrigger>
              <TabsTrigger value="notes" className="text-xs">Notes</TabsTrigger>
            </TabsList>
            <TabsContent value="activity" className="mt-3 space-y-2">
              {loading ? (
                <p className="text-xs text-muted-foreground text-center py-4">Loading activity…</p>
              ) : activities.length === 0 ? (
                <p className="text-xs text-muted-foreground text-center py-4">No activity yet</p>
              ) : (
                activities.map(a => (
                  <div key={a.id} className="flex items-start gap-3 p-2.5 rounded-md border bg-muted/30">
                    <ActivityIcon type={a.type} />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium">{a.label}</p>
                      {a.detail && <p className="text-[10px] text-muted-foreground">{a.detail}</p>}
                    </div>
                    <span className="text-[10px] text-muted-foreground shrink-0">{a.at}</span>
                  </div>
                ))
              )}
            </TabsContent>
            <TabsContent value="info" className="mt-3 space-y-2 text-xs">
              <InfoRow label="Email" value={student.email} />
              <InfoRow label="Course" value={student.course} />
              <InfoRow label="Joined" value={student.joined} />
              <InfoRow label="Days enrolled" value={`${student.daysSinceJoin}`} />
              <InfoRow label="Last active" value={student.lastActive} />
            </TabsContent>
            <TabsContent value="notes" className="mt-3">
              <PrivateNotes studentId={student.id} />
            </TabsContent>
          </Tabs>
        </div>

        <div className="border-t px-5 py-3 flex gap-2 shrink-0 flex-wrap">
          <Button size="sm" className="flex-1 min-w-[120px]" onClick={() => onMessage(student)}>
            <MessageSquare className="h-3.5 w-3.5 mr-1.5" />Message
          </Button>
          {student.status === 'completed' && !student.certificate && (
            <Button size="sm" variant="outline" className="flex-1 min-w-[120px]" onClick={() => onIssueCert(student.id)}>
              <Award className="h-3.5 w-3.5 mr-1.5" />Issue cert
            </Button>
          )}
          {student.status !== 'completed' && (
            <Button size="sm" variant="outline" className="flex-1 min-w-[120px]" onClick={() => onMarkCompleted(student.id)}>
              <CheckCircle2 className="h-3.5 w-3.5 mr-1.5" />Mark done
            </Button>
          )}
          <Button size="sm" variant="outline" className="text-destructive hover:text-destructive" onClick={() => onRemove(student)}>
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}

function ActivityIcon({ type }: { type: ActivityEvent['type'] }) {
  const map = {
    lesson: <PlayCircle className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />,
    quiz: <ListChecks className="h-3.5 w-3.5 text-purple-600 dark:text-purple-400" />,
    comment: <MessageSquare className="h-3.5 w-3.5 text-green-600 dark:text-green-400" />,
    enrolled: <BookOpen className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />,
  }
  return <div className="h-7 w-7 rounded-md bg-muted flex items-center justify-center shrink-0">{map[type]}</div>
}

function MetricCell({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div>
      <p className="text-[10px] text-muted-foreground flex items-center justify-center gap-1">{icon}{label}</p>
      <p className="text-sm font-semibold mt-0.5 tabular-nums">{value}</p>
    </div>
  )
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  )
}

function PrivateNotes({ studentId }: { studentId: string }) {
  const storageKey = `tutor-student-notes-${studentId}`
  const [notes, setNotes] = useState<string>(() => {
    try { return localStorage.getItem(storageKey) || '' } catch { return '' }
  })
  const [saved, setSaved] = useState(true)

  const save = () => {
    try { localStorage.setItem(storageKey, notes); setSaved(true); toast.success('Notes saved') }
    catch { toast.error('Could not save notes') }
  }

  return (
    <div className="space-y-2">
      <Textarea
        value={notes}
        onChange={(e) => { setNotes(e.target.value); setSaved(false) }}
        placeholder="Private notes only you can see — strengths, concerns, follow-ups…"
        className="text-xs min-h-[140px]"
        maxLength={2000}
      />
      <div className="flex items-center justify-between">
        <span className="text-[10px] text-muted-foreground">{notes.length}/2000 · Only you can see this</span>
        <Button size="sm" variant="outline" className="h-7 text-[10px]" disabled={saved} onClick={save}>Save notes</Button>
      </div>
    </div>
  )
}

function ComposeDialog({ recipients, onClose, onSend }: {
  recipients: Student[] | null
  onClose: () => void
  onSend: (count: number) => void
}) {
  const [subject, setSubject] = useState('')
  const [body, setBody] = useState('')

  const lastKeyRef = useRef<string>('')
  const key = recipients ? recipients.map(r => r.id).join(',') : 'closed'
  if (lastKeyRef.current !== key) {
    lastKeyRef.current = key
    if (recipients) { setSubject(''); setBody('') }
  }

  if (!recipients) return null

  const handleSend = () => {
    if (!subject.trim()) { toast.error('Subject is required'); return }
    if (body.trim().length < 10) { toast.error('Message must be at least 10 characters'); return }
    onSend(recipients.length)
  }

  return (
    <Dialog open={!!recipients} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-[560px]">
        <DialogHeader>
          <DialogTitle className="text-base">
            {recipients.length === 1 ? `Message ${recipients[0].name}` : `Email ${recipients.length} students`}
          </DialogTitle>
          <DialogDescription className="text-xs">
            Messages appear in the student's Tracket inbox and (if enabled) their email.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 py-2">
          {recipients.length > 1 && (
            <div className="space-y-1.5">
              <Label className="text-xs">Recipients ({recipients.length})</Label>
              <div className="rounded-md border p-2 max-h-24 overflow-y-auto flex flex-wrap gap-1">
                {recipients.map(r => (
                  <Badge key={r.id} variant="secondary" className="text-[10px]">{r.name}</Badge>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <Label className="text-xs">Subject *</Label>
            <Input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="What's this about?" className="h-9 text-xs" maxLength={120} />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label className="text-xs">Message *</Label>
              <span className="text-[10px] text-muted-foreground">{body.length}/4000</span>
            </div>
            <Textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder={recipients.length === 1 ? `Hi ${recipients[0].name.split(' ')[0]}, …` : 'Hi everyone, …'}
              className="text-xs min-h-[160px]"
              maxLength={4000}
            />
          </div>

          {recipients.length > 1 && (
            <p className="text-[10px] text-muted-foreground bg-muted px-2 py-1.5 rounded">
              💡 Use <code className="font-mono">{'{firstName}'}</code> in the body to personalize each email.
            </p>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" size="sm" onClick={onClose}>Cancel</Button>
          <Button size="sm" onClick={handleSend}>
            <Send className="h-3.5 w-3.5 mr-1.5" />Send to {recipients.length}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function RemoveDialog({ student, onClose, onConfirm }: { student: Student | null; onClose: () => void; onConfirm: () => void }) {
  if (!student) return null
  return (
    <Dialog open={!!student} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-[440px]">
        <DialogHeader>
          <DialogTitle className="text-base text-destructive">Remove {student.name} from {student.course}?</DialogTitle>
          <DialogDescription className="text-xs">
            They'll lose access to lessons and quizzes immediately. If they paid for the course, the refund policy applies. This cannot be undone — you'll have to manually re-enroll them.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" size="sm" onClick={onClose}>Cancel</Button>
          <Button size="sm" variant="destructive" onClick={onConfirm}>
            <Trash2 className="h-3.5 w-3.5 mr-1.5" />Remove student
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

