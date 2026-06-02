import { useMemo, useRef, useState, useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  Briefcase, Star, Users, BookOpen, Award, MessageSquare,
  Linkedin, Globe, GraduationCap, PlayCircle, Twitter, Share2,
  CheckCircle2, Languages, MapPin, Sparkles, Calendar as CalendarIcon,
  Clock, Send, Copy, BadgeCheck, ChevronRight, Github,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Separator } from '@/components/ui/separator'
import { Textarea } from '@/components/ui/textarea'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { DatePicker } from '@/components/ui/date-picker'

import { toast } from 'sonner'
import { cn } from '@/lib/utils'

interface PublicReview {
  id: string
  reviewer: string
  initials: string
  course: string
  rating: number
  comment: string
  date: string
}

interface PublicTutor {
  handle: string
  name: string
  title: string
  bio: string
  city: string
  rating: number
  students: number
  courses: number
  reviews: number
  topTags: string[]
  languages: string[]
  experienceYears: number
  pricePerHour: number
  social: { linkedin?: string; twitter?: string; website?: string; github?: string }
  badges: string[]
  ratingBreakdown: { 5: number; 4: number; 3: number; 2: number; 1: number }
  reviewsList: PublicReview[]
  notableEmployers?: string
  videoUrl?: string
}

function handleToName(handle: string): string {
  return handle.split('-').map(s => s.charAt(0).toUpperCase() + s.slice(1)).join(' ')
}

const SESSION_LENGTHS = [
  { minutes: 30, label: '30 min · Quick chat' },
  { minutes: 60, label: '60 min · Deep dive' },
  { minutes: 90, label: '90 min · Mock interview' },
]
const TIME_SLOTS = ['09:00', '10:00', '11:00', '12:00', '14:00', '15:00', '16:00', '17:00', '18:00']

