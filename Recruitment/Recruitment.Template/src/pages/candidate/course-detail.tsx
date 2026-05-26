import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  PlayCircle, Star, Users, Clock, Award, CheckCircle2,
  Globe, BarChart3, BookOpen, Heart, Share2, Lock,
  ChevronDown, ChevronRight, Tag, ShoppingCart, MessageSquare,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Progress } from '@/components/ui/progress'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { CandidatePortalLayout } from '@/components/layout/candidate-portal-layout'
import { COURSES } from '@/pages/candidate/courses'
import { toast } from 'sonner'

const CURRICULUM = [
  { title: 'Getting started', lessons: [{ t: 'Welcome', d: '4 min', preview: true }, { t: 'How to use this course', d: '6 min', preview: true }, { t: 'Setting up your dev env', d: '12 min' }] },
  { title: 'JSX & Components', lessons: [{ t: 'JSX intro', d: '10 min' }, { t: 'Function components', d: '14 min' }, { t: 'Props', d: '18 min' }, { t: 'Children', d: '8 min' }] },
  { title: 'State & hooks', lessons: [{ t: 'useState', d: '15 min' }, { t: 'useEffect', d: '22 min' }, { t: 'Custom hooks', d: '20 min' }] },
  { title: 'Routing & data', lessons: [{ t: 'React Router', d: '24 min' }, { t: 'Fetching data', d: '20 min' }, { t: 'TanStack Query', d: '28 min' }] },
  { title: 'Final project + Exam', lessons: [{ t: 'Capstone walkthrough', d: '40 min' }, { t: 'Final exam', d: '30 min' }] },
]

const REVIEWS = [
  { name: 'Rohan P.', rating: 5, text: 'Crystal-clear explanations, practical projects. Got me a job interview within a month.', date: 'Apr 2026' },
  { name: 'Anita S.', rating: 5, text: 'Best React course on the internet. Period.', date: 'Mar 2026' },
  { name: 'Karan M.', rating: 4, text: 'Loved the hooks section. Some sections could be shorter.', date: 'Mar 2026' },
]

