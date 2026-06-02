import { useState, useEffect, useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  PlayCircle, ChevronLeft, CheckCircle2, BookOpen,
  Award, MessageSquare, FileText, Download, Menu, X,
  ChevronDown, ChevronUp,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

import { Separator } from '@/components/ui/separator'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ScrollArea } from '@/components/ui/scroll-area'
import { cn } from '@/lib/utils'
import { CourseQA } from '@/components/candidate/course-qa'

const getDynamicCandidateId = (): string => {
  if (typeof window === 'undefined') return ''
  const params = new URLSearchParams(window.location.search)
  const queryId = params.get('candidateId')
  if (queryId) {
    window.localStorage.setItem('candidateId', queryId)
    return queryId
  }
  const savedId = window.localStorage.getItem('candidateId')
  if (savedId) return savedId

  const authRaw = window.localStorage.getItem('auth')
  if (authRaw) {
    try {
      const parsed = JSON.parse(authRaw)
      if (parsed?.userId) {
        return parsed.userId.toString()
      }
    } catch {}
  }
  return ''
}

export default function CourseLearnPage() {
  const candidateId = getDynamicCandidateId()
  const { id } = useParams()
  const [course, setCourse] = useState<any>(null)
  const [openSidebar, setOpenSidebar] = useState(true)
  const [collapsedSections, setCollapsedSections] = useState<Set<string>>(new Set())
  const [currentLessonId, setCurrentLessonId] = useState<string | null>(null)

  const [completedLessonIds, setCompletedLessonIds] = useState<Set<string>>(new Set())

  useEffect(() => {
    
    // Fetch course details
    fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Course/GetCourseById/${id}`)
      .then(res => res.json())
      .then(resData => {
        if (resData.success) {
          setCourse(resData.data)
          if (resData.data.sections && resData.data.sections.length > 0 && resData.data.sections[0].lessons && resData.data.sections[0].lessons.length > 0) {
            setCurrentLessonId(resData.data.sections[0].lessons[0].id)
          } else if (resData.data.curriculumData) {
            try {
              const curr = JSON.parse(resData.data.curriculumData)
              if (curr && curr.length > 0 && curr[0].lessons.length > 0) {
                setCurrentLessonId(curr[0].lessons[0].id)
              }
            } catch (e) {}
          }
        }
      })
      .catch(err => console.error("Error fetching course:", err))

    // Fetch candidate progress
    if (candidateId) {
      fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/GetEnrolledCourses?candidateId=${candidateId}`)
        .then(res => res.json())
        .then(resData => {
          if (resData.success) {
            const myCourse = resData.data.find((c: any) => c.id === id)
            if (myCourse && myCourse.completedLessons) {
              try {
                const parsed = JSON.parse(myCourse.completedLessons)
                setCompletedLessonIds(new Set(parsed))
              } catch (e) {}
            }
          }
        })
        .catch(err => console.error("Error fetching progress:", err))
    }
  }, [id, candidateId])

  const handleMarkComplete = async () => {
    if (!currentLessonId || !course) return
    
    const nextCompleted = new Set(completedLessonIds)
    nextCompleted.add(currentLessonId)
    setCompletedLessonIds(nextCompleted)
    
    // Calculate new progress
    const allL = curriculum.flatMap((s: any) => s.lessons)
    const newProgress = Math.round((nextCompleted.size / allL.length) * 100)
    
    try {
      await fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/UpdateProgress`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          candidateId: parseInt(candidateId),
          courseId: parseInt(id || '0'),
          progress: newProgress,
          completedLessons: JSON.stringify(Array.from(nextCompleted))
        })
      })
    } catch (e) {
      console.error("Failed to update progress:", e)
    }
  }

  const curriculum = useMemo(() => {
    if (course?.sections && Array.isArray(course.sections) && course.sections.length > 0) {
      return course.sections;
    }
    if (course?.curriculumData) {
      try {
        const parsed = JSON.parse(course.curriculumData);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch (e) {
        console.error("Error parsing curriculum data:", e)
      }
    }
    return []
  }, [course?.sections, course?.curriculumData])

  const currentLesson = useMemo(() => {
    const allLessons = curriculum.flatMap((s: any) => s.lessons)
    return allLessons.find((l: any) => l.id === currentLessonId) || allLessons[0]
  }, [curriculum, currentLessonId])

  if (!course) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-sm text-muted-foreground">Loading course...</p>
      </div>
    )
  }

  const allLessons = curriculum.flatMap((s: any) => s.lessons || [])
  const total = allLessons.length
  const progress = total > 0 ? Math.round((completedLessonIds.size / total) * 100) : 0

  const toggleSection = (id: string) => {
    const next = new Set(collapsedSections)
    next.has(id) ? next.delete(id) : next.add(id)
    setCollapsedSections(next)
  }

  const currentLessonIndex = allLessons.findIndex((l: any) => l.id === currentLessonId)

  const handleNextLesson = () => {
    if (currentLessonIndex < allLessons.length - 1) {
      setCurrentLessonId(allLessons[currentLessonIndex + 1].id)
    }
  }

  const handlePrevLesson = () => {
    if (currentLessonIndex > 0) {
      setCurrentLessonId(allLessons[currentLessonIndex - 1].id)
    }
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Top */}
      <header className="h-14 sticky top-0 z-20 bg-background border-b px-4 flex items-center gap-3">
        <Button variant="ghost" size="sm" asChild className="text-xs">
          <Link to={`/candidate/courses/${course.id}`}><ChevronLeft className="h-3.5 w-3.5 mr-1" />Course</Link>
        </Button>
        <Separator orientation="vertical" className="h-6" />
        <p className="text-sm font-semibold truncate flex-1">{course.title}</p>
        <div className="hidden md:flex items-center gap-2">
          <Progress value={progress} className="w-32 h-1.5" />
          <span className="text-[10px] text-muted-foreground">{progress}%</span>
        </div>
        <Button variant="ghost" size="icon-sm" onClick={() => setOpenSidebar(!openSidebar)}>
          {openSidebar ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </Button>
      </header>

      <div className="flex-1 grid lg:grid-cols-[1fr_340px]">
        {/* Player */}
        <div className="p-6">
          <div className="aspect-video bg-zinc-900 rounded-xl flex items-center justify-center text-white relative group overflow-hidden">
            {currentLesson?.type === 'reading' ? (
              <div className="w-full h-full bg-white text-black p-6 overflow-auto text-sm">
                {currentLesson?.content ? (
                  <div dangerouslySetInnerHTML={{ __html: currentLesson.content }} />
                ) : (
                  <p className="text-muted-foreground text-center mt-10">No content available for this reading lesson.</p>
                )}
              </div>
            ) : currentLesson?.type === 'quiz' ? (
              <div className="w-full h-full bg-white text-black flex flex-col items-center justify-center p-6 text-center">
                <BookOpen className="h-16 w-16 text-primary mb-4" />
                <h3 className="text-lg font-semibold mb-2">Quiz Time</h3>
                <p className="text-sm text-muted-foreground mb-6">Test your knowledge on this section.</p>
                {currentLesson?.testId ? (
                  <Button asChild>
                    <Link to={`/candidate/courses/${course.id}/exam?testId=${currentLesson.testId}`}>Take Quiz</Link>
                  </Button>
                ) : (
                  <Button disabled>Quiz ID Missing</Button>
                )}
              </div>
            ) : (
              currentLesson?.url ? (
                <video src={currentLesson.url} controls onEnded={handleMarkComplete} className="w-full h-full" />
              ) : (
                <div className="text-center">
                  <PlayCircle className="h-20 w-20 opacity-90 group-hover:scale-110 transition-transform cursor-pointer mx-auto" />
                  <p className="text-xs text-muted-foreground mt-2">Preview (No video URL)</p>
                </div>
              )
            )}
          </div>

          <div className="mt-5 flex items-start justify-between">
            <div>
              <p className="text-xs text-muted-foreground">Now Playing</p>
              <h2 className="text-lg font-bold mt-0.5">{currentLesson?.title || 'Select a lesson'}</h2>
              <p className="text-xs text-muted-foreground mt-1">Type: {currentLesson?.type || 'Video'} · Duration: {currentLesson?.duration || '0:00'}</p>
            </div>
            <div className="flex items-center gap-2">
              <Button size="sm" variant="outline" disabled={currentLessonIndex <= 0} onClick={handlePrevLesson}>
                <ChevronLeft className="mr-1 h-4 w-4" /> Prev
              </Button>
              <Button size="sm" variant="outline" disabled={currentLessonIndex >= allLessons.length - 1} onClick={handleNextLesson}>
                Next <ChevronLeft className="ml-1 h-4 w-4 rotate-180" />
              </Button>
              {currentLessonId && !completedLessonIds.has(currentLessonId) ? (
                <Button onClick={handleMarkComplete} size="sm" className="bg-green-600 hover:bg-green-700 ml-2">
                  <CheckCircle2 className="mr-1.5 h-4 w-4" /> Mark Complete
                </Button>
              ) : currentLessonId && completedLessonIds.has(currentLessonId) ? (
                <Button disabled size="sm" variant="outline" className="text-green-500 border-green-500/30 bg-green-500/10 ml-2">
                  <CheckCircle2 className="mr-1.5 h-4 w-4" /> Completed
                </Button>
              ) : null}
            </div>
          </div>

          <Tabs defaultValue="overview" className="mt-5">
            <TabsList>
              <TabsTrigger value="overview" className="text-xs">Overview</TabsTrigger>
              <TabsTrigger value="resources" className="text-xs">Resources</TabsTrigger>
              <TabsTrigger value="qa" className="text-xs">Q&amp;A</TabsTrigger>
              <TabsTrigger value="notes" className="text-xs">Notes</TabsTrigger>
            </TabsList>
            <TabsContent value="overview" className="mt-3">
              <Card><CardContent className="p-5 text-xs leading-relaxed text-muted-foreground">
                In this lesson you'll learn how to pass data from parent to child components using props, including how to use the spread operator and TypeScript prop typing.
              </CardContent></Card>
            </TabsContent>
            <TabsContent value="resources" className="mt-3">
              <Card><CardContent className="p-5 space-y-2">
                {['Slides — Props deep dive.pdf', 'Code — props-examples.zip', 'Cheat sheet — Common prop patterns.pdf'].map((r) => (
                  <div key={r} className="flex items-center justify-between p-2 rounded border text-xs">
                    <span className="flex items-center gap-2"><FileText className="h-3.5 w-3.5 text-primary" />{r}</span>
                    <Button size="icon-sm" variant="ghost"><Download className="h-3.5 w-3.5" /></Button>
                  </div>
                ))}
              </CardContent></Card>
            </TabsContent>
            <TabsContent value="qa" className="mt-3">
              <Card><CardContent className="p-5">
                <CourseQA courseId={id!} lessonId={currentLessonId} candidateId={candidateId} />
              </CardContent></Card>
            </TabsContent>
            <TabsContent value="notes" className="mt-3">
              <Card><CardContent className="p-5">
                <textarea className="w-full min-h-32 bg-background border rounded-md p-3 text-xs" placeholder="Take notes for this lesson…" />
              </CardContent></Card>
            </TabsContent>
          </Tabs>
        </div>

        {/* Curriculum sidebar */}
        {openSidebar && (
          <aside className="border-l bg-card sticky top-14 h-[calc(100vh-3.5rem)] flex flex-col">
            <div className="p-4 border-b">
              <p className="text-sm font-semibold">Course content</p>
              <p className="text-[10px] text-muted-foreground mt-0.5">{completedLessonIds.size}/{total} lessons · {progress}% complete</p>
              <Progress value={progress} className="h-1.5 mt-2" />
            </div>
            <ScrollArea className="flex-1">
              <div className="p-2">
                {curriculum.map((sec: any) => {
                  const collapsed = collapsedSections.has(sec.id)
                  const lessons = sec.lessons || []
                  const done = lessons.filter((l: any) => completedLessonIds.has(l.id)).length
                  return (
                    <div key={sec.id} className="mb-1">
                      <button
                        onClick={() => toggleSection(sec.id)}
                        className="w-full flex items-center justify-between px-3 py-2 rounded hover:bg-accent text-left"
                      >
                        <div>
                          <p className="text-xs font-semibold">{sec.title}</p>
                          <p className="text-[10px] text-muted-foreground">{done}/{lessons.length}</p>
                        </div>
                        {collapsed ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronUp className="h-3.5 w-3.5" />}
                      </button>
                      {!collapsed && (
                        <ul className="ml-2 mt-0.5 space-y-0.5">
                          {lessons.map((l: any) => {
                            const isCompleted = completedLessonIds.has(l.id)
                            return (
                                  <li key={l.id} className={cn(
                                    'flex items-center gap-2 px-3 py-2 rounded text-xs hover:bg-accent cursor-pointer',
                                    l.id === currentLessonId && 'bg-primary/10 text-primary',
                                  )} onClick={() => setCurrentLessonId(l.id)}>
                                    {isCompleted ? <CheckCircle2 className="h-3.5 w-3.5 text-green-500 shrink-0" /> :
                                      l.type === 'reading' ? <FileText className="h-3.5 w-3.5 shrink-0" /> :
                                      l.type === 'quiz' ? <BookOpen className="h-3.5 w-3.5 shrink-0" /> :
                                      <PlayCircle className="h-3.5 w-3.5 shrink-0" />}
                                    <span className="flex-1 truncate">{l.title}</span>
                                    <span className="text-[10px] text-muted-foreground shrink-0">{l.duration}</span>
                                  </li>
                            )
                          })}
                        </ul>
                      )}
                    </div>
                  )
                })}
              </div>
            </ScrollArea>
            <div className="p-3 border-t">
              <Button asChild className="w-full" size="sm" disabled={progress < 80}>
                <Link to={`/candidate/courses/${course.id}/exam`}>
                  <Award className="mr-1.5 h-3.5 w-3.5" />Take final exam
                </Link>
              </Button>
              {progress < 80 && <p className="text-[10px] text-muted-foreground mt-1.5 text-center">Reach 80% to unlock</p>}
            </div>
          </aside>
        )}
      </div>
    </div>
  )
}

