import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Video, Calendar, Clock, Star, Users, Sparkles, MessageSquare,
  Search, CheckCircle2, ArrowRight, Filter, Globe,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { CandidatePortalLayout } from '@/components/layout/candidate-portal-layout'

const MENTORS = [
  { id: 'm1', name: 'Aman Sharma', expertise: 'Frontend · React · Next.js', company: 'Ex-Google', rating: 4.9, sessions: 482, rate: 1500, color: '#3b82f6' },
  { id: 'm2', name: 'Pooja Rao', expertise: 'DSA · Java · System Design', company: 'Microsoft', rating: 4.8, sessions: 312, rate: 1800, color: '#8b5cf6' },
  { id: 'm3', name: 'Karthik V.', expertise: 'System Design · Architecture', company: 'Ex-Amazon', rating: 4.9, sessions: 246, rate: 2500, color: '#0ea5e9' },
  { id: 'm4', name: 'Nisha Patel', expertise: 'Product Design · UX Research', company: 'Atlassian', rating: 4.9, sessions: 198, rate: 2000, color: '#ec4899' },
  { id: 'm5', name: 'Anil Kapoor', expertise: 'Data · SQL · Analytics', company: 'Flipkart', rating: 4.7, sessions: 287, rate: 1500, color: '#6366f1' },
  { id: 'm6', name: 'Priya Iyer', expertise: 'Data Science · Python · ML', company: 'Razorpay', rating: 4.8, sessions: 165, rate: 1800, color: '#10b981' },
]

const LIVE_CLASSES = [
  { id: 'lc1', title: 'React Server Components — Live workshop', tutor: 'Aman Sharma', when: 'Tomorrow · 7:00 PM', duration: '90 min', enrolled: 124, color: '#3b82f6' },
  { id: 'lc2', title: 'System Design — Live mock interview', tutor: 'Karthik V.', when: 'Sat · 11:00 AM', duration: '60 min', enrolled: 48, color: '#0ea5e9' },
  { id: 'lc3', title: 'Cracking FAANG interviews', tutor: 'Pooja Rao', when: 'Sun · 4:00 PM', duration: '120 min', enrolled: 312, color: '#8b5cf6' },
]

const UPCOMING = [
  { id: 'u1', mentor: 'Aman Sharma', topic: 'Resume review', when: 'Today · 6:30 PM', duration: '30 min', join: true },
  { id: 'u2', mentor: 'Karthik V.', topic: 'Mock interview · Frontend', when: 'Apr 28 · 7:00 PM', duration: '60 min' },
]

