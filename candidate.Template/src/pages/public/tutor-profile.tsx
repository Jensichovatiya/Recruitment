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
}

const TUTORS: Record<string, PublicTutor> = {
  'rohan-kumar': {
    handle: 'rohan-kumar',
    name: 'Rohan Kumar',
    title: 'Senior React Engineer · ex-Airbnb',
    bio: 'I help developers go from "I can write React" to "I can architect React applications at scale." 8+ years of production experience, 4,500+ students, 4.8 avg rating.',
    city: 'Bengaluru, India',
    rating: 4.8,
    students: 4500,
    courses: 5,
    reviews: 1240,
    topTags: ['React', 'TypeScript', 'Next.js', 'System Design', 'Node.js'],
    languages: ['English', 'Hindi'],
    experienceYears: 8,
    pricePerHour: 1500,
    social: { linkedin: 'rohan-kumar-dev', github: 'rohan-kumar', twitter: 'rohandev', website: 'https://rohan.dev' },
    badges: ['Expert reviewer', 'Top-rated', 'Phone verified'],
    ratingBreakdown: { 5: 78, 4: 16, 3: 4, 2: 1, 1: 1 },
    reviewsList: [
      { id: 'r1', reviewer: 'Aisha N.', initials: 'AN', course: 'React.js Pro', rating: 5, comment: "Best React course I've ever taken. Rohan's explanations of useReducer and Context are crystal clear.", date: '2 weeks ago' },
      { id: 'r2', reviewer: 'Vikram T.', initials: 'VT', course: 'TypeScript Deep Dive', rating: 5, comment: 'Conditional types finally clicked. Worth every rupee.', date: '1 month ago' },
      { id: 'r3', reviewer: 'Priya M.', initials: 'PM', course: 'React.js Pro', rating: 4, comment: 'Solid course. Wish the testing section was longer though.', date: '1 month ago' },
      { id: 'r4', reviewer: 'Karan M.', initials: 'KM', course: 'System Design', rating: 5, comment: 'Real-world examples are the differentiator. Highly recommend.', date: '6 weeks ago' },
    ],
  },
  'aman-sharma': {
    handle: 'aman-sharma',
    name: 'Aman Sharma',
    title: 'Senior Engineer · ex-Google',
    bio: 'Senior engineer (ex-Google) teaching React, Next.js and modern JS to 48,000+ students worldwide.',
    city: 'Bengaluru, India',
    rating: 4.9,
    students: 48210,
    courses: 12,
    reviews: 8420,
    topTags: ['React', 'TypeScript', 'Next.js', 'Web Performance'],
    languages: ['English', 'Hindi'],
    experienceYears: 10,
    pricePerHour: 2000,
    social: { linkedin: 'aman-sharma', twitter: 'amansharma', website: 'https://amansharma.dev' },
    badges: ['Expert reviewer', 'Top-rated'],
    ratingBreakdown: { 5: 84, 4: 12, 3: 3, 2: 0.5, 1: 0.5 },
    reviewsList: [
      { id: 'r1', reviewer: 'Sneha R.', initials: 'SR', course: 'Next.js Pro', rating: 5, comment: 'Best mentor I have had online. Patient and very thorough.', date: '3 days ago' },
      { id: 'r2', reviewer: 'Karan M.', initials: 'KM', course: 'Web Performance', rating: 5, comment: 'Performance topics demystified. Lighthouse scores improved 40+ points.', date: '2 weeks ago' },
    ],
  },
}

function handleToName(handle: string): string {
  return handle.split('-').map(s => s.charAt(0).toUpperCase() + s.slice(1)).join(' ')
}

function getTutor(handle?: string): PublicTutor {
  if (!handle) return TUTORS['aman-sharma']
  if (TUTORS[handle]) return TUTORS[handle]
  return {
    ...TUTORS['aman-sharma'],
    handle,
    name: handleToName(handle),
    bio: `${handleToName(handle)} hasn't filled in their public profile yet.`,
  }
}

const SESSION_LENGTHS = [
  { minutes: 30, label: '30 min · Quick chat' },
  { minutes: 60, label: '60 min · Deep dive' },
  { minutes: 90, label: '90 min · Mock interview' },
]
const TIME_SLOTS = ['09:00', '10:00', '11:00', '12:00', '14:00', '15:00', '16:00', '17:00', '18:00']

export default function PublicTutorProfilePage() {
  const { handle } = useParams()
  const tutor = useMemo(() => getTutor(handle), [handle])
  const [myCourses, setMyCourses] = useState<any[]>([])

  useEffect(() => {
    fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Course/GetActiveCourses`)
      .then(res => res.json())
      .then(resData => {
        if (resData.success) {
          setMyCourses(resData.data.slice(0, 6))
        }
      })
      .catch(err => console.error("Error fetching courses:", err))
  }, [])

  const [bookOpen, setBookOpen] = useState(false)
  const [messageOpen, setMessageOpen] = useState(false)
  const [shareOpen, setShareOpen] = useState(false)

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
        // user dismissed — silent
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
              {tutor.badges.includes('Top-rated') && (
                <Badge variant="outline" className="text-[10px] gap-1 bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30">
                  <Star className="h-3 w-3" />Top-rated
                </Badge>
              )}
            </div>
            <p className="text-sm text-muted-foreground">{tutor.title}</p>
            <div className="flex items-center gap-3 mt-1 text-[11px] text-muted-foreground">
              <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{tutor.city}</span>
              <span>·</span>
              <span>{tutor.experienceYears}+ years experience</span>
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
                  <p className="text-4xl font-bold">{tutor.rating.toFixed(1)}</p>
                  <div className="flex items-center justify-center gap-0.5 mt-1">
                    {[1, 2, 3, 4, 5].map(i => (
                      <Star key={i} className={cn('h-4 w-4', i <= Math.round(tutor.rating) ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/30')} />
                    ))}
                  </div>
                  <p className="text-[10px] text-muted-foreground mt-1">{tutor.reviews.toLocaleString()} reviews</p>
                </div>
                <Separator className="my-3" />
                <div className="space-y-1.5">
                  {([5, 4, 3, 2, 1] as const).map(stars => (
                    <div key={stars} className="flex items-center gap-2 text-[10px]">
                      <span className="w-6 text-muted-foreground">{stars}★</span>
                      <Progress value={tutor.ratingBreakdown[stars]} className="h-1 flex-1" />
                      <span className="w-8 text-muted-foreground text-right tabular-nums">{tutor.ratingBreakdown[stars]}%</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <div className="space-y-3">
              {tutor.reviewsList.length === 0 ? (
                <Card><CardContent className="p-8 text-center text-xs text-muted-foreground">No reviews yet</CardContent></Card>
              ) : tutor.reviewsList.map(r => (
                <Card key={r.id}>
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <Avatar className="h-9 w-9 shrink-0">
                        <AvatarFallback className="text-[10px]">{r.initials}</AvatarFallback>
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

      {/* Mobile bottom CTA */}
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

