
import { useState, useEffect, useMemo } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import {
  PlayCircle, Star, Users, Clock, Award, CheckCircle2,
  Globe, BarChart3, BookOpen, Heart, Share2, Lock,
  Tag, ShoppingCart, FileText
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Progress } from '@/components/ui/progress'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { CandidatePortalLayout } from '@/components/layout/candidate-portal-layout'
import type { Course } from '@/pages/candidate/courses'
import { toast } from 'sonner'
import { CourseQA } from '@/components/candidate/course-qa'

interface DetailedCourse extends Course {
  curriculumData?: string;
  courseOutline?: string;
  sections?: any[];
  description?: string;
  shortDescription?: string;
  sampleVideoUrl?: string;
  primaryExpertise?: string;
  yearsExperience?: number;
  notableEmployers?: string;
  whyTeach?: string;
  whatYoullLearn?: string[];
  requirements?: string[];
  tutorBio?: string;
  reviews?: any[];
  qa?: any[];
  enrolled?: boolean;
  progress?: number;
  certificateAvailable?: boolean;
  coverImage?: string;
  isPaid?: boolean;
  tutorProfileImage?: string;
  hasCoupon?: boolean;
  couponCode?: string;
}

const parseDurationToMinutes = (durationStr: string): number => {
  if (!durationStr) return 0;
  const str = durationStr.toString().toLowerCase().trim();
  let totalMinutes = 0;
  
  if (str.includes(':')) {
    const parts = str.split(':');
    if (parts.length === 2) {
      totalMinutes = parseInt(parts[0]) + (parseInt(parts[1]) / 60);
    } else if (parts.length === 3) {
      totalMinutes = (parseInt(parts[0]) * 60) + parseInt(parts[1]) + (parseInt(parts[2]) / 60);
    }
  } else {
    const hoursMatch = str.match(/(\d+)\s*h/);
    const minsMatch = str.match(/(\d+)\s*m/);
    if (hoursMatch) totalMinutes += parseInt(hoursMatch[1]) * 60;
    if (minsMatch) totalMinutes += parseInt(minsMatch[1]);
    if (!hoursMatch && !minsMatch) {
      const val = parseInt(str);
      if (!isNaN(val)) totalMinutes = val;
    }
  }
  return totalMinutes;
};

