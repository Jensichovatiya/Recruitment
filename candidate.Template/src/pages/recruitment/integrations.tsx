import { useState, useEffect } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  Puzzle, Plus, Trash2, GripVertical, CheckCircle2, Clock,
  FileText, Brain, Award, Eye, Pencil, Copy, Search,
} from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

/* ══════════════════════════════════════════════════════════════════════════
   QUIZ TYPES
   ══════════════════════════════════════════════════════════════════════════ */

interface QuestionOption {
  id: string;
  text: string;
}

interface QuizQuestion {
  guid?: string
  questionText: string
  questionType: 'MultipleChoice' | 'TrueFalse' | 'ShortAnswer' | 'Rating'
  options?: QuestionOption[]
  correctAnswer?: string
  points: number
  orderNo: number
}

interface Quiz {
  assessmentId?: number
  guid?: string
  title: string
  description: string
  durationMinutes: number
  passingScore: number
  status: 'draft' | 'active' | 'archived'
  sourceModule: string
  createdBy: number
  questions: QuizQuestion[]
}

const INTEGRATIONS = [
  { id: 'i1', name: 'LinkedIn', desc: 'Import candidates and post jobs', category: 'Job Boards', connected: true, icon: '💼' },
  { id: 'i2', name: 'Indeed', desc: 'Sync job postings and applications', category: 'Job Boards', connected: true, icon: '🔍' },
  { id: 'i3', name: 'Slack', desc: 'Notifications and team updates', category: 'Communication', connected: false, icon: '💬' },
  { id: 'i4', name: 'Google Calendar', desc: 'Interview scheduling', category: 'Calendar', connected: true, icon: '📅' },
  { id: 'i5', name: 'Zoom', desc: 'Video interview links', category: 'Video', connected: false, icon: '📹' },
  { id: 'i6', name: 'Google Meet', desc: 'Video conferencing', category: 'Video', connected: true, icon: '🎥' },
  { id: 'i7', name: 'HackerRank', desc: 'Technical assessments', category: 'Assessment', connected: false, icon: '💻' },
  { id: 'i8', name: 'DocuSign', desc: 'Offer letter signing', category: 'Documents', connected: false, icon: '📝' },
]

/* ══════════════════════════════════════════════════════════════════════════
   QUIZ EDITOR
   ══════════════════════════════════════════════════════════════════════════ */

