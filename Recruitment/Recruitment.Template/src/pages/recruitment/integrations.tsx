import { useState } from 'react'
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
  Video, FileText, Brain, Award, Star, Eye, Pencil, Copy,
  ExternalLink, Search, BarChart2,
} from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

/* ══════════════════════════════════════════════════════════════════════════
   QUIZ TYPES
   ══════════════════════════════════════════════════════════════════════════ */

interface QuizQuestion {
  id: string
  text: string
  type: 'multiple-choice' | 'true-false' | 'short-answer' | 'rating'
  options?: string[]
  correctAnswer?: string
  points: number
  timeLimit?: number
}

interface Quiz {
  id: string
  title: string
  description: string
  category: string
  duration: number
  passingScore: number
  questions: QuizQuestion[]
  status: 'draft' | 'active' | 'archived'
  assignedJobs: number
  completions: number
}

/* ── Demo data ─────────────────────────────────────────────────────────── */
const QUIZZES: Quiz[] = [
  {
    id: 'q1', title: 'UI/UX Design Assessment', description: 'Evaluate design thinking, prototyping skills, and user research knowledge.',
    category: 'Design', duration: 30, passingScore: 70, status: 'active', assignedJobs: 3, completions: 45,
    questions: [
      { id: 'qq1', text: 'What is the primary goal of user-centered design?', type: 'multiple-choice', options: ['Making things pretty', 'Solving user problems', 'Following trends', 'Reducing cost'], correctAnswer: 'Solving user problems', points: 10 },
      { id: 'qq2', text: 'A wireframe should include detailed visual design elements.', type: 'true-false', correctAnswer: 'False', points: 5 },
      { id: 'qq3', text: 'Describe your approach to conducting user research.', type: 'short-answer', points: 15 },
      { id: 'qq4', text: 'Rate your proficiency in Figma (1-5)', type: 'rating', points: 5 },
    ],
  },
  {
    id: 'q2', title: 'Technical Screening - Frontend', description: 'JavaScript, React, and web fundamentals assessment.',
    category: 'Engineering', duration: 45, passingScore: 60, status: 'active', assignedJobs: 5, completions: 120,
    questions: [
      { id: 'qq5', text: 'What is the virtual DOM in React?', type: 'multiple-choice', options: ['A database', 'A lightweight copy of the real DOM', 'A CSS framework', 'A testing tool'], correctAnswer: 'A lightweight copy of the real DOM', points: 10 },
      { id: 'qq6', text: 'React hooks can only be called inside class components.', type: 'true-false', correctAnswer: 'False', points: 5 },
    ],
  },
  {
    id: 'q3', title: 'Culture Fit Questionnaire', description: 'Assess alignment with company values and work style.',
    category: 'HR', duration: 15, passingScore: 0, status: 'active', assignedJobs: 8, completions: 200,
    questions: [
      { id: 'qq7', text: 'Describe a situation where you had to adapt to change quickly.', type: 'short-answer', points: 10 },
      { id: 'qq8', text: 'How do you prefer to receive feedback?', type: 'multiple-choice', options: ['Written', 'In-person', 'Video call', 'No preference'], points: 5 },
    ],
  },
  {
    id: 'q4', title: 'Project Management Basics', description: 'Test knowledge of PM methodologies and tools.',
    category: 'Management', duration: 20, passingScore: 65, status: 'draft', assignedJobs: 0, completions: 0,
    questions: [],
  },
]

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

