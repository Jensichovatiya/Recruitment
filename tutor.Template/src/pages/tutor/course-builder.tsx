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



export default function TutorCourseBuilderPage() {
  const { id } = useParams()
  const isNew = !id
  const navigate = useNavigate()

  const [tab, setTab] = useState('basic')
  const [lastSaved, setLastSaved] = useState<Date | null>(null)
  const [isDataLoaded, setIsDataLoaded] = useState(isNew)
  const [coupons, setCoupons] = useState<Coupon[]>([])
  const [availableMockTests, setAvailableMockTests] = useState<any[]>([])
  const [couponSheetOpen, setCouponSheetOpen] = useState(false)
  const [activeLesson, setActiveLesson] = useState<{ sid: string, lid: string } | null>(null)

  useEffect(() => {
    if (!isNew && id) {
      const fetchCoupons = async () => {
        try {
          const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/Coupon/GetAll?courseId=${id}`)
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
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/Coupon/Delete/${couponId.replace('cp', '')}`, {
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
  const [currentCourseId, setCurrentCourseId] = useState<string>(id || 'new')
  const meta = useCourseStore(state => state.meta)
  const setMeta = useCourseStore(state => state.setMeta)
  const pricing = useCourseStore(state => state.pricing)
  const setPricing = useCourseStore(state => state.setPricing)
  const settings = useCourseStore(state => state.settings)
  const setSettings = useCourseStore(state => state.setSettings)
  const sections = useCourseStore(state => state.sections)
  const setSections = useCourseStore(state => state.setSections)
  const resetStore = useCourseStore(state => state.resetStore)
  const exam = useCourseStore(state => state.exam)
  const setExam = useCourseStore(state => state.setExam)
  const mockTests = useCourseStore(state => state.mockTests)
  const setMockTests = useCourseStore(state => state.setMockTests)
  const draftStatus = useCourseStore(state => state.draftStatus)
  const setDraftStatus = useCourseStore(state => state.setDraftStatus)

  const [dropdowns, setDropdowns] = useState<{
    categories: { value: string, text: string }[],
    levels: { value: string, text: string }[],
    languages: { value: string, text: string }[]
  }>({ categories: [], levels: [], languages: [] })


  const fetchCourse = async (courseId: string) => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/Course/GetById/${courseId}`)
      const data = await response.json()
      if (data.success && data.data) {
        const c = data.data
        setPricing({
          price: c.price ? Number(c.price) : 0,
          discount: c.discount ? Number(c.discount) : 0,
          isPaid: c.isPaid ?? ((c.price ? Number(c.price) : 0) > 0),
        })
        setSettings({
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
          whatYoullLearn: Array.isArray(c.whatYoullLearn) ? c.whatYoullLearn : (c.whatYoullLearn ? c.whatYoullLearn.split('\n').filter((x: string) => x.trim() !== '') : []),
          requirements: Array.isArray(c.requirements) ? c.requirements : (c.requirements ? c.requirements.split('\n').filter((x: string) => x.trim() !== '') : []),
          tutorBio: c.tutorBio || '',
        })
        if (c.curriculumData) {
          try {
            const parsedSections = JSON.parse(c.curriculumData)
            const safeSections = Array.isArray(parsedSections)
              ? parsedSections.map((s: any, i: number) => ({
                  id: s.id || `s${Date.now()}_${i}`,
                  title: s.title || `Section ${i + 1}`,
                  lessons: Array.isArray(s.lessons)
                    ? s.lessons.map((l: any, j: number) => ({
                        id: l.id || `l${Date.now()}_${i}_${j}`,
                        title: l.title || 'Untitled lesson',
                        type: (l.type as 'video' | 'reading' | 'quiz') || 'video',
                        duration: l.duration || '0:00',
                        url: l.url || undefined,
                        content: l.content || undefined,
                        description: l.description || undefined,
                        isFreePreview: l.isFreePreview ?? l.preview ?? false,
                        resources: l.resources || [],
                        testId: l.testId || undefined,
                      }))
                    : [],
                }))
              : []
            setSections(safeSections)
          } catch (e) {
            console.warn('Failed to parse curriculumData', e)
          }
        }
        if (c.examData) {
          try {
            const examObj = JSON.parse(c.examData)
            // Read all settings from DB — do NOT hardcode
            setSettings({
              certificateEnabled: examObj.certificateEnabled ?? true,
              requireMockTest: examObj.requireMockTest ?? false,
              examPassMark: examObj.examPassMark ?? 70,
              examDuration: examObj.examDuration ?? 60,
              finalExamId: examObj.finalExamId ?? null,
            })
            if (examObj.finalExamQuestions) setExam(examObj.finalExamQuestions)
            if (examObj.mockTests) setMockTests(examObj.mockTests)
          } catch (e) {
            console.warn('Failed to parse examData', e)
          }
        }
      }
    } catch (error) {
      console.error('Error fetching course:', error)
    } finally {
      setIsDataLoaded(true)
    }
  }

  // Reset store and fetch course in ONE effect — prevents race condition
  useEffect(() => {
    resetStore()
    if (!isNew && id) {
      fetchCourse(id)
    }
  }, [id, isNew])

  useEffect(() => {
    const fetchDropdowns = async () => {
      try {
        const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/Course/GetDropdownData`)
        const data = await response.json()
        if (data.success) {
          setDropdowns(data.data)
        }
      } catch (error) {
        console.error('Error fetching dropdowns:', error)
      }
    }
    
    const fetchMockTests = async () => {
      try {
        const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/MockTest/GetAll`)
        const data = await response.json()
        if (data.success) {
          setAvailableMockTests(data.data || [])
        }
      } catch (error) {
        console.error('Error fetching mock tests:', error)
      }
    }

    fetchDropdowns()
    fetchMockTests()
  }, [])

  useEffect(() => {
    if (dropdowns.categories.length > 0 && meta.category) {
      const categoryItem = dropdowns.categories.find(item => item.text === meta.category || item.value === meta.category)
      if (categoryItem && categoryItem.value !== meta.category) {
        setMeta({ category: categoryItem.value })
      }
    }
  }, [dropdowns, meta.category])

  const totalLessons = (sections || []).reduce((s, sec) => s + (sec?.lessons?.length || 0), 0)

  const saveCourse = async (isDraft: boolean, isAutoSave = false) => {
    try {
      // Save Final Exam to MockTest — use stored finalExamId to UPDATE, not always INSERT
      let finalExamDbId = settings.finalExamId || null;
      if (exam.length > 0) {
        const payload = {
          testID: finalExamDbId || 0,  // >0 = UPDATE existing, 0 = INSERT new
          title: meta.title ? `${meta.title} - Final Exam` : 'Final Exam',
          category: meta.category,
          durationMinutes: settings.examDuration || 60,
          difficulty: 'Hard',
          passMark: settings.examPassMark,
          questionsData: JSON.stringify(exam),
          questionsCount: exam.length,
          isActive: true,
          isDeleted: false,
          createdByTutorID: 1
        };
        try {
          const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/MockTest/AddEdit`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          });
          const data = await res.json();
          if (data.success) {
            const returnedId = data.data?.testID || (data.data || data.testDetail)?.testID || data.testID;
            finalExamDbId = returnedId;
            // Persist the finalExamId so next save updates instead of inserting
            if (returnedId && !settings.finalExamId) {
              setSettings({ finalExamId: returnedId });
            }
          }
        } catch (e) { console.error('Failed to save final exam', e); }
      }

      const dataToSubmit = {
        courseID: currentCourseId !== 'new' ? parseInt(currentCourseId) : 0,
        courseTitle: meta.title,
        subtitle: meta.subtitle,
        description: meta.description,
        category: meta.category,
        level: meta.level,
        language: meta.language,
        coverImage: meta.coverImage || '',
        curriculumData: JSON.stringify(sections),
        examData: JSON.stringify({ 
          certificateEnabled: settings.certificateEnabled, 
          requireMockTest: settings.requireMockTest,
          finalExamQuestions: exam,
          mockTests: mockTests,
          finalExamId: finalExamDbId
        }),
        isPaid: pricing.isPaid,
        price: pricing.price,
        discount: pricing.discount,
        allowQA: settings.allowQA,
        enableForum: settings.enableForum,
        allowDownloads: settings.allowDownloads,
        dripFeed: settings.dripFeed,
        autoCaptions: settings.autoCaptions,
        whatYoullLearn: meta.whatYoullLearn,
        requirements: meta.requirements,
        tutorBio: meta.tutorBio,
        createdBy: 'Admin',
        sourceFrom: 'Web Portal',
        status: isDraft ? 'Draft' : 'Published',
        isActive: true,
        isDeleted: false
      }

      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/Course/AddEdit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(dataToSubmit)
      })
      const data = await response.json()
      if (data.success) {
        setLastSaved(new Date())
        if (isAutoSave) setDraftStatus('saved')
        
        const newCourseId = data.data?.courseID?.toString() || data.data?.CourseID?.toString();
        if (currentCourseId === 'new' && newCourseId) {
          setCurrentCourseId(newCourseId);
          window.history.replaceState(null, '', `/tutor/courses/${newCourseId}`);
        }

        if (!isAutoSave) {
          toast.success(isDraft ? 'Draft saved!' : 'Sent for review!')
          navigate('/tutor/courses')
        }
      } else {
        if (isAutoSave) setDraftStatus('error')
        if (!isAutoSave) toast.error(data.message || 'Error saving course')
      }
    } catch (error) {
      if (isAutoSave) setDraftStatus('error')
      if (!isAutoSave) toast.error('Failed to save course')
    }
  }

  useEffect(() => {
    // Prevent autosaving when data is not fully loaded, or when title is missing
    if (!isDataLoaded) return;
    if (!meta.title || meta.title.trim() === '') return;
    
    // Set status to idle initially when changes happen
    setDraftStatus('idle');

    const timer = setTimeout(async () => {
      setDraftStatus('saving');
      await saveCourse(true, true);
    }, 3000);
    
    return () => clearTimeout(timer);
  }, [meta, sections, exam, mockTests, pricing, settings, isDataLoaded]);

  return (
    <TutorPortalLayout
      title={isNew ? 'Create new course' : meta.title || 'Edit course'}
      subtitle={`${sections.length} sections · ${totalLessons} lessons`}
      actions={
        <div className="flex gap-2 items-center">
          <span className={cn(
            "text-xs mr-2 flex items-center font-medium",
            draftStatus === 'saving' ? "text-amber-500 animate-pulse" : 
            draftStatus === 'error' ? "text-red-500" :
            draftStatus === 'idle' ? "text-slate-400" :
            "text-emerald-500"
          )}>
            {draftStatus === 'saving' ? (
              <>Saving...</>
            ) : draftStatus === 'error' ? (
              <>Save failed</>
            ) : draftStatus === 'idle' && lastSaved ? (
              <>Unsaved changes</>
            ) : lastSaved ? (
              <>
                <Save className="w-3.5 h-3.5 mr-1" />
                Saved {lastSaved.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
              </>
            ) : null}
          </span>
          <Button variant="outline" size="sm" onClick={() => saveCourse(true, false)}>
            Save draft
          </Button>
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

          {/* FINAL EXAM */}
          <TabsContent value="exam" className="mt-4">
            <Card className="mb-4 border-slate-200 shadow-sm">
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
              
              {settings.requireMockTest && (
                <div>
                  <div className="flex items-center justify-between mb-2 mt-4">
                    <span className="text-xs font-semibold">Selected Mock tests ({mockTests.length})</span>
                    <div className="w-64">
                      <Select onValueChange={(val) => {
                        const selected = availableMockTests.find(m => m.testID.toString() === val);
                        if (selected && !mockTests.find(m => m.dbId === selected.testID)) {
                          setMockTests([...mockTests, {
                            id: `m${Date.now()}`,
                            dbId: selected.testID,
                            title: selected.title,
                            description: selected.category || '',
                            questionsCount: selected.questionsCount || 0,
                            timeLimit: selected.durationMinutes || 0,
                            passMark: selected.passMark || 0,
                            isRequired: true
                          }]);
                        }
                      }}>
                        <SelectTrigger className="h-8 text-xs">
                          <SelectValue placeholder="Add mock test..." />
                        </SelectTrigger>
                        <SelectContent>
                          {availableMockTests.filter(amt => !mockTests.some(mt => mt.dbId === amt.testID)).map(amt => (
                            <SelectItem key={amt.testID} value={amt.testID.toString()} className="text-xs">
                              {amt.title} ({amt.questionsCount} Qs)
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  {mockTests.length === 0 ? (
                    <div className="border border-dashed rounded-lg p-8 bg-slate-50/50 flex flex-col items-center justify-center text-center">
                      <ClipboardList className="h-8 w-8 text-slate-300 mb-2" />
                      <p className="text-xs font-medium text-slate-600">No mock tests attached</p>
                      <p className="text-[10px] text-slate-400 mt-1">Select from your existing mock tests to attach them.</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {mockTests.map((mt, i) => (
                        <div key={mt.id} className="border rounded-lg p-3 bg-white shadow-sm flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <Badge variant="outline" className="text-[10px] bg-slate-50">#{i + 1}</Badge>
                            <div>
                              <span className="font-semibold text-sm block">{mt.title || 'Untitled mock test'}</span>
                              <div className="flex items-center gap-2 text-[10px] text-slate-500 mt-1">
                                <span className="flex items-center gap-1"><ListChecks className="h-3 w-3" />{mt.questionsCount} Q</span>
                                <span className="flex items-center gap-1"><PlayCircle className="h-3 w-3" />{mt.timeLimit} min</span>
                                {mt.isRequired && <Badge variant="secondary" className="text-[9px] bg-blue-50 text-blue-600 hover:bg-blue-50 py-0 h-4">Required</Badge>}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="flex items-center gap-2 text-xs">
                              <span className="text-slate-500">Required:</span>
                              <Switch checked={mt.isRequired} onCheckedChange={v => setMockTests(mockTests.map(m => m.id === mt.id ? {...m, isRequired: v} : m))} />
                            </div>
                            <Button size="icon" variant="ghost" className="h-7 w-7 text-slate-400 hover:text-red-500" onClick={() => setMockTests(mockTests.filter(m => m.id !== mt.id))}>
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
          
          <div className="grid gap-4 lg:grid-cols-3">
              <Card className="lg:col-span-2">
                <CardHeader className="pb-3 flex flex-row items-center justify-between">
                  <CardTitle className="text-sm flex items-center gap-2"><Award className="h-4 w-4" />Final exam questions</CardTitle>
                  <Button size="sm" className="bg-blue-600 h-7 text-xs px-2" onClick={() => setExam([...exam, { id: `q${Date.now()}`, text: 'New question', type: 'SingleChoice', options: ['Option A', 'Option B', 'Option C', 'Option D'], correctOptions: [0] }])}>
                    <Plus className="mr-1 h-3.5 w-3.5" /> Add question
                  </Button>
                </CardHeader>
                <CardContent className="space-y-4">
                  {exam.length === 0 ? (
                    <div className="border border-dashed rounded-lg p-8 bg-slate-50/50 flex flex-col items-center justify-center text-center">
                      <div className="h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center mb-3">
                        <FileText className="h-6 w-6 text-blue-600" />
                      </div>
                      <h4 className="font-semibold text-slate-800 mb-1">No questions added</h4>
                      <p className="text-xs text-slate-500 max-w-sm">Create questions to test your students' knowledge.</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {exam.map((q, qIndex) => (
                        <div key={q.id} className="border rounded-lg p-4 bg-white shadow-sm flex gap-4 items-start group">
                          <div className="mt-2 text-xs font-mono text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">Q{qIndex + 1}</div>
                          <div className="flex-1 space-y-3">
                            <div className="flex gap-2">
                              <Input className="h-9 text-sm font-medium border-transparent hover:border-slate-200 focus:border-blue-500 bg-slate-50/50 flex-1" value={q.text} onChange={e => setExam(exam.map(eq => eq.id === q.id ? {...eq, text: e.target.value} : eq))} />
                              <Select value={q.type} onValueChange={(val: any) => setExam(exam.map(eq => eq.id === q.id ? {...eq, type: val, options: val === 'TrueFalse' ? ['True', 'False'] : eq.options, correctOptions: val === 'TrueFalse' ? [0] : eq.correctOptions} : eq))}>
                                <SelectTrigger className="w-36 h-9 text-xs bg-slate-50"><SelectValue /></SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="SingleChoice">Single Choice</SelectItem>
                                  <SelectItem value="MultipleChoice">Multiple Choice</SelectItem>
                                  <SelectItem value="TrueFalse">True/False</SelectItem>
                                  <SelectItem value="ShortAnswer">Short Answer</SelectItem>
                                </SelectContent>
                              </Select>
                              <div className="w-20 relative">
                                <Input type="number" className="h-9 text-xs pr-6 bg-slate-50" value={q.points || 1} onChange={e => setExam(exam.map(eq => eq.id === q.id ? {...eq, points: Number(e.target.value)} : eq))} />
                                <span className="absolute right-2 top-2.5 text-[10px] text-slate-400">pts</span>
                              </div>
                            </div>
                            
                            <div className="space-y-2 pl-2 border-l-2 border-slate-100">
                              {(q.type === 'SingleChoice' || q.type === 'MultipleChoice') && q.options.map((opt, oIndex) => (
                                <div key={oIndex} className="flex items-center gap-3">
                                  <div 
                                    className={cn("h-4 w-4 border flex items-center justify-center cursor-pointer shrink-0", 
                                      q.type === 'SingleChoice' ? 'rounded-full' : 'rounded-sm',
                                      q.correctOptions.includes(oIndex) ? "border-blue-500 bg-blue-500" : "border-slate-300")}
                                    onClick={() => {
                                      setExam(exam.map(eq => {
                                        if (eq.id !== q.id) return eq;
                                        if (q.type === 'SingleChoice') return {...eq, correctOptions: [oIndex]};
                                        const newOpts = eq.correctOptions.includes(oIndex) ? eq.correctOptions.filter(o => o !== oIndex) : [...eq.correctOptions, oIndex];
                                        return {...eq, correctOptions: newOpts};
                                      }))
                                    }}
                                  >
                                    {q.correctOptions.includes(oIndex) && <div className={cn("bg-white", q.type === 'SingleChoice' ? 'h-1.5 w-1.5 rounded-full' : 'h-2 w-2 rounded-sm')} />}
                                  </div>
                                  <Input className="h-8 text-xs bg-transparent flex-1" value={opt} onChange={e => setExam(exam.map(eq => eq.id === q.id ? {...eq, options: eq.options.map((o, i) => i === oIndex ? e.target.value : o)} : eq))} />
                                  <Button size="icon" variant="ghost" className="h-6 w-6 text-slate-300 hover:text-red-500" onClick={() => setExam(exam.map(eq => eq.id === q.id ? {...eq, options: eq.options.filter((_, i) => i !== oIndex)} : eq))}>
                                    <Trash2 className="h-3 w-3" />
                                  </Button>
                                </div>
                              ))}
                              
                              {(q.type === 'SingleChoice' || q.type === 'MultipleChoice') && (
                                <Button size="sm" variant="ghost" className="h-6 text-[10px] text-blue-600 p-0 ml-7 hover:bg-transparent hover:underline" onClick={() => setExam(exam.map(eq => eq.id === q.id ? {...eq, options: [...eq.options, 'New option']} : eq))}>
                                  + Add option
                                </Button>
                              )}

                              {q.type === 'TrueFalse' && (
                                <div className="flex gap-4">
                                  {['True', 'False'].map((opt, oIndex) => (
                                    <div key={oIndex} className="flex items-center gap-2 cursor-pointer" onClick={() => setExam(exam.map(eq => eq.id === q.id ? {...eq, options: ['True', 'False'], correctOptions: [oIndex]} : eq))}>
                                      <div className={cn("h-4 w-4 rounded-full border flex items-center justify-center shrink-0", q.correctOptions.includes(oIndex) ? "border-blue-500 bg-blue-500" : "border-slate-300")}>
                                        {q.correctOptions.includes(oIndex) && <div className="h-1.5 w-1.5 bg-white rounded-full" />}
                                      </div>
                                      <span className="text-xs font-medium">{opt}</span>
                                    </div>
                                  ))}
                                </div>
                              )}

                              {q.type === 'ShortAnswer' && (
                                <div className="mt-2">
                                  <Input className="h-8 text-xs bg-transparent w-full" placeholder="Type correct answer text here..." value={q.correctAnswerText || ''} onChange={e => setExam(exam.map(eq => eq.id === q.id ? {...eq, correctAnswerText: e.target.value} : eq))} />
                                </div>
                              )}
                            </div>
                          </div>
                          <Button size="icon" variant="ghost" className="h-7 w-7 text-slate-400 opacity-0 group-hover:opacity-100 hover:text-red-500 transition-opacity mt-1" onClick={() => setExam(exam.filter(eq => eq.id !== q.id))}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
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
                  <div className="mt-3">
                    <Label className="text-xs text-slate-600 mb-1.5 block">Pass mark (%)</Label>
                    <Input type="number" className="h-8 text-xs" value={settings.examPassMark} onChange={e => setSettings({ examPassMark: Number(e.target.value) })} />
                  </div>
                  <div className="mt-3">
                    <Label className="text-xs text-slate-600 mb-1.5 block">Duration (mins)</Label>
                    <Input type="number" className="h-8 text-xs" value={settings.examDuration || 60} onChange={e => setSettings({ examDuration: Number(e.target.value) })} />
                  </div>
                  <div className="mt-4 pt-4 border-t border-slate-100">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-700">Total Marks</span>
                      <Badge variant="secondary" className="bg-blue-50 text-blue-700 hover:bg-blue-50 border-blue-200">
                        {exam.reduce((acc, q) => acc + (q.points || 1), 0)} pts
                      </Badge>
                    </div>
                  </div>
                  <div className="bg-primary/5 border border-primary/30 rounded-md p-3 text-xs space-y-1 mt-4">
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
              <Button className="bg-blue-600 hover:bg-blue-700 text-white" onClick={() => setTab('pricing')}>
                Next: Pricing <ChevronRight className="ml-1 h-4 w-4" />
              </Button>
            </div>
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
                  <RadioGroup value={pricing.isPaid ? 'paid' : 'free'} onValueChange={(v) => setPricing({ isPaid: v === 'paid' })} className="grid grid-cols-2 gap-3 mt-2">
                    <Label htmlFor="paid" className={cn('flex items-start gap-2 p-3 rounded-md border cursor-pointer transition-colors', pricing.isPaid ? 'border-blue-500 bg-blue-50/50' : 'hover:bg-slate-50')}>
                      <RadioGroupItem id="paid" value="paid" />
                      <div><p className="text-xs font-medium">Paid</p><p className="text-[10px] text-muted-foreground">Set a price, earn revenue</p></div>
                    </Label>
                    <Label htmlFor="free" className={cn('flex items-start gap-2 p-3 rounded-md border cursor-pointer transition-colors', !pricing.isPaid ? 'border-blue-500 bg-blue-50/50' : 'hover:bg-slate-50')}>
                      <RadioGroupItem id="free" value="free" />
                      <div><p className="text-xs font-medium">Free</p><p className="text-[10px] text-muted-foreground">Build audience first</p></div>
                    </Label>
                  </RadioGroup>
                </div>

                <div className={cn("transition-opacity duration-200", !pricing.isPaid && "opacity-50 pointer-events-none grayscale")}>
                  <div className="grid grid-cols-2 gap-3 mb-4">
                    <div>
                      <Label className="text-xs">Price (₹)</Label>
                      <Input type="number" value={pricing.price} onChange={(e) => setPricing({ price: Number(e.target.value) })} disabled={!pricing.isPaid} className="mt-1 h-9 text-xs bg-slate-50/50" />
                    </div>
                    <div>
                      <Label className="text-xs">Discount (%)</Label>
                      <Input type="number" value={pricing.discount} onChange={(e) => setPricing({ discount: Number(e.target.value) })} disabled={!pricing.isPaid} className="mt-1 h-9 text-xs bg-slate-50/50" />
                    </div>
                  </div>
                  <Separator />
                  <div className="text-xs space-y-1.5 mt-4">
                    <Row label="List price" value={pricing.isPaid ? `₹${pricing.price}` : '₹0'} />
                    <Row label="Discount" value={pricing.isPaid ? `-₹${Math.round(pricing.price * pricing.discount / 100)}` : '₹0'} />
                    <Row label="Student pays" value={pricing.isPaid ? `₹${pricing.price - Math.round(pricing.price * pricing.discount / 100)}` : '₹0'} bold />
                    <Row label="Platform fee (30%)" value={pricing.isPaid ? `-₹${Math.round((pricing.price - pricing.price * pricing.discount / 100) * 0.3)}` : '₹0'} muted />
                    <Row label="Your earnings per sale" value={pricing.isPaid ? `₹${Math.round((pricing.price - pricing.price * pricing.discount / 100) * 0.7)}` : '₹0'} bold success />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className={cn("transition-opacity duration-200", !pricing.isPaid && "opacity-50 pointer-events-none grayscale")}>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center justify-between">
                  <div className="flex items-center gap-2"><Tag className="h-4 w-4" />Coupons</div>
                  {!pricing.isPaid && <Badge variant="outline" className="text-[9px]">Disabled</Badge>}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-xs">
                <p className="text-muted-foreground">Create promo codes for your launch or retargeting campaigns.</p>
                {pricing.isPaid && coupons.length > 0 && (
                  <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1 mt-3">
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
                <Button size="sm" variant="outline" className="w-full mt-2" onClick={() => setCouponSheetOpen(true)} disabled={!pricing.isPaid}>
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
            const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/Coupon/AddEdit`, {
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
