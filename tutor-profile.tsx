import { Link, useParams } from 'react-router-dom'
import {
  Briefcase, Star, Users, BookOpen, Award, MessageSquare,
  Linkedin, Globe, GraduationCap, PlayCircle, Twitter, Share2,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { COURSES } from '@/pages/candidate/courses'

const TUTOR = {
  name: 'Aman Sharma',
  title: 'Senior Engineer · Tutor',
  bio: 'Senior engineer (ex-Google) teaching React, Next.js and modern JS to 48,000+ students worldwide.',
  city: 'Bengaluru, India',
  rating: 4.9,
  students: 48210,
  courses: 12,
  reviews: 8420,
  topTags: ['React', 'TypeScript', 'Next.js', 'Web Performance'],
}

export default function PublicTutorProfilePage() {
  const { handle } = useParams()
  const myCourses = COURSES.slice(0, 6)

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2"><div className="h-7 w-7 rounded bg-primary text-primary-foreground flex items-center justify-center"><Briefcase className="h-3.5 w-3.5" /></div><span className="text-sm font-bold">Tracket</span></Link>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm"><Share2 className="mr-1.5 h-3.5 w-3.5" />Share</Button>
            <Button size="sm"><MessageSquare className="mr-1.5 h-3.5 w-3.5" />Message</Button>
          </div>
        </div>
      </header>

      <div className="bg-gradient-to-br from-primary/10 via-background to-background border-b">
        <div className="max-w-5xl mx-auto px-6 py-10 grid md:grid-cols-[auto_1fr_auto] gap-6 items-start">
          <Avatar className="h-28 w-28 border-4 border-background shadow-lg">
            <AvatarFallback className="text-3xl bg-violet-500/15 text-violet-500">{TUTOR.name.split(' ').map(s => s[0]).join('')}</AvatarFallback>
          </Avatar>
          <div>
            <h1 className="text-2xl font-bold">{TUTOR.name}</h1>
            <p className="text-sm text-muted-foreground">{TUTOR.title}</p>
            <p className="text-xs text-muted-foreground mt-2">{TUTOR.bio}</p>
            <div className="flex flex-wrap gap-1.5 mt-3">
              {TUTOR.topTags.map((t) => <Badge key={t} variant="secondary" className="text-[10px]">{t}</Badge>)}
            </div>
            <div className="flex items-center gap-3 mt-4">
              <Button size="sm" variant="outline"><Linkedin className="mr-1.5 h-3.5 w-3.5" />LinkedIn</Button>
              <Button size="sm" variant="outline"><Twitter className="mr-1.5 h-3.5 w-3.5" />Twitter</Button>
              <Button size="sm" variant="outline"><Globe className="mr-1.5 h-3.5 w-3.5" />Website</Button>
            </div>
          </div>
          <div className="hidden md:grid grid-cols-2 gap-3">
            <Stat icon={Star} value={TUTOR.rating.toString()} label="Avg rating" />
            <Stat icon={Users} value={TUTOR.students.toLocaleString()} label="Students" />
            <Stat icon={BookOpen} value={TUTOR.courses.toString()} label="Courses" />
            <Stat icon={Award} value={TUTOR.reviews.toLocaleString()} label="Reviews" />
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-8">
        <Tabs defaultValue="courses">
          <TabsList>
            <TabsTrigger value="courses" className="text-xs">Courses</TabsTrigger>
            <TabsTrigger value="about" className="text-xs">About</TabsTrigger>
            <TabsTrigger value="reviews" className="text-xs">Reviews</TabsTrigger>
            <TabsTrigger value="mentor" className="text-xs">1:1 Mentoring</TabsTrigger>
          </TabsList>

          <TabsContent value="courses" className="mt-4">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {myCourses.map((c) => (
                <Card key={c.id} className="overflow-hidden hover:border-primary/40">
                  <Link to={`/candidate/courses/${c.id}`}>
                    <div className="aspect-video flex items-center justify-center text-white relative" style={{ background: `linear-gradient(135deg, ${c.thumbColor}, ${c.thumbColor}aa)` }}>
                      <PlayCircle className="h-10 w-10 opacity-90" />
                    </div>
                  </Link>
                  <CardContent className="p-3 space-y-2">
                    <p className="text-sm font-semibold leading-tight line-clamp-2">{c.title}</p>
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

          <TabsContent value="about" className="mt-4">
            <Card><CardContent className="p-5 text-xs text-muted-foreground leading-relaxed space-y-3">
              <p>{TUTOR.bio}</p>
              <p>I've been teaching React since 2019. My focus: clarity, real-world projects, and helping students get hired. Outside of teaching, I work on web performance research and contribute to open source.</p>
              <p>Languages: English, Hindi.</p>
            </CardContent></Card>
          </TabsContent>

          <TabsContent value="reviews" className="mt-4">
            <Card><CardContent className="p-5 text-xs text-muted-foreground">
              {TUTOR.reviews.toLocaleString()} reviews across all courses · 4.9 avg
            </CardContent></Card>
          </TabsContent>

          <TabsContent value="mentor" className="mt-4">
            <Card>
              <CardContent className="p-5">
                <div className="flex items-start gap-4">
                  <div className="h-12 w-12 rounded-md bg-primary/10 text-primary flex items-center justify-center"><MessageSquare className="h-5 w-5" /></div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold">1:1 mentoring with {TUTOR.name.split(' ')[0]}</p>
                    <p className="text-xs text-muted-foreground mt-1">30 / 60 / 90 min slots · Resume review · Mock interviews · Career advice</p>
                    <p className="text-base font-bold mt-3">₹1,500 / hr</p>
                  </div>
                  <Button>Book session</Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

function Stat({ icon: Icon, value, label }: { icon: any; value: string; label: string }) {
  return (
    <div className="bg-card border rounded-md p-3">
      <Icon className="h-3.5 w-3.5 text-primary mb-1" />
      <p className="text-base font-bold">{value}</p>
      <p className="text-[10px] text-muted-foreground">{label}</p>
    </div>
  )
}