const formatDuration = (totalMinutes: number): string => {
  if (!totalMinutes) return '0h';
  const h = Math.floor(totalMinutes / 60);
  const m = Math.round(totalMinutes % 60);
  if (h > 0 && m > 0) return `${h}h ${m}m`;
  if (h > 0) return `${h}h`;
  return `${m}m`;
};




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
  const [tutorCoursesCount, setTutorCoursesCount] = useState<number>(0)
  const navigate = useNavigate()

  // Review states
  const [isReviewDialogOpen, setIsReviewDialogOpen] = useState(false)
  const [reviewRating, setReviewRating] = useState(0)
  const [reviewText, setReviewText] = useState('')
  const [isSubmittingReview, setIsSubmittingReview] = useState(false)

  useEffect(() => {
    fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Course/GetCourseById/${id}`)
      .then(res => res.json())
      .then(resData => {
        if (resData.success && resData.data) {
          setCourse(resData.data)
          setEnrolled(resData.data.enrolled || false)
        } else if (resData.success && !resData.data) {
          toast.error("Course not found")
        }
      })
      .catch(err => console.error("Error fetching course detail:", err))
  }, [id])

  useEffect(() => {
    if (course?.tutor) {
      fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Course/GetActiveCourses`)
        .then(res => res.json())
        .then(resData => {
          if (resData.success && resData.data) {
            const count = resData.data.filter((c: any) => c.tutor === course.tutor).length
            setTutorCoursesCount(count > 0 ? count : 1) // At least 1 (the current course)
          }
        })
        .catch(err => console.error("Error fetching tutor courses:", err))
    }
  }, [course?.tutor])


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

    // If we have courseOutline string format (e.g. "Intro\n* JSX basics\n* Components\nState\n* useState...")
    if (course?.courseOutline) {
      try {
        const lines = course.courseOutline.split('\n').map(l => l.trim()).filter(Boolean)
        const sections: any[] = []
        let currentSection: any = null

        lines.forEach(line => {
          if (line.startsWith('*') || line.startsWith('-')) {
            if (!currentSection) {
              currentSection = { title: 'General', lessons: [] }
              sections.push(currentSection)
            }
            currentSection.lessons.push({ title: line.replace(/^[\*\-\s]+/, ''), duration: '10:00', type: 'video', preview: false })
          } else {
            currentSection = { title: line, lessons: [] }
            sections.push(currentSection)
          }
        })
        if (sections.length > 0) return sections
      } catch (e) {
        console.error("Error parsing course outline string:", e)
      }
    }

    return []
  }, [course?.sections, course?.curriculumData, course?.courseOutline])

  const reviewStats = useMemo(() => {
    if (!course?.reviews || course.reviews.length === 0) {
      return { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    }
    const total = course.reviews.length;
    const counts: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    course.reviews.forEach((r: any) => {
      const rating = Math.round(r.rating || 0);
      if (counts[rating] !== undefined) counts[rating]++;
    });
    
    return {
      5: Math.round((counts[5] / total) * 100),
      4: Math.round((counts[4] / total) * 100),
      3: Math.round((counts[3] / total) * 100),
      2: Math.round((counts[2] / total) * 100),
      1: Math.round((counts[1] / total) * 100),
    };
  }, [course?.reviews]);

  const averageRating = useMemo(() => {
    if (!course?.reviews || course.reviews.length === 0) return 0;
    const sum = course.reviews.reduce((acc: number, r: any) => acc + (r.rating || 0), 0);
    return Number((sum / course.reviews.length).toFixed(1));
  }, [course?.reviews]);

  const totalLessonsCount = useMemo(() => curriculum.reduce((s: any, c: any) => s + (c.lessons?.length || 0), 0), [curriculum]);
  
  const totalDurationMinutes = useMemo(() => {
    let total = 0;
    curriculum.forEach((sec: any) => {
      (sec.lessons || []).forEach((l: any) => {
        total += parseDurationToMinutes(l.duration || l.d);
      });
    });
    return total;
  }, [curriculum]);

  const handleAddToCart = () => {
    if (!course) return
    if (!candidateId) {
      toast.error('Please sign in or select a candidate first')
      return
    }
    fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Course/AddToCart?candidateId=${candidateId}&courseId=${course.id}`, {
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

  const handleSubmitReview = async () => {
    if (!course) return
    if (reviewRating === 0) {
      toast.error('Please select a star rating')
      return
    }
    
    setIsSubmittingReview(true)
    try {
      let candidateName = "Anonymous Student"
      try {
        const authRaw = window.localStorage.getItem('auth')
        if (authRaw) {
          const parsed = JSON.parse(authRaw)
          if (parsed?.name || parsed?.username || parsed?.fullName || parsed?.user?.name) {
            candidateName = parsed.name || parsed.username || parsed.fullName || parsed.user?.name
          }
        }
      } catch (e) {
        console.error("Error parsing auth for name:", e)
      }
      
      const res = await fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Course/SubmitReview`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          courseId: course.id,
          name: candidateName,
          rating: reviewRating,
          comment: reviewText
        })
      })
      const data = await res.json()
      if (data.success) {
        toast.success("Review submitted successfully!")
        setIsReviewDialogOpen(false)
        setReviewRating(0)
        setReviewText('')
        // Optionally refresh course details to show the new review instantly
        fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Course/GetCourseById/${id}`)
          .then(res => res.json())
          .then(resData => {
            if (resData.success && resData.data) {
              setCourse(resData.data)
            }
          })
      } else {
        toast.error(data.message || "Failed to submit review")
      }
    } catch (err) {
      console.error(err)
      toast.error("Error submitting review")
    } finally {
      setIsSubmittingReview(false)
    }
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
          {course.sampleVideoUrl ? (
            <div className="aspect-video rounded-xl overflow-hidden bg-black flex items-center justify-center">
              <video 
                src={course.sampleVideoUrl} 
                controls 
                className="w-full h-full object-cover" 
                controlsList="nodownload"
                poster={course.coverImage ? (course.coverImage.startsWith('http') ? course.coverImage : `${import.meta.env.VITE_TUTOR_API_URL}${course.coverImage}`) : `https://via.placeholder.com/800x450/${course.thumbColor?.replace('#', '') || '3b82f6'}/ffffff?text=Course+Preview`}
              />
            </div>
          ) : (
            <div
              className="aspect-video rounded-xl flex items-center justify-center text-white relative overflow-hidden"
              style={{ background: !course.coverImage ? `linear-gradient(135deg, ${course.thumbColor || '#3b82f6'}, ${(course.thumbColor || '#3b82f6')}aa)` : 'none' }}
            >
              {course.coverImage && (
                <img 
                  src={course.coverImage.startsWith('http') ? course.coverImage : `${import.meta.env.VITE_TUTOR_API_URL}${course.coverImage}`} 
                  alt={course.title}
                  className="absolute inset-0 w-full h-full object-cover"
                />
              )}
              {course.coverImage && <div className="absolute inset-0 bg-black/30 hover:bg-black/20 transition-colors cursor-pointer" />}
              <PlayCircle className="h-20 w-20 opacity-90 hover:scale-110 transition-transform cursor-pointer absolute z-10" />
              <Badge className="absolute top-3 left-3 bg-white/95 text-zinc-900 text-[10px] hover:bg-white z-10">Preview free</Badge>
            </div>
          )}

          <div className="flex items-center gap-3 flex-wrap text-xs">
            <span className="flex items-center gap-1"><Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />{averageRating} ({course.reviews?.length || 0} reviews)</span>
            <span className="flex items-center gap-1"><Users className="h-3.5 w-3.5" />{course.students.toLocaleString()} students</span>
            <span className="flex items-center gap-1"><Globe className="h-3.5 w-3.5" />{course.language || 'English'}</span>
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
                  {curriculum && curriculum.length > 0 ? (
                    <>
                      <div className="flex items-center justify-between mb-3">
                        <p className="text-sm font-semibold">{curriculum.length} sections · {totalLessonsCount} lessons · {formatDuration(totalDurationMinutes)} total</p>
                      </div>
                      <Accordion type="multiple" defaultValue={['s0']}>
                        {curriculum.map((sec: any, i: number) => (
                          <AccordionItem key={i} value={`s${i}`}>
                            <AccordionTrigger className="text-xs hover:no-underline">
                              <div className="flex items-center justify-between w-full pr-3">
                                <span>{sec.title}</span>
                                <span className="text-[10px] text-muted-foreground">{sec.lessons?.length || 0} lessons</span>
                              </div>
                            </AccordionTrigger>
                            <AccordionContent>
                              <ul className="space-y-1.5">
                                {(sec.lessons || []).map((l: any, j: number) => (
                                  <li key={j} className="flex items-center justify-between text-xs px-3 py-2 rounded hover:bg-accent">
                                    <div className="flex items-center gap-2">
                                      {enrolled || l.preview ? (
                                        l.type === 'reading' ? <FileText className="h-3.5 w-3.5 text-primary" /> :
                                        l.type === 'quiz' ? <BookOpen className="h-3.5 w-3.5 text-primary" /> :
                                        <PlayCircle className="h-3.5 w-3.5 text-primary" />
                                      ) : <Lock className="h-3.5 w-3.5 text-muted-foreground" />}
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
                    </>
                  ) : (
                    <p className="text-sm text-muted-foreground">No curriculum available yet.</p>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="tutor" className="mt-4">
              <Card>
                <CardContent className="p-5">
                  <div className="flex items-start gap-4">
                    <Avatar className="h-16 w-16">
                      {course.tutorProfileImage ? (
                        <img 
                          src={(course.tutorProfileImage.startsWith('http') || course.tutorProfileImage.startsWith('data:')) ? course.tutorProfileImage : `${import.meta.env.VITE_TUTOR_API_URL}${course.tutorProfileImage}`} 
                          alt={course.tutor} 
                          className="w-full h-full object-cover" 
                        />
                      ) : (
                        <AvatarFallback className="bg-primary/10 text-primary text-lg">{(course.tutor || '').split(' ').map((s: string) => s[0]).join('')}</AvatarFallback>
                      )}
                    </Avatar>
                    <div className="flex-1">
                      <Link to={`/tutors/${course.tutor.toLowerCase().replace(/\s+/g, '-')}`} className="text-sm font-semibold hover:text-primary">{course.tutor}</Link>
                      <p className="text-xs text-muted-foreground">{course.primaryExpertise || 'Instructor'} · {course.yearsExperience || 0} yrs{course.notableEmployers ? ` · Ex-${course.notableEmployers.split(',')[0]}` : ''}</p>
                      <div className="flex items-center gap-3 mt-2 text-[10px] text-muted-foreground">
                        <span className="flex items-center gap-1"><Star className="h-3 w-3 fill-amber-400 text-amber-400" />{course.rating || 4.0} instructor rating</span>
                        <span className="flex items-center gap-1"><Users className="h-3 w-3" />{course.students.toLocaleString()} students</span>
                        <span className="flex items-center gap-1"><BookOpen className="h-3 w-3" />{tutorCoursesCount > 0 ? tutorCoursesCount : ''} Courses</span>
                      </div>
                      <p className="text-xs mt-3 text-muted-foreground leading-relaxed whitespace-pre-wrap">
                        {course.whyTeach || course.tutorBio}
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
                      <p className="text-3xl font-bold">{averageRating}</p>
                      <div className="flex justify-center mt-1">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={i} className={`h-3 w-3 ${i < Math.floor(averageRating) ? 'fill-amber-400 text-amber-400' : 'text-muted'}`} />
                        ))}
                      </div>
                      <p className="text-[10px] text-muted-foreground mt-1">Course rating</p>
                    </div>
                    <div className="flex-1 space-y-1">
                      {[5,4,3,2,1].map(s => {
                        const pct = reviewStats[s as keyof typeof reviewStats] || 0;
                        return (
                          <div key={s} className="flex items-center gap-2 text-[10px]">
                            <span className="w-3">{s}</span>
                            <Star className="h-2.5 w-2.5 fill-amber-400 text-amber-400" />
                            <Progress value={pct} className="h-1 flex-1" />
                            <span className="w-8 text-right text-muted-foreground">{pct}%</span>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                  <div className="flex justify-end mb-4">
                    <Dialog open={isReviewDialogOpen} onOpenChange={setIsReviewDialogOpen}>
                      <DialogTrigger asChild>
                        <Button size="sm">Write a Review</Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Write a Review</DialogTitle>
                          <DialogDescription>Share your experience with this course to help other students.</DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4 py-4">
                          <div className="space-y-2">
                            <p className="text-sm font-medium">Rating</p>
                            <div className="flex items-center gap-1">
                              {[1, 2, 3, 4, 5].map(star => (
                                <Star 
                                  key={star} 
                                  className={`h-6 w-6 cursor-pointer transition-colors ${star <= reviewRating ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground hover:text-amber-400/50'}`}
                                  onClick={() => setReviewRating(star)}
                                />
                              ))}
                            </div>
                          </div>
                          <div className="space-y-2">
                            <p className="text-sm font-medium">Review</p>
                            <Textarea 
                              placeholder="What did you think about this course?" 
                              value={reviewText}
                              onChange={(e) => setReviewText(e.target.value)}
                              rows={4}
                            />
                          </div>
                        </div>
                        <DialogFooter>
                          <Button variant="outline" onClick={() => setIsReviewDialogOpen(false)}>Cancel</Button>
                          <Button onClick={handleSubmitReview} disabled={isSubmittingReview}>
                            {isSubmittingReview ? 'Submitting...' : 'Submit Review'}
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                  </div>
                  <Separator className="my-4" />
                  <div className="space-y-4">
                    {course.reviews && course.reviews.length > 0 ? (
                      course.reviews.map((r: any, i: number) => (
                        <div key={i} className="flex gap-3">
                          <Avatar className="h-8 w-8"><AvatarFallback className="text-[10px]">{(r.name || 'User').split(' ').map((s: string) => s[0]).join('')}</AvatarFallback></Avatar>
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
                      ))
                    ) : (
                      <p className="text-sm text-muted-foreground">No reviews available yet.</p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="qa" className="mt-4">
              <Card>
                <CardContent className="p-5">
                  <CourseQA courseId={id!} lessonId={null} candidateId={candidateId} />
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
                  <p className="text-2xl font-bold">
                    {(!course.isPaid || !course.price || course.price == 0) 
                      ? "Free" 
                      : `₹${Number(course.price).toLocaleString('en-IN')}`}
                  </p>
                  {course.isPaid && course.price > 0 && <p className="text-[10px] text-muted-foreground line-through">₹{course.price * 3}</p>}
                </div>
                <Button className="w-full" onClick={() => { setEnrolled(true); toast.success('Enrolled!') }}>
                  {(!course.isPaid || !course.price || course.price == 0) ? 'Enroll for free' : 'Enroll now'}
                </Button>
                {!(!course.isPaid || !course.price || course.price == 0) && (
                  <>
                    <Button variant="outline" className="w-full" onClick={handleAddToCart}>
                      <ShoppingCart className="mr-1.5 h-3.5 w-3.5" />Add to cart
                    </Button>
                    <div className="text-[10px] text-muted-foreground text-center">7-day money back guarantee</div>
                  </>
                )}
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
              <Item icon={Clock}>{formatDuration(totalDurationMinutes)} of video</Item>
              <Item icon={BookOpen}>{totalLessonsCount} lessons</Item>
              <Item icon={BarChart3}>Hands-on projects</Item>
              <Item icon={Award}>Verified certificate</Item>
              <Item icon={Globe}>Lifetime access</Item>
            </div>
            {course.couponCode && (
              <>
                <Separator />
                <div className="text-[10px] flex items-center gap-1.5 text-muted-foreground">
                  <Tag className="h-3 w-3" />Apply coupon: <span className="font-mono text-primary">{course.couponCode}</span>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </CandidatePortalLayout>
  )
}

function Item({ icon: Icon, children }: { icon: React.ElementType; children: React.ReactNode }) {
  return <div className="flex items-center gap-2 text-muted-foreground"><Icon className="h-3 w-3" />{children}</div>
}

