import { useState, useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { RichEditor } from '@/components/ui/rich-editor'
import { TagInput } from '@/components/ui/tag-input'
import { FileUpload } from '@/components/ui/file-upload'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import {
  ArrowLeft, Share2, MoreHorizontal, Star, Clock,
  MapPin, Briefcase, DollarSign, GraduationCap, Users,
  FileText, MessageSquare, Settings2, Megaphone,
  Mail, Phone, Plus, Pencil, Trash2, Send,
  CheckCircle2, XCircle, AlertCircle, Calendar,
  ChevronRight, Building2, Paperclip, Upload, Eye, GripVertical, ExternalLink,
} from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { toast } from 'sonner'

/* ── dnd-kit ───────────────────────────────────────────────────────────── */
import {
  DndContext,
  DragOverlay,
  closestCorners,
  PointerSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragEndEvent,
  type DragOverEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
  arrayMove,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'

/* ══════════════════════════════════════════════════════════════════════════
   DATA
   ══════════════════════════════════════════════════════════════════════════ */

const job = {
  id: 'JOB-001',
  title: 'Senior Product Designer',
  department: 'Design',
  location: 'Puneekerto, India',
  type: 'Full time',
  status: 'Published' as const,
  experience: '5+ years',
  salary: '₹18L - ₹25L',
  education: "Bachelor's in Design or related",
  postedDate: '2026-03-01',
  closingDate: '2026-04-15',
  openings: 2,
  hiringManager: 'Sneha Patel',
}

/* ── Candidates ────────────────────────────────────────────────────────── */
interface Candidate {
  id: string
  name: string
  initials: string
  rating: number
  appliedAgo: string
  email: string
}

const INITIAL_CANDIDATES: Record<string, Candidate[]> = {
  'New Applied': [
    { id: 'c1', name: 'Esther Howard', initials: 'EH', rating: 3, appliedAgo: '3 days ago', email: 'esther@mail.com' },
    { id: 'c2', name: 'Jane Cooper', initials: 'JC', rating: 4, appliedAgo: '3 days ago', email: 'jane@mail.com' },
    { id: 'c3', name: 'Kristin Watson', initials: 'KW', rating: 3, appliedAgo: '3 days ago', email: 'kristin@mail.com' },
    { id: 'c4', name: 'Kathryn Murphy', initials: 'KM', rating: 4, appliedAgo: '3 days ago', email: 'kathryn@mail.com' },
    { id: 'c5', name: 'Courtney Henry', initials: 'CH', rating: 3, appliedAgo: '3 days ago', email: 'courtney@mail.com' },
  ],
  'Screening': [
    { id: 'c6', name: 'Wade Warren', initials: 'WW', rating: 4, appliedAgo: '3 days ago', email: 'wade@mail.com' },
    { id: 'c7', name: 'Savannah Nguyen', initials: 'SN', rating: 5, appliedAgo: '3 days ago', email: 'savannah@mail.com' },
    { id: 'c8', name: 'Cody Fisher', initials: 'CF', rating: 4, appliedAgo: '3 days ago', email: 'cody@mail.com' },
    { id: 'c9', name: 'Theresa Webb', initials: 'TW', rating: 3, appliedAgo: '3 days ago', email: 'theresa@mail.com' },
    { id: 'c10', name: 'Brooklyn Simmons', initials: 'BS', rating: 4, appliedAgo: '3 days ago', email: 'brooklyn@mail.com' },
  ],
  'Design challenge': [
    { id: 'c11', name: 'Arlene McCoy', initials: 'AM', rating: 4, appliedAgo: '3 days ago', email: 'arlene@mail.com' },
    { id: 'c12', name: 'Jenny Wilson', initials: 'JW', rating: 3, appliedAgo: '3 days ago', email: 'jenny@mail.com' },
    { id: 'c13', name: 'Jacob Jones', initials: 'JJ', rating: 4, appliedAgo: '3 days ago', email: 'jacob@mail.com' },
  ],
  'Interview': [
    { id: 'c14', name: 'Esther Howard', initials: 'EH', rating: 5, appliedAgo: '3 days ago', email: 'esther2@mail.com' },
    { id: 'c15', name: 'Robert Fox', initials: 'RF', rating: 4, appliedAgo: '3 days ago', email: 'robert@mail.com' },
  ],
  'Tests': [
    { id: 'c16', name: 'Marvin McKinney', initials: 'MM', rating: 5, appliedAgo: '3 days ago', email: 'marvin@mail.com' },
  ],
  'Hired': [
    { id: 'c17', name: 'Devon Lane', initials: 'DL', rating: 5, appliedAgo: '3 days ago', email: 'devon@mail.com' },
  ],
}

const PIPELINE_STAGES = ['New Applied', 'Screening', 'Design challenge', 'Interview', 'Tests', 'Hired']
const STAGE_COLORS: Record<string, string> = {
  'New Applied': 'bg-blue-500', 'Screening': 'bg-amber-500', 'Design challenge': 'bg-purple-500',
  'Interview': 'bg-cyan-500', 'Tests': 'bg-orange-500', 'Hired': 'bg-green-500',
}

/* ── Timeline ──────────────────────────────────────────────────────────── */
const timelineItems = [
  { id: 1, icon: CheckCircle2, color: 'text-green-500', title: 'Job published', desc: 'Job posted on career page', time: 'Mar 1, 2026 · 10:00 AM', user: 'Sneha Patel' },
  { id: 2, icon: Users, color: 'text-blue-500', title: 'Esther Howard applied', desc: 'Via career page', time: 'Mar 3, 2026 · 2:15 PM', user: 'System' },
  { id: 3, icon: Users, color: 'text-blue-500', title: 'Jane Cooper applied', desc: 'Via LinkedIn', time: 'Mar 3, 2026 · 4:30 PM', user: 'System' },
  { id: 4, icon: ChevronRight, color: 'text-amber-500', title: 'Wade Warren → Screening', desc: 'Advanced by recruiter', time: 'Mar 5, 2026 · 11:00 AM', user: 'Amit Patel' },
  { id: 5, icon: MessageSquare, color: 'text-purple-500', title: 'Note by Sneha Patel', desc: 'Strong portfolio, good cultural fit.', time: 'Mar 7, 2026 · 3:45 PM', user: 'Sneha Patel' },
  { id: 6, icon: ChevronRight, color: 'text-cyan-500', title: 'Arlene McCoy → Design Challenge', desc: 'Challenge sent via email', time: 'Mar 8, 2026', user: 'Amit Patel' },
  { id: 7, icon: Calendar, color: 'text-pink-500', title: 'Interview scheduled — Esther Howard', desc: 'Panel interview Mar 15, 2:00 PM', time: 'Mar 10, 2026', user: 'Kavita Joshi' },
  { id: 8, icon: XCircle, color: 'text-red-500', title: 'Kristin Watson rejected', desc: 'Did not meet technical requirements', time: 'Mar 14, 2026', user: 'Rahul Mehta' },
  { id: 9, icon: CheckCircle2, color: 'text-green-500', title: 'Devon Lane hired', desc: 'Offer accepted, joining Apr 1', time: 'Mar 20, 2026', user: 'Sneha Patel' },
]

const notes = [
  { id: 1, user: 'Sneha Patel', initials: 'SP', time: 'Mar 7, 2026', text: 'Strong portfolio from Arlene McCoy. Recommend advancing to design challenge.' },
  { id: 2, user: 'Amit Patel', initials: 'AP', time: 'Mar 10, 2026', text: 'Wade Warren screening call went well. 6 years experience in product design.' },
  { id: 3, user: 'Rahul Mehta', initials: 'RM', time: 'Mar 14, 2026', text: 'Kristin Watson design challenge below expectations. Rejecting.' },
]

/* ── Hiring Team ───────────────────────────────────────────────────────── */
const hiringTeam = [
  { name: 'Sneha Patel', role: 'Hiring Manager', initials: 'SP', email: 'sneha@company.com', phone: '+91 98765 43210' },
  { name: 'Amit Patel', role: 'Design Lead', initials: 'AP', email: 'amit@company.com', phone: '+91 98765 43211' },
  { name: 'Rahul Mehta', role: 'Tech Lead', initials: 'RM', email: 'rahul@company.com', phone: '+91 98765 43212' },
  { name: 'Kavita Joshi', role: 'Senior HR', initials: 'KJ', email: 'kavita@company.com', phone: '+91 98765 43213' },
]

/* ── Stars ──────────────────────────────────────────────────────────────── */
function Stars({ count }: { count: number }) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: 5 }, (_, i) => (
        <Star key={i} className={`h-3 w-3 ${i < count ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/30'}`} />
      ))}
    </div>
  )
}

