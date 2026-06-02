import { useMemo, useState, useEffect } from 'react'
import {
  Plus, Search, Calendar, Pencil, Trash2, MoreVertical,
  Clock, Filter, Video,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { TutorPortalLayout } from '@/components/layout/tutor-portal-layout'
import { toast } from 'sonner'

export interface MentoringSession {
  sessionID: number
  tutorID: number
  topic: string
  expertise: string
  rate: number
  when: string
  duration: string
  type: string
  isActive: boolean
}

export default function TutorMentoringPage() {
  const [sessions, setSessions] = useState<MentoringSession[]>([])
  const [tab, setTab] = useState('all')
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState<MentoringSession | null>(null)
  const [creating, setCreating] = useState(false)

  useEffect(() => {
    fetchSessions()
  }, [])

  const fetchSessions = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/Mentoring/GetAll`)
      const data = await response.json()
      if (data.success) {
        setSessions(data.data)
      }
    } catch (error) {
      console.error('Error fetching sessions:', error)
      toast.error('Failed to fetch sessions')
    }
  }

  const filtered = useMemo(() => sessions.filter(s => {
    if (tab !== 'all' && s.type !== tab) return false
    if (search && !s.topic.toLowerCase().includes(search.toLowerCase())) return false
    return true
  }), [sessions, tab, search])

  const handleDelete = async (id: number) => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/Mentoring/Delete/${id}`, {
        method: 'DELETE'
      })
      const data = await response.json()
      if (data.success) {
        setSessions(prev => prev.filter(s => s.sessionID !== id))
        toast.success('Session deleted')
      } else {
        toast.error(data.message || 'Failed to delete session')
      }
    } catch (error) {
      console.error('Error deleting session:', error)
      toast.error('Error deleting session')
    }
  }

  return (
    <TutorPortalLayout
      title="Mentoring & Live Classes"
      subtitle="Manage your 1:1 sessions and workshops"
      actions={
        <Button size="sm" onClick={() => setCreating(true)}>
          <Plus className="mr-1.5 h-3.5 w-3.5" />New Session
        </Button>
      }
    >
      <Tabs value={tab} onValueChange={setTab} className="mb-4">
        <TabsList>
          <TabsTrigger value="all" className="text-xs">All ({sessions.length})</TabsTrigger>
          <TabsTrigger value="1:1" className="text-xs">1:1 Sessions ({sessions.filter(s => s.type === '1:1').length})</TabsTrigger>
          <TabsTrigger value="Workshop" className="text-xs">Workshops ({sessions.filter(s => s.type === 'Workshop').length})</TabsTrigger>
        </TabsList>
      </Tabs>

      <Card className="mb-4">
        <CardContent className="p-3">
          <div className="relative">
            <Search className="h-3.5 w-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search sessions…" className="h-9 pl-8 text-xs" />
          </div>
        </CardContent>
      </Card>

      <div className="space-y-3">
        {filtered.map(s => (
          <Card key={s.sessionID} className="hover:border-primary/40 transition-colors">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="h-12 w-12 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
                <Video className="h-5 w-5 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-sm font-semibold">{s.topic}</p>
                  <Badge variant="outline" className="text-[10px]">{s.type}</Badge>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">{s.expertise}</p>
                <div className="flex items-center gap-4 mt-1.5 text-[10px] text-muted-foreground">
                  <span className="flex items-center gap-1"><Calendar className="h-3 w-3" />{s.when}</span>
                  <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{s.duration}</span>
                  <span className="text-foreground font-semibold">₹{s.rate}</span>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Button variant="outline" size="sm" className="h-7 text-xs" onClick={() => setEditing(s)}>
                  <Pencil className="h-3 w-3 mr-1" />Edit
                </Button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button size="icon-sm" variant="ghost"><MoreVertical className="h-4 w-4" /></Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem className="text-xs text-destructive" onClick={() => handleDelete(s.sessionID)}>
                      <Trash2 className="h-3.5 w-3.5 mr-2" />Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </CardContent>
          </Card>
        ))}
        {filtered.length === 0 && (
          <div className="text-center py-12">
            <Filter className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">No sessions match this filter</p>
            <Button size="sm" variant="outline" className="mt-3" onClick={() => setCreating(true)}>
              <Plus className="h-3.5 w-3.5 mr-1" />Create your first session
            </Button>
          </div>
        )}
      </div>

      <SessionSheet
        open={!!editing || creating}
        initial={editing || undefined}
        onClose={() => { setEditing(null); setCreating(false) }}
        onSave={() => { setEditing(null); setCreating(false); fetchSessions() }}
      />
    </TutorPortalLayout>
  )
}

interface SessionSheetProps {
  open: boolean
  initial?: MentoringSession
  onClose: () => void
  onSave: () => void
}

function SessionSheet({ open, initial, onClose, onSave }: SessionSheetProps) {
  const [form, setForm] = useState<Partial<MentoringSession>>({
    sessionID: 0,
    tutorID: 1,
    topic: '',
    expertise: '',
    rate: 0,
    when: '',
    duration: '',
    type: '1:1',
    isActive: true
  })

  useEffect(() => {
    if (initial) {
      setForm(initial)
    } else {
      setForm({
        sessionID: 0,
        tutorID: 1,
        topic: '',
        expertise: '',
        rate: 0,
        when: '',
        duration: '',
        type: '1:1',
        isActive: true
      })
    }
  }, [initial, open])

  const handleSubmit = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/Mentoring/AddEdit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      })
      const data = await response.json()
      if (data.success) {
        toast.success(initial ? 'Session updated' : 'Session created')
        onSave()
      } else {
        toast.error(data.message || 'Failed to save session')
      }
    } catch (error) {
      console.error('Error saving session:', error)
      toast.error('Error saving session')
    }
  }

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="w-[460px] sm:max-w-[460px] p-0 flex flex-col">
        <SheetHeader className="px-5 py-4 border-b shrink-0">
          <SheetTitle className="text-base">{initial ? 'Edit Session' : 'New Session'}</SheetTitle>
          <SheetDescription className="text-xs">
            Create a mentoring session or workshop.
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
          <div className="space-y-1.5">
            <Label className="text-xs">Topic *</Label>
            <Input value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })} placeholder="e.g. Resume Review" className="h-9 text-xs" />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs">Expertise/Skills *</Label>
            <Input value={form.expertise} onChange={(e) => setForm({ ...form, expertise: e.target.value })} placeholder="e.g. Frontend · React" className="h-9 text-xs" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Type *</Label>
              <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v })}>
                <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="1:1" className="text-xs">1:1 Session</SelectItem>
                  <SelectItem value="Workshop" className="text-xs">Workshop</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Rate (₹) *</Label>
              <Input type="number" value={form.rate} onChange={(e) => setForm({ ...form, rate: Number(e.target.value) })} className="h-9 text-xs" />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs">When *</Label>
            <Input value={form.when} onChange={(e) => setForm({ ...form, when: e.target.value })} placeholder="e.g. Tomorrow · 6:30 PM" className="h-9 text-xs" />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs">Duration *</Label>
            <Input value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} placeholder="e.g. 30 min" className="h-9 text-xs" />
          </div>
        </div>

        <div className="border-t px-5 py-3 flex gap-2 shrink-0">
          <Button variant="outline" className="flex-1" onClick={onClose}>Cancel</Button>
          <Button className="flex-1" onClick={handleSubmit}>{initial ? 'Save changes' : 'Create session'}</Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}