function QuizEditor({ quiz, onClose, onSaved }: { quiz: Quiz; onClose: () => void; onSaved: () => void }) {
  const [data, setData] = useState<Quiz>(quiz)
  const u = (patch: Partial<Quiz>) => setData((p) => ({ ...p, ...patch }))
  const [isSaving, setIsSaving] = useState(false)

  const addQuestion = (type: QuizQuestion['questionType']) => {
    const q: QuizQuestion = {
      questionText: '', 
      questionType: type, 
      points: 10,
      orderNo: data.questions.length + 1,
      options: type === 'MultipleChoice' ? [{id: 'opt1', text: 'Option 1'}, {id: 'opt2', text: 'Option 2'}] : undefined,
    }
    u({ questions: [...data.questions, q] })
  }

  const updateQuestion = (idx: number, patch: Partial<QuizQuestion>) => {
    u({ questions: data.questions.map((q, i) => i === idx ? { ...q, ...patch } : q) })
  }

  const removeQuestion = (idx: number) => {
    u({ questions: data.questions.filter((_, i) => i !== idx).map((q, i) => ({...q, orderNo: i + 1})) })
  }

  const handleSave = async () => {
    if (!data.title) {
      toast.error('Title is required')
      return
    }

    setIsSaving(true)
    try {
      const response = await fetch(`${import.meta.env.VITE_RECRUITMENT_API_URL}/api/Assessment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      })
      const result = await response.json()
      
      if (result.success) {
        toast.success('Quiz saved successfully')
        onSaved()
      } else {
        toast.error(result.message || 'Failed to save quiz')
      }
    } catch (err) {
      toast.error('Network error saving quiz')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold">{data.guid ? 'Edit Quiz' : 'Create Quiz'}</h2>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={onClose} disabled={isSaving}>Cancel</Button>
          <Button size="sm" onClick={handleSave} disabled={isSaving}>
            <CheckCircle2 className="mr-2 h-3.5 w-3.5" />
            {isSaving ? 'Saving...' : 'Save Quiz'}
          </Button>
        </div>
      </div>

      <Card>
        <CardContent className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5"><Label className="text-xs">Title</Label><Input value={data.title} onChange={(e) => u({ title: e.target.value })} /></div>
            <div className="space-y-1.5"><Label className="text-xs">Module Context</Label>
              <Select value={data.sourceModule} onValueChange={(v) => u({ sourceModule: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Recruitment">Recruitment</SelectItem>
                  <SelectItem value="Tutor">Tutor</SelectItem>
                  <SelectItem value="LMS">LMS</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-1.5"><Label className="text-xs">Description</Label><Textarea value={data.description} onChange={(e) => u({ description: e.target.value })} rows={2} /></div>
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-1.5"><Label className="text-xs">Duration (min)</Label><Input type="number" value={data.durationMinutes} onChange={(e) => u({ durationMinutes: parseInt(e.target.value) || 0 })} /></div>
            <div className="space-y-1.5"><Label className="text-xs">Passing Score (%)</Label><Input type="number" value={data.passingScore} onChange={(e) => u({ passingScore: parseInt(e.target.value) || 0 })} /></div>
            <div className="space-y-1.5"><Label className="text-xs">Status</Label>
              <Select value={data.status} onValueChange={(v) => u({ status: v as any })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="draft">Draft</SelectItem><SelectItem value="active">Active</SelectItem><SelectItem value="archived">Archived</SelectItem></SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold">Questions ({data.questions.length})</h3>
          <div className="flex gap-1">
            {(['MultipleChoice', 'TrueFalse', 'ShortAnswer', 'Rating'] as const).map((t) => (
              <Button key={t} variant="outline" size="sm" className="text-[10px] h-7" onClick={() => addQuestion(t)}>
                <Plus className="h-3 w-3 mr-1" />{t}
              </Button>
            ))}
          </div>
        </div>

        {data.questions.map((q, i) => (
          <Card key={i}>
            <CardContent className="p-4 space-y-3">
              <div className="flex items-center gap-2">
                <GripVertical className="h-4 w-4 text-muted-foreground cursor-grab" />
                <Badge variant="outline" className="text-[9px] capitalize">{q.questionType}</Badge>
                <span className="text-xs text-muted-foreground">Q{i + 1}</span>
                <div className="flex-1" />
                <div className="flex items-center gap-1">
                  <Input type="number" value={q.points} onChange={(e) => updateQuestion(i, { points: parseInt(e.target.value) || 0 })} className="h-7 w-16 text-xs text-center" />
                  <span className="text-[10px] text-muted-foreground">pts</span>
                </div>
                <Button variant="ghost" size="icon-sm" onClick={() => removeQuestion(i)}><Trash2 className="h-3.5 w-3.5 text-muted-foreground" /></Button>
              </div>

              <Input value={q.questionText} onChange={(e) => updateQuestion(i, { questionText: e.target.value })} placeholder="Enter question..." className="text-sm" />

              {q.questionType === 'MultipleChoice' && (
                <div className="space-y-1.5 pl-4">
                  <div className="flex items-center gap-1 mb-2">
                    <CheckCircle2 className="h-3 w-3 text-green-500" />
                    <p className="text-[10px] font-medium text-green-600 dark:text-green-500">Select the radio button to mark the correct answer</p>
                  </div>
                  {(q.options || []).map((opt, oi) => (
                    <div key={oi} className="flex items-center gap-2">
                      <div 
                        className={cn("flex items-center justify-center h-5 w-5 rounded-full border cursor-pointer transition-colors", q.correctAnswer === opt.text ? "border-green-500 bg-green-500/10" : "border-input")}
                        onClick={() => updateQuestion(i, { correctAnswer: opt.text })}
                        title="Mark as correct answer"
                      >
                        <input type="radio" name={`q-${i}`} checked={q.correctAnswer === opt.text} readOnly className="cursor-pointer h-3 w-3 accent-green-600" />
                      </div>
                      <Input value={opt.text} onChange={(e) => { 
                        const opts = [...(q.options || [])]; 
                        opts[oi] = {id: opt.id || `opt${Date.now()}`, text: e.target.value}; 
                        
                        // Update correct answer if it was this option
                        let newCorrect = q.correctAnswer;
                        if (q.correctAnswer === opt.text) newCorrect = e.target.value;
                        
                        updateQuestion(i, { options: opts, correctAnswer: newCorrect }) 
                      }} className={cn("h-7 text-xs flex-1", q.correctAnswer === opt.text && "border-green-500/50 focus-visible:ring-green-500/50")} placeholder="Option text..." />
                      <Button variant="ghost" size="icon-sm" onClick={() => updateQuestion(i, { options: (q.options || []).filter((_, j) => j !== oi) })}><Trash2 className="h-3 w-3 text-muted-foreground" /></Button>
                    </div>
                  ))}
                  <Button variant="ghost" size="sm" className="text-[10px] h-6 mt-1" onClick={() => updateQuestion(i, { options: [...(q.options || []), {id: `opt${Date.now()}`, text: `Option ${(q.options?.length || 0) + 1}`}] })}><Plus className="h-3 w-3 mr-1" />Add Option</Button>
                </div>
              )}

              {q.questionType === 'TrueFalse' && (
                <div className="space-y-2 pl-4">
                  <div className="flex items-center gap-1">
                    <CheckCircle2 className="h-3 w-3 text-green-500" />
                    <p className="text-[10px] font-medium text-green-600 dark:text-green-500">Select the correct answer</p>
                  </div>
                  <div className="flex gap-4">
                    {['True', 'False'].map((v) => (
                      <label key={v} className={cn("flex items-center gap-2 text-xs p-1.5 px-3 border rounded-md cursor-pointer transition-colors", q.correctAnswer === v ? "border-green-500 bg-green-500/10" : "hover:bg-muted")}>
                        <input type="radio" name={`q-${i}`} checked={q.correctAnswer === v} onChange={() => updateQuestion(i, { correctAnswer: v })} className="accent-green-600 cursor-pointer" />
                        <span className={cn(q.correctAnswer === v && "font-medium text-green-700 dark:text-green-400")}>{v}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {q.questionType === 'ShortAnswer' && (
                <div className="space-y-2 pl-4">
                  <p className="text-[10px] text-muted-foreground">Candidate will type a free-text answer.</p>
                  <div className="space-y-1">
                    <p className="text-[10px] font-medium text-muted-foreground">Expected / Correct Answer (Optional for auto-grading)</p>
                    <Input value={q.correctAnswer || ''} onChange={(e) => updateQuestion(i, { correctAnswer: e.target.value })} placeholder="Enter exact expected text..." className="h-7 text-xs max-w-sm" />
                  </div>
                </div>
              )}
              {q.questionType === 'Rating' && <p className="text-[10px] text-muted-foreground pl-4">Candidate will rate on a 1-5 scale. Manual grading required.</p>}
            </CardContent>
          </Card>
        ))}

        {data.questions.length === 0 && (
          <Card><CardContent className="p-8 text-center"><Brain className="h-10 w-10 text-muted-foreground/20 mx-auto mb-2" /><p className="text-sm text-muted-foreground">No questions yet</p><p className="text-xs text-muted-foreground">Click a question type above to add</p></CardContent></Card>
        )}
      </div>
    </div>
  )
}

/* ══════════════════════════════════════════════════════════════════════════
   MAIN PAGE
   ══════════════════════════════════════════════════════════════════════════ */

export default function IntegrationsPage() {
  const [editingQuiz, setEditingQuiz] = useState<Quiz | null>(null)
  const [search, setSearch] = useState('')
  const [quizzes, setQuizzes] = useState<Quiz[]>([])
  const [loading, setLoading] = useState(true)

  const loadQuizzes = async () => {
    setLoading(true)
    try {
      const response = await fetch(`${import.meta.env.VITE_RECRUITMENT_API_URL}/api/Assessment`)
      const result = await response.json()
      if (result.success) {
        setQuizzes(result.data || [])
      }
    } catch (err) {
      console.error('Failed to load assessments', err)
      toast.error('Could not load quizzes from API')
    } finally {
      setLoading(false)
    }
  }

  const loadQuizForEditing = async (guid: string) => {
    try {
      const response = await fetch(`${import.meta.env.VITE_RECRUITMENT_API_URL}/api/Assessment/${guid}`)
      const result = await response.json()
      if (result.success) {
        setEditingQuiz(result.data)
      } else {
        toast.error('Failed to load quiz details')
      }
    } catch (err) {
      toast.error('Network error')
    }
  }

  const deleteQuiz = async (guid: string) => {
    if (!confirm('Are you sure you want to delete this quiz?')) return
    try {
      const response = await fetch(`${import.meta.env.VITE_RECRUITMENT_API_URL}/api/Assessment/${guid}?currentUserId=1`, {
        method: 'DELETE'
      })
      const result = await response.json()
      if (result.success) {
        toast.success('Quiz deleted successfully')
        loadQuizzes()
      } else {
        toast.error('Failed to delete quiz')
      }
    } catch (err) {
      toast.error('Network error deleting quiz')
    }
  }

  const copyQuiz = async (guid: string) => {
    try {
      const response = await fetch(`${import.meta.env.VITE_RECRUITMENT_API_URL}/api/Assessment/${guid}`)
      const result = await response.json()
      if (result.success && result.data) {
        const copied = result.data
        delete copied.guid
        delete copied.assessmentId
        copied.title = `${copied.title} (Copy)`
        copied.questions = copied.questions.map((q: any) => {
           delete q.guid
           delete q.questionId
           delete q.assessmentId
           return q
        })
        setEditingQuiz(copied)
        toast.success('Quiz duplicated. Save to create it.')
      }
    } catch (err) {
      toast.error('Network error copying quiz')
    }
  }

  const viewQuiz = (guid: string) => {
    window.open(`/candidate/mock-tests/${guid}`, '_blank')
  }

  useEffect(() => {
    loadQuizzes()
  }, [])

  if (editingQuiz) {
    return (
      <div className="space-y-5">
        <QuizEditor 
          quiz={editingQuiz} 
          onClose={() => setEditingQuiz(null)} 
          onSaved={() => {
            setEditingQuiz(null)
            loadQuizzes()
          }}
        />
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Integrations</h1>
          <p className="text-sm text-muted-foreground">Manage connected services and assessment quizzes</p>
        </div>
      </div>

      <Tabs defaultValue="quiz">
        <TabsList className="w-auto inline-flex">
          <TabsTrigger value="quiz"><Brain className="mr-1.5 h-3.5 w-3.5" />Quiz & Assessments</TabsTrigger>
          <TabsTrigger value="integrations"><Puzzle className="mr-1.5 h-3.5 w-3.5" />Integrations</TabsTrigger>
        </TabsList>

        {/* ── Quiz Tab ── */}
        <TabsContent value="quiz" className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="relative">
              <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-muted-foreground" />
              <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search quizzes..." className="h-8 text-xs pl-8 w-[200px]" />
            </div>
            <Button size="sm" onClick={() => setEditingQuiz({ 
              title: '', description: '', sourceModule: 'Recruitment', durationMinutes: 30, passingScore: 60, questions: [], status: 'draft', createdBy: 1 
            })}>
              <Plus className="mr-2 h-3.5 w-3.5" />Create Quiz
            </Button>
          </div>

          {loading ? (
            <div className="text-center p-8 text-muted-foreground text-sm">Loading quizzes...</div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {quizzes.filter((q) => !search || q.title.toLowerCase().includes(search.toLowerCase())).map((quiz) => (
                <Card key={quiz.guid} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-5 space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-sm font-semibold">{quiz.title}</h3>
                        <Badge variant="outline" className="text-[9px] mt-1">{quiz.sourceModule}</Badge>
                      </div>
                      <Badge className={cn('text-[9px]', quiz.status === 'active' ? 'bg-green-500' : quiz.status === 'draft' ? 'bg-amber-500' : 'bg-gray-400')} style={{ color: '#fff' }}>
                        {quiz.status}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-2">{quiz.description}</p>
                    <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
                      {/* Questions count isn't in GetAll, assume we'll fetch full on edit */}
                      <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{quiz.durationMinutes} min</span>
                      <span className="flex items-center gap-1"><Award className="h-3 w-3" />{quiz.passingScore}% pass</span>
                    </div>
                    <Separator />
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
                        {/* Placeholder for attempts */}
                        <span>Active</span>
                      </div>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="icon-sm" onClick={() => loadQuizForEditing(quiz.guid!)} title="Edit"><Pencil className="h-3.5 w-3.5" /></Button>
                        <Button variant="ghost" size="icon-sm" onClick={() => copyQuiz(quiz.guid!)} title="Duplicate"><Copy className="h-3.5 w-3.5" /></Button>
                        <Button variant="ghost" size="icon-sm" onClick={() => viewQuiz(quiz.guid!)} title="Preview as Candidate"><Eye className="h-3.5 w-3.5" /></Button>
                        <Button variant="ghost" size="icon-sm" onClick={() => deleteQuiz(quiz.guid!)} title="Delete" className="text-destructive hover:text-destructive"><Trash2 className="h-3.5 w-3.5" /></Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
              
              {quizzes.length === 0 && (
                 <div className="col-span-3 text-center p-8 text-muted-foreground text-sm border border-dashed rounded-lg">No assessments created yet. Click "Create Quiz" to get started.</div>
              )}
            </div>
          )}
        </TabsContent>

        {/* ── Integrations Tab ── */}
        <TabsContent value="integrations" className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {INTEGRATIONS.map((intg) => (
              <Card key={intg.id}>
                <CardContent className="p-5">
                  <div className="flex items-start gap-3">
                    <div className="text-2xl">{intg.icon}</div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-semibold">{intg.name}</h3>
                        <Switch checked={intg.connected} />
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">{intg.desc}</p>
                      <div className="flex items-center gap-2 mt-2">
                        <Badge variant="outline" className="text-[9px]">{intg.category}</Badge>
                        <Badge variant={intg.connected ? 'success' : 'secondary'} className="text-[9px]">{intg.connected ? 'Connected' : 'Not Connected'}</Badge>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2 mt-3">
                    <Button variant="outline" size="sm" className="flex-1 text-xs">{intg.connected ? 'Configure' : 'Connect'}</Button>
                    {intg.connected && <Button variant="ghost" size="sm" className="text-xs text-destructive">Disconnect</Button>}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