/* ══════════════════════════════════════════════════════════════════════════
   1. CANDIDATES TAB — working Kanban with drag-and-drop
   ══════════════════════════════════════════════════════════════════════════ */

/* Sortable candidate card */
function SortableCandidateCard({ c }: { c: Candidate }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: c.id })
  const style = { transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.4 : 1 }

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}
      className="flex items-center gap-2.5 rounded-lg border bg-background p-2.5 hover:shadow-sm transition-shadow cursor-grab active:cursor-grabbing"
    >
      <Avatar size="sm"><AvatarFallback className="text-[10px]">{c.initials}</AvatarFallback></Avatar>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium truncate">{c.name}</p>
        <div className="flex items-center justify-between mt-0.5">
          <span className="text-[10px] text-muted-foreground">{c.appliedAgo}</span>
          <Stars count={c.rating} />
        </div>
      </div>
    </div>
  )
}

/* Drag overlay card (shown while dragging) */
function DragOverlayCard({ c }: { c: Candidate }) {
  return (
    <div className="flex items-center gap-2.5 rounded-lg border bg-background p-2.5 shadow-lg w-[185px] cursor-grabbing">
      <Avatar size="sm"><AvatarFallback className="text-[10px]">{c.initials}</AvatarFallback></Avatar>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium truncate">{c.name}</p>
        <div className="flex items-center justify-between mt-0.5">
          <span className="text-[10px] text-muted-foreground">{c.appliedAgo}</span>
          <Stars count={c.rating} />
        </div>
      </div>
    </div>
  )
}

