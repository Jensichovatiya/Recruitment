import { useState, useEffect } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import {
  ChevronLeft, Save, Send, Plus, Trash2, GripVertical,
  PlayCircle, FileText, ListChecks, Image, Settings, DollarSign,
  Tag, Award, Sparkles, Upload, Video,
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

interface Lesson { id: string; title: string; type: 'video'|'reading'|'quiz'; duration: string; url?: string }
interface Section { id: string; title: string; lessons: Lesson[] }
interface ExamQuestion { id: string; text: string; options: string[]; correct: number }

const STARTER: Section[] = [
  { id: 's1', title: 'Section 1: Introduction', lessons: [
    { id: 'l1', title: 'Welcome to the course', type: 'video', duration: '5:00' },
    { id: 'l2', title: 'Course overview', type: 'video', duration: '8:00' },
  ]},
]

export default function TutorCourseBuilderPage() {
  const { id } = useParams()
  const isNew = !id
  const navigate = useNavigate()

  const [tab, setTab] = useState('basic')
  const [sections, setSections] = useState<Section[]>(STARTER)
  const [exam, setExam] = useState<ExamQuestion[]>([
    { id: 'q1', text: 'Sample question?', options: ['Option A', 'Option B', 'Option C', 'Option D'], correct: 0 },
  ])
  const [coupons, setCoupons] = useState<Coupon[]>([])
  const [couponSheetOpen, setCouponSheetOpen] = useState(false)
  const [activeLesson, setActiveLesson] = useState<{ sid: string, lid: string } | null>(null)

  useEffect(() => {
    if (!isNew && id) {
      const fetchCoupons = async () => {
        try {
          const response = await fetch(`http://localhost:5238/api/Coupon/GetAll?courseId=${id}`)
          const data = await response.json()
          if (data.success) {
            const mapped = data.data.map((c: any) => ({
              id: `cp${c.couponID}`,
              code: c.couponCode,
              description: c.description || '',
              discountType: c.discountType === 'Percentage' ? 'percent' : 'flat',
              discountValue: c.discountValue,
              scope: 'specific',
              courseIds: [id],
              maxUses: c.maxTotalUses,
              maxUsesPerUser: c.maxUsesPerUser,
              minOrderValue: c.minOrderValue || 0,
              startsAt: c.startDate ? c.startDate.slice(0, 10) : '',
              expiresAt: c.expiryDate ? c.expiryDate.slice(0, 10) : '',
              status: c.isActive ? 'active' : 'paused',
              uses: 0
            }))
            setCoupons(mapped)
          }
        } catch (error) {
          console.error('Error fetching coupons:', error)
        }
      }
      fetchCoupons()
    }
  }, [id, isNew])

  const handleDeleteCoupon = async (couponId: string) => {
    try {
      const response = await fetch(`http://localhost:5238/api/Coupon/Delete/${couponId.replace('cp', '')}`, {
        method: 'DELETE'
      })
      const data = await response.json()
      if (data.success) {
        setCoupons(prev => prev.filter(x => x.id !== couponId))
        toast.success('Coupon deleted')
      } else {
        toast.error(data.message || 'Failed to delete coupon')
      }
    } catch (error) {
      console.error('Error deleting coupon:', error)
      toast.error('Error deleting coupon')
    }
  }
  const currentCourseId = id || 'new'
  const [meta, setMeta] = useState({
    title: isNew ? '' : 'React.js — From Zero to Pro',
    subtitle: '',
    description: '',
    category: '',
    level: 'Beginner',
    language: 'English',
    coverImage: '',
    price: 1499,
    discount: 0,
    certificateEnabled: true,
    examPassMark: 70,
    allowQA: true,
    enableForum: true,
    allowDownloads: true,
    dripFeed: false,
    autoCaptions: false,
    whatYoullLearn: '',
    requirements: '',
    tutorBio: '',
  })

  const [dropdowns, setDropdowns] = useState<{
    categories: { value: string, text: string }[],
    levels: { value: string, text: string }[],
    languages: { value: string, text: string }[]
  }>({ categories: [], levels: [], languages: [] })

  useEffect(() => {
    const fetchDropdowns = async () => {
      try {
        const response = await fetch('http://localhost:5238/api/Course/GetDropdownData')
        const data = await response.json()
        if (data.success) {
          setDropdowns(data.data)
        }
      } catch (error) {
        console.error('Error fetching dropdowns:', error)
      }
    }
    fetchDropdowns()
  }, [])

  useEffect(() => {
    const fetchCourse = async () => {
      if (isNew) return
      try {
        const response = await fetch(`http://localhost:5238/api/Course/GetById/${id}`)
        const data = await response.json()
        if (data.success && data.data) {
          const c = data.data
          setMeta({
            title: c.courseTitle,
            subtitle: c.subtitle || '',
            description: c.description || '',
            category: c.category || '',
            level: c.level || 'Beginner',
            language: c.language || 'English',
            coverImage: c.coverImage || '',
            price: c.price ? Number(c.price) : 0,
            discount: c.discount ? Number(c.discount) : 0,
            certificateEnabled: true,
            examPassMark: 70,
            allowQA: c.allowQA,
            enableForum: c.enableForum,
            allowDownloads: c.allowDownloads,
            dripFeed: c.dripFeed,
            autoCaptions: c.autoCaptions,
            whatYoullLearn: c.whatYoullLearn ? c.whatYoullLearn.join('\n') : '',
            requirements: c.requirements ? c.requirements.join('\n') : '',
            tutorBio: c.tutorBio || '',
          })
          if (c.curriculumData) {
            try {
              setSections(JSON.parse(c.curriculumData))
            } catch (e) {
              console.warn('Failed to parse curriculumData', e)
              // Fallback: create a dummy section with the text
              setSections([{ id: 's1', title: 'Default Section', lessons: [{ id: 'l1', title: c.curriculumData, type: 'reading', duration: '0:00' }] }])
            }
          }
          if (c.examData) {
            try {
              const examObj = JSON.parse(c.examData)
              if (examObj.questions) setExam(examObj.questions)
              if (examObj.passMark) setMeta(prev => ({ ...prev, examPassMark: examObj.passMark }))
              if (examObj.certificateEnabled !== undefined) setMeta(prev => ({ ...prev, certificateEnabled: examObj.certificateEnabled }))
            } catch (e) {
              console.warn('Failed to parse examData', e)
              // Fallback: Use the plain text as the first question
              setExam([{ id: 'q1', text: c.examData, options: ['Option A', 'Option B', 'Option C', 'Option D'], correct: 0 }])
            }
          }
        }
      } catch (error) {
        console.error('Error fetching course:', error)
      }
    }
    fetchCourse()
  }, [id, isNew])

  useEffect(() => {
    if (dropdowns.categories.length > 0 && meta.category) {
      const categoryItem = dropdowns.categories.find(item => item.text === meta.category || item.value === meta.category)
      if (categoryItem && categoryItem.value !== meta.category) {
        setMeta(prev => ({ ...prev, category: categoryItem.value }))
      }
    }
  }, [dropdowns, meta.category])

  const totalLessons = sections.reduce((s, sec) => s + sec.lessons.length, 0)

  const addSection = () => setSections([...sections, { id: `s${Date.now()}`, title: `Section ${sections.length + 1}`, lessons: [] }])
  const removeSection = (id: string) => setSections(sections.filter(s => s.id !== id))
  const renameSection = (id: string, title: string) => setSections(sections.map(s => s.id === id ? { ...s, title } : s))
  const addLesson = (sid: string, type: Lesson['type']) => {
    setSections(sections.map(s => s.id === sid ? {
      ...s, lessons: [...s.lessons, { id: `l${Date.now()}`, title: 'New lesson', type, duration: type === 'quiz' ? '5 Q' : '0:00' }],
    } : s))
  }
  const removeLesson = (sid: string, lid: string) => setSections(sections.map(s => s.id === sid ? { ...s, lessons: s.lessons.filter(l => l.id !== lid) } : s))
  const renameLesson = (sid: string, lid: string, title: string) => {
    setSections(sections.map(s => s.id === sid ? { ...s, lessons: s.lessons.map(l => l.id === lid ? { ...l, title } : l) } : s))
  }

  const addExamQ = () => setExam([...exam, { id: `q${Date.now()}`, text: 'New question', options: ['', '', '', ''], correct: 0 }])

  const saveCourse = async (isDraft: boolean) => {
    try {
      const dataToSubmit = {
        courseID: id ? parseInt(id) : 0,
        courseTitle: meta.title,
        subtitle: meta.subtitle,
        description: meta.description,
        category: meta.category,
        level: meta.level,
        language: meta.language,
        coverImage: meta.coverImage || '',
        curriculumData: JSON.stringify(sections),
        examData: JSON.stringify({ questions: exam, passMark: meta.examPassMark, certificateEnabled: meta.certificateEnabled }),
        isPaid: meta.price > 0,
        price: meta.price,
        discount: meta.discount,
        allowQA: meta.allowQA,
        enableForum: meta.enableForum,
        allowDownloads: meta.allowDownloads,
        dripFeed: meta.dripFeed,
        autoCaptions: meta.autoCaptions,
        whatYoullLearn: meta.whatYoullLearn.split('\n').filter(x => x.trim() !== ''),
        requirements: meta.requirements.split('\n').filter(x => x.trim() !== ''),
        tutorBio: meta.tutorBio,
        createdBy: 'Admin',
        sourceFrom: 'Web Portal',
        isActive: true,
        isDeleted: false
      }

      const response = await fetch('http://localhost:5238/api/Course/AddEdit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(dataToSubmit)
      })
      const data = await response.json()
      if (data.success) {
        toast.success(isDraft ? 'Draft saved!' : 'Sent for review!')
        navigate('/tutor/courses')
      } else {
        toast.error(data.message || 'Error saving course')
      }
    } catch (error) {
      console.error('Error:', error)
      toast.error('Failed to save course')
    }
  }

  return (
    <TutorPortalLayout
      title={isNew ? 'Create new course' : meta.title || 'Edit course'}
      subtitle={`${sections.length} sections · ${totalLessons} lessons`}
      actions={
        <div className="flex gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link to="/tutor/courses"><ChevronLeft className="h-3.5 w-3.5 mr-1" />Back</Link>
          </Button>
          <Button variant="outline" size="sm" onClick={() => saveCourse(true)}>
            <Save className="mr-1.5 h-3.5 w-3.5" />Save draft
          </Button>
          <Button size="sm" onClick={() => saveCourse(false)}>
            <Send className="mr-1.5 h-3.5 w-3.5" />Submit for review
          </Button>
        </div>
      }
    >
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="grid grid-cols-5 w-full max-w-2xl">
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
                  <Label className="text-xs">Description</Label>
                  <Textarea value={meta.description} onChange={(e) => setMeta({ ...meta, description: e.target.value })} rows={4} placeholder="Describe what students will achieve…" className="mt-1 text-xs" />
                </div>
                <div>
                  <Label className="text-xs">What you'll learn (one per line)</Label>
                  <Textarea value={meta.whatYoullLearn} onChange={(e) => setMeta({ ...meta, whatYoullLearn: e.target.value })} rows={4} placeholder="e.g. Build production-grade React apps..." className="mt-1 text-xs" />
                </div>
                <div>
                  <Label className="text-xs">Requirements (one per line)</Label>
                  <Textarea value={meta.requirements} onChange={(e) => setMeta({ ...meta, requirements: e.target.value })} rows={3} placeholder="e.g. Basic HTML, CSS, JavaScript..." className="mt-1 text-xs" />
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <Label className="text-xs">Category</Label>
                    <Select value={meta.category} onValueChange={(v) => setMeta({ ...meta, category: v })}>
                      <SelectTrigger className="mt-1 h-9 text-xs"><SelectValue placeholder="Select" /></SelectTrigger>
                      <SelectContent>
                        {dropdowns.categories.map(item => (
                          <SelectItem key={item.value} value={item.value}>{item.text}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-xs">Level</Label>
                    <Select value={meta.level} onValueChange={(v) => setMeta({ ...meta, level: v })}>
                      <SelectTrigger className="mt-1 h-9 text-xs"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {dropdowns.levels.map(item => (
                          <SelectItem key={item.value} value={item.value}>{item.text}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-xs">Language</Label>
                    <Select value={meta.language} onValueChange={(v) => setMeta({ ...meta, language: v })}>
                      <SelectTrigger className="mt-1 h-9 text-xs"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {dropdowns.languages.map(item => (
                          <SelectItem key={item.value} value={item.value}>{item.text}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div>
                  <Label className="text-xs">Tutor Bio</Label>
                  <Textarea value={meta.tutorBio} onChange={(e) => setMeta({ ...meta, tutorBio: e.target.value })} rows={3} placeholder="Tell students about yourself..." className="mt-1 text-xs" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><Image className="h-4 w-4" />Cover image</CardTitle></CardHeader>
              <CardContent>
                <div 
                  className="aspect-video rounded-md border-2 border-dashed flex flex-col items-center justify-center bg-muted/30 cursor-pointer hover:bg-muted/50"
                  onClick={() => document.getElementById('cover-image-upload')?.click()}
                >
                  <Upload className="h-8 w-8 text-muted-foreground mb-2" />
                  <p className="text-xs text-muted-foreground">{meta.coverImage ? `Selected: ${meta.coverImage}` : 'Click or drop image'}</p>
                  <p className="text-[10px] text-muted-foreground">1280×720 recommended</p>
                  <input 
                    type="file" 
                    id="cover-image-upload" 
                    className="hidden" 
                    accept="image/*" 
                    onChange={(e) => {
                      const file = e.target.files?.[0]
                      if (file) {
                        toast.success(`Selected image: ${file.name}`)
                        setMeta(prev => ({ ...prev, coverImage: file.name }))
                      }
                    }}
                  />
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
              <CardTitle className="text-sm">Course curriculum</CardTitle>
              <Button size="sm" onClick={addSection}><Plus className="mr-1 h-3.5 w-3.5" />Add section</Button>
            </CardHeader>
            <CardContent className="space-y-3">
              {sections.map((sec) => (
                <div key={sec.id} className="rounded-lg border bg-muted/20">
                  <div className="flex items-center gap-2 p-3 border-b bg-card rounded-t-lg">
                    <GripVertical className="h-4 w-4 text-muted-foreground cursor-move" />
                    <Input
                      value={sec.title}
                      onChange={(e) => renameSection(sec.id, e.target.value)}
                      className="h-8 text-xs font-semibold border-transparent focus-visible:border-input bg-transparent"
                    />
                    <Badge variant="outline" className="text-[10px]">{sec.lessons.length} lessons</Badge>
                    <Button size="icon-sm" variant="ghost" className="text-destructive" onClick={() => removeSection(sec.id)}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                  <div className="p-3 space-y-2">
                    {sec.lessons.map((l) => {
                      const Icon = l.type === 'video' ? PlayCircle : l.type === 'reading' ? FileText : ListChecks
                      return (
                        <div key={l.id} className="flex items-center gap-2 p-2 rounded-md border bg-card">
                          <GripVertical className="h-3.5 w-3.5 text-muted-foreground cursor-move" />
                          <Icon className="h-3.5 w-3.5 text-primary" />
                          <Input value={l.title} onChange={(e) => renameLesson(sec.id, l.id, e.target.value)} className="h-7 text-xs border-transparent bg-transparent focus-visible:border-input flex-1" />
                          <Badge variant="outline" className="text-[10px]">{l.type}</Badge>
                          <span className="text-[10px] text-muted-foreground w-12 text-right">{l.duration}</span>
                          <Button 
                             size="icon-sm" 
                             variant="ghost"
                             onClick={() => {
                               setActiveLesson({ sid: sec.id, lid: l.id })
                               document.getElementById('lesson-file-upload')?.click()
                             }}
                           >
                             <Upload className="h-3 w-3" />
                           </Button>
                          <Button size="icon-sm" variant="ghost" className="text-destructive" onClick={() => removeLesson(sec.id, l.id)}>
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      )
                    })}
                    <div className="flex gap-1.5 pt-1">
                      <Button size="sm" variant="outline" className="h-7 text-[10px]" onClick={() => addLesson(sec.id, 'video')}>
                        <Video className="h-3 w-3 mr-1" />Video
                      </Button>
                      <Button size="sm" variant="outline" className="h-7 text-[10px]" onClick={() => addLesson(sec.id, 'reading')}>
                        <FileText className="h-3 w-3 mr-1" />Reading
                      </Button>
                      <Button size="sm" variant="outline" className="h-7 text-[10px]" onClick={() => addLesson(sec.id, 'quiz')}>
                        <ListChecks className="h-3 w-3 mr-1" />Quiz
                      </Button>
                    </div>
                  </div>
                  <input 
                    type="file" 
                    id="lesson-file-upload" 
                    className="hidden" 
                    onChange={(e) => {
                      const file = e.target.files?.[0]
                      if (file && activeLesson) {
                        toast.success(`Selected file: ${file.name}`)
                        setSections(sections.map(s => s.id === activeLesson.sid ? { 
                          ...s, 
                          lessons: s.lessons.map(l => l.id === activeLesson.lid ? { ...l, duration: '10:00', url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4' } : l) 
                        } : s))
                        setActiveLesson(null)
                      }
                    }}
                  />
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* EXAM */}
        <TabsContent value="exam" className="mt-4">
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
                          onClick={() => handleDeleteCoupon(c.id)}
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
                { key: 'allowQA', label: 'Allow Q&A from students', desc: 'Students can ask questions on lessons' },
                { key: 'enableForum', label: 'Discussion forum', desc: 'Per-course community board' },
                { key: 'allowDownloads', label: 'Allow downloads', desc: 'Students can download resources' },
                { key: 'dripFeed', label: 'Drip-feed lessons', desc: 'Release lessons on schedule' },
                { key: 'autoCaptions', label: 'Closed captions auto-generated', desc: 'AI-generated captions on upload' },
              ].map((s) => (
                <div key={s.key} className="flex items-center justify-between border-b pb-3 last:border-0">
                  <div><p className="text-xs font-medium">{s.label}</p><p className="text-[10px] text-muted-foreground">{s.desc}</p></div>
                  <Switch checked={meta[s.key as keyof typeof meta] as boolean} onCheckedChange={(v) => setMeta({ ...meta, [s.key]: v })} />
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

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

function Row({ label, value, bold, muted, success }: { label: string; value: string; bold?: boolean; muted?: boolean; success?: boolean }) {
  return (
    <div className={cn('flex justify-between py-1', bold && 'font-semibold border-t pt-2', muted && 'text-muted-foreground', success && 'text-green-600 dark:text-green-400')}>
      <span>{label}</span>
      <span>{value}</span>
    </div>
  )
}