export default function MentoringPage() {
  const [tab, setTab] = useState('mentors')
  const [search, setSearch] = useState('')

  return (
    <CandidatePortalLayout title="Mentoring & Live Classes" subtitle="1:1 sessions, mock interviews, and live workshops with industry experts">
      {UPCOMING.length > 0 && (
        <Card className="mb-6 border-primary/30 bg-primary/5">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-semibold flex items-center gap-2"><Calendar className="h-4 w-4 text-primary" />Your upcoming sessions</p>
              <Button size="sm" variant="ghost" className="h-7 text-xs">View all</Button>
            </div>
            <div className="space-y-2">
              {UPCOMING.map((u) => (
                <div key={u.id} className="flex items-center gap-3 p-3 bg-card border rounded-md">
                  <Avatar className="h-9 w-9"><AvatarFallback className="text-xs">{u.mentor.split(' ').map(s => s[0]).join('')}</AvatarFallback></Avatar>
                  <div className="flex-1">
                    <p className="text-xs font-medium">{u.topic} <span className="text-muted-foreground font-normal">· with {u.mentor}</span></p>
                    <p className="text-[10px] text-muted-foreground">{u.when} · {u.duration}</p>
                  </div>
                  {u.join ? (
                    <Button size="sm"><Video className="mr-1.5 h-3.5 w-3.5" />Join now</Button>
                  ) : (
                    <Button size="sm" variant="outline">Reschedule</Button>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="mentors" className="text-xs">1:1 Mentors</TabsTrigger>
          <TabsTrigger value="live" className="text-xs">Live classes</TabsTrigger>
          <TabsTrigger value="interviews" className="text-xs">Mock interviews</TabsTrigger>
        </TabsList>

        <TabsContent value="mentors" className="mt-4">
          <Card className="mb-4">
            <CardContent className="p-3 flex flex-col md:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="h-3.5 w-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by skill or expertise…" className="h-9 pl-8 text-xs" />
              </div>
              <Select defaultValue="all"><SelectTrigger className="w-[160px] h-9 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="all">All expertise</SelectItem><SelectItem value="frontend">Frontend</SelectItem><SelectItem value="backend">Backend</SelectItem><SelectItem value="design">Design</SelectItem></SelectContent>
              </Select>
            </CardContent>
          </Card>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {MENTORS.map((m) => (
              <Card key={m.id} className="hover:border-primary/40 transition-colors">
                <CardContent className="p-5">
                  <div className="flex items-start gap-3 mb-3">
                    <Avatar className="h-12 w-12">
                      <AvatarFallback className="text-sm" style={{ backgroundColor: `${m.color}20`, color: m.color }}>{m.name.split(' ').map(s => s[0]).join('')}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold">{m.name}</p>
                      <p className="text-[10px] text-muted-foreground">{m.company}</p>
                    </div>
                    <Badge variant="outline" className="text-[10px]"><Star className="h-2.5 w-2.5 fill-amber-400 text-amber-400 mr-0.5" />{m.rating}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-2 mb-3">{m.expertise}</p>
                  <div className="flex items-center justify-between text-[10px] text-muted-foreground mb-3">
                    <span className="flex items-center gap-1"><Users className="h-3 w-3" />{m.sessions} sessions</span>
                    <span className="text-foreground font-semibold">₹{m.rate}/hr</span>
                  </div>
                  <Button className="w-full" size="sm">Book session</Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="live" className="mt-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {LIVE_CLASSES.map((c) => (
              <Card key={c.id} className="overflow-hidden">
                <div className="aspect-video flex items-center justify-center text-white relative" style={{ background: `linear-gradient(135deg, ${c.color}, ${c.color}aa)` }}>
                  <Video className="h-12 w-12 opacity-90" />
                  <Badge className="absolute top-2 left-2 bg-red-500 text-[9px] hover:bg-red-500"><span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse mr-1" />LIVE</Badge>
                </div>
                <CardContent className="p-4 space-y-2">
                  <p className="text-sm font-semibold leading-tight">{c.title}</p>
                  <p className="text-[10px] text-muted-foreground">by {c.tutor}</p>
                  <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
                    <span className="flex items-center gap-1"><Calendar className="h-3 w-3" />{c.when}</span>
                    <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{c.duration}</span>
                    <span className="flex items-center gap-1"><Users className="h-3 w-3" />{c.enrolled}</span>
                  </div>
                  <Button className="w-full" size="sm">Reserve seat</Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="interviews" className="mt-4">
          <Card>
            <CardContent className="p-8 text-center">
              <div className="h-12 w-12 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto mb-3"><MessageSquare className="h-6 w-6" /></div>
              <p className="text-base font-semibold">Mock interviews with hiring experts</p>
              <p className="text-xs text-muted-foreground mt-1 max-w-md mx-auto">Practice real questions from FAANG/MAANG. Get a detailed score, video recording, and a hireability rating you can share with recruiters.</p>
              <div className="grid sm:grid-cols-3 gap-3 mt-6 max-w-2xl mx-auto">
                {[
                  { type: 'Coding', dur: '60 min', price: 1500 },
                  { type: 'System Design', dur: '60 min', price: 2000 },
                  { type: 'Behavioural', dur: '45 min', price: 1200 },
                ].map((m) => (
                  <Card key={m.type}>
                    <CardContent className="p-4 text-center">
                      <p className="text-sm font-semibold">{m.type}</p>
                      <p className="text-[10px] text-muted-foreground">{m.dur}</p>
                      <p className="text-base font-bold mt-2">₹{m.price}</p>
                      <Button size="sm" className="w-full mt-3">Book</Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </CandidatePortalLayout>
  )
}