/* Droppable column */
function StageColumn({ stage, candidates }: { stage: string; candidates: Candidate[] }) {
  const { setNodeRef } = useSortable({ id: stage, data: { type: 'column' } })
  return (
    <div ref={setNodeRef} className="w-[200px] shrink-0 flex flex-col">
      <div className="flex items-center gap-2 mb-3 px-1">
        <div className={`h-2 w-2 rounded-full ${STAGE_COLORS[stage]}`} />
        <p className="text-xs font-semibold uppercase tracking-wide">{stage}</p>
        <Badge variant="outline" className="text-[10px] ml-auto">{candidates.length}</Badge>
      </div>
      <SortableContext items={candidates.map((c) => c.id)} strategy={verticalListSortingStrategy}>
        <div className="space-y-2 flex-1 min-h-[80px] rounded-lg p-1">
          {candidates.map((c) => <SortableCandidateCard key={c.id} c={c} />)}
          {candidates.length === 0 && (
            <div className="flex items-center justify-center h-20 rounded-lg border border-dashed text-xs text-muted-foreground">
              Drop here
            </div>
          )}
        </div>
      </SortableContext>
    </div>
  )
}

function CandidatesTab() {
  const [view, setView] = useState<'pipeline' | 'table'>('pipeline')
  const [columns, setColumns] = useState<Record<string, Candidate[]>>(INITIAL_CANDIDATES)
  const [activeId, setActiveId] = useState<string | null>(null)

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }))

  const findColumn = useCallback((id: string): string | null => {
    // Check if it's a column id
    if (columns[id]) return id
    // Find which column holds this candidate
    for (const [col, items] of Object.entries(columns)) {
      if (items.some((c) => c.id === id)) return col
    }
    return null
  }, [columns])

  const findCandidate = useCallback((id: string): Candidate | null => {
    for (const items of Object.values(columns)) {
      const found = items.find((c) => c.id === id)
      if (found) return found
    }
    return null
  }, [columns])

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string)
  }

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event
    if (!over) return
    const activeCol = findColumn(active.id as string)
    let overCol = findColumn(over.id as string)

    // If we're over a column header itself
    if (PIPELINE_STAGES.includes(over.id as string)) {
      overCol = over.id as string
    }

    if (!activeCol || !overCol || activeCol === overCol) return

    setColumns((prev) => {
      const activeItems = [...prev[activeCol]]
      const overItems = [...prev[overCol!]]
      const activeIdx = activeItems.findIndex((c) => c.id === active.id)
      if (activeIdx === -1) return prev
      const [movedItem] = activeItems.splice(activeIdx, 1)

      // Find insert position
      const overIdx = overItems.findIndex((c) => c.id === over.id)
      if (overIdx >= 0) {
        overItems.splice(overIdx, 0, movedItem)
      } else {
        overItems.push(movedItem)
      }

      return { ...prev, [activeCol]: activeItems, [overCol!]: overItems }
    })
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    setActiveId(null)
    if (!over) return

    const activeCol = findColumn(active.id as string)
    const overCol = findColumn(over.id as string)
    if (!activeCol || !overCol) return

    if (activeCol === overCol) {
      // Reorder within same column
      setColumns((prev) => {
        const items = [...prev[activeCol]]
        const oldIdx = items.findIndex((c) => c.id === active.id)
        const newIdx = items.findIndex((c) => c.id === over.id)
        if (oldIdx === -1 || newIdx === -1 || oldIdx === newIdx) return prev
        return { ...prev, [activeCol]: arrayMove(items, oldIdx, newIdx) }
      })
    }

    const candidate = findCandidate(active.id as string)
    if (candidate && activeCol !== overCol) {
      toast.success(`${candidate.name} moved to ${overCol}`)
    }
  }

  const allCandidates = Object.values(columns).flat()
  const totalCount = allCandidates.length
  const activeDragCandidate = activeId ? findCandidate(activeId) : null

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <p className="text-sm font-medium">Total Candidates:</p>
          <Badge variant="secondary" className="text-xs">{totalCount}</Badge>
        </div>
        <div className="flex rounded-md border">
          <button onClick={() => setView('pipeline')}
            className={`px-3 py-1.5 text-xs font-medium transition-colors first:rounded-l last:rounded-r ${view === 'pipeline' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted'}`}>
            Pipeline View
          </button>
          <button onClick={() => setView('table')}
            className={`px-3 py-1.5 text-xs font-medium transition-colors first:rounded-l last:rounded-r ${view === 'table' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted'}`}>
            Table View
          </button>
        </div>
      </div>

      {view === 'pipeline' ? (
        <DndContext sensors={sensors} collisionDetection={closestCorners}
          onDragStart={handleDragStart} onDragOver={handleDragOver} onDragEnd={handleDragEnd}>
          <div className="flex gap-3 overflow-x-auto pb-4">
            {PIPELINE_STAGES.map((stage) => (
              <StageColumn key={stage} stage={stage} candidates={columns[stage] || []} />
            ))}
          </div>
          <DragOverlay>
            {activeDragCandidate ? <DragOverlayCard c={activeDragCandidate} /> : null}
          </DragOverlay>
        </DndContext>
      ) : (
        <Card>
          <CardContent className="p-0">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left">
                  <th className="px-4 py-3 font-medium text-muted-foreground">Candidate</th>
                  <th className="px-4 py-3 font-medium text-muted-foreground">Stage</th>
                  <th className="px-4 py-3 font-medium text-muted-foreground">Rating</th>
                  <th className="px-4 py-3 font-medium text-muted-foreground">Applied</th>
                  <th className="px-4 py-3 font-medium text-muted-foreground">Email</th>
                  <th className="px-4 py-3 font-medium text-muted-foreground"></th>
                </tr>
              </thead>
              <tbody>
                {PIPELINE_STAGES.flatMap((stage) =>
                  (columns[stage] || []).map((c) => (
                    <tr key={c.id} className="border-b last:border-0 hover:bg-muted/50 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Avatar size="sm"><AvatarFallback className="text-[10px]">{c.initials}</AvatarFallback></Avatar>
                          <span className="font-medium">{c.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant="outline" className="text-[10px]">
                          <div className={`h-1.5 w-1.5 rounded-full mr-1.5 ${STAGE_COLORS[stage]}`} />{stage}
                        </Badge>
                      </td>
                      <td className="px-4 py-3"><Stars count={c.rating} /></td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">{c.appliedAgo}</td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">{c.email}</td>
                      <td className="px-4 py-3"><Button variant="ghost" size="icon-sm"><MoreHorizontal className="h-4 w-4" /></Button></td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

/* ══════════════════════════════════════════════════════════════════════════
   2. JOB DETAILS TAB — matches screenshot (editable form + sidebar)
   ══════════════════════════════════════════════════════════════════════════ */

const JOB_DESCRIPTION_HTML = `<h2>About the Role</h2>
<p>We are looking for a <strong>Senior Product Designer</strong> to join our design team. You will be responsible for creating world-class user experiences for our core products, mentoring junior designers, and collaborating with cross-functional teams to deliver impactful design solutions.</p>

<h2>Responsibilities</h2>
<ul>
<li>Lead end-to-end design process from research to high-fidelity prototypes</li>
<li>Conduct user research and usability testing to validate design decisions</li>
<li>Collaborate closely with product managers, engineers, and stakeholders</li>
<li>Establish and maintain design system components and guidelines</li>
<li>Mentor junior designers and provide constructive feedback on their work</li>
<li>Present design solutions to stakeholders and leadership teams</li>
</ul>

<h2>Requirements</h2>
<ul>
<li>5+ years of professional experience in product design or UX/UI design</li>
<li>Strong portfolio demonstrating end-to-end design projects</li>
<li>Proficiency in Figma, Sketch, or similar design tools</li>
<li>Experience building and scaling design systems</li>
<li>Excellent written and verbal communication skills</li>
</ul>

<h2>Benefits</h2>
<ul>
<li>Competitive salary and equity package</li>
<li>Health, dental, and vision insurance</li>
<li>Flexible work schedule and remote-friendly culture</li>
<li>Professional development budget</li>
<li>Team off-sites and annual company retreat</li>
</ul>`

const SKILL_SUGGESTIONS = [
  'Figma', 'Sketch', 'Adobe XD', 'User Research', 'Prototyping',
  'Design Systems', 'Interaction Design', 'Motion Design',
  'Front-end Development', 'Accessibility', 'Data Visualization',
  'Typography', 'Wireframing', 'Usability Testing', 'Information Architecture',
  'Visual Design', 'Responsive Design', 'Design Thinking', 'Branding',
]

function JobDetailsTab() {
  const [description, setDescription] = useState(JOB_DESCRIPTION_HTML)
  const [requiredSkills, setRequiredSkills] = useState(['Figma', 'User Research', 'Prototyping', 'Design Systems', 'Interaction Design'])
  const [niceToHaveSkills, setNiceToHaveSkills] = useState(['Motion Design', 'Front-end Development', 'Accessibility', 'Data Visualization'])
  const [attachments, setAttachments] = useState<File[]>([])

  return (
    <div className="grid gap-8 lg:grid-cols-3">
      {/* ── Left: editable content ── */}
      <div className="lg:col-span-2 space-y-8">

        {/* Job Title */}
        <div className="space-y-2">
          <Label htmlFor="job-title">Job Title</Label>
          <Input id="job-title" defaultValue={job.title} className="text-lg font-semibold h-12" />
        </div>

        <Separator />

        {/* Job Description — Rich Editor */}
        <div className="space-y-2">
          <Label>Job Description</Label>
          <RichEditor
            variant="rich"
            value={description}
            onChange={setDescription}
            placeholder="Write the job description..."
          />
        </div>

        <Separator />

        {/* Required Skills — Tag Input */}
        <div className="space-y-2">
          <Label>Required Skills</Label>
          <TagInput
            value={requiredSkills}
            onChange={setRequiredSkills}
            placeholder="Type a skill and press Enter..."
            variant="default"
            suggestions={SKILL_SUGGESTIONS}
          />
        </div>

        {/* Nice to Have Skills — Tag Input */}
        <div className="space-y-2">
          <Label>Nice to Have</Label>
          <TagInput
            value={niceToHaveSkills}
            onChange={setNiceToHaveSkills}
            placeholder="Type a skill and press Enter..."
            variant="outline"
            suggestions={SKILL_SUGGESTIONS}
          />
        </div>

        <Separator />

        {/* Attachment — Dropzone */}
        <div className="space-y-2">
          <Label>Attachments</Label>
          <FileUpload
            variant="dropzone"
            accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
            maxSize={1 * 1024 * 1024}
            onChange={(files) => setAttachments(files)}
            placeholder="Drag & drop files here, or click to browse (PDF, DOC, images up to 10 MB)"
          />

          {/* Uploaded files list */}
          {attachments.length > 0 && (
            <div className="space-y-2 mt-3">
              {attachments.map((file, i) => (
                <div key={i} className="flex items-center gap-3 rounded-md border px-3 py-2.5 bg-muted/30">
                  <FileText className="h-4 w-4 text-primary shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{file.name}</p>
                    <p className="text-[10px] text-muted-foreground">{(file.size / 1024).toFixed(1)} KB</p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => setAttachments((prev) => prev.filter((_, idx) => idx !== i))}
                  >
                    <Trash2 className="h-3.5 w-3.5 text-muted-foreground" />
                  </Button>
                </div>
              ))}
            </div>
          )}

          {/* Pre-existing attachment demo */}
          <div className="flex items-center gap-3 rounded-md border px-3 py-2.5 bg-muted/30">
            <Paperclip className="h-4 w-4 text-primary shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">Job_Description_Senior_Product_Designer.pdf</p>
              <p className="text-[10px] text-muted-foreground">245 KB · Uploaded Mar 1, 2026</p>
            </div>
            <Button variant="ghost" size="icon-sm"><Trash2 className="h-3.5 w-3.5 text-muted-foreground" /></Button>
          </div>
        </div>

        {/* Save button */}
        <div className="flex gap-3 pt-2">
          <Button onClick={() => toast.success('Job details saved successfully')}>
            <CheckCircle2 className="mr-2 h-4 w-4" />Save Changes
          </Button>
          <Button variant="outline">Cancel</Button>
        </div>
      </div>

      {/* ── Right sidebar: Job Details card ── */}
      <div>
        <Card className="sticky top-4">
          <CardHeader><CardTitle className="text-base">Job Details</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {[
              { icon: Building2, label: 'Department', value: job.department },
              { icon: MapPin, label: 'Location', value: job.location },
              { icon: Briefcase, label: 'Employment Type', value: job.type },
              { icon: Clock, label: 'Experience', value: job.experience },
              { icon: DollarSign, label: 'Salary Range', value: job.salary },
              { icon: GraduationCap, label: 'Education', value: job.education },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-start gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-muted">
                  <Icon className="h-4 w-4 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wide font-medium">{label}</p>
                  <p className="text-sm font-medium mt-0.5">{value}</p>
                </div>
              </div>
            ))}

            <Separator />

            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Posted</span>
                <span className="font-medium">{job.postedDate}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Closing</span>
                <span className="font-medium">{job.closingDate}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Openings</span>
                <span className="font-medium">{job.openings}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Manager</span>
                <span className="font-medium">{job.hiringManager}</span>
              </div>
            </div>

            <Separator />

            {/* Skills summary in sidebar */}
            <div className="space-y-2">
              <p className="text-[10px] text-muted-foreground uppercase tracking-wide font-medium">Required Skills</p>
              <div className="flex gap-1 flex-wrap">
                {requiredSkills.map((s) => <Badge key={s} variant="default" className="text-[10px]">{s}</Badge>)}
              </div>
            </div>
            {niceToHaveSkills.length > 0 && (
              <div className="space-y-2">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wide font-medium">Nice to Have</p>
                <div className="flex gap-1 flex-wrap">
                  {niceToHaveSkills.map((s) => <Badge key={s} variant="outline" className="text-[10px]">{s}</Badge>)}
                </div>
              </div>
            )}

            {/* Attachments in sidebar */}
            {(attachments.length > 0) && (
              <>
                <Separator />
                <div className="space-y-2">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wide font-medium">Attachments</p>
                  {attachments.map((f, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs">
                      <FileText className="h-3.5 w-3.5 text-primary shrink-0" />
                      <span className="truncate">{f.name}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

/* ══════════════════════════════════════════════════════════════════════════
   3. TIMELINE & NOTES TAB
   ══════════════════════════════════════════════════════════════════════════ */

function TimelineNotesTab() {
  const [noteText, setNoteText] = useState('')
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <Card>
          <CardHeader><CardTitle className="text-base">Activity Timeline</CardTitle></CardHeader>
          <CardContent>
            <div className="relative">
              <div className="absolute left-[15px] top-2 bottom-2 w-px bg-border" />
              <div className="space-y-6">
                {timelineItems.map((item) => {
                  const Icon = item.icon
                  return (
                    <div key={item.id} className="relative flex gap-3">
                      <div className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border bg-background ${item.color}`}>
                        <Icon className="h-3.5 w-3.5" />
                      </div>
                      <div className="flex-1 pt-0.5">
                        <p className="text-sm font-medium">{item.title}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{item.desc}</p>
                        <span className="text-[10px] text-muted-foreground">{item.time} · {item.user}</span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      <Card className="h-fit">
        <CardHeader><CardTitle className="text-base">Notes</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Textarea placeholder="Add a note..." value={noteText} onChange={(e) => setNoteText(e.target.value)} rows={3} className="text-sm" />
            <Button size="sm" disabled={!noteText.trim()} onClick={() => { toast.success('Note added'); setNoteText('') }}>
              <Send className="mr-2 h-3.5 w-3.5" />Add Note
            </Button>
          </div>
          <Separator />
          <div className="space-y-4">
            {notes.map((n) => (
              <div key={n.id} className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <Avatar size="sm"><AvatarFallback className="text-[10px]">{n.initials}</AvatarFallback></Avatar>
                  <div><p className="text-xs font-medium">{n.user}</p><p className="text-[10px] text-muted-foreground">{n.time}</p></div>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed pl-10">{n.text}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

/* ══════════════════════════════════════════════════════════════════════════
   4. HIRING TEAM TAB
   ══════════════════════════════════════════════════════════════════════════ */

function HiringTeamTab() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium">Team Members ({hiringTeam.length})</p>
        <Button size="sm" variant="outline"><Plus className="mr-2 h-4 w-4" />Add Member</Button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {hiringTeam.map((m) => (
          <Card key={m.email}>
            <CardContent className="pt-6 text-center space-y-3">
              <Avatar className="h-14 w-14 mx-auto"><AvatarFallback className="text-lg">{m.initials}</AvatarFallback></Avatar>
              <div><p className="text-sm font-semibold">{m.name}</p><Badge variant="secondary" className="text-[10px] mt-1">{m.role}</Badge></div>
              <Separator />
              <div className="space-y-2 text-left">
                <div className="flex items-center gap-2 text-xs text-muted-foreground"><Mail className="h-3.5 w-3.5 shrink-0" /><span className="truncate">{m.email}</span></div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground"><Phone className="h-3.5 w-3.5 shrink-0" />{m.phone}</div>
              </div>
              <div className="flex gap-1 pt-1">
                <Button variant="outline" size="sm" className="flex-1 text-xs"><Mail className="mr-1 h-3 w-3" />Email</Button>
                <Button variant="ghost" size="icon-sm"><Pencil className="h-3.5 w-3.5" /></Button>
                <Button variant="ghost" size="icon-sm" className="text-destructive"><Trash2 className="h-3.5 w-3.5" /></Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

/* ══════════════════════════════════════════════════════════════════════════
   5. SETTINGS TAB
   ══════════════════════════════════════════════════════════════════════════ */

/* ── Application Form sub-tab (uses FormBuilder) ─────────────────────── */
import { FormBuilder, type FormFieldDef } from '@/components/ui/form-builder'

const INITIAL_FORM_FIELDS: FormFieldDef[] = [
  { id: 'f1', type: 'text', label: 'Full Name', required: true, placeholder: 'Your full name', colSpan: 1 },
  { id: 'f2', type: 'email', label: 'Email', required: true, placeholder: 'Your email', colSpan: 1 },
  { id: 'f3', type: 'phone', label: 'Phone', required: true, placeholder: 'Your phone number', colSpan: 2 },
  { id: 'f4', type: 'file', label: 'Portfolio', required: false, placeholder: '', colSpan: 2 },
  { id: 'f5', type: 'text', label: 'ZIP Code', required: true, placeholder: 'Your ZIP Code', colSpan: 1 },
  { id: 'f6', type: 'select', label: 'Country', required: true, placeholder: 'Select Country', options: ['India', 'United States', 'United Kingdom', 'Canada', 'Australia', 'Germany'], colSpan: 1 },
  { id: 'f7', type: 'textarea', label: 'Address', required: true, placeholder: 'Your address', colSpan: 2 },
]

function ApplicationFormTab() {
  const [fields, setFields] = useState<FormFieldDef[]>(INITIAL_FORM_FIELDS)

  return (
    <FormBuilder
      value={fields}
      onChange={setFields}
      onSave={() => toast.success('Application form saved')}
      onPreview={() => toast.info('Preview mode coming soon')}
    />
  )
}


/* ── Hiring Pipeline sub-tab ──────────────────────────────────────────── */
interface PipelineStage {
  id: string
  name: string
  color: string
  autoMoveAfterDays?: number
}

const INITIAL_STAGES: PipelineStage[] = [
  { id: 's1', name: 'New Applied', color: '#3b82f6' },
  { id: 's2', name: 'Screening', color: '#f59e0b' },
  { id: 's3', name: 'Design Challenge', color: '#8b5cf6' },
  { id: 's4', name: 'Interview', color: '#06b6d4' },
  { id: 's5', name: 'Tests', color: '#f97316' },
  { id: 's6', name: 'Offer', color: '#ec4899' },
  { id: 's7', name: 'Hired', color: '#10b981' },
]

function HiringPipelineTab() {
  const [stages, setStages] = useState<PipelineStage[]>(INITIAL_STAGES)
  const [newStage, setNewStage] = useState('')

  const addStage = () => {
    if (!newStage.trim()) return
    setStages([...stages, { id: `s${Date.now()}`, name: newStage.trim(), color: '#6b7280' }])
    setNewStage('')
    toast.success('Stage added')
  }

  const removeStage = (id: string) => {
    setStages(stages.filter((s) => s.id !== id))
  }

  const moveStage = (index: number, dir: -1 | 1) => {
    const newIdx = index + dir
    if (newIdx < 0 || newIdx >= stages.length) return
    const updated = [...stages]
    const [moved] = updated.splice(index, 1)
    updated.splice(newIdx, 0, moved)
    setStages(updated)
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Hiring Pipeline</h3>
          <p className="text-sm text-muted-foreground">Define the stages candidates go through</p>
        </div>
        <Button size="sm" onClick={() => toast.success('Pipeline saved')}>Save Pipeline</Button>
      </div>

      {/* Pipeline stages */}
      <Card>
        <CardContent className="p-4 space-y-2">
          {stages.map((stage, i) => (
            <div key={stage.id} className="flex items-center gap-3 rounded-md border px-3 py-2.5 group">
              <div className="flex flex-col gap-0.5">
                <button onClick={() => moveStage(i, -1)} disabled={i === 0}
                  className="text-muted-foreground hover:text-foreground disabled:opacity-20 text-[10px]">▲</button>
                <button onClick={() => moveStage(i, 1)} disabled={i === stages.length - 1}
                  className="text-muted-foreground hover:text-foreground disabled:opacity-20 text-[10px]">▼</button>
              </div>
              <div className="h-3 w-3 rounded-full shrink-0" style={{ backgroundColor: stage.color }} />
              <span className="text-sm font-medium flex-1">{stage.name}</span>
              <Badge variant="outline" className="text-[10px]">Stage {i + 1}</Badge>
              <Input
                type="color"
                value={stage.color}
                onChange={(e) => {
                  const updated = stages.map((s) => s.id === stage.id ? { ...s, color: e.target.value } : s)
                  setStages(updated)
                }}
                className="h-7 w-10 p-0.5 cursor-pointer"
              />
              <Button variant="ghost" size="icon-sm" onClick={() => removeStage(stage.id)}
                className="opacity-0 group-hover:opacity-100 transition-opacity">
                <Trash2 className="h-3.5 w-3.5 text-muted-foreground" />
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Add stage */}
      <div className="flex gap-2">
        <Input
          value={newStage}
          onChange={(e) => setNewStage(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && addStage()}
          placeholder="New stage name..."
          className="max-w-xs"
        />
        <Button variant="outline" onClick={addStage} disabled={!newStage.trim()}>
          <Plus className="mr-2 h-4 w-4" />Add Stage
        </Button>
      </div>

      {/* Visual pipeline preview */}
      <div>
        <p className="text-xs font-semibold mb-3 text-muted-foreground">Pipeline Preview</p>
        <div className="flex items-center gap-1 overflow-x-auto pb-2">
          {stages.map((stage, i) => (
            <div key={stage.id} className="flex items-center gap-1">
              <div className="flex items-center gap-1.5 rounded-md px-3 py-2 text-xs font-medium text-white whitespace-nowrap"
                style={{ backgroundColor: stage.color }}>
                {stage.name}
              </div>
              {i < stages.length - 1 && <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

/* ── Score Card sub-tab ───────────────────────────────────────────────── */
interface ScoreCategory {
  id: string
  name: string
  description: string
  weight: number
  criteria: { id: string; label: string }[]
}

const INITIAL_SCORECARD: ScoreCategory[] = [
  {
    id: 'sc1', name: 'Technical Skills', description: 'Evaluate the candidate\'s technical proficiency and domain knowledge', weight: 30,
    criteria: [
      { id: 'cr1', label: 'Relevant technical experience' },
      { id: 'cr2', label: 'Problem-solving ability' },
      { id: 'cr3', label: 'Tool proficiency (Figma, Sketch, etc.)' },
    ],
  },
  {
    id: 'sc2', name: 'Communication', description: 'Assess verbal and written communication skills', weight: 20,
    criteria: [
      { id: 'cr4', label: 'Clarity of expression' },
      { id: 'cr5', label: 'Active listening' },
      { id: 'cr6', label: 'Presentation skills' },
    ],
  },
  {
    id: 'sc3', name: 'Cultural Fit', description: 'Alignment with company values and team dynamics', weight: 25,
    criteria: [
      { id: 'cr7', label: 'Team collaboration' },
      { id: 'cr8', label: 'Adaptability' },
      { id: 'cr9', label: 'Growth mindset' },
    ],
  },
  {
    id: 'sc4', name: 'Leadership', description: 'Leadership potential and mentoring ability', weight: 25,
    criteria: [
      { id: 'cr10', label: 'Initiative and ownership' },
      { id: 'cr11', label: 'Mentoring experience' },
      { id: 'cr12', label: 'Decision-making ability' },
    ],
  },
]

function ScoreCardTab() {
  const [categories, setCategories] = useState(INITIAL_SCORECARD)

  const addCriteria = (catId: string) => {
    setCategories(categories.map((c) =>
      c.id === catId ? { ...c, criteria: [...c.criteria, { id: `cr${Date.now()}`, label: 'New criteria' }] } : c
    ))
  }

  const removeCriteria = (catId: string, crId: string) => {
    setCategories(categories.map((c) =>
      c.id === catId ? { ...c, criteria: c.criteria.filter((cr) => cr.id !== crId) } : c
    ))
  }

  const updateWeight = (catId: string, weight: number) => {
    setCategories(categories.map((c) => c.id === catId ? { ...c, weight } : c))
  }

  const totalWeight = categories.reduce((sum, c) => sum + c.weight, 0)

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Score Card</h3>
          <p className="text-sm text-muted-foreground">Define evaluation criteria for candidates</p>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant={totalWeight === 100 ? 'success' : 'destructive'} className="text-xs">
            Total Weight: {totalWeight}%
          </Badge>
          <Button size="sm" onClick={() => toast.success('Score card saved')}>Save Score Card</Button>
        </div>
      </div>

      <div className="space-y-4">
        {categories.map((cat) => (
          <Card key={cat.id}>
            <CardContent className="p-4 space-y-3">
              {/* Category header */}
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <Input
                    value={cat.name}
                    onChange={(e) => setCategories(categories.map((c) => c.id === cat.id ? { ...c, name: e.target.value } : c))}
                    className="text-sm font-semibold h-8 border-0 px-0 focus-visible:ring-0 shadow-none"
                  />
                  <Input
                    value={cat.description}
                    onChange={(e) => setCategories(categories.map((c) => c.id === cat.id ? { ...c, description: e.target.value } : c))}
                    className="text-xs text-muted-foreground h-7 border-0 px-0 focus-visible:ring-0 shadow-none mt-0.5"
                  />
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Label className="text-xs text-muted-foreground">Weight</Label>
                  <div className="flex items-center gap-1">
                    <Input
                      type="number"
                      value={cat.weight}
                      onChange={(e) => updateWeight(cat.id, parseInt(e.target.value) || 0)}
                      className="h-8 w-16 text-xs text-center"
                      min={0} max={100}
                    />
                    <span className="text-xs text-muted-foreground">%</span>
                  </div>
                  <Button variant="ghost" size="icon-sm" onClick={() => setCategories(categories.filter((c) => c.id !== cat.id))}>
                    <Trash2 className="h-3.5 w-3.5 text-muted-foreground" />
                  </Button>
                </div>
              </div>

              <Separator />

              {/* Criteria list */}
              <div className="space-y-1.5">
                {cat.criteria.map((cr) => (
                  <div key={cr.id} className="flex items-center gap-2 group">
                    <div className="h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
                    <Input
                      value={cr.label}
                      onChange={(e) => {
                        setCategories(categories.map((c) =>
                          c.id === cat.id
                            ? { ...c, criteria: c.criteria.map((x) => x.id === cr.id ? { ...x, label: e.target.value } : x) }
                            : c
                        ))
                      }}
                      className="h-7 text-xs border-0 px-0 focus-visible:ring-0 shadow-none flex-1"
                    />
                    <button onClick={() => removeCriteria(cat.id, cr.id)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive">
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>

              <Button variant="ghost" size="sm" className="text-xs" onClick={() => addCriteria(cat.id)}>
                <Plus className="mr-1 h-3 w-3" />Add Criteria
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Add category */}
      <Button variant="outline" onClick={() => {
        setCategories([...categories, {
          id: `sc${Date.now()}`, name: 'New Category', description: 'Describe this evaluation category',
          weight: 0, criteria: [{ id: `cr${Date.now()}`, label: 'New criteria' }],
        }])
      }}>
        <Plus className="mr-2 h-4 w-4" />Add Category
      </Button>
    </div>
  )
}

/* ── Settings Tab (parent with 3 sub-tabs) ────────────────────────────── */
function SettingsTab() {
  const [subTab, setSubTab] = useState('application-form')

  return (
    <div className="space-y-5">
      {/* Outline pill sub-tabs matching screenshot */}
      <div className="flex items-center gap-1">
        {[
          { key: 'application-form', label: 'Application Form' },
          { key: 'hiring-pipeline', label: 'Hiring Pipeline' },
          { key: 'score-card', label: 'Score Card' },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setSubTab(tab.key)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition-all ${
              subTab === tab.key
                ? 'border-2 border-primary text-foreground'
                : 'border-2 border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {subTab === 'application-form' && <ApplicationFormTab />}
      {subTab === 'hiring-pipeline' && <HiringPipelineTab />}
      {subTab === 'score-card' && <ScoreCardTab />}
    </div>
  )
}

/* ══════════════════════════════════════════════════════════════════════════
   PAGE
   ══════════════════════════════════════════════════════════════════════════ */

export default function JobDetailPage() {
  const { id } = useParams()

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon-sm" asChild><Link to="/recruitment/jobs"><ArrowLeft className="h-4 w-4" /></Link></Button>
          <div>
            <Badge variant="outline" className="text-[10px] uppercase tracking-wide font-semibold mb-1">{job.department}</Badge>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight">{job.title}</h1>
              <Button variant="ghost" size="icon-sm"><MoreHorizontal className="h-4 w-4" /></Button>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">{job.location} · {job.type}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm"><Megaphone className="mr-2 h-4 w-4" />Share & Promote</Button>
          <Badge variant="success" className="px-3 py-1 text-xs"><CheckCircle2 className="mr-1 h-3 w-3" />{job.status}</Badge>
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="candidates">
        <TabsList className="w-auto inline-flex">
          <TabsTrigger value="candidates">Candidates</TabsTrigger>
          <TabsTrigger value="job-details">Job Details</TabsTrigger>
          <TabsTrigger value="timeline">Timeline & Notes</TabsTrigger>
          <TabsTrigger value="team">Hiring Team</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="candidates"><CandidatesTab /></TabsContent>
        <TabsContent value="job-details"><JobDetailsTab /></TabsContent>
        <TabsContent value="timeline"><TimelineNotesTab /></TabsContent>
        <TabsContent value="team"><HiringTeamTab /></TabsContent>
        <TabsContent value="settings"><SettingsTab /></TabsContent>
      </Tabs>
    </div>
  )
}
