import { useMemo, useState, useEffect } from 'react'
import {
  Plus, Search, BookOpen, Pencil, Trash2, MoreVertical,
  Clock, BarChart3, Filter, X, Award,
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
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { TutorPortalLayout } from '@/components/layout/tutor-portal-layout'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

export interface MockTest {
  testID: number
  title: string
  category: string
  difficulty: string
  questionsCount: number
  durationMinutes: number
  questionsData: string
  isActive: boolean
}

interface Question {
  id: string
  text: string
  type: 'MCQ' | 'True/False'
  options: string[]
  correct: number
}

const DIFF_COLOR: { [key: string]: string } = {
  Easy: 'bg-green-500/15 text-green-700 dark:text-green-400 border-green-500/30',
  Medium: 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30',
  Hard: 'bg-red-500/15 text-red-700 dark:text-red-400 border-red-500/30',
}

export default function TutorMockTestsPage() {
  const [tests, setTests] = useState<MockTest[]>([])
  const [tab, setTab] = useState('all')
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState<MockTest | null>(null)
  const [creating, setCreating] = useState(false)

  useEffect(() => {
    fetchTests()
  }, [])

  const fetchTests = async () => {
    try {
      const response = await fetch('http://localhost:5238/api/MockTest/GetAll')
      const data = await response.json()
      if (data.success) {
        setTests(data.data)
      }
    } catch (error) {
      console.error('Error fetching tests:', error)
      toast.error('Failed to fetch tests')
    }
  }

  const filtered = useMemo(() => tests.filter(t => {
    if (tab !== 'all' && t.difficulty !== tab) return false
    if (search && !t.title.toLowerCase().includes(search.toLowerCase())) return false
    return true
  }), [tests, tab, search])

  const handleDelete = async (id: number) => {
    try {
      const response = await fetch(`http://localhost:5238/api/MockTest/Delete/${id}`, {
        method: 'DELETE'
      })
      const data = await response.json()
      if (data.success) {
        setTests(prev => prev.filter(t => t.testID !== id))
        toast.success('Test deleted')
      } else {
        toast.error(data.message || 'Failed to delete test')
      }
    } catch (error) {
      console.error('Error deleting test:', error)
      toast.error('Error deleting test')
    }
  }

  return (
    <TutorPortalLayout
      title="Mock Tests"
      subtitle="Create and manage practice tests for students"
      actions={
        <Button size="sm" onClick={() => setCreating(true)}>
          <Plus className="mr-1.5 h-3.5 w-3.5" />New Test
        </Button>
      }
    >
      <Tabs value={tab} onValueChange={setTab} className="mb-4">
        <TabsList>
          <TabsTrigger value="all" className="text-xs">All ({tests.length})</TabsTrigger>
          <TabsTrigger value="Easy" className="text-xs">Easy ({tests.filter(t => t.difficulty === 'Easy').length})</TabsTrigger>
          <TabsTrigger value="Medium" className="text-xs">Medium ({tests.filter(t => t.difficulty === 'Medium').length})</TabsTrigger>
          <TabsTrigger value="Hard" className="text-xs">Hard ({tests.filter(t => t.difficulty === 'Hard').length})</TabsTrigger>
        </TabsList>
      </Tabs>

      <Card className="mb-4">
        <CardContent className="p-3">
          <div className="relative">
            <Search className="h-3.5 w-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search tests…" className="h-9 pl-8 text-xs" />
          </div>
        </CardContent>
      </Card>

      <div className="space-y-3">
        {filtered.map(t => (
          <Card key={t.testID} className="hover:border-primary/40 transition-colors">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="h-12 w-12 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
                <BookOpen className="h-5 w-5 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-sm font-semibold">{t.title}</p>
                  <Badge variant="outline" className={cn('text-[10px]', DIFF_COLOR[t.difficulty] || '')}>{t.difficulty}</Badge>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">{t.category}</p>
                <div className="flex items-center gap-4 mt-1.5 text-[10px] text-muted-foreground">
                  <span className="flex items-center gap-1"><BarChart3 className="h-3 w-3" />{t.questionsCount} questions</span>
                  <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{t.durationMinutes} mins</span>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Button variant="outline" size="sm" className="h-7 text-xs" onClick={() => setEditing(t)}>
                  <Pencil className="h-3 w-3 mr-1" />Edit
                </Button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button size="icon-sm" variant="ghost"><MoreVertical className="h-4 w-4" /></Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem className="text-xs text-destructive" onClick={() => handleDelete(t.testID)}>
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
            <p className="text-sm text-muted-foreground">No tests match this filter</p>
            <Button size="sm" variant="outline" className="mt-3" onClick={() => setCreating(true)}>
              <Plus className="h-3.5 w-3.5 mr-1" />Create your first test
            </Button>
          </div>
        )}
      </div>

      <TestSheet
        open={!!editing || creating}
        initial={editing || undefined}
        onClose={() => { setEditing(null); setCreating(false) }}
        onSave={() => { setEditing(null); setCreating(false); fetchTests() }}
      />
    </TutorPortalLayout>
  )
}

interface TestSheetProps {
  open: boolean
  initial?: MockTest
  onClose: () => void
  onSave: () => void
}

function TestSheet({ open, initial, onClose, onSave }: TestSheetProps) {
  const [form, setForm] = useState<Partial<MockTest>>({
    testID: 0,
    title: '',
    category: '',
    difficulty: 'Medium',
    durationMinutes: 0,
    isActive: true
  })

  const [questions, setQuestions] = useState<Question[]>([])
  const [questionTypes, setQuestionTypes] = useState<string[]>(['MCQ', 'True/False'])
  const [submitted, setSubmitted] = useState(false)

  const [invalidFields, setInvalidFields] = useState<Record<string, boolean>>({})

  const handleRequiredKeyDown = (fieldName: string, label: string, value: any, event: React.KeyboardEvent<any>) => {
    if (event.key === 'Tab') {
      if (!value || (typeof value === 'string' && !value.trim()) || (typeof value === 'number' && value <= 0)) {
        event.preventDefault();
        toast.error(`${label} is required`);
        setInvalidFields(prev => ({ ...prev, [fieldName]: true }));
      }
    }
  };

  const handleQuestionKeyDown = (index: number, value: string, event: React.KeyboardEvent<any>) => {
    if (event.key === 'Tab') {
      if (!value || !value.trim()) {
        event.preventDefault();
        toast.error(`Question ${index + 1} text is required`);
        setInvalidFields(prev => ({ ...prev, [`q_${index}`]: true }));
      }
    }
  };

  const handleOptionKeyDown = (qIndex: number, oIndex: number, value: string, event: React.KeyboardEvent<any>) => {
    if (event.key === 'Tab') {
      if (!value || !value.trim()) {
        event.preventDefault();
        toast.error(`Option ${String.fromCharCode(65 + oIndex)} in Question ${qIndex + 1} cannot be empty`);
        setInvalidFields(prev => ({ ...prev, [`q_${qIndex}_opt_${oIndex}`]: true }));
      }
    }
  };

  const handleRequiredSoftBlur = (fieldName: string, value: any) => {
    if (!value || (typeof value === 'string' && !value.trim()) || (typeof value === 'number' && value <= 0)) {
      setInvalidFields(prev => ({ ...prev, [fieldName]: true }));
    } else {
      setInvalidFields(prev => ({ ...prev, [fieldName]: false }));
    }
  };

  const handleQuestionSoftBlur = (index: number, value: string) => {
    if (!value || !value.trim()) {
      setInvalidFields(prev => ({ ...prev, [`q_${index}`]: true }));
    } else {
      setInvalidFields(prev => ({ ...prev, [`q_${index}`]: false }));
    }
  };

  const handleOptionSoftBlur = (qIndex: number, oIndex: number, value: string) => {
    if (!value || !value.trim()) {
      setInvalidFields(prev => ({ ...prev, [`q_${qIndex}_opt_${oIndex}`]: true }));
    } else {
      setInvalidFields(prev => ({ ...prev, [`q_${qIndex}_opt_${oIndex}`]: false }));
    }
  };

  useEffect(() => {
    const fetchQuestionTypes = async () => {
      try {
        const response = await fetch('http://localhost:5238/api/MockTest/QuestionTypes')
        const data = await response.json()
        if (data.success && data.data) {
          setQuestionTypes(data.data.map((r: any) => r.lookupValue))
        }
      } catch (e) {
        console.error(e)
      }
    }
    fetchQuestionTypes()
  }, [])

  useEffect(() => {
    setSubmitted(false)
    setInvalidFields({})
    if (initial) {
      setForm(initial)
      try {
        const parsed = JSON.parse(initial.questionsData || '[]')
        const normalized = parsed.map((q: any) => ({
          ...q,
          type: q.type || 'MCQ'
        }))
        setQuestions(normalized)
      } catch (e) {
        setQuestions([])
      }
    } else {
      setForm({
        testID: 0,
        title: '',
        category: '',
        difficulty: 'Medium',
        durationMinutes: 0,
        isActive: true
      })
      setQuestions([{ id: 'q_1', text: '', type: 'MCQ', options: ['', '', '', ''], correct: 0 }])
    }
  }, [initial, open])

  const addQuestion = () => {
    setQuestions([...questions, { id: `q_${Date.now()}`, text: '', type: 'MCQ', options: ['', '', '', ''], correct: 0 }])
  }

  const updateQuestion = (index: number, field: keyof Question, value: any) => {
    const updated = [...questions]
    updated[index] = { ...updated[index], [field]: value }
    
    // If type changes to True/False, reset options
    if (field === 'type' && value === 'True/False') {
      updated[index].options = ['True', 'False']
      updated[index].correct = 0
    } else if (field === 'type' && value === 'MCQ') {
      updated[index].options = ['', '', '', '']
      updated[index].correct = 0
    }
    
    setQuestions(updated)
  }

  const updateOption = (qIndex: number, oIndex: number, value: string) => {
    const updated = [...questions]
    updated[qIndex].options[oIndex] = value
    setQuestions(updated)
  }

  const addOption = (qIndex: number) => {
    const updated = [...questions]
    updated[qIndex].options.push('')
    setQuestions(updated)
  }

  const removeOption = (qIndex: number, oIndex: number) => {
    const updated = [...questions]
    if (updated[qIndex].options.length > 2) {
      updated[qIndex].options = updated[qIndex].options.filter((_, i) => i !== oIndex)
      if (updated[qIndex].correct >= updated[qIndex].options.length) {
        updated[qIndex].correct = 0
      }
      setQuestions(updated)
    } else {
      toast.error('At least 2 options are required')
    }
  }

  const deleteQuestion = (index: number) => {
    setQuestions(questions.filter((_, i) => i !== index))
  }

  const handleSubmit = async () => {
    setSubmitted(true)

    if (!form.title || !form.title.trim()) {
      toast.error('Title is required')
      return
    }
    if (!form.category || !form.category.trim()) {
      toast.error('Category is required')
      return
    }
    if (!form.difficulty) {
      toast.error('Difficulty is required')
      return
    }
    if (!form.durationMinutes || form.durationMinutes <= 0) {
      toast.error('Please select a valid duration')
      return
    }
    if (!questions || questions.length === 0) {
      toast.error('At least one question is required')
      return
    }

    for (let qIndex = 0; qIndex < questions.length; qIndex++) {
      const q = questions[qIndex]
      if (!q.text || !q.text.trim()) {
        toast.error(`Question ${qIndex + 1} text is required`)
        return
      }
      if (!q.options || q.options.length < 2) {
        toast.error(`Question ${qIndex + 1} must have at least 2 options`)
        return
      }
      for (let oIndex = 0; oIndex < q.options.length; oIndex++) {
        const opt = q.options[oIndex]
        if (!opt || !opt.trim()) {
          toast.error(`Option ${String.fromCharCode(65 + oIndex)} in Question ${qIndex + 1} cannot be empty`)
          return
        }
      }
    }

    try {
      const response = await fetch('http://localhost:5238/api/MockTest/AddEdit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          questionsData: JSON.stringify(questions),
          questionsCount: questions.length,
          createdByTutorID: 1 // Hardcoded for now
        })
      })
      const data = await response.json()
      if (data.success) {
        toast.success(initial ? 'Test updated' : 'Test created')
        onSave()
      } else {
        toast.error(data.message || 'Failed to save test')
      }
    } catch (error) {
      console.error('Error saving test:', error)
      toast.error('Error saving test')
    }
  }

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="w-[500px] sm:max-w-[500px] p-0 flex flex-col">
        <SheetHeader className="px-5 py-4 border-b shrink-0">
          <SheetTitle className="text-base">{initial ? 'Edit Test' : 'New Test'}</SheetTitle>
          <SheetDescription className="text-xs">
            Create a mock test with dynamic questions.
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
          <div className="space-y-1.5">
            <Label className="text-xs">Title *</Label>
            <Input 
              value={form.title} 
              onChange={(e) => {
                setForm({ ...form, title: e.target.value });
                if (e.target.value.trim()) {
                  setInvalidFields(prev => ({ ...prev, title: false }));
                }
              }} 
              onBlur={() => handleRequiredSoftBlur('title', form.title)}
              onKeyDown={(e) => handleRequiredKeyDown('title', 'Title', form.title, e)}
              placeholder="e.g. JavaScript Basics" 
              className={cn(
                "h-9 text-xs transition-colors", 
                (invalidFields['title'] || (submitted && (!form.title || !form.title.trim()))) && "border-destructive focus-visible:ring-destructive"
              )} 
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs">Category *</Label>
            <Input 
              value={form.category} 
              onChange={(e) => {
                setForm({ ...form, category: e.target.value });
                if (e.target.value.trim()) {
                  setInvalidFields(prev => ({ ...prev, category: false }));
                }
              }} 
              onBlur={() => handleRequiredSoftBlur('category', form.category)}
              onKeyDown={(e) => handleRequiredKeyDown('category', 'Category', form.category, e)}
              placeholder="e.g. Programming" 
              className={cn(
                "h-9 text-xs transition-colors", 
                (invalidFields['category'] || (submitted && (!form.category || !form.category.trim()))) && "border-destructive focus-visible:ring-destructive"
              )} 
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Difficulty *</Label>
              <Select value={form.difficulty} onValueChange={(v) => setForm({ ...form, difficulty: v })}>
                <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Easy" className="text-xs">Easy</SelectItem>
                  <SelectItem value="Medium" className="text-xs">Medium</SelectItem>
                  <SelectItem value="Hard" className="text-xs">Hard</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Duration (mins) *</Label>
              <Select value={form.durationMinutes ? form.durationMinutes.toString() : ''} onValueChange={(v) => setForm({ ...form, durationMinutes: Number(v) })}>
                <SelectTrigger 
                  className={cn(
                    "h-9 text-xs transition-colors", 
                    (invalidFields['durationMinutes'] || (submitted && (!form.durationMinutes || form.durationMinutes <= 0))) && "border-destructive focus-visible:ring-destructive"
                  )}
                  onBlur={() => handleRequiredSoftBlur('durationMinutes', form.durationMinutes)}
                  onKeyDown={(e) => handleRequiredKeyDown('durationMinutes', 'Duration', form.durationMinutes, e)}
                >
                  <SelectValue placeholder="Select duration" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="15" className="text-xs">15 mins</SelectItem>
                  <SelectItem value="30" className="text-xs">30 mins</SelectItem>
                  <SelectItem value="45" className="text-xs">45 mins</SelectItem>
                  <SelectItem value="60" className="text-xs">1 hour (60 mins)</SelectItem>
                  <SelectItem value="90" className="text-xs">1.5 hours (90 mins)</SelectItem>
                  <SelectItem value="120" className="text-xs">2 hours (120 mins)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="border-t pt-4">
            <div className="flex items-center justify-between mb-3">
              <Label className="text-sm font-semibold flex items-center gap-2"><Award className="h-4 w-4" />Questions ({questions.length})</Label>
              <Button type="button" size="sm" onClick={addQuestion} className="h-8 text-xs">
                <Plus className="mr-1 h-3.5 w-3.5" />Add question
              </Button>
            </div>

            <div className="space-y-4">
              {questions.map((q, qIndex) => (
                <div key={q.id} className="rounded-lg border p-4 bg-muted/20">
                  <div className="flex items-center gap-2 mb-3">
                    <Badge variant="outline" className="text-[10px]">Q{qIndex + 1}</Badge>
                    <Select value={q.type} onValueChange={(v) => updateQuestion(qIndex, 'type', v)}>
                      <SelectTrigger className="h-7 text-[10px] w-[100px]"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {questionTypes.map((type) => (
                          <SelectItem key={type} value={type} className="text-xs">{type}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Input
                      value={q.text}
                      onChange={(e) => {
                        updateQuestion(qIndex, 'text', e.target.value);
                        if (e.target.value.trim()) {
                          setInvalidFields(prev => ({ ...prev, [`q_${qIndex}`]: false }));
                        }
                      }}
                      onBlur={() => handleQuestionSoftBlur(qIndex, q.text)}
                      onKeyDown={(e) => handleQuestionKeyDown(qIndex, q.text, e)}
                      placeholder="Question text"
                      className={cn(
                        "h-9 text-xs flex-1 transition-colors", 
                        (invalidFields[`q_${qIndex}`] || (submitted && (!q.text || !q.text.trim()))) && "border-destructive focus-visible:ring-destructive"
                      )}
                    />
                    <Button size="icon-sm" variant="ghost" className="text-destructive" onClick={() => deleteQuestion(qIndex)}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                  
                  <RadioGroup value={q.correct.toString()} onValueChange={(v) => updateQuestion(qIndex, 'correct', Number(v))}>
                    <div className="space-y-2">
                      {q.options.map((opt, oi) => (
                        <div key={oi} className="flex items-center gap-2">
                          <RadioGroupItem value={oi.toString()} id={`${q.id}-${oi}`} />
                          <Input
                            value={opt}
                            onChange={(e) => {
                              updateOption(qIndex, oi, e.target.value);
                              if (e.target.value.trim()) {
                                setInvalidFields(prev => ({ ...prev, [`q_${qIndex}_opt_${oi}`]: false }));
                              }
                            }}
                            onBlur={() => handleOptionSoftBlur(qIndex, oi, opt)}
                            onKeyDown={(e) => handleOptionKeyDown(qIndex, oi, opt, e)}
                            placeholder={`Option ${String.fromCharCode(65 + oi)}`}
                            className={cn(
                              "h-8 text-xs flex-1 transition-colors", 
                              (invalidFields[`q_${qIndex}_opt_${oi}`] || (submitted && (!opt || !opt.trim()))) && "border-destructive focus-visible:ring-destructive"
                            )}
                            disabled={q.type === 'True/False'}
                          />
                          {q.correct === oi && <Badge className="text-[9px] bg-green-500/15 text-green-700 dark:text-green-400 hover:bg-green-500/15">Correct</Badge>}
                          {q.type === 'MCQ' && q.options.length > 2 && (
                            <Button size="icon-sm" variant="ghost" className="text-muted-foreground hover:text-destructive h-7 w-7" onClick={() => removeOption(qIndex, oi)}>
                              <X className="h-3 w-3" />
                            </Button>
                          )}
                        </div>
                      ))}
                    </div>
                  </RadioGroup>

                  {q.type === 'MCQ' && (
                    <Button type="button" size="sm" variant="ghost" className="mt-2 h-7 text-[10px] text-primary" onClick={() => addOption(qIndex)}>
                      <Plus className="h-3 w-3 mr-1" />Add Option
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="border-t px-5 py-3 flex gap-2 shrink-0">
          <Button variant="outline" className="flex-1" onClick={onClose}>Cancel</Button>
          <Button className="flex-1" onClick={handleSubmit}>{initial ? 'Save changes' : 'Create test'}</Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}
