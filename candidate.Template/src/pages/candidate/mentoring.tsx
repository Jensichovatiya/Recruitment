import { useState, useEffect } from 'react'
import {
  Video, Calendar, Clock, Star, Users, MessageSquare, Search,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { CandidatePortalLayout } from '@/components/layout/candidate-portal-layout'

export default function MentoringPage() {
  const [tab, setTab] = useState('mentors')
  const [search, setSearch] = useState('')
  const [mentors, setMentors] = useState<any[]>([])
  const [liveClasses, setLiveClasses] = useState<any[]>([])
  const [mockInterviews, setMockInterviews] = useState<any[]>([])
  const [upcoming, setUpcoming] = useState<any[]>([])

  useEffect(() => {
    fetch(`${import.meta.env.VITE_MENTORING_API_URL}/api/Mentoring/GetAll`)
      .then(r => r.json())
      .then(res => {
        if (res.success && res.data) {
          const fetchedMentors = res.data.filter((s: any) => s.type === '1:1').map((s: any) => ({
            id: 'm' + s.sessionID,
            name: s.tutorName || 'Tutor',
            expertise: s.expertise || s.topic,
            company: 'Tutor',
            rating: 4.9,
            sessions: 0,
            rate: s.rate || 0,
            color: '#3b82f6'
          }))

          const fetchedLive = res.data.filter((s: any) => s.type === 'Workshop').map((s: any) => ({
            id: 'lc' + s.sessionID,
            title: s.topic,
            tutor: s.tutorName || 'Tutor',
            when: s.when || 'Upcoming',
            duration: s.duration || '60 min',
            enrolled: 0,
            color: '#0ea5e9'
          }))

          const fetchedInterviews = res.data.filter((s: any) => s.type === 'MockInterview').map((s: any) => ({
            id: s.sessionID,
            type: s.topic,
            dur: s.duration,
            price: s.rate
          }))

          const fetchedUpcoming = res.data.slice(0, 2).map((s: any, idx: number) => ({
            id: 'u' + s.sessionID,
            mentor: s.tutorName || 'Tutor',
            topic: s.topic || 'Mentoring Session',
            when: s.when || 'Today · 6:30 PM',
            duration: s.duration || '30 min',
            join: idx === 0
          }))

          setMentors(fetchedMentors)
          setLiveClasses(fetchedLive)
          setMockInterviews(fetchedInterviews)
          setUpcoming(fetchedUpcoming)
        }
      })
      .catch(e => {
        console.error(e)
      })
  }, [])

  return (
    <CandidatePortalLayout title="Mentoring & Live Classes" subtitle="1:1 sessions, mock interviews, and live workshops with industry experts">
      {upcoming.length > 0 && (
        <Card className="mb-6 border-primary/30 bg-primary/5">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-semibold flex items-center gap-2"><Calendar className="h-4 w-4 text-primary" />Your upcoming sessions</p>
              <Button size="sm" variant="ghost" className="h-7 text-xs">View all</Button>
            </div>
            <div className="space-y-2">
              {upcoming.map((u) => (
                <div key={u.id} className="flex items-center gap-3 p-3 bg-card border rounded-md">
                  <Avatar className="h-9 w-9"><AvatarFallback className="text-xs">{u.mentor.split(' ').map((s: string) => s[0]).join('')}</AvatarFallback></Avatar>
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
            {mentors.map((m) => (
              <Card key={m.id} className="hover:border-primary/40 transition-colors">
                <CardContent className="p-5">
                  <div className="flex items-start gap-3 mb-3">
                    <Avatar className="h-12 w-12">
                      <AvatarFallback className="text-sm" style={{ backgroundColor: `${m.color}20`, color: m.color }}>{m.name.split(' ').map((s: string) => s[0]).join('')}</AvatarFallback>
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
            {liveClasses.map((c) => (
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
                {mockInterviews.map((m) => (
                  <Card key={m.id || m.type}>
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
