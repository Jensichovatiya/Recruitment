
import { useState, useEffect, useMemo } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import {
  PlayCircle, Star, Users, Clock, Award, CheckCircle2,
  Globe, BarChart3, BookOpen, Heart, Share2, Lock,
  Tag, ShoppingCart,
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
import type { Course } from '@/pages/candidate/courses'
import { toast } from 'sonner'
import { API_BASE_URL } from '@/lib/config'

interface DetailedCourse extends Course {
  curriculumData?: string;
  description?: string;
  whatYoullLearn?: string[];
  requirements?: string[];
  tutorBio?: string;
  reviews?: any[];
  qa?: any[];
  enrolled?: boolean;
  progress?: number;
  certificateAvailable?: boolean;
  originalPrice?: number;
}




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

export default function CourseDetailPage() {
  const candidateId = getDynamicCandidateId()
  const { id } = useParams()
  const [course, setCourse] = useState<DetailedCourse | null>(null)
  const [enrolled, setEnrolled] = useState(false)
  const [wishlist, setWishlist] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
      fetch(`${API_BASE_URL}/api/Course/GetById/${id}`)
        .then(res => res.json())
        .then(resData => {
          if (resData.success && resData.data) {
            const c = resData.data;
            
            // Calculate real rating
            let rating = 0;
            if (c.reviews && Array.isArray(c.reviews) && c.reviews.length > 0) {
              const sum = c.reviews.reduce((acc: number, r: any) => acc + (r.rating || 0), 0);
              rating = Number((sum / c.reviews.length).toFixed(1));
            }
            
            // Real price logic
            let finalPrice = 0;
            if (c.isPaid) {
              const basePrice = c.price || 0;
              const discount = c.discount || 0;
              finalPrice = basePrice - Math.round(basePrice * discount / 100);
            }
  
            let lessonsCount = 0;
            let hoursEstimate = 0;
            if (c.curriculumData) {
              try {
                const curr = JSON.parse(c.curriculumData);
                lessonsCount = curr.reduce((acc: number, sec: any) => acc + (sec.lessons?.length || 0), 0);
                hoursEstimate = curr.length; // rough estimate based on sections
              } catch (e) {}
            }
  
            const mapped: DetailedCourse = {
              id: String(c.courseID || c.id || id),
              title: c.courseTitle || c.title,
              tutor: c.createdBy || c.tutorName || c.tutor || 'System Tutor',
              category: c.category || 'General',
              level: c.level || 'Beginner',
              rating: rating,
              students: 0,
              lessons: lessonsCount,
              hours: hoursEstimate,
              price: finalPrice,
              originalPrice: c.isPaid ? c.price : 0,
              thumbColor: c.color || '#3b82f6',
              tags: c.tags ? (typeof c.tags === 'string' ? c.tags.split(',') : c.tags) : [],
              enrolled: c.enrolled || false,
              progress: c.progress || 0,
              certificateAvailable: true,
              curriculumData: c.curriculumData,
              description: c.description,
              whatYoullLearn: c.whatYoullLearn, // Already parsed array from backend
              requirements: c.requirements, // Already parsed array from backend
              tutorBio: c.tutorBio,
              reviews: c.reviews,
              qa: c.qa
            };
  
            setCourse(mapped)
            setEnrolled(mapped.enrolled || false)
          } else if (resData.success && !resData.data) {
            toast.error("Course not found")
          }
        })
      .catch(err => console.error("Error fetching course detail:", err))
  }, [id])

  const curriculum = useMemo(() => {
    if (course?.curriculumData) {
      try {
        return JSON.parse(course.curriculumData)
      } catch (e) {
        console.error("Error parsing curriculum data:", e)
      }
    }
    return []
  }, [course?.curriculumData])

  const handleAddToCart = () => {
    if (!course) return
    if (!candidateId) {
      toast.error('Please sign in or select a candidate first')
      return
    }
    fetch(`${API_BASE_URL}/api/Course/AddToCart?candidateId=${candidateId}&courseId=${course.id}`, {
      method: 'POST'
    })
      .then(res => res.json())
      .then(resData => {
        if (resData.success) {
          toast.success('Added to cart!')
          navigate('/candidate/cart')
        } else {
          toast.error(resData.message || 'Failed to add to cart')
        }
      })
      .catch(err => console.error("Error adding to cart:", err))
  }

  if (!course) {
    return (
      <CandidatePortalLayout title="Loading..." subtitle="Fetching course details">
        <div className="text-center py-12">Loading...</div>
      </CandidatePortalLayout>
    )
  }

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
                    {course.description}
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-5">
                  <p className="text-sm font-semibold mb-3">What you'll learn</p>
                  <div className="grid sm:grid-cols-2 gap-2">
                    {(Array.isArray(course.whatYoullLearn) ? course.whatYoullLearn : []).map((p: string) => (
                      <div key={p} className="flex items-start gap-2 text-xs"><CheckCircle2 className="h-3.5 w-3.5 text-green-500 mt-0.5 shrink-0" />{p}</div>
                    ))}
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-5">
                  <p className="text-sm font-semibold mb-3">Requirements</p>
                  <ul className="space-y-1.5 text-xs text-muted-foreground list-disc pl-4">
                    {(Array.isArray(course.requirements) ? course.requirements : []).map((req: string, i: number) => (
                      <li key={i}>{req}</li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="curriculum" className="mt-4">
              <Card>
                <CardContent className="p-5">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-sm font-semibold">{curriculum.length} sections · {curriculum.reduce((s: any, c: any) => s + (c?.lessons?.length || 0), 0)} lessons · {course.hours}h total</p>
                  </div>
                  <Accordion type="multiple" defaultValue={['s0']}>
                    {curriculum.map((sec: any, i: number) => (
                      <AccordionItem key={i} value={`s${i}`}>
                        <AccordionTrigger className="text-xs hover:no-underline">
                          <div className="flex items-center justify-between w-full pr-3">
                            <span>{sec.title}</span>
                            <span className="text-[10px] text-muted-foreground">{sec?.lessons?.length || 0} lessons</span>
                          </div>
                        </AccordionTrigger>
                        <AccordionContent>
                          <ul className="space-y-1.5">
                            {(sec?.lessons || []).map((l: any, j: number) => (
                              <li key={j} className="flex items-center justify-between text-xs px-3 py-2 rounded hover:bg-accent">
                                <div className="flex items-center gap-2">
                                  {enrolled || l.preview ? <PlayCircle className="h-3.5 w-3.5 text-primary" /> : <Lock className="h-3.5 w-3.5 text-muted-foreground" />}
                                  <span className={enrolled || l.preview ? '' : 'text-muted-foreground'}>{l.title || l.t}</span>
                                  {l.preview && <Badge variant="outline" className="text-[9px]">Preview</Badge>}
                                </div>
                                <span className="text-[10px] text-muted-foreground">{l.duration || l.d}</span>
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
                      <AvatarFallback className="bg-primary/10 text-primary text-lg">{(course.tutor || '').split(' ').map((s: string) => s[0]).join('')}</AvatarFallback>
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
                        {course.tutorBio}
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
                    {(course.reviews || []).map((r: any, i: number) => (
                      <div key={i} className="flex gap-3">
                        <Avatar className="h-8 w-8"><AvatarFallback className="text-[10px]">{r.name.split(' ').map((s: string) => s[0]).join('')}</AvatarFallback></Avatar>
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
                  <div className="space-y-4">
                    {(course.qa || []).map((q: any, i: number) => (
                      <div key={i} className="border-b pb-3 last:border-0">
                        <p className="text-sm font-semibold">{q.question}</p>
                        <p className="text-xs text-muted-foreground mt-1">{q.answer}</p>
                        <div className="flex items-center gap-2 mt-2 text-[10px] text-muted-foreground">
                          <span>By {q.user}</span>
                          <span>· {q.date}</span>
                        </div>
                      </div>
                    ))}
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
                  {course.originalPrice && course.originalPrice > course.price && <p className="text-[10px] text-muted-foreground line-through">₹{course.originalPrice}</p>}
                </div>
                <Button className="w-full" onClick={() => { setEnrolled(true); toast.success('Enrolled!') }}>
                  {course.price === 0 ? 'Enroll for free' : 'Enroll now'}
                </Button>
                <Button variant="outline" className="w-full" onClick={handleAddToCart}>
                  <ShoppingCart className="mr-1.5 h-3.5 w-3.5" />Add to cart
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

