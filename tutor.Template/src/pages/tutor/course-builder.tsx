import { useMemo, useState, useEffect } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import {
  ChevronLeft, Save, Send, Plus, Trash2, GripVertical,
  PlayCircle, FileText, ListChecks, Image, Settings, DollarSign,
  Tag, Award, Sparkles, Upload, Video, Pencil, Eye,
  ClipboardCheck, AlertCircle, Clock,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Switch } from '@/components/ui/switch'
import { TutorPortalLayout } from '@/components/layout/tutor-portal-layout'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { CouponSheet, type Coupon } from '@/pages/tutor/coupons'
import { RichEditor } from '@/components/ui/rich-editor'
import {
  LessonEditor, createLesson, lessonSummary,
  type Lesson, type LessonType, type QuizLesson, type QuizQuestion,
} from '@/pages/tutor/lesson-editor'

interface Section { id: string; title: string; lessons: Lesson[] }
interface ExamQuestion { id: string; text: string; options: string[]; correct: number }
interface MockTest {
  id: string
  title: string
  description: string
  questionCount: number
  timeLimitMinutes: number
  passMark: number
  required: boolean
}

const STARTER: Section[] = [
  {
    id: 's1', title: 'Section 1: Introduction', lessons: [
      { id: 'l1', type: 'video', title: 'Welcome to the course', source: 'upload', videoUrl: '', duration: '5:00', resources: [], isPreview: true },
      { id: 'l2', type: 'video', title: 'Course overview', source: 'upload', videoUrl: '', duration: '8:00', resources: [] },
    ],
  },
]

