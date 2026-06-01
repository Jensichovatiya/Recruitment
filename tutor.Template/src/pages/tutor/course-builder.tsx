import { useState, useEffect } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import {
  ChevronLeft, ChevronRight, Save, Send, Plus, Trash2, GripVertical,
  PlayCircle, FileText, ListChecks, Image, Settings, DollarSign,
  Tag, Award, Sparkles, Upload, Video, Lock, ClipboardList,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Separator } from '@/components/ui/separator'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Switch } from '@/components/ui/switch'
import { TutorPortalLayout } from '@/components/layout/tutor-portal-layout'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { CouponSheet, type Coupon } from '@/pages/tutor/coupons'
import { BasicInfoTab } from '@/features/courses/components/BasicInfoTab'
import { CurriculumTab } from '@/features/courses/components/CurriculumTab'
import { useCourseStore } from '@/features/courses/store/courseStore'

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
  const [lastSaved, setLastSaved] = useState<Date | null>(null)
  const [showMockTestModal, setShowMockTestModal] = useState(false)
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
  const meta = useCourseStore(state => state.meta)
  const setMeta = useCourseStore(state => state.setMeta)
  const pricing = useCourseStore(state => state.pricing)
  const setPricing = useCourseStore(state => state.setPricing)
  const settings = useCourseStore(state => state.settings)
  const setSettings = useCourseStore(state => state.setSettings)
  const sections = useCourseStore(state => state.sections)
  const setSections = useCourseStore(state => state.setSections)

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
            setPricing({
              price: c.price ? Number(c.price) : 0,
              discount: c.discount ? Number(c.discount) : 0,
              isPaid: c.isPaid ?? ((c.price ? Number(c.price) : 0) > 0),
            })
            setSettings({
              certificateEnabled: true,
              examPassMark: 70,
              allowQA: c.allowQA,
              enableForum: c.enableForum,
              allowDownloads: c.allowDownloads,
              dripFeed: c.dripFeed,
              autoCaptions: c.autoCaptions,
            })
            setMeta({
              title: c.courseTitle,
              subtitle: c.subtitle || '',
              description: c.description || '',
              category: c.category || '',
              level: c.level || 'Beginner',
              language: c.language || 'English',
              coverImage: c.coverImage || '',
              whatYoullLearn: c.whatYoullLearn ? c.whatYoullLearn.join('\n') : '',
              requirements: c.requirements ? c.requirements.join('\n') : '',
              tutorBio: c.tutorBio || '',
            })
          if (c.curriculumData) {
            try {
              setSections(JSON.parse(c.curriculumData))
            } catch (e) {
              console.warn('Failed to parse curriculumData', e)
              setSections([{ id: 's1', title: 'Default Section', lessons: [{ id: 'l1', title: c.curriculumData, type: 'reading', duration: '0:00' }] }])
            }
          }
          if (c.examData) {
            try {
              const examObj = JSON.parse(c.examData)
              if (examObj.questions) setExam(examObj.questions)
              if (examObj.passMark) setSettings({ examPassMark: examObj.passMark })
              if (examObj.certificateEnabled !== undefined) setSettings({ certificateEnabled: examObj.certificateEnabled })
            } catch (e) {
              console.warn('Failed to parse examData', e)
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

  const addExamQ = () => setExam([...exam, { id: `q${Date.now()}`, text: 'New question', options: ['', '', '', ''], correct: 0 }])

  const saveCourse = async (isDraft: boolean, isAutoSave = false) => {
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
        examData: JSON.stringify({ questions: exam, passMark: settings.examPassMark, certificateEnabled: settings.certificateEnabled, requireMockTest: settings.requireMockTest }),
        isPaid: pricing.isPaid,
        price: pricing.price,
        discount: pricing.discount,
        allowQA: settings.allowQA,
        enableForum: settings.enableForum,
        allowDownloads: settings.allowDownloads,
        dripFeed: settings.dripFeed,
        autoCaptions: settings.autoCaptions,
        whatYoullLearn: meta.whatYoullLearn.split('\n').filter(x => x.trim() !== ''),
        requirements: meta.requirements.split('\n').filter(x => x.trim() !== ''),
        tutorBio: meta.tutorBio,
        createdBy: 'Admin',
        sourceFrom: 'Web Portal',
        status: isDraft ? 'Draft' : 'Public',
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
        setLastSaved(new Date())
        if (!isAutoSave) {
          toast.success(isDraft ? 'Draft saved!' : 'Sent for review!')
          navigate('/tutor/courses')
        }
      } else {
        if (!isAutoSave) toast.error(data.message || 'Error saving course')
      }
    } catch (error) {
      if (!isAutoSave) toast.error('Failed to save course')
    }
  }

  useEffect(() => {
    if (!meta.title || meta.title.trim() === '') return;
    const timer = setTimeout(() => {
      saveCourse(true, true)
    }, 5000);
    return () => clearTimeout(timer);
  }, [meta, sections, exam, pricing, settings]);

  return (
    <TutorPortalLayout
      title={isNew ? 'Create new course' : meta.title || 'Edit course'}
      subtitle={`${sections.length} sections · ${totalLessons} lessons`}
      actions={
        <div className="flex gap-2 items-center">
          {lastSaved && (
            <span className="text-xs text-muted-foreground mr-2 flex items-center">
              <Save className="w-3.5 h-3.5 mr-1" />
              Saved {lastSaved.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
            </span>
          )}
          <Button variant="outline" size="sm" asChild>
            <Link to="/tutor/courses"><ChevronLeft className="h-3.5 w-3.5 mr-1" />Exit builder</Link>
          </Button>
        </div>
      }
    >
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="grid grid-cols-5 w-full max-w-2xl pointer-events-none opacity-90">
          <TabsTrigger value="basic" className="text-xs">Basic info</TabsTrigger>
          <TabsTrigger value="curriculum" className="text-xs">Curriculum</TabsTrigger>
          <TabsTrigger value="exam" className="text-xs">Final exam</TabsTrigger>
          <TabsTrigger value="pricing" className="text-xs">Pricing</TabsTrigger>
          <TabsTrigger value="settings" className="text-xs">Settings</TabsTrigger>
        </TabsList>
        {/* BASIC INFO */}
        <TabsContent value="basic" className="mt-4">
          <BasicInfoTab 
            dropdowns={dropdowns} 
            onNext={() => setTab('curriculum')}
            onSaveDraft={() => saveCourse(true)}
          />
        </TabsContent>

        {/* CURRICULUM */}
        <TabsContent value="curriculum" className="mt-4">
          <CurriculumTab 
            onNext={() => setTab('exam')}
            onBack={() => setTab('basic')}
            onSaveDraft={() => saveCourse(true)}
          />
        </TabsContent>

        {/* EXAM */}
        <TabsContent value="exam" className="mt-4 space-y-4">
          <Card className="border-slate-200 shadow-sm">
            <CardHeader className="pb-3 border-b bg-slate-50/50 rounded-t-xl">
              <CardTitle className="text-sm flex items-center gap-2"><Lock className="h-4 w-4" />Practice before final exam</CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-4">
              <div className="flex items-center justify-between p-4 border rounded-lg bg-white">
                <div>
                  <p className="text-xs font-semibold">Require students to attempt a mock test first</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">Students must pass at least one mock test before unlocking the final certification exam. Helps reduce failed attempts and builds confidence.</p>
                </div>
                <Switch 
                  checked={settings.requireMockTest} 
                  onCheckedChange={(v) => setSettings({ requireMockTest: v })} 
                />
              </div>
              
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold">Mock tests (0)</span>
                  <Button size="sm" variant="outline" className="h-7 text-xs px-2" onClick={() => setShowMockTestModal(true)}><Plus className="h-3.5 w-3.5 mr-1" />Add mock test</Button>
                </div>
                <div className="border border-dashed rounded-lg p-8 bg-slate-50/50 flex flex-col items-center justify-center text-center">
                  <ClipboardList className="h-8 w-8 text-slate-300 mb-2" />
                  <p className="text-xs font-medium text-slate-600">No mock tests added yet</p>
                  <p className="text-[10px] text-slate-400 mt-1">Add at least one for students to practice with.</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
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
                  <Switch checked={settings.certificateEnabled} onCheckedChange={(v) => setSettings({ certificateEnabled: v })} />
                </div>
                <div>
                  <Label className="text-xs">Pass mark (%)</Label>
                  <Input type="number" min={0} max={100} value={settings.examPassMark} onChange={(e) => setSettings({ examPassMark: Number(e.target.value) })} className="mt-1 h-9 text-xs" />
                </div>
                <div className="bg-primary/5 border border-primary/30 rounded-md p-3 text-xs space-y-1">
                  <p className="font-semibold flex items-center gap-1.5"><Sparkles className="h-3.5 w-3.5 text-primary" />AI generator</p>
                  <p className="text-muted-foreground">Generate quiz questions from your lesson transcripts.</p>
                  <Button size="sm" variant="outline" className="w-full mt-2 h-7 text-[10px]"><Sparkles className="h-3 w-3 mr-1" />Generate 10 questions</Button>
                </div>
              </CardContent>
            </Card>
          </div>
          
          <div className="flex justify-between items-center p-4 border-t bg-slate-50/50 rounded-b-xl mt-4 border border-slate-200">
            <Button variant="outline" onClick={() => setTab('curriculum')}>
              <ChevronLeft className="mr-1 h-4 w-4" /> Back: Curriculum
            </Button>
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => saveCourse(true)}>
                <Save className="mr-2 h-4 w-4" /> Save draft
              </Button>
              <Button className="bg-blue-600 hover:bg-blue-700" onClick={() => setTab('pricing')}>
                Next: Pricing <ChevronRight className="ml-1 h-4 w-4" />
              </Button>
            </div>
          </div>
          
          {/* Mock Test Modal */}
          <Dialog open={showMockTestModal} onOpenChange={setShowMockTestModal}>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Add Mock Test</DialogTitle>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="mock-title" className="text-right text-xs">
                    Title
                  </Label>
                  <Input id="mock-title" placeholder="e.g. Practice Exam 1" className="col-span-3 text-xs h-9" />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="mock-duration" className="text-right text-xs">
                    Duration (min)
                  </Label>
                  <Input id="mock-duration" type="number" placeholder="60" className="col-span-3 text-xs h-9" />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="mock-passmark" className="text-right text-xs">
                    Pass mark (%)
                  </Label>
                  <Input id="mock-passmark" type="number" placeholder="70" className="col-span-3 text-xs h-9" />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" size="sm" onClick={() => setShowMockTestModal(false)}>Cancel</Button>
                <Button size="sm" className="bg-blue-600" onClick={() => setShowMockTestModal(false)}>Create mock test</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </TabsContent>

        {/* PRICING */}
        <TabsContent value="pricing" className="mt-4">
          <div className="grid gap-4 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><DollarSign className="h-4 w-4" />Pricing</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label className="text-xs">Course type</Label>
                  <RadioGroup value={pricing.isPaid ? 'paid' : 'free'} onValueChange={(v) => setPricing({ isPaid: v === 'paid' })} className="grid grid-cols-2 gap-3 mt-2">
                    <Label htmlFor="paid" className={cn('flex items-start gap-2 p-3 rounded-md border cursor-pointer', pricing.isPaid && 'border-primary bg-primary/5')}>
                      <RadioGroupItem id="paid" value="paid" />
                      <div><p className="text-xs font-medium">Paid</p><p className="text-[10px] text-muted-foreground">Set a price, earn revenue</p></div>
                    </Label>
                    <Label htmlFor="free" className={cn('flex items-start gap-2 p-3 rounded-md border cursor-pointer', !pricing.isPaid && 'border-primary bg-primary/5')}>
                      <RadioGroupItem id="free" value="free" />
                      <div><p className="text-xs font-medium">Free</p><p className="text-[10px] text-muted-foreground">Build audience first</p></div>
                    </Label>
                  </RadioGroup>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs">Price (₹)</Label>
                    <Input type="number" value={pricing.price} onChange={(e) => setPricing({ price: Number(e.target.value) })} disabled={!pricing.isPaid} className="mt-1 h-9 text-xs" />
                  </div>
                  <div>
                    <Label className="text-xs">Discount (%)</Label>
                    <Input type="number" value={pricing.discount} onChange={(e) => setPricing({ discount: Number(e.target.value) })} disabled={!pricing.isPaid} className="mt-1 h-9 text-xs" />
                  </div>
                </div>
                <Separator />
                <div className="text-xs space-y-1.5">
                  <Row label="List price" value={`₹${pricing.price}`} />
                  <Row label="Discount" value={`-₹${Math.round(pricing.price * pricing.discount / 100)}`} />
                  <Row label="Student pays" value={`₹${pricing.price - Math.round(pricing.price * pricing.discount / 100)}`} bold />
                  <Row label="Platform fee (30%)" value={`-₹${Math.round((pricing.price - pricing.price * pricing.discount / 100) * 0.3)}`} muted />
                  <Row label="Your earnings per sale" value={`₹${Math.round((pricing.price - pricing.price * pricing.discount / 100) * 0.7)}`} bold success />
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
          
          <div className="flex justify-between items-center p-4 border-t bg-slate-50/50 rounded-b-xl mt-4 border border-slate-200">
            <Button variant="outline" onClick={() => setTab('exam')}>
              <ChevronLeft className="mr-1 h-4 w-4" /> Back: Final Exam
            </Button>
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => saveCourse(true)}>
                <Save className="mr-2 h-4 w-4" /> Save draft
              </Button>
              <Button className="bg-blue-600 hover:bg-blue-700" onClick={() => setTab('settings')}>
                Next: Settings <ChevronRight className="ml-1 h-4 w-4" />
              </Button>
            </div>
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
                  <Switch checked={settings[s.key as keyof typeof settings] as boolean} onCheckedChange={(v) => setSettings({ [s.key]: v })} />
                </div>
              ))}
            </CardContent>
          </Card>
          
          <div className="flex justify-between items-center p-4 border-t bg-slate-50/50 rounded-b-xl mt-4 border border-slate-200">
            <Button variant="outline" onClick={() => setTab('pricing')}>
              <ChevronLeft className="mr-1 h-4 w-4" /> Back: Pricing
            </Button>
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => saveCourse(true)}>
                <Save className="mr-2 h-4 w-4" /> Save draft
              </Button>
              <Button className="bg-green-600 hover:bg-green-700 text-white" onClick={() => saveCourse(false)}>
                <Send className="mr-1.5 h-4 w-4" /> Submit for review
              </Button>
            </div>
          </div>
        </TabsContent>
      </Tabs>

      <CouponSheet
        open={couponSheetOpen}
        courseOptions={[{ id: currentCourseId, title: meta.title || 'This course' }]}
        lockedCourseId={currentCourseId}
        existingCodes={coupons.map(c => c.code)}
        onClose={() => setCouponSheetOpen(false)}
        onSave={async (c) => {
          try {
            const payload = {
              CouponID: 0,
              CouponCode: c.code,
              Description: c.description || '',
              DiscountType: c.discountType === 'percent' ? 'Percentage' : 'Fixed',
              DiscountValue: c.discountValue,
              CourseIDs: currentCourseId.toString(),
              StartDate: c.startsAt || new Date().toISOString(),
              ExpiryDate: c.expiresAt ? new Date(c.expiresAt).toISOString() : null,
              MaxTotalUses: c.maxUses || null,
              MaxUsesPerUser: c.maxUsesPerUser || null,
              MinOrderValue: c.minOrderValue || 0,
              IsActive: c.status === 'active',
              User: 'System'
            }
            const response = await fetch('http://localhost:5238/api/Coupon/AddEdit', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(payload)
            })
            const data = await response.json()
            if (data.success) {
              setCoupons(prev => [{...c, id: `cp${data.data || Date.now()}`}, ...prev])
              setCouponSheetOpen(false)
              toast.success(`Coupon ${c.code} added to this course`)
            } else {
              toast.error(data.message || 'Error saving coupon')
            }
          } catch (error) {
            console.error('Error saving coupon', error)
            toast.error('Failed to save coupon')
          }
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