export default function PublicTutorProfilePage() {
  const { handle } = useParams()
  const [tutor, setTutor] = useState<PublicTutor | null>(null)
  const [loading, setLoading] = useState(true)
  const [myCourses, setMyCourses] = useState<any[]>([])

  useEffect(() => {
    const fetchTutor = async () => {
      try {
        const response = await fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Tutor/GetTutorProfileByHandle/${handle}`)
        const json = await response.json()
        if (json.success && json.data) {
          const backendData = json.data
          
          const reviewsList = backendData.reviewsList || []
          let calculatedRating = 0
          let calculatedBreakdown = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
          
          if (reviewsList.length > 0) {
            let sum = 0
            reviewsList.forEach((r: any) => {
              sum += r.rating
              const star = Math.max(1, Math.min(5, Math.floor(r.rating))) as 1|2|3|4|5
              calculatedBreakdown[star]++
            })
            calculatedRating = Number((sum / reviewsList.length).toFixed(1))
            
            // Convert counts to percentages
            for (let i = 1; i <= 5; i++) {
              calculatedBreakdown[i as 1|2|3|4|5] = Math.round((calculatedBreakdown[i as 1|2|3|4|5] / reviewsList.length) * 100)
            }
          }

          setTutor({
            handle: backendData.handle,
            name: backendData.name,
            title: backendData.title,
            bio: backendData.bio,
            city: backendData.city,
            rating: calculatedRating,
            students: backendData.courses ? backendData.courses.reduce((acc: number, c: any) => acc + (c.students || 0), 0) : 0,
            courses: backendData.courses ? backendData.courses.length : 0,
            reviews: reviewsList.length,
            topTags: backendData.expertise ? backendData.expertise.split(',').map((s: string) => s.trim()).filter(Boolean) : [],
            experienceYears: backendData.experienceYears,
            pricePerHour: 1500, // Still hardcoded for now, unless API provides it
            social: {
              linkedin: backendData.linkedIn,
              twitter: backendData.twitter,
              github: backendData.gitHub,
              website: backendData.website,
            },
            languages: backendData.languages && backendData.languages.length > 0 ? backendData.languages : ['English'],
            badges: backendData.badges || [],
            ratingBreakdown: calculatedBreakdown,
            reviewsList: reviewsList,
            notableEmployers: backendData.notableEmployers,
            videoUrl: backendData.videoUrl,
          })
          setMyCourses(backendData.courses || [])
        } else {
          setTutor(null)
        }
      } catch (e) {
        console.error("Error fetching tutor profile", e)
        setTutor(null)
      } finally {
        setLoading(false)
      }
    }
    fetchTutor()
  }, [handle])

  const [bookOpen, setBookOpen] = useState(false)
  const [messageOpen, setMessageOpen] = useState(false)
  const [shareOpen, setShareOpen] = useState(false)

  if (loading) {
    return <div className="min-h-screen pt-24 pb-12 flex items-center justify-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div></div>
  }

  if (!tutor) {
    return (
      <div className="min-h-screen pt-24 pb-12 flex items-center justify-center flex-col">
        <h2 className="text-2xl font-bold">Tutor not found</h2>
        <p className="text-muted-foreground mt-2">The tutor you're looking for doesn't exist or has a private profile.</p>
        <Button asChild className="mt-6"><Link to="/candidate/courses">Browse Courses</Link></Button>
      </div>
    )
  }

  const publicUrl = typeof window !== 'undefined' ? window.location.href : `https://tracket.io/tutors/${tutor.handle}`

  const handleShare = async () => {
    const shareData = {
      title: `${tutor.name} on Tracket`,
      text: tutor.bio,
      url: publicUrl,
    }
    if (typeof navigator !== 'undefined' && (navigator as { share?: (data: ShareData) => Promise<void> }).share) {
      try {
        await (navigator as unknown as { share: (data: ShareData) => Promise<void> }).share(shareData)
        toast.success('Shared')
      } catch (e: unknown) {
        if (e instanceof Error && e.name !== 'AbortError') toast.error('Could not share')
      }
    } else {
      setShareOpen(true)
    }
  }

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(publicUrl)
      toast.success('Link copied')
      setShareOpen(false)
    } catch {
      toast.error('Could not copy — please copy manually')
    }
  }

  const linkedinUrl = tutor.social.linkedin ? `https://www.linkedin.com/in/${tutor.social.linkedin}` : undefined
  const twitterUrl = tutor.social.twitter ? `https://x.com/${tutor.social.twitter}` : undefined
  const githubUrl = tutor.social.github ? `https://github.com/${tutor.social.github}` : undefined
  const websiteUrl = tutor.social.website
    ? (tutor.social.website.startsWith('http') ? tutor.social.website : `https://${tutor.social.website}`)
    : undefined

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="h-7 w-7 rounded bg-primary text-primary-foreground flex items-center justify-center"><Briefcase className="h-3.5 w-3.5" /></div>
            <span className="text-sm font-bold">Tracket</span>
          </Link>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleShare}>
              <Share2 className="mr-1.5 h-3.5 w-3.5" />Share
            </Button>
            <Button variant="outline" size="sm" onClick={() => setMessageOpen(true)}>
              <MessageSquare className="mr-1.5 h-3.5 w-3.5" />Message
            </Button>
            <Button size="sm" onClick={() => setBookOpen(true)}>
              <CalendarIcon className="mr-1.5 h-3.5 w-3.5" />Book session
            </Button>
          </div>
        </div>
      </header>

      <div className="bg-gradient-to-br from-primary/10 via-background to-background border-b">
        <div className="max-w-5xl mx-auto px-6 py-10 grid md:grid-cols-[auto_1fr_auto] gap-6 items-start">
          <Avatar className="h-28 w-28 border-4 border-background shadow-lg">
            <AvatarFallback className="text-3xl bg-violet-500/15 text-violet-500">
              {tutor.name.split(' ').map(s => s[0]).join('').slice(0, 2)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-2xl font-bold">{tutor.name}</h1>
              {tutor.badges.includes('Expert reviewer') && (
                <Badge variant="outline" className="text-[10px] gap-1 bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/30">
                  <BadgeCheck className="h-3 w-3" />Verified
                </Badge>
              )}
            </div>
            <p className="text-sm text-muted-foreground">{tutor.title}</p>
            <div className="flex items-center gap-3 mt-1 text-[11px] text-muted-foreground">
              <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{tutor.city}</span>
              <span>·</span>
              <span>{tutor.experienceYears}+ years experience</span>
              {tutor.notableEmployers && (
                <>
                  <span>·</span>
                  <span className="flex items-center gap-1"><Briefcase className="h-3 w-3" />Ex-{tutor.notableEmployers.split(',')[0]}</span>
                </>
              )}
            </div>
            <p className="text-xs text-muted-foreground mt-3 max-w-xl leading-relaxed">{tutor.bio}</p>
            <div className="flex flex-wrap gap-1.5 mt-3">
              {tutor.topTags.map((t) => <Badge key={t} variant="secondary" className="text-[10px]">{t}</Badge>)}
            </div>
            <div className="flex items-center gap-2 mt-4 flex-wrap">
              {linkedinUrl && (
                <Button size="sm" variant="outline" asChild>
                  <a href={linkedinUrl} target="_blank" rel="noopener noreferrer"><Linkedin className="mr-1.5 h-3.5 w-3.5" />LinkedIn</a>
                </Button>
              )}
              {twitterUrl && (
                <Button size="sm" variant="outline" asChild>
                  <a href={twitterUrl} target="_blank" rel="noopener noreferrer"><Twitter className="mr-1.5 h-3.5 w-3.5" />X / Twitter</a>
                </Button>
              )}
              {githubUrl && (
                <Button size="sm" variant="outline" asChild>
                  <a href={githubUrl} target="_blank" rel="noopener noreferrer"><Github className="mr-1.5 h-3.5 w-3.5" />GitHub</a>
                </Button>
              )}
              {websiteUrl && (
                <Button size="sm" variant="outline" asChild>
                  <a href={websiteUrl} target="_blank" rel="noopener noreferrer"><Globe className="mr-1.5 h-3.5 w-3.5" />Website</a>
                </Button>
              )}
            </div>
          </div>
          <div className="hidden md:grid grid-cols-2 gap-3">
            <Stat icon={Star} value={tutor.rating.toFixed(1)} label="Avg rating" />
            <Stat icon={Users} value={tutor.students.toLocaleString()} label="Students" />
            <Stat icon={BookOpen} value={tutor.courses.toString()} label="Courses" />
            <Stat icon={Award} value={tutor.reviews.toLocaleString()} label="Reviews" />
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-8">
        <Tabs defaultValue="courses">
          <TabsList>
            <TabsTrigger value="courses" className="text-xs">Courses ({tutor.courses})</TabsTrigger>
            <TabsTrigger value="about" className="text-xs">About</TabsTrigger>
            <TabsTrigger value="reviews" className="text-xs">Reviews ({tutor.reviews.toLocaleString()})</TabsTrigger>
            <TabsTrigger value="mentor" className="text-xs">1:1 Mentoring</TabsTrigger>
          </TabsList>

          <TabsContent value="courses" className="mt-4">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {myCourses.map((c) => (
                <Card key={c.id} className="overflow-hidden hover:border-primary/40 transition-colors">
                  <Link to={`/candidate/courses/${c.id}`}>
                    <div className="aspect-video flex items-center justify-center text-white relative" style={{ background: `linear-gradient(135deg, ${c.thumbColor}, ${c.thumbColor}aa)` }}>
                      <PlayCircle className="h-10 w-10 opacity-90" />
                    </div>
                  </Link>
                  <CardContent className="p-3 space-y-2">
                    <Link to={`/candidate/courses/${c.id}`} className="block">
                      <p className="text-sm font-semibold leading-tight line-clamp-2 hover:text-primary transition-colors">{c.title}</p>
                    </Link>
                    <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                      <span className="flex items-center gap-0.5"><Star className="h-3 w-3 fill-amber-400 text-amber-400" />{c.rating}</span>
                      <span className="flex items-center gap-0.5"><Users className="h-3 w-3" />{c.students.toLocaleString()}</span>
                    </div>
                    <p className="text-sm font-bold">{c.price === 0 ? 'Free' : `₹${c.price}`}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="about" className="mt-4 space-y-4">
            {tutor.videoUrl && (
              <Card>
                <CardContent className="p-0 overflow-hidden rounded-xl">
                  {(() => {
                    const url = tutor.videoUrl || '';
                    const isYoutube = url.includes('youtube.com') || url.includes('youtu.be');
                    let youtubeId = null;
                    if (isYoutube) {
                      const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
                      const match = url.match(regExp);
                      if (match && match[2].length === 11) {
                        youtubeId = match[2];
                      }
                    }

                    if (youtubeId) {
                      return (
                        <div className="aspect-video">
                          <iframe
                            className="w-full h-full"
                            src={`https://www.youtube.com/embed/${youtubeId}`}
                            title="Tutor Introduction"
                            frameBorder="0"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                          ></iframe>
                        </div>
                      );
                    }

                    const videoSrc = url.startsWith('http') || url.startsWith('data:') 
                      ? url 
                      : `${import.meta.env.VITE_TUTOR_API_URL}${url.startsWith('/') ? '' : '/'}${url}`;
                    
                    return (
                      <video 
                        controls 
                        className="w-full aspect-video rounded-xl object-cover bg-black" 
                        src={videoSrc} 
                      />
                    );
                  })()}
                </CardContent>
              </Card>
            )}
            <Card>
              <CardContent className="p-5 space-y-3">
                <p className="text-xs text-muted-foreground leading-relaxed">{tutor.bio}</p>
              </CardContent>
            </Card>
            <div className="grid sm:grid-cols-2 gap-4">
              <Card>
                <CardContent className="p-5 space-y-2.5">
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Teaches</p>
                  <div className="flex flex-wrap gap-1.5">
                    {tutor.topTags.map(t => <Badge key={t} variant="secondary" className="text-[10px]">{t}</Badge>)}
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-5 space-y-2 text-xs">
                  <Row icon={<Languages className="h-3.5 w-3.5" />} label="Languages" value={tutor.languages.join(', ')} />
                  <Row icon={<MapPin className="h-3.5 w-3.5" />} label="Based in" value={tutor.city} />
                  <Row icon={<GraduationCap className="h-3.5 w-3.5" />} label="Experience" value={`${tutor.experienceYears}+ years`} />
                  {tutor.notableEmployers && (
                    <Row icon={<Briefcase className="h-3.5 w-3.5" />} label="Notable Employers" value={tutor.notableEmployers} />
                  )}
                </CardContent>
              </Card>
            </div>
            {tutor.badges.length > 0 && (
              <Card>
                <CardContent className="p-5">
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-2">Verifications</p>
                  <div className="flex flex-wrap gap-2">
                    {tutor.badges.map(b => (
                      <Badge key={b} variant="outline" className="text-[10px] gap-1">
                        <BadgeCheck className="h-3 w-3 text-blue-500" />{b}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="reviews" className="mt-4 grid md:grid-cols-[260px_1fr] gap-4">
            <Card className="h-fit">
              <CardContent className="p-5">
                <div className="text-center mb-3">
                  <p className="text-4xl font-bold">{tutor.reviewsList.length > 0 ? (tutor.reviewsList.reduce((acc, r) => acc + r.rating, 0) / tutor.reviewsList.length).toFixed(1) : "0.0"}</p>
                  <div className="flex items-center justify-center gap-0.5 mt-1">
                    {[1, 2, 3, 4, 5].map(i => (
                      <Star key={i} className={cn('h-4 w-4', i <= (tutor.reviewsList.length > 0 ? Math.round(tutor.reviewsList.reduce((acc, r) => acc + r.rating, 0) / tutor.reviewsList.length) : 0) ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/30')} />
                    ))}
                  </div>
                  <p className="text-[10px] text-muted-foreground mt-1">{tutor.reviewsList.length} reviews</p>
                </div>
                <Separator className="my-3" />
                <div className="space-y-1.5">
                  {([5, 4, 3, 2, 1] as const).map(stars => {
                    const count = tutor.reviewsList.filter(r => r.rating === stars).length;
                    const total = tutor.reviewsList.length;
                    const percent = total > 0 ? (count / total) * 100 : 0;
                    return (
                      <div key={stars} className="flex items-center gap-2 text-[10px]">
                        <span className="w-2 flex items-center gap-0.5 justify-end">{stars}</span>
                        <Star className="h-2.5 w-2.5 text-muted-foreground/50" />
                        <Progress value={percent} className="h-1.5 flex-1" />
                        <span className="w-6 text-muted-foreground text-right">{Math.round(percent)}%</span>
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>

            <div className="space-y-3">
              {tutor.reviewsList.map((r, i) => (
                <Card key={i}>
                  <CardContent className="p-4">
                    <div className="flex gap-3">
                      <Avatar className="h-8 w-8 rounded-md">
                        <AvatarFallback className="rounded-md bg-primary/10 text-primary text-xs">{r.reviewer.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="text-xs font-semibold">{r.reviewer}</p>
                          <div className="flex items-center gap-0.5">
                            {[1, 2, 3, 4, 5].map(i => (
                              <Star key={i} className={cn('h-3 w-3', i <= r.rating ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/30')} />
                            ))}
                          </div>
                          <span className="text-[10px] text-muted-foreground">· {r.date}</span>
                        </div>
                        <p className="text-[10px] text-muted-foreground">{r.course}</p>
                        <p className="text-xs mt-2 leading-relaxed">{r.comment}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="mentor" className="mt-4">
            <Card>
              <CardContent className="p-5">
                <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                  <div className="h-12 w-12 rounded-md bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <MessageSquare className="h-5 w-5" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold">1:1 mentoring with {tutor.name.split(' ')[0]}</p>
                    <p className="text-xs text-muted-foreground mt-1">Resume review · Mock interviews · Career advice · Code review</p>
                    <div className="flex items-center gap-2 mt-3 text-[11px] text-muted-foreground">
                      <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                      <span>Most students get their next job within 60 days of starting mentorship</span>
                    </div>
                  </div>
                  <div className="text-right sm:text-left">
                    <p className="text-base font-bold">₹{tutor.pricePerHour.toLocaleString()}<span className="text-xs font-normal text-muted-foreground"> / hr</span></p>
                    <Button className="mt-2" onClick={() => setBookOpen(true)}>
                      <CalendarIcon className="mr-1.5 h-3.5 w-3.5" />Book session
                    </Button>
                  </div>
                </div>

                <Separator className="my-5" />

                <div className="grid sm:grid-cols-3 gap-3">
                  {SESSION_LENGTHS.map((s) => (
                    <button
                      key={s.minutes}
                      type="button"
                      onClick={() => setBookOpen(true)}
                      className="text-left p-3 rounded-md border hover:border-primary hover:bg-primary/5 transition-colors"
                    >
                      <p className="text-xs font-semibold">{s.label.split(' · ')[1]}</p>
                      <p className="text-[10px] text-muted-foreground mt-0.5">{s.minutes} minutes</p>
                      <p className="text-sm font-bold mt-2">₹{(tutor.pricePerHour * s.minutes / 60).toLocaleString()}</p>
                      <span className="text-[10px] text-primary mt-2 inline-flex items-center">Book<ChevronRight className="h-3 w-3" /></span>
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      <div className="md:hidden fixed bottom-0 inset-x-0 bg-card border-t p-3 flex gap-2 z-10">
        <Button variant="outline" size="sm" className="flex-1" onClick={() => setMessageOpen(true)}>
          <MessageSquare className="mr-1 h-3.5 w-3.5" />Message
        </Button>
        <Button size="sm" className="flex-1" onClick={() => setBookOpen(true)}>
          <CalendarIcon className="mr-1 h-3.5 w-3.5" />Book session
        </Button>
      </div>

      <BookSessionSheet
        open={bookOpen}
        tutor={tutor}
        onClose={() => setBookOpen(false)}
      />

      <MessageDialog
        open={messageOpen}
        tutor={tutor}
        onClose={() => setMessageOpen(false)}
      />

      <ShareDialog
        open={shareOpen}
        url={publicUrl}
        tutor={tutor}
        onClose={() => setShareOpen(false)}
        onCopy={copyLink}
      />
    </div>
  )
}

function Row({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="flex items-center gap-2 text-muted-foreground">{icon}{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  )
}

function Stat({ icon: Icon, value, label }: { icon: React.ComponentType<{ className?: string }>; value: string; label: string }) {
  return (
    <div className="bg-card border rounded-md p-3">
      <Icon className="h-3.5 w-3.5 text-primary mb-1" />
      <p className="text-base font-bold">{value}</p>
      <p className="text-[10px] text-muted-foreground">{label}</p>
    </div>
  )
}

function BookSessionSheet({ open, tutor, onClose }: { open: boolean; tutor: PublicTutor; onClose: () => void }) {
  const [minutes, setMinutes] = useState<number>(60)
  const [date, setDate] = useState<Date | undefined>(undefined)
  const [slot, setSlot] = useState<string>('')
  const [topic, setTopic] = useState('')
  const [email, setEmail] = useState('')

  const lastKeyRef = useRef<string>('')
  if (lastKeyRef.current !== (open ? 'open' : 'closed')) {
    lastKeyRef.current = open ? 'open' : 'closed'
    if (open) { setMinutes(60); setDate(undefined); setSlot(''); setTopic(''); setEmail('') }
  }

  if (!open) return null

  const price = Math.round(tutor.pricePerHour * minutes / 60)
  const gst = Math.round(price * 0.18)
  const total = price + gst

  const submit = () => {
    if (!date) { toast.error('Pick a date'); return }
    if (!slot) { toast.error('Pick a time slot'); return }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) { toast.error('Enter a valid email'); return }
    if (topic.trim().length < 10) { toast.error('Tell the tutor what you want to cover (min 10 chars)'); return }
    toast.success(`Booking confirmed — ${tutor.name.split(' ')[0]} will get back to confirm the slot.`)
    onClose()
  }

  const today = new Date()

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="w-[480px] sm:max-w-[480px] p-0 flex flex-col">
        <SheetHeader className="px-5 py-4 border-b shrink-0">
          <SheetTitle className="text-base">Book a 1:1 session with {tutor.name.split(' ')[0]}</SheetTitle>
          <SheetDescription className="text-xs">Tutor will confirm within 24 hours. You can cancel free up to 12 hours before.</SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
          <div className="space-y-1.5">
            <Label className="text-xs">Session length *</Label>
            <div className="grid grid-cols-3 gap-2">
              {SESSION_LENGTHS.map((s) => (
                <button
                  key={s.minutes}
                  type="button"
                  onClick={() => setMinutes(s.minutes)}
                  className={cn('text-left p-3 rounded-md border text-xs transition-colors',
                    minutes === s.minutes ? 'border-primary bg-primary/5' : 'hover:border-foreground/30')}
                >
                  <p className="font-semibold">{s.minutes} min</p>
                  <p className="text-[10px] text-muted-foreground">{s.label.split(' · ')[1]}</p>
                  <p className="text-xs font-bold mt-1">₹{(tutor.pricePerHour * s.minutes / 60).toLocaleString()}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs">Pick a date *</Label>
            <DatePicker
              value={date}
              onValueChange={setDate}
              placeholder="Choose a date"
              minDate={today}
              className="w-full"
            />
          </div>

          {date && (
            <div className="space-y-1.5">
              <Label className="text-xs">Available slots ({tutor.name.split(' ')[0]}'s time)</Label>
              <div className="grid grid-cols-3 gap-2">
                {TIME_SLOTS.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setSlot(t)}
                    className={cn('p-2 rounded-md border text-xs transition-colors flex items-center justify-center gap-1',
                      slot === t ? 'border-primary bg-primary text-primary-foreground' : 'hover:border-foreground/30')}
                  >
                    <Clock className="h-3 w-3" />{t}
                  </button>
                ))}
              </div>
            </div>
          )}

          <Separator />

          <div className="space-y-1.5">
            <Label className="text-xs">Your email *</Label>
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="h-9 text-xs" />
            <p className="text-[10px] text-muted-foreground">Confirmation and meeting link go here.</p>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label className="text-xs">What do you want to cover? *</Label>
              <span className="text-[10px] text-muted-foreground">{topic.length}/500</span>
            </div>
            <Textarea
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. I want a mock interview for senior React roles. Focus on hooks deep-dive and system design."
              className="text-xs min-h-[100px]"
              maxLength={500}
            />
          </div>

          <Separator />

          <div className="rounded-md border bg-muted/30 p-3 space-y-1.5 text-xs">
            <div className="flex justify-between"><span className="text-muted-foreground">Session ({minutes} min)</span><span>₹{price.toLocaleString()}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">GST (18%)</span><span>₹{gst.toLocaleString()}</span></div>
            <Separator className="my-1" />
            <div className="flex justify-between font-semibold"><span>Total</span><span>₹{total.toLocaleString()}</span></div>
          </div>
        </div>

        <div className="border-t px-5 py-3 flex gap-2 shrink-0">
          <Button variant="outline" size="sm" className="flex-1" onClick={onClose}>Cancel</Button>
          <Button size="sm" className="flex-1" onClick={submit}>
            <CalendarIcon className="h-3.5 w-3.5 mr-1.5" />Confirm & pay
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}

function MessageDialog({ open, tutor, onClose }: { open: boolean; tutor: PublicTutor; onClose: () => void }) {
  const [subject, setSubject] = useState('')
  const [body, setBody] = useState('')
  const [email, setEmail] = useState('')

  const lastKeyRef = useRef<string>('')
  if (lastKeyRef.current !== (open ? 'open' : 'closed')) {
    lastKeyRef.current = open ? 'open' : 'closed'
    if (open) { setSubject(''); setBody(''); setEmail('') }
  }

  if (!open) return null

  const submit = () => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) { toast.error('Enter a valid email'); return }
    if (!subject.trim()) { toast.error('Subject is required'); return }
    if (body.trim().length < 10) { toast.error('Message must be at least 10 characters'); return }
    toast.success(`Message sent to ${tutor.name} — they typically reply within 24 hours.`)
    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle className="text-base flex items-center gap-2">
            <MessageSquare className="h-4 w-4" />Message {tutor.name}
          </DialogTitle>
          <DialogDescription className="text-xs">
            Messages land in {tutor.name.split(' ')[0]}'s Tracket inbox. They usually reply within 24 hours.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3 py-2">
          <div className="space-y-1.5">
            <Label className="text-xs">Your email *</Label>
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="h-9 text-xs" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Subject *</Label>
            <Input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="What's this about?" className="h-9 text-xs" maxLength={120} />
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label className="text-xs">Message *</Label>
              <span className="text-[10px] text-muted-foreground">{body.length}/2000</span>
            </div>
            <Textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder={`Hi ${tutor.name.split(' ')[0]}, I'm interested in your React course because…`}
              className="text-xs min-h-[140px]"
              maxLength={2000}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" size="sm" onClick={onClose}>Cancel</Button>
          <Button size="sm" onClick={submit}>
            <Send className="h-3.5 w-3.5 mr-1.5" />Send message
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function ShareDialog({ open, url, tutor, onClose, onCopy }: { open: boolean; url: string; tutor: PublicTutor; onClose: () => void; onCopy: () => void }) {
  if (!open) return null
  const text = encodeURIComponent(`Check out ${tutor.name} on Tracket — ${tutor.title}`)
  const encodedUrl = encodeURIComponent(url)

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-[420px]">
        <DialogHeader>
          <DialogTitle className="text-base flex items-center gap-2">
            <Share2 className="h-4 w-4" />Share this profile
          </DialogTitle>
          <DialogDescription className="text-xs">Send {tutor.name.split(' ')[0]}'s profile to a friend.</DialogDescription>
        </DialogHeader>
        <div className="space-y-3 py-2">
          <div className="space-y-1.5">
            <Label className="text-xs">Profile link</Label>
            <div className="flex gap-2">
              <Input value={url} readOnly className="h-9 text-xs font-mono" />
              <Button size="sm" variant="outline" onClick={onCopy}><Copy className="h-3.5 w-3.5" /></Button>
            </div>
          </div>
          <Separator />
          <div className="grid grid-cols-3 gap-2">
            <Button variant="outline" size="sm" className="h-12 flex flex-col gap-0.5 text-[10px]" asChild>
              <a href={`https://x.com/intent/tweet?text=${text}&url=${encodedUrl}`} target="_blank" rel="noopener noreferrer">
                <Twitter className="h-4 w-4" />X / Twitter
              </a>
            </Button>
            <Button variant="outline" size="sm" className="h-12 flex flex-col gap-0.5 text-[10px]" asChild>
              <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`} target="_blank" rel="noopener noreferrer">
                <Linkedin className="h-4 w-4" />LinkedIn
              </a>
            </Button>
            <Button variant="outline" size="sm" className="h-12 flex flex-col gap-0.5 text-[10px]" asChild>
              <a href={`mailto:?subject=${encodeURIComponent(`${tutor.name} on Tracket`)}&body=${text}%20${encodedUrl}`}>
                <Send className="h-4 w-4" />Email
              </a>
            </Button>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" size="sm" onClick={onClose}>Close</Button>
          <Button size="sm" onClick={onCopy}>
            <CheckCircle2 className="h-3.5 w-3.5 mr-1.5" />Copy link
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