export default function TutorCourseBuilderPage() {
  const { id } = useParams()
  const isNew = !id || id === 'new'
  const navigate = useNavigate()

  const [tab, setTab] = useState('basic')
  const [sections, setSections] = useState<Section[]>(isNew ? STARTER : [])
  const [exam, setExam] = useState<ExamQuestion[]>([
    { id: 'q1', text: 'Sample question?', options: ['Option A', 'Option B', 'Option C', 'Option D'], correct: 0 },
  ])
  const [coupons, setCoupons] = useState<Coupon[]>([])
  const [couponSheetOpen, setCouponSheetOpen] = useState(false)
  const currentCourseId = id || 'new'
  const [meta, setMeta] = useState({
    title: isNew ? '' : 'React.js — From Zero to Pro',
    subtitle: '',
    description: '',
    category: '',
    level: 'Beginner',
    language: 'English',
    price: 1499,
    discount: 0,
    certificateEnabled: true,
    examPassMark: 70,
    requireMockTest: false,
  })
  const [mockTests, setMockTests] = useState<MockTest[]>([])
  const [editingMockId, setEditingMockId] = useState<string | null>(null)

  // Lesson editor state
  const [editorOpen, setEditorOpen] = useState(false)
  const [editingLesson, setEditingLesson] = useState<Lesson | null>(null)
  const [editingSectionId, setEditingSectionId] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    if (isNew) return
    const fetchData = async () => {
      try {
        const metaRes = await fetch(`${import.meta.env.VITE_TUTOR_API_URL}/Course/GetById/${id}`)
        if (metaRes.ok) {
          const data = await metaRes.json()
          if (data.success) {
            const c = data.data
            setMeta(prev => ({
              ...prev,
              title: c.title || '',
              subtitle: c.subTitle || '',
              description: c.description || '',
              category: c.category || '',
              level: c.level || 'Beginner',
              language: c.language || 'English',
              price: c.price || 0,
              discount: c.discountPercentage || 0,
              certificateEnabled: c.certificateEnabled || false,
              examPassMark: c.examPassMark || 70,
              requireMockTest: c.mockTestEnabled || false,
            }))
          }
        }

        const buildRes = await fetch(`${import.meta.env.VITE_TUTOR_API_URL}/CourseBuild/${id}/full`)
        if (buildRes.ok) {
          const data = await buildRes.json()
          if (data.success) {
            const b = data.data
            if (b.sections && b.sections.length > 0) {
              setSections(b.sections.map((s: any) => ({
                id: s.sectionID.toString(),
                title: s.sectionTitle,
                lessons: s.lessons.map((l: any) => ({
                  id: l.lessonID.toString(),
                  type: l.lessonType,
                  title: l.lessonTitle,
                  duration: l.durationSeconds ? `${Math.floor(l.durationSeconds / 60)}:${(l.durationSeconds % 60).toString().padStart(2, '0')}` : undefined,
                  readingMinutes: l.estimatedMinutes || 0,
                  isPreview: l.isPreview || false,
                  videoUrl: l.videoUrl || '',
                  source: l.videoSource || 'upload',
                  content: l.readingContent || '',
                  questions: [] // Basic mapping for quiz
                }))
              })))
            }
            if (b.finalExam && b.finalExam.questions && b.finalExam.questions.length > 0) {
              setExam(b.finalExam.questions.map((q: any) => ({
                id: q.examQuestionID.toString(),
                text: q.questionText,
                options: q.options.map((o: any) => o.optionText),
                correct: q.options.findIndex((o: any) => o.isCorrect)
              })))
              setMeta(prev => ({ ...prev, examPassMark: b.finalExam.passMark, certificateEnabled: b.finalExam.certificateEnabled }))
            }
          }
        }
      } catch (e) {
        console.error("Failed to load course", e)
        toast.error("Failed to load course details")
      }
    }
    fetchData()
  }, [id, isNew])

  const totalLessons = sections.reduce((s, sec) => s + sec.lessons.length, 0)
  const totalDurationMinutes = useMemo(() => {
    let mins = 0
    sections.forEach(sec => sec.lessons.forEach(l => {
      if (l.type === 'video' && l.duration) {
        const [m, s] = l.duration.split(':').map(Number)
        if (!isNaN(m)) mins += m + (s || 0) / 60
      }
      if (l.type === 'reading') mins += l.readingMinutes
    }))
    return Math.round(mins)
  }, [sections])

  const addSection = () => setSections([...sections, { id: `s${Date.now()}`, title: `Section ${sections.length + 1}`, lessons: [] }])
  const removeSection = (id: string) => setSections(sections.filter(s => s.id !== id))
  const renameSection = (id: string, title: string) => setSections(sections.map(s => s.id === id ? { ...s, title } : s))

  const openNewLesson = (sectionId: string, type: LessonType) => {
    setEditingLesson(createLesson(type))
    setEditingSectionId(sectionId)
    setEditorOpen(true)
  }
  const openEditLesson = (sectionId: string, lesson: Lesson) => {
    setEditingLesson(lesson)
    setEditingSectionId(sectionId)
    setEditorOpen(true)
  }
  const handleLessonSave = (lesson: Lesson) => {
    if (!editingSectionId) return
    setSections(prev => prev.map(s => {
      if (s.id !== editingSectionId) return s
      const exists = s.lessons.some(l => l.id === lesson.id)
      return { ...s, lessons: exists ? s.lessons.map(l => l.id === lesson.id ? lesson : l) : [...s.lessons, lesson] }
    }))
    setEditorOpen(false)
    setEditingLesson(null)
    setEditingSectionId(null)
    toast.success('Lesson saved')
  }
  const removeLesson = (sectionId: string, lessonId: string) => {
    setSections(prev => prev.map(s => s.id === sectionId ? { ...s, lessons: s.lessons.filter(l => l.id !== lessonId) } : s))
  }
  const duplicateLesson = (sectionId: string, lesson: Lesson) => {
    const copy: Lesson = { ...lesson, id: `l${Date.now()}`, title: `${lesson.title} (copy)` }
    setSections(prev => prev.map(s => s.id === sectionId ? { ...s, lessons: [...s.lessons, copy] } : s))
    toast.success('Lesson duplicated')
  }

  const addExamQ = () => setExam([...exam, { id: `q${Date.now()}`, text: 'New question', options: ['', '', '', ''], correct: 0 }])

  /* Mock tests */
  const addMockTest = () => {
    const t: MockTest = {
      id: `m${Date.now()}`,
      title: `Mock test ${mockTests.length + 1}`,
      description: '',
      questionCount: 10,
      timeLimitMinutes: 20,
      passMark: 60,
      required: true,
    }
    setMockTests([...mockTests, t])
    setEditingMockId(t.id)
  }
  const updateMock = (id: string, patch: Partial<MockTest>) =>
    setMockTests(mockTests.map(m => m.id === id ? { ...m, ...patch } : m))
  const removeMock = (id: string) => setMockTests(mockTests.filter(m => m.id !== id))

  const handleSaveDraft = async () => {
    try {
      setIsSaving(true)
      const courseReq = {
        courseId: isNew ? 0 : Number(id),
        title: meta.title,
        subTitle: meta.subtitle,
        description: meta.description,
        category: meta.category,
        level: meta.level,
        language: meta.language,
        price: meta.price,
        discountPercentage: meta.discount,
        certificateEnabled: meta.certificateEnabled,
        examPassMark: meta.examPassMark,
        mockTestEnabled: meta.requireMockTest,
        createdBy: "Admin"
      }
      
      const res = await fetch(`${import.meta.env.VITE_TUTOR_API_URL}/Course/AddEdit`, {
         method: 'POST',
         headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify(courseReq)
      })
      if (!res.ok) throw new Error("Failed to save course info")
      const result = await res.json()
      if (!result.success) throw new Error(result.message)
      
      const newCourseId = result.data?.courseId || result.courseId || Number(id)
      
      for (let i = 0; i < sections.length; i++) {
         const s = sections[i]
         const sectionReq = {
            sectionId: s.id.startsWith('s') ? 0 : Number(s.id),
            courseId: newCourseId,
            title: s.title,
            sortOrder: i
         }
         const secRes = await fetch(`${import.meta.env.VITE_TUTOR_API_URL}/CourseBuild/${newCourseId}/sections`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(sectionReq)
         })
         if (secRes.ok) {
             const secData = await secRes.json()
             const savedSectionId = secData.data?.sectionID || secData.sectionID || sectionReq.sectionId
             
             for (let j = 0; j < s.lessons.length; j++) {
                 const l = s.lessons[j]
                 let durationSecs = 0
                 if (l.type === 'video' && (l as any).duration) {
                     const parts = (l as any).duration.split(':')
                     durationSecs = parseInt(parts[0] || '0') * 60 + parseInt(parts[1] || '0')
                 }
                 const lessonReq = {
                     lessonId: l.id.startsWith('l') ? 0 : Number(l.id),
                     sectionId: savedSectionId,
                     courseId: newCourseId,
                     title: l.title,
                     lessonType: l.type,
                     sortOrder: j,
                     isPreview: l.isPreview || false,
                     videoSource: l.type === 'video' ? (l as any).source : null,
                     videoUrl: l.type === 'video' ? (l as any).videoUrl : null,
                     durationSeconds: l.type === 'video' ? durationSecs : null,
                     content: l.type === 'reading' ? (l as any).content : null,
                     estimatedMinutes: l.type === 'reading' ? (l as any).readingMinutes : null,
                 }
                 await fetch(`${import.meta.env.VITE_TUTOR_API_URL}/CourseBuild/${newCourseId}/lessons/${l.type}`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(lessonReq)
                 })
             }
         }
      }
      
      toast.success('Draft saved successfully!')
      if (isNew && newCourseId) {
         navigate(`/tutor/courses/${newCourseId}/build`)
      }
    } catch (e: any) {
      console.error(e)
      toast.error(e.message || "Failed to save draft")
    } finally {
      setIsSaving(false)
    }
  }

  const handleSubmitReview = async () => {
     await handleSaveDraft()
     if (isNew) return // Wait for reload
     try {
         const res = await fetch(`${import.meta.env.VITE_TUTOR_API_URL}/CourseBuild/${id}/publish`, {
             method: 'PATCH',
             headers: { 'Content-Type': 'application/json' },
             body: JSON.stringify({ action: 'submit-for-review', updatedBy: 'Admin' })
         })
         if (res.ok) {
             toast.success('Sent for review')
         } else {
             toast.error('Failed to submit for review')
         }
     } catch (e) {
         console.error(e)
     }
  }

  return (
    <TutorPortalLayout
      title={isNew ? 'Create new course' : meta.title || 'Edit course'}
      subtitle={`${sections.length} sections · ${totalLessons} lessons · ${totalDurationMinutes} min`}
      actions={
        <div className="flex gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link to="/tutor/courses"><ChevronLeft className="h-3.5 w-3.5 mr-1" />Back to My Courses</Link>
          </Button>
          <Button variant="outline" size="sm" onClick={handleSaveDraft} disabled={isSaving}>
            <Save className="mr-1.5 h-3.5 w-3.5" />{isSaving ? 'Saving...' : 'Save draft'}
          </Button>
          <Button size="sm" onClick={handleSubmitReview} disabled={isSaving}>
            <Send className="mr-1.5 h-3.5 w-3.5" />Submit for review
          </Button>
        </div>
      }
    >
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="grid grid-cols-5 w-full max-w-3xl">
          <TabsTrigger value="basic" className="text-xs">Basic info</TabsTrigger>
          <TabsTrigger value="curriculum" className="text-xs">Curriculum</TabsTrigger>
          <TabsTrigger value="exam" className="text-xs">Final exam</TabsTrigger>
          <TabsTrigger value="pricing" className="text-xs">Pricing</TabsTrigger>
          <TabsTrigger value="settings" className="text-xs">Settings</TabsTrigger>
        </TabsList>

        {/* BASIC INFO */}
        <TabsContent value="basic" className="mt-4">
          <div className="grid gap-4 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader className="pb-2"><CardTitle className="text-sm">Course details</CardTitle></CardHeader>
              <CardContent className="grid gap-3">
                <div>
                  <Label className="text-xs">Course title</Label>
                  <Input value={meta.title} onChange={(e) => setMeta({ ...meta, title: e.target.value })} placeholder="e.g. The Complete React Bootcamp" className="mt-1 h-9 text-xs" />
                </div>
                <div>
                  <Label className="text-xs">Subtitle</Label>
                  <Input value={meta.subtitle} onChange={(e) => setMeta({ ...meta, subtitle: e.target.value })} placeholder="What students will learn in one line" className="mt-1 h-9 text-xs" />
                </div>
                <div>
                  {(() => {
                    const plain = meta.description.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').trim()
                    const words = plain ? plain.split(/\s+/).length : 0
                    const over = words > 500
                    return (
                      <>
                        <div className="flex items-center justify-between">
                          <Label className="text-xs">Description</Label>
                          <span className={cn('text-[10px] tabular-nums', over ? 'text-destructive font-medium' : 'text-muted-foreground')}>
                            {words}/500 words
                          </span>
                        </div>
                        <p className="text-[10px] text-muted-foreground mt-0.5 mb-1.5">
                          Use formatting to highlight outcomes, prerequisites, and what students will build.
                        </p>
                        <RichEditor
                          variant="rich"
                          value={meta.description}
                          onChange={(v) => setMeta({ ...meta, description: v })}
                          placeholder="Describe what students will achieve, the topics covered, and who this course is for…"
                        />
                        {over && (
                          <p className="text-[10px] text-destructive mt-1">
                            Limit exceeded by {words - 500} word{words - 500 !== 1 ? 's' : ''} — please shorten.
                          </p>
                        )}
                      </>
                    )
                  })()}
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <Label className="text-xs">Category</Label>
                    <Select value={meta.category} onValueChange={(v) => setMeta({ ...meta, category: v })}>
                      <SelectTrigger className="mt-1 h-9 text-xs"><SelectValue placeholder="Select" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="webdev">Web Development</SelectItem>
                        <SelectItem value="programming">Programming</SelectItem>
                        <SelectItem value="data">Data Science</SelectItem>
                        <SelectItem value="design">Design</SelectItem>
                        <SelectItem value="cloud">Cloud</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-xs">Level</Label>
                    <Select value={meta.level} onValueChange={(v) => setMeta({ ...meta, level: v })}>
                      <SelectTrigger className="mt-1 h-9 text-xs"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Beginner">Beginner</SelectItem>
                        <SelectItem value="Intermediate">Intermediate</SelectItem>
                        <SelectItem value="Advanced">Advanced</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-xs">Language</Label>
                    <Select value={meta.language} onValueChange={(v) => setMeta({ ...meta, language: v })}>
                      <SelectTrigger className="mt-1 h-9 text-xs"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="English">English</SelectItem>
                        <SelectItem value="Hindi">Hindi</SelectItem>
                        <SelectItem value="Spanish">Spanish</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><Image className="h-4 w-4" />Cover image</CardTitle></CardHeader>
              <CardContent>
                <div className="aspect-video rounded-md border-2 border-dashed flex flex-col items-center justify-center bg-muted/30">
                  <Upload className="h-8 w-8 text-muted-foreground mb-2" />
                  <p className="text-xs text-muted-foreground">Click or drop image</p>
                  <p className="text-[10px] text-muted-foreground">1280×720 recommended</p>
                </div>
                <p className="text-[10px] text-muted-foreground mt-3">High-quality covers convert 3× more browsers into students.</p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* CURRICULUM */}
        <TabsContent value="curriculum" className="mt-4">
          <Card>
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-sm">Course curriculum</CardTitle>
                <p className="text-[10px] text-muted-foreground mt-0.5">
                  {sections.length} sections · {totalLessons} lessons · {totalDurationMinutes} min total
                </p>
              </div>
              <Button size="sm" onClick={addSection}><Plus className="mr-1 h-3.5 w-3.5" />Add section</Button>
            </CardHeader>
            <CardContent className="space-y-3">
              {sections.map((sec) => (
                <SectionCard
                  key={sec.id}
                  section={sec}
                  onRename={(t) => renameSection(sec.id, t)}
                  onRemove={() => removeSection(sec.id)}
                  onEditLesson={(l) => openEditLesson(sec.id, l)}
                  onRemoveLesson={(lid) => removeLesson(sec.id, lid)}
                  onDuplicateLesson={(l) => duplicateLesson(sec.id, l)}
                  onAddLesson={(type) => openNewLesson(sec.id, type)}
                />
              ))}
              {sections.length === 0 && (
                <div className="rounded-md border border-dashed p-8 text-center">
                  <ListChecks className="h-8 w-8 text-muted-foreground/30 mx-auto mb-2" />
                  <p className="text-xs text-muted-foreground">No sections yet</p>
                  <Button size="sm" className="mt-3" onClick={addSection}><Plus className="mr-1 h-3.5 w-3.5" />Add your first section</Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* EXAM */}
        <TabsContent value="exam" className="mt-4">
          {/* Pre-exam mock test toggle */}
          <Card className="mb-4">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <ClipboardCheck className="h-4 w-4" />Practice before final exam
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-start justify-between gap-4 p-3 rounded-md border bg-muted/20">
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium">Require students to attempt a mock test first</p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    Students must pass at least one mock test before unlocking the final certification exam.
                    Helps reduce failed attempts and builds confidence.
                  </p>
                </div>
                <Switch
                  checked={meta.requireMockTest}
                  onCheckedChange={(v) => setMeta({ ...meta, requireMockTest: v })}
                />
              </div>

              {meta.requireMockTest && (
                <div className="space-y-3 pt-2">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-medium">
                      Mock tests ({mockTests.length})
                    </p>
                    <Button size="sm" variant="outline" className="h-8 text-xs" onClick={addMockTest}>
                      <Plus className="h-3 w-3 mr-1" />Add mock test
                    </Button>
                  </div>

                  {mockTests.length === 0 ? (
                    <div className="rounded-md border border-dashed p-6 text-center">
                      <ClipboardCheck className="h-7 w-7 text-muted-foreground/30 mx-auto mb-2" />
                      <p className="text-xs text-muted-foreground">No mock tests added yet</p>
                      <p className="text-[10px] text-muted-foreground/70 mt-0.5">Add at least one for students to practice with.</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {mockTests.map((m, i) => (
                        <MockTestCard
                          key={m.id}
                          test={m}
                          index={i}
                          expanded={editingMockId === m.id}
                          onToggle={() => setEditingMockId(editingMockId === m.id ? null : m.id)}
                          onChange={(patch) => updateMock(m.id, patch)}
                          onRemove={() => removeMock(m.id)}
                        />
                      ))}
                    </div>
                  )}

                  {mockTests.length > 0 && (
                    <div className="flex items-start gap-2 p-2.5 rounded-md bg-blue-500/5 border border-blue-500/30 text-[11px]">
                      <AlertCircle className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                      <p className="text-blue-700 dark:text-blue-300">
                        Students must clear <strong>{mockTests.filter(m => m.required).length || 'at least one'}</strong> mock test to unlock the final exam.
                      </p>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Final exam */}
          <div className="grid gap-4 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader className="pb-3 flex flex-row items-center justify-between">
                <CardTitle className="text-sm flex items-center gap-2"><Award className="h-4 w-4" />Final exam questions</CardTitle>
                <Button size="sm" onClick={addExamQ}><Plus className="mr-1 h-3.5 w-3.5" />Add question</Button>
              </CardHeader>
              <CardContent className="space-y-4">
                {exam.map((q, qi) => (
                  <div key={q.id} className="rounded-lg border p-4 bg-muted/20">
                    <div className="flex items-center gap-2 mb-3">
                      <Badge variant="outline" className="text-[10px]">Q{qi + 1}</Badge>
                      <Input
                        value={q.text}
                        onChange={(e) => setExam(exam.map(x => x.id === q.id ? { ...x, text: e.target.value } : x))}
                        placeholder="Question text"
                        className="h-9 text-xs flex-1"
                      />
                      <Button size="icon-sm" variant="ghost" className="text-destructive" onClick={() => setExam(exam.filter(x => x.id !== q.id))}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                    <RadioGroup value={q.correct.toString()} onValueChange={(v) => setExam(exam.map(x => x.id === q.id ? { ...x, correct: Number(v) } : x))}>
                      {q.options.map((opt, oi) => (
                        <div key={oi} className="flex items-center gap-2">
                          <RadioGroupItem value={oi.toString()} id={`${q.id}-${oi}`} />
                          <Input
                            value={opt}
                            onChange={(e) => setExam(exam.map(x => x.id === q.id ? { ...x, options: x.options.map((o, i) => i === oi ? e.target.value : o) } : x))}
                            placeholder={`Option ${String.fromCharCode(65 + oi)}`}
                            className="h-8 text-xs flex-1"
                          />
                          {q.correct === oi && <Badge className="text-[9px] bg-green-500/15 text-green-700 dark:text-green-400 hover:bg-green-500/15">Correct</Badge>}
                        </div>
                      ))}
                    </RadioGroup>
                  </div>
                ))}
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm">Exam settings</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium">Issue certificate</p>
                    <p className="text-[10px] text-muted-foreground">On passing the exam</p>
                  </div>
                  <Switch checked={meta.certificateEnabled} onCheckedChange={(v) => setMeta({ ...meta, certificateEnabled: v })} />
                </div>
                <div>
                  <Label className="text-xs">Pass mark (%)</Label>
                  <Input type="number" min={0} max={100} value={meta.examPassMark} onChange={(e) => setMeta({ ...meta, examPassMark: Number(e.target.value) })} className="mt-1 h-9 text-xs" />
                </div>
                <div className="bg-primary/5 border border-primary/30 rounded-md p-3 text-xs space-y-1">
                  <p className="font-semibold flex items-center gap-1.5"><Sparkles className="h-3.5 w-3.5 text-primary" />AI generator</p>
                  <p className="text-muted-foreground">Generate quiz questions from your lesson transcripts.</p>
                  <Button size="sm" variant="outline" className="w-full mt-2 h-7 text-[10px]"><Sparkles className="h-3 w-3 mr-1" />Generate 10 questions</Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* PRICING */}
        <TabsContent value="pricing" className="mt-4">
          <div className="grid gap-4 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><DollarSign className="h-4 w-4" />Pricing</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label className="text-xs">Course type</Label>
                  <RadioGroup defaultValue="paid" className="grid grid-cols-2 gap-3 mt-2">
                    <Label htmlFor="paid" className={cn('flex items-start gap-2 p-3 rounded-md border cursor-pointer', meta.price > 0 && 'border-primary bg-primary/5')}>
                      <RadioGroupItem id="paid" value="paid" />
                      <div><p className="text-xs font-medium">Paid</p><p className="text-[10px] text-muted-foreground">Set a price, earn revenue</p></div>
                    </Label>
                    <Label htmlFor="free" className="flex items-start gap-2 p-3 rounded-md border cursor-pointer">
                      <RadioGroupItem id="free" value="free" />
                      <div><p className="text-xs font-medium">Free</p><p className="text-[10px] text-muted-foreground">Build audience first</p></div>
                    </Label>
                  </RadioGroup>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs">Price (₹)</Label>
                    <Input type="number" value={meta.price} onChange={(e) => setMeta({ ...meta, price: Number(e.target.value) })} className="mt-1 h-9 text-xs" />
                  </div>
                  <div>
                    <Label className="text-xs">Discount (%)</Label>
                    <Input type="number" value={meta.discount} onChange={(e) => setMeta({ ...meta, discount: Number(e.target.value) })} className="mt-1 h-9 text-xs" />
                  </div>
                </div>
                <Separator />
                <div className="text-xs space-y-1.5">
                  <Row label="List price" value={`₹${meta.price}`} />
                  <Row label="Discount" value={`-₹${Math.round(meta.price * meta.discount / 100)}`} />
                  <Row label="Student pays" value={`₹${meta.price - Math.round(meta.price * meta.discount / 100)}`} bold />
                  <Row label="Platform fee (30%)" value={`-₹${Math.round((meta.price - meta.price * meta.discount / 100) * 0.3)}`} muted />
                  <Row label="Your earnings per sale" value={`₹${Math.round((meta.price - meta.price * meta.discount / 100) * 0.7)}`} bold success />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><Tag className="h-4 w-4" />Coupons</CardTitle></CardHeader>
              <CardContent className="space-y-2 text-xs">
                <p className="text-muted-foreground">Create promo codes for your launch or retargeting campaigns.</p>
                {coupons.length > 0 && (
                  <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
                    {coupons.map(c => (
                      <div key={c.id} className="flex items-center justify-between gap-2 p-2 rounded-md border bg-muted/30">
                        <div className="min-w-0 flex-1">
                          <code className="text-[11px] font-mono font-bold tracking-wider">{c.code}</code>
                          <p className="text-[10px] text-muted-foreground truncate">
                            {c.discountType === 'percent' ? `${c.discountValue}% off` : `₹${c.discountValue} off`}
                            {' · '}exp {c.expiresAt}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setCoupons(prev => prev.filter(x => x.id !== c.id))}
                          className="text-muted-foreground hover:text-destructive shrink-0"
                          aria-label={`Remove coupon ${c.code}`}
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                <Button size="sm" variant="outline" className="w-full" onClick={() => setCouponSheetOpen(true)}>
                  <Plus className="h-3 w-3 mr-1" />Create coupon
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* SETTINGS */}
        <TabsContent value="settings" className="mt-4">
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><Settings className="h-4 w-4" />Course settings</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {[
                { label: 'Allow Q&A from students', desc: 'Students can ask questions on lessons' },
                { label: 'Discussion forum', desc: 'Per-course community board' },
                { label: 'Allow downloads', desc: 'Students can download resources' },
                { label: 'Drip-feed lessons', desc: 'Release lessons on schedule' },
                { label: 'Closed captions auto-generated', desc: 'AI-generated captions on upload' },
              ].map((s, i) => (
                <div key={i} className="flex items-center justify-between border-b pb-3 last:border-0">
                  <div><p className="text-xs font-medium">{s.label}</p><p className="text-[10px] text-muted-foreground">{s.desc}</p></div>
                  <Switch defaultChecked={i < 3} />
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <LessonEditor
        open={editorOpen}
        lesson={editingLesson}
        onClose={() => { setEditorOpen(false); setEditingLesson(null); setEditingSectionId(null) }}
        onSave={handleLessonSave}
      />

      <CouponSheet
        open={couponSheetOpen}
        courseOptions={[{ id: currentCourseId, title: meta.title || 'This course' }]}
        lockedCourseId={currentCourseId}
        existingCodes={coupons.map(c => c.code)}
        onClose={() => setCouponSheetOpen(false)}
        onSave={(c) => {
          setCoupons(prev => [c, ...prev])
          setCouponSheetOpen(false)
          toast.success(`Coupon ${c.code} added to this course`)
        }}
      />
    </TutorPortalLayout>
  )
}

/* ───────────────────────────── Section card ───────────────────────────── */

function SectionCard({
  section, onRename, onRemove, onEditLesson, onRemoveLesson, onDuplicateLesson, onAddLesson,
}: {
  section: Section
  onRename: (title: string) => void
  onRemove: () => void
  onEditLesson: (lesson: Lesson) => void
  onRemoveLesson: (lessonId: string) => void
  onDuplicateLesson: (lesson: Lesson) => void
  onAddLesson: (type: LessonType) => void
}) {
  return (
    <div className="rounded-lg border bg-muted/20">
      <div className="flex items-center gap-2 p-3 border-b bg-card rounded-t-lg">
        <GripVertical className="h-4 w-4 text-muted-foreground cursor-move" />
        <Input
          value={section.title}
          onChange={(e) => onRename(e.target.value)}
          className="h-8 text-xs font-semibold border-transparent focus-visible:border-input bg-transparent"
        />
        <Badge variant="outline" className="text-[10px]">{section.lessons.length} lessons</Badge>
        <Button size="icon-sm" variant="ghost" className="text-destructive" onClick={onRemove}>
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      </div>

      <div className="p-3 space-y-2">
        {section.lessons.length === 0 && (
          <p className="text-[11px] text-muted-foreground italic text-center py-2">No lessons yet — add one below</p>
        )}

        {section.lessons.map((l) => (
          <LessonRow
            key={l.id}
            lesson={l}
            onEdit={() => onEditLesson(l)}
            onDuplicate={() => onDuplicateLesson(l)}
            onRemove={() => onRemoveLesson(l.id)}
          />
        ))}

        <div className="flex gap-1.5 pt-1 border-t mt-2">
          <p className="text-[10px] text-muted-foreground self-center mr-1">Add:</p>
          <Button size="sm" variant="outline" className="h-7 text-[10px]" onClick={() => onAddLesson('video')}>
            <Video className="h-3 w-3 mr-1" />Video
          </Button>
          <Button size="sm" variant="outline" className="h-7 text-[10px]" onClick={() => onAddLesson('reading')}>
            <FileText className="h-3 w-3 mr-1" />Reading
          </Button>
          <Button size="sm" variant="outline" className="h-7 text-[10px]" onClick={() => onAddLesson('quiz')}>
            <ListChecks className="h-3 w-3 mr-1" />Quiz
          </Button>
        </div>
      </div>
    </div>
  )
}

function LessonRow({
  lesson, onEdit, onDuplicate, onRemove,
}: {
  lesson: Lesson
  onEdit: () => void
  onDuplicate: () => void
  onRemove: () => void
}) {
  const Icon = lesson.type === 'video' ? PlayCircle : lesson.type === 'reading' ? FileText : ListChecks
  const isIncomplete =
    !lesson.title.trim() ||
    (lesson.type === 'video' && !lesson.videoUrl.trim()) ||
    (lesson.type === 'reading' && !lesson.content.trim()) ||
    (lesson.type === 'quiz' && (lesson as QuizLesson).questions.length === 0)

  return (
    <div className="flex items-center gap-2 p-2 rounded-md border bg-card group">
      <GripVertical className="h-3.5 w-3.5 text-muted-foreground cursor-move" />
      <Icon className="h-3.5 w-3.5 text-primary shrink-0" />
      <button
        type="button"
        onClick={onEdit}
        className="flex-1 min-w-0 text-left hover:text-primary transition-colors"
      >
        <p className="text-xs font-medium truncate">{lesson.title || <span className="italic text-muted-foreground">Untitled lesson</span>}</p>
        <div className="flex items-center gap-2 mt-0.5">
          <span className="text-[10px] text-muted-foreground">{lessonSummary(lesson)}</span>
          {lesson.isPreview && <Badge variant="outline" className="text-[9px] border-green-500/40 text-green-700 dark:text-green-400"><Eye className="h-2.5 w-2.5 mr-0.5" />Preview</Badge>}
          {isIncomplete && <Badge variant="outline" className="text-[9px] border-amber-500/40 text-amber-700 dark:text-amber-400">Incomplete</Badge>}
        </div>
      </button>
      <Badge variant="outline" className="text-[10px] shrink-0 capitalize">{lesson.type}</Badge>
      <Button size="icon-sm" variant="ghost" onClick={onEdit} title="Edit"><Pencil className="h-3 w-3" /></Button>
      <Button size="icon-sm" variant="ghost" onClick={onDuplicate} title="Duplicate"><svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M4 16V6a2 2 0 0 1 2-2h10" /></svg></Button>
      <Button size="icon-sm" variant="ghost" className="text-destructive" onClick={onRemove} title="Delete"><Trash2 className="h-3 w-3" /></Button>
    </div>
  )
}

/* ───────────────────────────── Mock test card ───────────────────────────── */

function MockTestCard({
  test, index, expanded, onToggle, onChange, onRemove,
}: {
  test: MockTest
  index: number
  expanded: boolean
  onToggle: () => void
  onChange: (patch: Partial<MockTest>) => void
  onRemove: () => void
}) {
  return (
    <div className="rounded-md border bg-card">
      <div className="flex items-center gap-2 p-3">
        <Badge variant="outline" className="text-[10px] shrink-0">#{index + 1}</Badge>
        <button type="button" onClick={onToggle} className="flex-1 min-w-0 text-left">
          <p className="text-xs font-medium truncate">{test.title || <span className="italic text-muted-foreground">Untitled mock test</span>}</p>
          <div className="flex items-center gap-3 text-[10px] text-muted-foreground mt-0.5">
            <span className="flex items-center gap-1"><ListChecks className="h-3 w-3" />{test.questionCount} Q</span>
            <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{test.timeLimitMinutes} min</span>
            <span>{test.passMark}% to pass</span>
            {test.required && <Badge variant="outline" className="text-[9px] border-primary/40 text-primary">Required</Badge>}
          </div>
        </button>
        <Button size="sm" variant="ghost" className="h-7 text-[10px]" onClick={onToggle}>
          {expanded ? 'Done' : 'Edit'}
        </Button>
        <Button size="icon-sm" variant="ghost" className="text-destructive" onClick={onRemove}>
          <Trash2 className="h-3 w-3" />
        </Button>
      </div>

      {expanded && (
        <div className="border-t p-3 space-y-3 bg-muted/20">
          <div>
            <Label className="text-xs">Mock test title</Label>
            <Input
              value={test.title}
              onChange={(e) => onChange({ title: e.target.value })}
              placeholder="e.g. Pre-exam practice — Module 1"
              className="mt-1 h-9 text-xs"
            />
          </div>
          <div>
            <Label className="text-xs">Description</Label>
            <Textarea
              value={test.description}
              onChange={(e) => onChange({ description: e.target.value })}
              rows={2}
              placeholder="What this mock test covers"
              className="mt-1 text-xs"
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <Label className="text-xs">Questions</Label>
              <Input
                type="number"
                min={1}
                value={test.questionCount}
                onChange={(e) => onChange({ questionCount: Math.max(1, Number(e.target.value) || 1) })}
                className="mt-1 h-9 text-xs"
              />
            </div>
            <div>
              <Label className="text-xs">Time (min)</Label>
              <Input
                type="number"
                min={1}
                value={test.timeLimitMinutes}
                onChange={(e) => onChange({ timeLimitMinutes: Math.max(1, Number(e.target.value) || 1) })}
                className="mt-1 h-9 text-xs"
              />
            </div>
            <div>
              <Label className="text-xs">Pass mark (%)</Label>
              <Input
                type="number"
                min={0}
                max={100}
                value={test.passMark}
                onChange={(e) => onChange({ passMark: Math.max(0, Math.min(100, Number(e.target.value) || 0)) })}
                className="mt-1 h-9 text-xs"
              />
            </div>
          </div>
          <div className="flex items-center justify-between p-2.5 rounded-md border bg-card">
            <div>
              <p className="text-xs font-medium">Required for final exam</p>
              <p className="text-[10px] text-muted-foreground">If on, students must pass this mock before unlocking the final exam</p>
            </div>
            <Switch checked={test.required} onCheckedChange={(v) => onChange({ required: v })} />
          </div>
          <Button size="sm" variant="outline" className="w-full h-8 text-xs">
            <Sparkles className="h-3 w-3 mr-1" />Auto-generate questions from lessons
          </Button>
        </div>
      )}
    </div>
  )
}

function Row({ label, value, bold, muted, success }: { label: string; value: string; bold?: boolean; muted?: boolean; success?: boolean }) {
  return (
    <div className={cn('flex justify-between py-1', bold && 'font-semibold border-t pt-2', muted && 'text-muted-foreground', success && 'text-green-600 dark:text-green-400')}>
      <span>{label}</span>
      <span>{value}</span>
    </div>
  )
}