export default function CourseDetailPage() {
  const { id } = useParams()
  const course = COURSES.find(c => c.id === id) || COURSES[0]
  const [enrolled, setEnrolled] = useState(course.enrolled || false)
  const [wishlist, setWishlist] = useState(false)

  return (
    <CandidatePortalLayout title={course.title} subtitle={`by ${course.tutor}`} actions={
      <div className="flex gap-2">
        <Button size="sm" variant="outline" onClick={() => setWishlist(!wishlist)}>
          <Heart className={`mr-1.5 h-3.5 w-3.5 ${wishlist ? 'fill-red-500 text-red-500' : ''}`} />
          {wishlist ? 'Saved' : 'Wishlist'}
        </Button>
        <Button size="sm" variant="outline"><Share2 className="mr-1.5 h-3.5 w-3.5" />Share</Button>
      </div>
    }>
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main */}
        <div className="lg:col-span-2 space-y-6">
          {/* Hero */}
          <div
            className="aspect-video rounded-xl flex items-center justify-center text-white relative overflow-hidden"
            style={{ background: `linear-gradient(135deg, ${course.thumbColor}, ${course.thumbColor}aa)` }}
          >
            <PlayCircle className="h-20 w-20 opacity-90 hover:scale-110 transition-transform cursor-pointer" />
            <Badge className="absolute top-3 left-3 bg-white/95 text-zinc-900 text-[10px] hover:bg-white">Preview free</Badge>
          </div>

          <div className="flex items-center gap-3 flex-wrap text-xs">
            <span className="flex items-center gap-1"><Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />{course.rating} ({Math.round(course.students * 0.4).toLocaleString()} reviews)</span>
            <span className="flex items-center gap-1"><Users className="h-3.5 w-3.5" />{course.students.toLocaleString()} students</span>
            <span className="flex items-center gap-1"><Globe className="h-3.5 w-3.5" />English, Hindi</span>
            <Badge variant="outline" className="text-[10px]">{course.level}</Badge>
          </div>

          <Tabs defaultValue="overview">
            <TabsList>
              <TabsTrigger value="overview" className="text-xs">Overview</TabsTrigger>
              <TabsTrigger value="curriculum" className="text-xs">Curriculum</TabsTrigger>
              <TabsTrigger value="tutor" className="text-xs">Tutor</TabsTrigger>
              <TabsTrigger value="reviews" className="text-xs">Reviews</TabsTrigger>
              <TabsTrigger value="qa" className="text-xs">Q&amp;A</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="mt-4 space-y-4">
              <Card>
                <CardContent className="p-5">
                  <p className="text-sm font-semibold mb-2">About this course</p>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    A complete, project-based path from JSX basics to advanced React patterns. By the end you'll have shipped a full-stack app, mastered hooks, routing and data-fetching, and earned a verifiable certificate to add to your resume.
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-5">
                  <p className="text-sm font-semibold mb-3">What you'll learn</p>
                  <div className="grid sm:grid-cols-2 gap-2">
                    {['Build production-grade React apps', 'Master hooks & custom hooks', 'TypeScript with React', 'Performance optimisation', 'Testing with Vitest', 'Deploy to Vercel'].map((p) => (
                      <div key={p} className="flex items-start gap-2 text-xs"><CheckCircle2 className="h-3.5 w-3.5 text-green-500 mt-0.5 shrink-0" />{p}</div>
                    ))}
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-5">
                  <p className="text-sm font-semibold mb-3">Requirements</p>
                  <ul className="space-y-1.5 text-xs text-muted-foreground list-disc pl-4">
                    <li>Basic HTML, CSS, JavaScript</li>
                    <li>A computer with internet</li>
                    <li>Curiosity and willingness to build</li>
                  </ul>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="curriculum" className="mt-4">
              <Card>
                <CardContent className="p-5">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-sm font-semibold">{CURRICULUM.length} sections · {CURRICULUM.reduce((s, c) => s + c.lessons.length, 0)} lessons · {course.hours}h total</p>
                  </div>
                  <Accordion type="multiple" defaultValue={['s0']}>
                    {CURRICULUM.map((sec, i) => (
                      <AccordionItem key={i} value={`s${i}`}>
                        <AccordionTrigger className="text-xs hover:no-underline">
                          <div className="flex items-center justify-between w-full pr-3">
                            <span>{sec.title}</span>
                            <span className="text-[10px] text-muted-foreground">{sec.lessons.length} lessons</span>
                          </div>
                        </AccordionTrigger>
                        <AccordionContent>
                          <ul className="space-y-1.5">
                            {sec.lessons.map((l, j) => (
                              <li key={j} className="flex items-center justify-between text-xs px-3 py-2 rounded hover:bg-accent">
                                <div className="flex items-center gap-2">
                                  {enrolled || l.preview ? <PlayCircle className="h-3.5 w-3.5 text-primary" /> : <Lock className="h-3.5 w-3.5 text-muted-foreground" />}
                                  <span className={enrolled || l.preview ? '' : 'text-muted-foreground'}>{l.t}</span>
                                  {l.preview && <Badge variant="outline" className="text-[9px]">Preview</Badge>}
                                </div>
                                <span className="text-[10px] text-muted-foreground">{l.d}</span>
                              </li>
                            ))}
                          </ul>
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="tutor" className="mt-4">
              <Card>
                <CardContent className="p-5">
                  <div className="flex items-start gap-4">
                    <Avatar className="h-16 w-16">
                      <AvatarFallback className="bg-primary/10 text-primary text-lg">{course.tutor.split(' ').map(s => s[0]).join('')}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <Link to={`/tutors/${course.tutor.toLowerCase().replace(/\s+/g, '-')}`} className="text-sm font-semibold hover:text-primary">{course.tutor}</Link>
                      <p className="text-xs text-muted-foreground">Senior engineer · 8 yrs · Ex-Google</p>
                      <div className="flex items-center gap-3 mt-2 text-[10px] text-muted-foreground">
                        <span className="flex items-center gap-1"><Star className="h-3 w-3 fill-amber-400 text-amber-400" />4.9 instructor rating</span>
                        <span className="flex items-center gap-1"><Users className="h-3 w-3" />48,210 students</span>
                        <span className="flex items-center gap-1"><BookOpen className="h-3 w-3" />12 courses</span>
                      </div>
                      <p className="text-xs mt-3 text-muted-foreground leading-relaxed">
                        Aman has been teaching React since 2019. He focuses on clarity, real-world projects, and helping students get hired.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="reviews" className="mt-4">
              <Card>
                <CardContent className="p-5">
                  <div className="flex items-center gap-6 mb-4">
                    <div className="text-center">
                      <p className="text-3xl font-bold">{course.rating}</p>
                      <div className="flex justify-center mt-1">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={i} className={`h-3 w-3 ${i < Math.floor(course.rating) ? 'fill-amber-400 text-amber-400' : 'text-muted'}`} />
                        ))}
                      </div>
                      <p className="text-[10px] text-muted-foreground mt-1">Course rating</p>
                    </div>
                    <div className="flex-1 space-y-1">
                      {[5,4,3,2,1].map(s => (
                        <div key={s} className="flex items-center gap-2 text-[10px]">
                          <span className="w-3">{s}</span>
                          <Star className="h-2.5 w-2.5 fill-amber-400 text-amber-400" />
                          <Progress value={s === 5 ? 78 : s === 4 ? 17 : s === 3 ? 3 : 1} className="h-1 flex-1" />
                          <span className="w-8 text-right text-muted-foreground">{s === 5 ? '78%' : s === 4 ? '17%' : '3%'}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <Separator className="my-4" />
                  <div className="space-y-4">
                    {REVIEWS.map((r, i) => (
                      <div key={i} className="flex gap-3">
                        <Avatar className="h-8 w-8"><AvatarFallback className="text-[10px]">{r.name.split(' ').map(s => s[0]).join('')}</AvatarFallback></Avatar>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <p className="text-xs font-medium">{r.name}</p>
                            <div className="flex">
                              {Array.from({ length: 5 }).map((_, ii) => (
                                <Star key={ii} className={`h-2.5 w-2.5 ${ii < r.rating ? 'fill-amber-400 text-amber-400' : 'text-muted'}`} />
                              ))}
                            </div>
                            <span className="text-[10px] text-muted-foreground">· {r.date}</span>
                          </div>
                          <p className="text-xs mt-1 text-muted-foreground">{r.text}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="qa" className="mt-4">
              <Card>
                <CardContent className="p-5">
                  <div className="text-center py-8">
                    <MessageSquare className="h-10 w-10 text-muted-foreground/30 mx-auto mb-2" />
                    <p className="text-sm font-medium">Have a question?</p>
                    <p className="text-xs text-muted-foreground mt-1">Enroll to ask the tutor and the community.</p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        {/* Sidebar */}
        <Card className="h-fit lg:sticky lg:top-20">
          <CardContent className="p-5 space-y-4">
            {!enrolled ? (
              <>
                <div>
                  <p className="text-2xl font-bold">{course.price === 0 ? 'Free' : `₹${course.price}`}</p>
                  {course.price > 0 && <p className="text-[10px] text-muted-foreground line-through">₹{course.price * 3}</p>}
                </div>
                <Button className="w-full" onClick={() => { setEnrolled(true); toast.success('Enrolled!') }}>
                  {course.price === 0 ? 'Enroll for free' : 'Enroll now'}
                </Button>
                <Button variant="outline" className="w-full" asChild>
                  <Link to="/candidate/cart"><ShoppingCart className="mr-1.5 h-3.5 w-3.5" />Add to cart</Link>
                </Button>
                <div className="text-[10px] text-muted-foreground text-center">7-day money back guarantee</div>
              </>
            ) : (
              <>
                <p className="text-sm font-semibold">Your progress</p>
                <Progress value={course.progress || 0} className="h-2" />
                <p className="text-[10px] text-muted-foreground">{course.progress || 0}% complete</p>
                <Button asChild className="w-full">
                  <Link to={`/candidate/courses/${course.id}/learn`}>Continue learning</Link>
                </Button>
                {(course.progress || 0) >= 80 && course.certificateAvailable && (
                  <Button asChild variant="outline" className="w-full">
                    <Link to={`/candidate/courses/${course.id}/exam`}><Award className="mr-1.5 h-3.5 w-3.5" />Take final exam</Link>
                  </Button>
                )}
              </>
            )}
            <Separator />
            <div className="text-xs space-y-2">
              <p className="font-semibold">This course includes</p>
              <Item icon={Clock}>{course.hours} hours of video</Item>
              <Item icon={BookOpen}>{course.lessons} lessons</Item>
              <Item icon={BarChart3}>Hands-on projects</Item>
              <Item icon={Award}>Verified certificate</Item>
              <Item icon={Globe}>Lifetime access</Item>
            </div>
            <Separator />
            <div className="text-[10px] flex items-center gap-1.5 text-muted-foreground">
              <Tag className="h-3 w-3" />Apply coupon: <span className="font-mono text-primary">LEARN20</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </CandidatePortalLayout>
  )
}

function Item({ icon: Icon, children }: { icon: React.ElementType; children: React.ReactNode }) {
  return <div className="flex items-center gap-2 text-muted-foreground"><Icon className="h-3 w-3" />{children}</div>
}
