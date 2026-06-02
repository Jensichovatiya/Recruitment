import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  PlayCircle, ChevronLeft, CheckCircle2, Lock, BookOpen,
  Award, MessageSquare, FileText, Download, Menu, X,
  ChevronDown, ChevronUp, Volume2, Maximize2,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ScrollArea } from '@/components/ui/scroll-area'
import { cn } from '@/lib/utils'
import { API_BASE_URL } from '@/lib/config'
import { useEffect } from 'react'

interface Lesson { id: string; title: string; duration: string; type: 'video'|'reading'|'quiz'; completed?: boolean; current?: boolean }
interface Section { id: string; title: string; lessons: Lesson[] }

const CURRICULUM: Section[] = [
  { id: 's1', title: 'Getting started', lessons: [
    { id: 'l1', title: 'Welcome', duration: '4:12', type: 'video', completed: true },
    { id: 'l2', title: 'How to use this course', duration: '6:08', type: 'video', completed: true },
    { id: 'l3', title: 'Setting up dev env', duration: '12:34', type: 'video', completed: true },
  ]},
  { id: 's2', title: 'JSX & Components', lessons: [
    { id: 'l4', title: 'JSX intro', duration: '10:21', type: 'video', completed: true },
    { id: 'l5', title: 'Function components', duration: '14:02', type: 'video', completed: true },
    { id: 'l6', title: 'Props', duration: '18:45', type: 'video', current: true },
    { id: 'l7', title: 'Children quiz', duration: '5 Q', type: 'quiz' },
  ]},
  { id: 's3', title: 'State & hooks', lessons: [
    { id: 'l8', title: 'useState', duration: '15:00', type: 'video' },
    { id: 'l9', title: 'useEffect', duration: '22:00', type: 'video' },
    { id: 'l10', title: 'Custom hooks reading', duration: '8 min read', type: 'reading' },
  ]},
  { id: 's4', title: 'Final project + Exam', lessons: [
    { id: 'l11', title: 'Capstone walkthrough', duration: '40:00', type: 'video' },
    { id: 'l12', title: 'Final exam', duration: '30 min', type: 'quiz' },
  ]},
]

export default function CourseLearnPage() {
  const { id } = useParams()
  
  const [course, setCourse] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  
  const [openSidebar, setOpenSidebar] = useState(true)
  const [collapsedSections, setCollapsedSections] = useState<Set<string>>(new Set())

  useEffect(() => {
    if (!id) return
    fetch(`${API_BASE_URL}/api/Course/GetCourseById/${id}`)
      .then(res => res.json())
      .then(res => {
        if (res.success && res.data) {
          setCourse(res.data)
        }
      })
      .catch(err => console.error(err))
      .finally(() => setLoading(false))
  }, [id])

  const allLessons = CURRICULUM.flatMap(s => s.lessons)
  const completed = allLessons.filter(l => l.completed).length
  const total = allLessons.length
  const progress = Math.round((completed / total) * 100)

  const toggleSection = (id: string) => {
    const next = new Set(collapsedSections)
    next.has(id) ? next.delete(id) : next.add(id)
    setCollapsedSections(next)
  }

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-background"><p className="text-muted-foreground">Loading course...</p></div>
  }

  if (!course) {
    return <div className="min-h-screen flex items-center justify-center bg-background"><p className="text-muted-foreground">Course not found</p></div>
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
          <div className="aspect-video bg-zinc-900 rounded-xl flex items-center justify-center text-white relative group">
            <PlayCircle className="h-20 w-20 opacity-90 group-hover:scale-110 transition-transform cursor-pointer" />
            {/* Player controls */}
            <div className="absolute bottom-0 inset-x-0 p-3 bg-gradient-to-t from-black/80 to-transparent">
              <div className="h-1 bg-white/20 rounded-full overflow-hidden">
                <div className="h-full w-1/3 bg-primary rounded-full" />
              </div>
              <div className="flex items-center justify-between mt-2 text-xs">
                <div className="flex items-center gap-2"><PlayCircle className="h-4 w-4" /><span>06:21 / 18:45</span></div>
                <div className="flex items-center gap-2"><Volume2 className="h-4 w-4" /><Maximize2 className="h-4 w-4" /></div>
              </div>
            </div>
          </div>

          <div className="mt-5">
            <p className="text-xs text-muted-foreground">Section 2 · Lesson 6</p>
            <h2 className="text-lg font-bold mt-0.5">Props</h2>
            <p className="text-xs text-muted-foreground mt-1">Pass data into components, destructuring patterns, prop-drilling and how to avoid it.</p>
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
              <Card><CardContent className="p-5 text-center py-8">
                <MessageSquare className="h-10 w-10 text-muted-foreground/30 mx-auto mb-2" />
                <p className="text-sm font-medium">Ask the community</p>
                <Button size="sm" className="mt-3">New question</Button>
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
              <p className="text-[10px] text-muted-foreground mt-0.5">{completed}/{total} lessons · {progress}% complete</p>
              <Progress value={progress} className="h-1.5 mt-2" />
            </div>
            <ScrollArea className="flex-1">
              <div className="p-2">
                {CURRICULUM.map((sec) => {
                  const collapsed = collapsedSections.has(sec.id)
                  const done = sec.lessons.filter(l => l.completed).length
                  return (
                    <div key={sec.id} className="mb-1">
                      <button
                        onClick={() => toggleSection(sec.id)}
                        className="w-full flex items-center justify-between px-3 py-2 rounded hover:bg-accent text-left"
                      >
                        <div>
                          <p className="text-xs font-semibold">{sec.title}</p>
                          <p className="text-[10px] text-muted-foreground">{done}/{sec.lessons.length}</p>
                        </div>
                        {collapsed ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronUp className="h-3.5 w-3.5" />}
                      </button>
                      {!collapsed && (
                        <ul className="ml-2 mt-0.5 space-y-0.5">
                          {sec.lessons.map((l) => (
                            <li key={l.id} className={cn(
                              'flex items-center gap-2 px-3 py-2 rounded text-xs hover:bg-accent cursor-pointer',
                              l.current && 'bg-primary/10 text-primary',
                            )}>
                              {l.completed ? <CheckCircle2 className="h-3.5 w-3.5 text-green-500 shrink-0" /> :
                                l.type === 'quiz' ? <BookOpen className="h-3.5 w-3.5 shrink-0" /> :
                                <PlayCircle className="h-3.5 w-3.5 shrink-0" />}
                              <span className="flex-1 truncate">{l.title}</span>
                              <span className="text-[10px] text-muted-foreground shrink-0">{l.duration}</span>
                            </li>
                          ))}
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
