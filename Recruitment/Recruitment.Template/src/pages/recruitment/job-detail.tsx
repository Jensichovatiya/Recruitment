import { useState, useEffect, useMemo } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { RichEditor } from '@/components/ui/rich-editor'
import { Sheet, SheetContent } from '@/components/ui/sheet'
import { ScrollArea } from '@/components/ui/scroll-area'
import { type FormFieldDef } from '@/components/ui/form-builder'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import formBuilderService from '@/Recruitment.API/master/formBuilderService'


import {
  ArrowLeft, MoreHorizontal, Star, Clock, Calendar,
  MapPin, Briefcase, DollarSign, GraduationCap, Users,
  MessageSquare, Megaphone,
  Mail, Phone, Plus, Pencil, Trash2, Send,
  CheckCircle2, AlertCircle,
  ChevronRight, Building2, Upload,
} from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import jobService from '@/operation/api/jobService'
import { candidateService } from '@/operation/api/candidateService'
import { toast } from 'sonner'
import scoreCardService from '@/Recruitment.API/master/scoreCardService'
import { Loader2 } from 'lucide-react'



interface Candidate {
  id: string
  name: string
  initials: string
  rating: number
  appliedAgo: string
  email: string
}

const PIPELINE_STAGES = ['Applied', 'Screening', 'Phone Interview', 'Technical Round', 'HR Round', 'Final Interview', 'Offer', 'Hired']
const STAGE_COLORS: Record<string, string> = {
  'Applied': 'bg-blue-500',
  'Screening': 'bg-amber-500',
  'Phone Interview': 'bg-lime-600',
  'Technical Round': 'bg-cyan-500',
  'HR Round': 'bg-pink-500',
  'Final Interview': 'bg-purple-500',
  'Offer': 'bg-orange-500',
  'Hired': 'bg-emerald-500',
}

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



const DEFAULT_ARRAY: any[] = []

interface CandidatesTabProps {
  data?: any[]
  stages?: any[]
  onRefresh?: () => void
}