function QuizEditor({ quiz, onClose }: { quiz: Quiz; onClose: () => void }) {
  const [data, setData] = useState(quiz)
  const u = (patch: Partial<Quiz>) => setData((p) => ({ ...p, ...patch }))

  const addQuestion = (type: QuizQuestion['type']) => {
    const q: QuizQuestion = {
      id: `qq${Date.now()}`, text: '', type, points: 10,
      options: type === 'multiple-choice' ? ['Option 1', 'Option 2', 'Option 3', 'Option 4'] : undefined,
    }
    u({ questions: [...data.questions, q] })
  }

  const updateQuestion = (idx: number, patch: Partial<QuizQuestion>) => {
    u({ questions: data.questions.map((q, i) => i === idx ? { ...q, ...patch } : q) })
  }

  const removeQuestion = (idx: number) => {
    u({ questions: data.questions.filter((_, i) => i !== idx) })
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold">{data.id ? 'Edit Quiz' : 'Create Quiz'}</h2>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={onClose}>Cancel</Button>
          <Button size="sm" onClick={() => { toast.success('Quiz saved'); onClose() }}><CheckCircle2 className="mr-2 h-3.5 w-3.5" />Save Quiz</Button>
        </div>
      </div>

      {/* Quiz settings */}
      <Card>
        <CardContent className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5"><Label className="text-xs">Title</Label><Input value={data.title} onChange={(e) => u({ title: e.target.value })} /></div>
            <div className="space-y-1.5"><Label className="text-xs">Category</Label>
              <Select value={data.category} onValueChange={(v) => u({ category: v })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="Design">Design</SelectItem><SelectItem value="Engineering">Engineering</SelectItem><SelectItem value="HR">HR</SelectItem><SelectItem value="Management">Management</SelectItem><SelectItem value="Sales">Sales</SelectItem></SelectContent></Select>
            </div>
          </div>
          <div className="space-y-1.5"><Label className="text-xs">Description</Label><Textarea value={data.description} onChange={(e) => u({ description: e.target.value })} rows={2} /></div>
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-1.5"><Label className="text-xs">Duration (min)</Label><Input type="number" value={data.duration} onChange={(e) => u({ duration: parseInt(e.target.value) || 0 })} /></div>
            <div className="space-y-1.5"><Label className="text-xs">Passing Score (%)</Label><Input type="number" value={data.passingScore} onChange={(e) => u({ passingScore: parseInt(e.target.value) || 0 })} /></div>
            <div className="space-y-1.5"><Label className="text-xs">Status</Label>
              <Select value={data.status} onValueChange={(v) => u({ status: v as any })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="draft">Draft</SelectItem><SelectItem value="active">Active</SelectItem><SelectItem value="archived">Archived</SelectItem></SelectContent></Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Questions */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold">Questions ({data.questions.length})</h3>
          <div className="flex gap-1">
            {(['multiple-choice', 'true-false', 'short-answer', 'rating'] as const).map((t) => (
              <Button key={t} variant="outline" size="sm" className="text-[10px] h-7 capitalize" onClick={() => addQuestion(t)}>
                <Plus className="h-3 w-3 mr-1" />{t.replace('-', ' ')}
              </Button>
            ))}
          </div>
        </div>

        {data.questions.map((q, i) => (
          <Card key={q.id}>
            <CardContent className="p-4 space-y-3">
              <div className="flex items-center gap-2">
                <GripVertical className="h-4 w-4 text-muted-foreground cursor-grab" />
                <Badge variant="outline" className="text-[9px] capitalize">{q.type.replace('-', ' ')}</Badge>
                <span className="text-xs text-muted-foreground">Q{i + 1}</span>
                <div className="flex-1" />
                <div className="flex items-center gap-1">
                  <Input type="number" value={q.points} onChange={(e) => updateQuestion(i, { points: parseInt(e.target.value) || 0 })} className="h-7 w-16 text-xs text-center" />
                  <span className="text-[10px] text-muted-foreground">pts</span>
                </div>
                <Button variant="ghost" size="icon-sm" onClick={() => removeQuestion(i)}><Trash2 className="h-3.5 w-3.5 text-muted-foreground" /></Button>
              </div>

              <Input value={q.text} onChange={(e) => updateQuestion(i, { text: e.target.value })} placeholder="Enter question..." className="text-sm" />

              {q.type === 'multiple-choice' && (
                <div className="space-y-1.5 pl-4">
                  {(q.options || []).map((opt, oi) => (
                    <div key={oi} className="flex items-center gap-2">
                      <input type="radio" name={`q-${q.id}`} checked={q.correctAnswer === opt} onChange={() => updateQuestion(i, { correctAnswer: opt })} className="shrink-0" />
                      <Input value={opt} onChange={(e) => { const opts = [...(q.options || [])]; opts[oi] = e.target.value; updateQuestion(i, { options: opts }) }} className="h-7 text-xs flex-1" />
                      <Button variant="ghost" size="icon-sm" onClick={() => updateQuestion(i, { options: (q.options || []).filter((_, j) => j !== oi) })}><Trash2 className="h-3 w-3 text-muted-foreground" /></Button>
                    </div>
                  ))}
                  <Button variant="ghost" size="sm" className="text-[10px] h-6" onClick={() => updateQuestion(i, { options: [...(q.options || []), `Option ${(q.options?.length || 0) + 1}`] })}><Plus className="h-3 w-3 mr-1" />Add Option</Button>
                </div>
              )}

              {q.type === 'true-false' && (
                <div className="flex gap-3 pl-4">
                  {['True', 'False'].map((v) => (
                    <label key={v} className="flex items-center gap-1.5 text-xs"><input type="radio" name={`q-${q.id}`} checked={q.correctAnswer === v} onChange={() => updateQuestion(i, { correctAnswer: v })} />{v}</label>
                  ))}
                </div>
              )}

              {q.type === 'short-answer' && <p className="text-[10px] text-muted-foreground pl-4">Candidate will type a free-text answer</p>}
              {q.type === 'rating' && <p className="text-[10px] text-muted-foreground pl-4">Candidate will rate on a 1-5 scale</p>}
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

  if (editingQuiz) {
    return (
      <div className="space-y-5">
        <QuizEditor quiz={editingQuiz} onClose={() => setEditingQuiz(null)} />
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
            <Button size="sm" onClick={() => setEditingQuiz({ id: '', title: '', description: '', category: 'Design', duration: 30, passingScore: 60, questions: [], status: 'draft', assignedJobs: 0, completions: 0 })}>
              <Plus className="mr-2 h-3.5 w-3.5" />Create Quiz
            </Button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {QUIZZES.filter((q) => !search || q.title.toLowerCase().includes(search.toLowerCase())).map((quiz) => (
              <Card key={quiz.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-5 space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-sm font-semibold">{quiz.title}</h3>
                      <Badge variant="outline" className="text-[9px] mt-1">{quiz.category}</Badge>
                    </div>
                    <Badge className={cn('text-[9px]', quiz.status === 'active' ? 'bg-green-500' : quiz.status === 'draft' ? 'bg-amber-500' : 'bg-gray-400')} style={{ color: '#fff' }}>
                      {quiz.status}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-2">{quiz.description}</p>
                  <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
                    <span className="flex items-center gap-1"><FileText className="h-3 w-3" />{quiz.questions.length} questions</span>
                    <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{quiz.duration} min</span>
                    <span className="flex items-center gap-1"><Award className="h-3 w-3" />{quiz.passingScore}% pass</span>
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
                      <span>{quiz.assignedJobs} jobs</span>
                      <span>{quiz.completions} completed</span>
                    </div>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon-sm" onClick={() => setEditingQuiz(quiz)}><Pencil className="h-3.5 w-3.5" /></Button>
                      <Button variant="ghost" size="icon-sm"><Copy className="h-3.5 w-3.5" /></Button>
                      <Button variant="ghost" size="icon-sm"><Eye className="h-3.5 w-3.5" /></Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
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