function CandidatesTab({ data = DEFAULT_ARRAY, stages = DEFAULT_ARRAY, onRefresh }: CandidatesTabProps) {
  const [view, setView] = useState<'pipeline' | 'table'>('pipeline')
  const [columns, setColumns] = useState<Record<string, Candidate[]>>({})
  const [viewedId, setViewedId] = useState<string | null>(null)
  const [selectedFullData, setSelectedFullData] = useState<any>(null)
  const [isDetailsLoading, setIsDetailsLoading] = useState(false)

  const currentStages = useMemo(() => {
    const defaultStages = stages.length > 0 ? stages.map(s => s.stageName || s.name) : PIPELINE_STAGES;
    const dataStages = data.map((c: any) => c.stageName).filter(Boolean);
    const allStages = Array.from(new Set([...defaultStages, ...dataStages]));
    return allStages;
  }, [data, stages]);

  const selectedCandidate = viewedId
    ? Object.values(columns).flat().find(c => c.id === viewedId)
    : null

  const fetchFullCandidate = async (id: string) => {
    setIsDetailsLoading(true)
    try {
      const res = await candidateService.getById(id)
      if (res.success) {
        setSelectedFullData(res.data)
      }
    } catch (error) {
      console.error('Error fetching candidate details:', error)
    } finally {
      setIsDetailsLoading(false)
    }
  }

  useEffect(() => {
    if (viewedId) {
      fetchFullCandidate(viewedId)
    } else {
      setSelectedFullData(null)
    }
  }, [viewedId])

  useEffect(() => {
    const cols: Record<string, Candidate[]> = {}
    currentStages.forEach(s => cols[s] = [])

    if (data && data.length > 0) {
      data.forEach(c => {
        if (!c || (!c.candidateId && !c.id)) return;

        // Find stage name by ID or fallback
        const stageObj = stages.find(s => String(s.stageId || s.id) === String(c.stageId));
        const stage = stageObj ? (stageObj.stageName || stageObj.name) : (c.stageName || 'Applied');

        const matchedStage = currentStages.find(s => s === stage) ||
          currentStages.find(s => s.toLowerCase() === stage.toLowerCase())

        if (matchedStage && cols[matchedStage]) {
          cols[matchedStage].push({
            id: String(c.candidateId || c.id),
            name: c.fullName || c.name || `${c.firstName || ''} ${c.lastName || ''}`.trim() || 'Unknown Candidate',
            initials: c.initials || (c.firstName ? `${c.firstName[0]}${c.lastName?.[0] || ''}` : '??'),
            rating: c.rating || 0,
            appliedAgo: c.daysInStage ? `${c.daysInStage} days ago` : (c.createdDate ? new Date(c.createdDate).toLocaleDateString() : 'Just now'),
            email: c.email || ''
          })
        }
      })
    }
    setColumns(cols)
  }, [data, currentStages, stages])

  // Drag and Drop Handlers
  const handleDragStart = (e: React.DragEvent, candidateId: string) => {
    e.dataTransfer.setData('text/plain', candidateId)
    e.dataTransfer.effectAllowed = 'move'
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
  }

  const handleDrop = async (e: React.DragEvent, targetStageName: string) => {
    e.preventDefault()
    const candidateId = e.dataTransfer.getData('text/plain')
    if (!candidateId) return

    // Find the target stage object
    const stageObj = stages.find(s => (s.stageName || s.name || '').toLowerCase() === targetStageName.toLowerCase())
    const fallbackIds: Record<string, number> = {
      'applied': 1, 'screening': 2, 'phone interview': 3,
      'technical round': 4, 'hr round': 5, 'final interview': 16, 'offer': 17, 'hired': 9
    }
    const stageId = stageObj ? (stageObj.stageId || stageObj.id) : fallbackIds[targetStageName.toLowerCase()]

    if (!stageId) {
      toast.error(`Unknown stage: ${targetStageName}`)
      return
    }

    try {
      const res = await candidateService.moveStage({
        candidateId: Number(candidateId),
        stageId: Number(stageId),
        notes: `Moved stage via Kanban board`,
        processedBy: 'Recruiter'
      })

      if (res.success) {
        toast.success('Candidate moved successfully')
        if (onRefresh) onRefresh()
      } else {
        toast.error(res.message || 'Failed to move candidate')
      }
    } catch (err) {
      console.error(err)
      toast.error('An error occurred while moving stage')
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">Total Candidates:</span>
          <Badge variant="secondary" className="rounded-full px-2">{data.length}</Badge>
        </div>
        <div className="flex items-center bg-muted p-1 rounded-md">
          <button
            onClick={() => setView('pipeline')}
            className={`px-3 py-1 text-xs rounded font-medium transition-all ${view === 'pipeline' ? 'bg-white shadow-sm' : 'text-muted-foreground'}`}
          >
            Pipeline View
          </button>
          <button
            onClick={() => setView('table')}
            className={`px-3 py-1 text-xs rounded font-medium transition-all ${view === 'table' ? 'bg-white shadow-sm' : 'text-muted-foreground'}`}
          >
            Table View
          </button>
        </div>
      </div>

      {view === 'pipeline' ? (
        <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
          {currentStages.map((stage) => (
            <div
              key={stage}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, stage)}
              className="flex-shrink-0 w-72 space-y-3 bg-muted/20 p-2.5 rounded-xl border border-transparent"
            >
              <div className="flex items-center justify-between px-1">
                <div className="flex items-center gap-2">
                  <div className={`h-2.5 w-2.5 rounded-full ${STAGE_COLORS[stage] || 'bg-slate-400'}`} />
                  <span className="text-[10px] font-bold uppercase tracking-wider">{stage}</span>
                  <span className="text-[10px] text-muted-foreground bg-muted px-1.5 py-0.5 rounded-full">
                    {(columns[stage] || []).length}
                  </span>
                </div>
              </div>

              <div className="space-y-2 min-h-[450px]">
                {(columns[stage] || []).map((c) => (
                  <Card
                    key={c.id}
                    draggable
                    onDragStart={(e) => handleDragStart(e, c.id)}
                    className="shadow-sm border-muted hover:shadow-md transition-all duration-200 cursor-grab active:cursor-grabbing"
                    onClick={() => setViewedId(c.id)}
                  >
                    <CardContent className="p-3">
                      <div className="flex items-start gap-3">
                        <Avatar className="h-8 w-8 text-[10px]">
                          <AvatarFallback>{c.initials}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold truncate hover:text-primary transition-colors">{c.name}</p>
                          <p className="text-[10px] text-muted-foreground mb-2">{c.appliedAgo}</p>
                          <Stars count={c.rating} />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
                {(columns[stage] || []).length === 0 && (
                  <div className="rounded-lg border border-dashed border-muted-foreground/20 p-6 text-center text-[10px] text-muted-foreground bg-background/50">
                    No candidates
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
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
                </tr>
              </thead>
              <tbody>
                {data.map((c: any) => (
                  <tr key={c.candidateId || c.id}
                    onClick={() => setViewedId(String(c.candidateId || c.id))}
                    className="border-b last:border-0 hover:bg-muted/50 transition-colors cursor-pointer"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Avatar size="sm"><AvatarFallback className="text-[10px]">{c.firstName?.[0]}{c.lastName?.[0]}</AvatarFallback></Avatar>
                        <span className="font-medium">{c.firstName} {c.lastName}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="outline" className="text-[10px] capitalize">
                        {c.stageName}
                      </Badge>
                    </td>
                    <td className="px-4 py-3"><Stars count={c.rating} /></td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{new Date(c.createdDate).toLocaleDateString()}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{c.email}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}

      {/* Candidate Detail Sheet */}
      <Sheet open={!!viewedId} onOpenChange={(open) => !open && setViewedId(null)}>
        <SheetContent side="right" className="w-[500px] sm:max-w-[500px] p-0 flex flex-col">
          {selectedCandidate && (
            <>
              <div className="shrink-0 bg-gradient-to-br from-primary/5 to-primary/10 px-6 pt-10 pb-6 border-b">
                <div className="flex items-start gap-4">
                  <Avatar className="h-16 w-16 border-2 border-background shadow-md">
                    <AvatarFallback className="text-xl bg-primary/20 text-primary font-bold">
                      {selectedCandidate.initials}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0 pt-1">
                    <div className="flex items-center gap-2 mb-0.5">
                      <h3 className="text-lg font-bold truncate">{selectedCandidate.name}</h3>
                      <Badge className="text-[10px] px-2 py-0.5 shrink-0 bg-primary text-white">
                        Active
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{selectedCandidate.email}</p>
                    <div className="flex items-center gap-2 mt-4">
                      <Button size="sm" onClick={() => { window.open(`mailto:${selectedCandidate.email}`); toast.success('Opening email client') }}>
                        <Mail className="mr-1.5 h-3.5 w-3.5" />Send Message
                      </Button>
                      <Button variant="outline" size="sm">
                        <Calendar className="mr-1.5 h-3.5 w-3.5" />Schedule
                      </Button>
                    </div>
                  </div>
                </div>
              </div>

              <ScrollArea className="flex-1">
                {isDetailsLoading ? (
                  <div className="flex items-center justify-center py-20">
                    <Loader2 className="h-8 w-8 animate-spin text-primary/40" />
                  </div>
                ) : (
                  <div className="p-6 space-y-6">
                    <div>
                      <h4 className="text-sm font-semibold mb-4">Candidate Information</h4>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <p className="text-[10px] text-muted-foreground uppercase font-medium">Phone</p>
                          <p className="text-sm font-medium">{selectedFullData?.mobileNo || selectedFullData?.phone || 'N/A'}</p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-[10px] text-muted-foreground uppercase font-medium">Location</p>
                          <p className="text-sm font-medium">{selectedFullData?.location || 'Not Specified'}</p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-[10px] text-muted-foreground uppercase font-medium">Applied Date</p>
                          <p className="text-sm font-medium">{selectedCandidate.appliedAgo}</p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-[10px] text-muted-foreground uppercase font-medium">Experience</p>
                          <p className="text-sm font-medium">{selectedFullData?.experience || 'N/A'}</p>
                        </div>
                      </div>
                    </div>
                    <Separator />
                    <div>
                      <h4 className="text-sm font-semibold mb-3">Professional Summary</h4>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        {selectedFullData?.aboutInfo || 'Highly knowledgeable about the company\'s applications and processes. Experienced professional with a strong track record.'}
                      </p>
                    </div>
                  </div>
                )}
              </ScrollArea>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  )
}





function JobDetailsTab({ job }: { job: any }) {
  const [isEditing, setIsEditing] = useState(false)
  const [description, setDescription] = useState(job.jobDescription || '')
  const requiredSkills = ['Figma', 'User Research', 'Prototyping', 'Design Systems', 'Interaction Design']
  const niceToHaveSkills = ['Motion Design', 'Front-end Development', 'Accessibility', 'Data Visualization']
  const [form, setForm] = useState({
    location: job.location || '',
    department: job.department || '',
    type: job.type || '',
    salary: job.salary || '',
    experience: job.experience || '',
    education: job.education || '',
    openings: job.openings || 0,
    hiringManager: job.hiringManager || '',
    closingDate: job.closingDate || ''
  })

  // Sync state if job changes
  useEffect(() => {
    setDescription(job.jobDescription || '')
    setForm({
      location: job.location || '',
      department: job.department || '',
      type: job.type || '',
      salary: job.salary || '',
      experience: job.experience || '',
      education: job.education || '',
      openings: job.openings || 0,
      hiringManager: job.hiringManager || '',
      closingDate: job.closingDate || ''
    })
  }, [job])

  const handleSave = async () => {
    try {
      const res = await jobService.save({
        ...job,
        ...form,
        jobDescription: description
      })
      if (res.success) {
        toast.success('Job details saved successfully')
        setIsEditing(false)
      }
    } catch (error) {
      toast.error('Failed to save job details')
    }
  }

  const updateForm = (updates: Partial<typeof form>) => {
    setForm(prev => ({ ...prev, ...updates }))
  }

  return (
    <div className="grid gap-8 lg:grid-cols-3 mt-6">
      {/* ── Left Side: Job Description ── */}
      <div className="lg:col-span-2">
        <Card className="border-none shadow-none bg-transparent">
          <CardHeader className="px-0 pt-0 flex flex-row items-center justify-between space-y-0 pb-4">
            <CardTitle className="text-xl font-bold tracking-tight">Job Description</CardTitle>
            {/* Edit button removed */}
          </CardHeader>
          <CardContent className="px-0">
            {isEditing ? (
              <>
                <RichEditor
                  variant="rich"
                  value={description}
                  onChange={setDescription}
                  placeholder="Write the job description..."
                />

                <div className="flex gap-3 mt-8">
                  <Button onClick={handleSave}>
                    Save Changes
                  </Button>
                  <Button variant="ghost" onClick={() => setIsEditing(false)}>Cancel</Button>
                </div>
              </>
            ) : (
              <div className="rounded-xl border bg-card p-8 min-h-[400px] shadow-sm">
                <div
                  className="prose prose-slate max-w-none 
                    prose-headings:font-bold prose-headings:tracking-tight
                    prose-h2:text-xl prose-h2:mb-4 prose-h2:mt-8
                    prose-p:text-muted-foreground prose-p:leading-relaxed
                    prose-li:text-muted-foreground prose-li:my-1"
                  dangerouslySetInnerHTML={{ __html: description }}
                />
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* ── Right Side: Job Details Sidebar ── */}
      <div className="lg:col-span-1">
        <Card className="sticky top-4 shadow-sm border-muted/20">
          <CardHeader className="pb-3 border-b bg-muted/5">
            <CardTitle className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Job Details</CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-6">
            <div className="space-y-4">
              {isEditing ? (
                <div className="space-y-3">
                  <div className="space-y-1"><Label className="text-[10px] uppercase font-bold">Department</Label><Input value={form.department} onChange={e => updateForm({ department: e.target.value })} className="h-8 text-xs" /></div>
                  <div className="space-y-1"><Label className="text-[10px] uppercase font-bold">Location</Label><Input value={form.location} onChange={e => updateForm({ location: e.target.value })} className="h-8 text-xs" /></div>
                  <div className="space-y-1"><Label className="text-[10px] uppercase font-bold">Employment Type</Label><Input value={form.type} onChange={e => updateForm({ type: e.target.value })} className="h-8 text-xs" /></div>
                  <div className="space-y-1"><Label className="text-[10px] uppercase font-bold">Experience</Label><Input value={form.experience} onChange={e => updateForm({ experience: e.target.value })} className="h-8 text-xs" /></div>
                  <div className="space-y-1"><Label className="text-[10px] uppercase font-bold">Salary Range</Label><Input value={form.salary} onChange={e => updateForm({ salary: e.target.value })} className="h-8 text-xs" /></div>
                  <div className="space-y-1"><Label className="text-[10px] uppercase font-bold">Education</Label><Input value={form.education} onChange={e => updateForm({ education: e.target.value })} className="h-8 text-xs" /></div>
                </div>
              ) : (
                [
                  { icon: Building2, label: 'Department', value: job.department },
                  { icon: MapPin, label: 'Location', value: job.location },
                  { icon: Briefcase, label: 'Employment Type', value: job.type },
                  { icon: Clock, label: 'Experience', value: job.experience },
                  { icon: DollarSign, label: 'Salary Range', value: job.salary },
                  { icon: GraduationCap, label: 'Education', value: job.education },
                ].map(({ icon: Icon, label, value }) => (
                  <div key={label} className="flex items-start gap-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/5">
                      <Icon className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <p className="text-[10px] text-muted-foreground uppercase tracking-wide font-semibold">{label}</p>
                      <p className="text-sm font-medium mt-0.5">{value || 'Not Specified'}</p>
                    </div>
                  </div>
                ))
              )}
            </div>

            <Separator />

            <div className="space-y-3 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Posted</span>
                <span className="font-semibold">{job.postedDate ? new Date(job.postedDate).toLocaleDateString() : 'N/A'}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Closing</span>
                {isEditing ? (
                  <Input type="date" value={form.closingDate?.split('T')[0]} onChange={e => updateForm({ closingDate: e.target.value })} className="h-7 w-32 text-[10px]" />
                ) : (
                  <span className="font-semibold">{job.closingDate ? new Date(job.closingDate).toLocaleDateString() : 'No Deadline'}</span>
                )}
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Openings</span>
                {isEditing ? (
                  <Input type="number" value={form.openings} onChange={e => updateForm({ openings: parseInt(e.target.value) })} className="h-7 w-20 text-[10px]" />
                ) : (
                  <span className="font-semibold">{job.openings || '0'}</span>
                )}
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Manager</span>
                {isEditing ? (
                  <Input value={form.hiringManager} onChange={e => updateForm({ hiringManager: e.target.value })} className="h-7 w-32 text-[10px]" />
                ) : (
                  <span className="font-semibold">{job.hiringManager || 'Unassigned'}</span>
                )}
              </div>
            </div>

            <Separator />

            <div className="space-y-3">
              <p className="text-[10px] text-muted-foreground uppercase tracking-wide font-bold">Required Skills</p>
              <div className="flex gap-1.5 flex-wrap">
                {requiredSkills.map((s: string) => (
                  <Badge key={s} variant="default" className="text-[10px] px-2 py-0.5 bg-primary/10 text-primary border-none hover:bg-primary/20 transition-colors">
                    {s}
                  </Badge>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <p className="text-[10px] text-muted-foreground uppercase tracking-wide font-bold">Nice to Have</p>
              <div className="flex gap-1.5 flex-wrap">
                {niceToHaveSkills.map((s: string) => (
                  <Badge key={s} variant="outline" className="text-[10px] px-2 py-0.5 border-muted-foreground/20 text-muted-foreground">
                    {s}
                  </Badge>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}



function TimelineNotesTab({ timelineData }: { timelineData: any[] }) {
  const [noteText, setNoteText] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const activities = Array.isArray(timelineData) ? timelineData.filter((i: any) => i.type === 'Activity') : [];
  const notes = Array.isArray(timelineData) ? timelineData.filter((i: any) => i.type === 'Note') : [];

  const handleAddNote = async () => {
    if (!noteText.trim()) return
    setIsSubmitting(true)
    try {
      const res = await candidateService.addNote({
        candidateId: 0,
        stageId: 1,
        noteText: noteText.trim(),
        createdBy: 'Admin'
      })
      if (res.success) {
        toast.success('Note added')
        setNoteText('')
        // Ideally re-fetch or update local state
      } else {
        toast.error(res.message || 'Failed to add note')
      }
    } catch (error) {
      toast.error('Error adding note')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <Card>
          <CardHeader><CardTitle className="text-base">Activity Timeline</CardTitle></CardHeader>
          <CardContent>
            <div className="relative">
              <div className="absolute left-[15px] top-2 bottom-2 w-px bg-border" />
              <div className="space-y-6">
                {activities.map((item: any, idx: number) => {
                  const Icon = item.iconType === 'Move' ? ChevronRight :
                    item.iconType === 'Note' ? MessageSquare :
                      item.iconType === 'Apply' ? Users : CheckCircle2
                  return (
                    <div key={idx} className="relative flex gap-3">
                      <div className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border bg-background ${item.color || 'text-blue-500'}`}>
                        <Icon className="h-3.5 w-3.5" />
                      </div>
                      <div className="flex-1 pt-0.5">
                        <p className="text-sm font-medium">{item.title}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{item.content}</p>
                        <span className="text-[10px] text-muted-foreground">{item.createdDate} · {item.userName}</span>
                      </div>
                    </div>
                  )
                })}
                {activities.length === 0 && (
                  <p className="text-xs text-muted-foreground ml-10">No activity yet.</p>
                )}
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
            <Button size="sm" disabled={!noteText.trim() || isSubmitting} onClick={handleAddNote}>
              {isSubmitting ? <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" /> : <Send className="mr-2 h-3.5 w-3.5" />}
              Add Note
            </Button>
          </div>
          <Separator />
          <div className="space-y-4">
            {notes.map((n: any) => (
              <div key={n.noteId || n.id} className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <Avatar size="sm"><AvatarFallback className="text-[10px]">{n.userName?.[0] || '?'}</AvatarFallback></Avatar>
                  <div><p className="text-xs font-medium">{n.userName}</p><p className="text-[10px] text-muted-foreground">{n.createdDate}</p></div>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed pl-10">{n.content}</p>
              </div>
            ))}
            {notes.length === 0 && (
              <p className="text-xs text-muted-foreground text-center py-4">No notes available.</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

/* ══════════════════════════════════════════════════════════════════════════
   4. HIRING TEAM TAB
   ══════════════════════════════════════════════════════════════════════════ */

function HiringTeamTab({ team = [] }: { team?: any[] }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium">Team Members ({team.length})</p>
        <Button size="sm" variant="outline"><Plus className="mr-2 h-4 w-4" />Add Member</Button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {team.map((m, idx) => (
          <Card key={idx}>
            <CardContent className="pt-6 text-center space-y-3">
              <Avatar className="h-14 w-14 mx-auto">
                <AvatarFallback className="text-lg">
                  {(m.employeeName?.[0] || '') + (m.employeeName?.split(' ')?.[1]?.[0] || '')}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="text-sm font-semibold">{m.employeeName}</p>
                <Badge variant="secondary" className="text-[10px] mt-1">{m.designation}</Badge>
              </div>
              <Separator />
              <div className="space-y-2 text-left">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Mail className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{m.email}</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Phone className="h-3.5 w-3.5 shrink-0" />
                  {m.mobileNo || 'N/A'}
                </div>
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






function ApplicationFormTab() {
  const { id } = useParams()
  const [fields, setFields] = useState<FormFieldDef[]>([])
  const [loading, setLoading] = useState(true)
  const [hasCandidates, setHasCandidates] = useState(false)

  useEffect(() => {
    if (id) {
      formBuilderService.loadForm(parseInt(id)).then((res) => {
        if (res.success && res.data) {
          const parsed = JSON.parse(res.data)
          setFields(parsed.fields || [])
        } else {
          setFields([])
        }
        setLoading(false)
      })

      // Check if any candidate applied
      jobService.getPipelineCandidates(id).then((res) => {
        if (res.success && res.data && res.data.length > 0) {
          setHasCandidates(true)
        }
      })
    }
  }, [id])

  if (loading) {
    return <div className="p-4 text-center text-muted-foreground">Loading form...</div>
  }

  if (fields.length === 0) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold">Application Form Preview</h3>
            <p className="text-sm text-muted-foreground">This is how the form appears to candidates.</p>
          </div>
          {!hasCandidates && (
            <Button asChild variant="outline" size="sm">
              <Link to={`/recruitment/formbuilder?jobId=${id}`}>
                <Pencil className="mr-2 h-4 w-4" />Edit Form
              </Link>
            </Button>
          )}
        </div>
        <Card>
          <CardContent className="p-6 text-center text-muted-foreground">
            No application form has been configured for this job yet.
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Application Form Preview</h3>
          <p className="text-sm text-muted-foreground">This is how the form appears to candidates.</p>
        </div>
        {!hasCandidates && (
          <Button asChild variant="outline" size="sm">
            <Link to={`/recruitment/formbuilder?jobId=${id}`}>
              <Pencil className="mr-2 h-4 w-4" />Edit Form
            </Link>
          </Button>
        )}
      </div>
      <Card>
        <CardContent className="p-6">
          <div className="grid grid-cols-2 gap-4">
            {fields.map((field) => (
              <div key={field.id} className={field.colSpan === 2 ? 'col-span-2' : 'col-span-1'}>
                <Label className="text-sm font-medium mb-1.5 block">
                  {field.label}
                  {field.required && <span className="text-destructive ml-0.5">*</span>}
                </Label>
                {/* Render dummy inputs based on type */}
                {field.type === 'file' ? (
                  <div className="flex flex-col items-center justify-center rounded-md border-2 border-dashed py-4 px-4 text-center bg-muted/20">
                    <Upload className="h-5 w-5 text-muted-foreground mb-1" />
                    <p className="text-xs text-muted-foreground">File upload field</p>
                  </div>
                ) : field.type === 'textarea' ? (
                  <Textarea placeholder={field.placeholder} rows={3} disabled className="bg-muted/50" />
                ) : field.type === 'select' ? (
                  <Select disabled>
                    <SelectTrigger className="bg-muted/50"><SelectValue placeholder={field.placeholder || 'Select...'} /></SelectTrigger>
                  </Select>
                ) : field.type === 'radio' || field.type === 'checkbox' ? (
                  <div className="flex flex-wrap gap-x-4 gap-y-1.5">
                    {(field.options?.length ? field.options : ['Option 1', 'Option 2']).map((o) => (
                      <label key={o} className="flex items-center gap-1.5 text-sm text-muted-foreground select-none">
                        <div className={`h-4 w-4 shrink-0 border-2 border-muted-foreground/40 ${field.type === 'radio' ? 'rounded-full' : 'rounded-sm'}`} />
                        {o}
                      </label>
                    ))}
                  </div>
                ) : field.type === 'paragraph' ? (
                  <div className="rounded-md bg-muted/40 px-3 py-2 text-sm text-muted-foreground">{field.placeholder || 'Section text...'}</div>
                ) : (
                  <Input type={field.type === 'email' ? 'email' : field.type === 'number' ? 'number' : 'text'} placeholder={field.placeholder} disabled className="bg-muted/50" />
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}





function HiringPipelineTab() {
  const [pipelines, setPipelines] = useState<any[]>([])
  const [selectedPipelineId, setSelectedPipelineId] = useState<number>(0)
  const [stages, setStages] = useState<any[]>([])
  const { id } = useParams()

  useEffect(() => {
    const loadPipelines = async () => {
      try {
        const res = await jobService.getAllPipelines();
        if (res.success && res.data) {
          setPipelines(res.data);
          console.log('Loaded pipelines:', res.data);
          
          // Also load current job to see which pipeline is selected
          const jobRes = await jobService.getById(id!);
          const jobData = jobRes.data as any;
          const pId = jobData?.jobPipelineId || jobData?.JobPipelineId;
          if (jobRes.success && pId) {
            setSelectedPipelineId(pId);
            const currentPipeline = res.data.find((p: any) => (p.pipelineId || p.PipelineId) === pId);
            if (currentPipeline) {
              setStages(currentPipeline.stages || currentPipeline.Stages || []);
            }
          }
        }
      } catch (error) {
        console.error('Error loading pipelines:', error);
      }
    };
    if (id) loadPipelines();
  }, [id]);

  const handlePipelineChange = (pipelineId: string) => {
    const id = parseInt(pipelineId);
    setSelectedPipelineId(id);
    const selected = pipelines.find((p) => (p.pipelineId || p.PipelineId) === id);
    if (selected) {
      setStages(selected.stages || selected.Stages || []);
    } else {
      setStages([]);
    }
  };

  const savePipeline = async () => {
    try {
      const res = await jobService.updateJobPipeline(parseInt(id!), selectedPipelineId);
      if (res.success) {
        toast.success('Pipeline assigned to job successfully');
      } else {
        toast.error(res.message || 'Failed to assign pipeline');
      }
    } catch (error) {
      toast.error('An error occurred while saving pipeline');
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Hiring Pipeline</h3>
          <p className="text-sm text-muted-foreground">Select a pipeline for this job</p>
        </div>
        <Button size="sm" onClick={savePipeline} disabled={!selectedPipelineId}>Save Pipeline</Button>
      </div>

      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <Label className="text-sm font-medium">Pipeline</Label>
          <Select value={String(selectedPipelineId)} onValueChange={handlePipelineChange}>
            <SelectTrigger className="w-[300px]">
              <SelectValue placeholder="Select a pipeline..." />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="0">Select a pipeline...</SelectItem>
              {pipelines.length === 0 ? (
                <SelectItem value="none" disabled>No pipelines loaded</SelectItem>
              ) : (
                pipelines.map((p) => (
                  <SelectItem key={p.pipelineId} value={String(p.pipelineId)}>
                    {p.pipelineName || 'No Name'}
                  </SelectItem>
                ))
              )}
            </SelectContent>
          </Select>
        </div>

        {stages.length > 0 && (
          <div>
            <p className="text-xs font-semibold mb-3 text-muted-foreground">Pipeline Preview</p>
            <div className="flex items-center gap-1 overflow-x-auto pb-2">
              {stages.map((stage, i) => (
                <div key={stage.stageId} className="flex items-center gap-1">
                  <div className="flex items-center gap-1.5 rounded-md px-3 py-2 text-xs font-medium text-white whitespace-nowrap"
                    style={{ backgroundColor: stage.colorCode || '#6b7280' }}>
                    {stage.stageName || 'No Name'}
                  </div>
                  {i < stages.length - 1 && <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function ScoreCardTab() {
  const [categories, setCategories] = useState<any[]>([])
  const { id } = useParams()

  useEffect(() => {
    const loadScoreCard = async () => {
      try {
        const res = await scoreCardService.loadScoreCard(parseInt(id!));
        if (res.success && res.data) {
          setCategories(JSON.parse(res.data));
        }
      } catch (error) {
        console.error('Error loading score card:', error);
      }
    };
    if (id) loadScoreCard();
  }, [id]);

  const addCriteria = (catId: string) => {
    setCategories(categories.map((c) =>
      c.id === catId ? { ...c, criteria: [...c.criteria, { id: `cr${Date.now()}`, label: 'New criteria' }] } : c
    ))
  }

  const removeCriteria = (catId: string, crId: string) => {
    setCategories(categories.map((c) =>
      c.id === catId ? { ...c, criteria: c.criteria.filter((cr: any) => cr.id !== crId) } : c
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
          <Button size="sm" onClick={async () => {
            try {
              const res = await scoreCardService.saveScoreCard(parseInt(id!), JSON.stringify(categories));
              if (res.success) {
                toast.success('Score Card saved successfully');
              } else {
                toast.error(res.message || 'Failed to save Score Card');
              }
            } catch (error) {
              toast.error('An error occurred while saving Score Card');
            }
          }}>Save Score Card</Button>
        </div>
      </div>

      <div className="space-y-4">
        {categories.map((cat) => (
          <Card key={cat.id}>
            <CardContent className="p-4 space-y-3">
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

              <div className="space-y-1.5">
                {cat.criteria.map((cr: any) => (
                  <div key={cr.id} className="flex items-center gap-2 group">
                    <div className="h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
                    <Input
                      value={cr.label}
                      onChange={(e) => {
                        setCategories(categories.map((c) =>
                          c.id === cat.id
                            ? { ...c, criteria: c.criteria.map((x: any) => x.id === cr.id ? { ...x, label: e.target.value } : x) }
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

function SettingsTab() {
  const [subTab, setSubTab] = useState('application-form')

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-1">
        {[
          { key: 'application-form', label: 'Application Form' },
          { key: 'hiring-pipeline', label: 'Hiring Pipeline' },
          { key: 'score-card', label: 'Score Card' },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setSubTab(tab.key)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition-all ${subTab === tab.key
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

export default function JobDetailPage() {
  const { id } = useParams()
  const [activeTab, setActiveTab] = useState('candidates')
  const [job, setJob] = useState<any>(null)
  const [pipelineData, setPipelineData] = useState<any[]>([])
  const [timelineData, setTimelineData] = useState<any[]>([])
  const [teamData, setTeamData] = useState<any[]>([])
  const [jobStages, setJobStages] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (id && id !== 'undefined') {
      fetchJobDetails()
    }
  }, [id])

  useEffect(() => {
    if (id && id !== 'undefined' && job) {
      if (activeTab === 'candidates') fetchPipeline()
      if (activeTab === 'timeline') fetchTimeline()
      if (activeTab === 'team') fetchTeam()
    }
  }, [id, activeTab, job])

  const fetchJobDetails = async () => {
    try {
      const res = await jobService.getById(id!)
      if (res.success) {
        setJob(res.data)
        // Dynamically load the pipeline stages assigned to this job
        const pId = res.data?.jobPipelineId || res.data?.JobPipelineId;
        if (pId) {
          const pipeRes = await jobService.getAllPipelines();
          if (pipeRes.success && pipeRes.data) {
            const currentPipeline = pipeRes.data.find((p: any) => (p.pipelineId || p.PipelineId) === pId);
            if (currentPipeline) {
              setJobStages(currentPipeline.stages || currentPipeline.Stages || []);
            }
          }
        }
      } else {
        toast.error(res.message || 'Failed to load job details')
      }
    } catch (error) {
      toast.error('An error occurred while fetching job details')
    } finally {
      setLoading(false)
    }
  }

  const fetchPipeline = async () => {
    try {
      const res = await jobService.getPipelineCandidates(id!)
      if (res.success) {
        setPipelineData(res.data || [])
      }
    } catch (error) {
      console.error('Pipeline error:', error)
    }
  }

  const fetchTimeline = async () => {
    try {
      const res = await jobService.getTimeline(id!)
      if (res.success) setTimelineData(res.data || [])
    } catch (error) {
      console.error('Timeline error:', error)
    }
  }

  const fetchTeam = async () => {
    try {
      const res = await jobService.getHiringTeam(id!)
      if (res.success) setTeamData(res.data || [])
    } catch (error) {
      console.error('Team error:', error)
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary/40 mb-4" />
        <p className="text-sm font-medium text-muted-foreground">Loading job details...</p>
      </div>
    )
  }

  if (!job) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <AlertCircle className="h-12 w-12 text-destructive mb-4" />
        <h2 className="text-lg font-bold">Job Not Found</h2>
        <Button variant="link" asChild><Link to="/recruitment/jobs">Back to Jobs</Link></Button>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon-sm" asChild><Link to="/recruitment/jobs"><ArrowLeft className="h-4 w-4" /></Link></Button>
          <div>
            <Badge variant="outline" className="text-[10px] uppercase tracking-wide font-semibold mb-1">{job.department}</Badge>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight">{job.jobTitle || job.title}</h1>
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
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="w-auto inline-flex">
          <TabsTrigger value="candidates">Candidates</TabsTrigger>
          <TabsTrigger value="job-details">Job Details</TabsTrigger>
          <TabsTrigger value="timeline">Timeline & Notes</TabsTrigger>
          <TabsTrigger value="team">Hiring Team</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="candidates">
          <CandidatesTab data={pipelineData} stages={jobStages} onRefresh={fetchPipeline} />
        </TabsContent>
        <TabsContent value="job-details"><JobDetailsTab job={job} /></TabsContent>
        <TabsContent value="timeline"><TimelineNotesTab timelineData={timelineData} /></TabsContent>
        <TabsContent value="team"><HiringTeamTab team={teamData} /></TabsContent>
        <TabsContent value="settings"><SettingsTab /></TabsContent>
      </Tabs>
    </div>
  )
}
