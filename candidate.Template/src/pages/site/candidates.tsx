import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight, Check, Sparkles, Award, BookOpen, FileText, Heart,
  Star, ShieldCheck, Briefcase, Clock, Users, GraduationCap,
  PlayCircle, Linkedin, Share2, ChevronRight,
} from 'lucide-react'
import { SiteLayout } from '@/pages/site/_shared/site-layout'
import {
  Reveal, CountUp, SectionLabel, MockBrowser, TiltCard, Marquee,
} from '@/pages/site/_shared/interactive'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils'

const JOURNEY = [
  { step: 1, label: 'Build your profile', icon: FileText, accent: '#ec4899' },
  { step: 2, label: 'Train with top tutors', icon: BookOpen, accent: '#3b82f6' },
  { step: 3, label: 'Pass exams, earn certificates', icon: Award, accent: '#e4950d' },
  { step: 4, label: 'Get matched to jobs', icon: Heart, accent: '#10b981' },
  { step: 5, label: 'Land the offer', icon: Briefcase, accent: '#8b5cf6' },
]

const SUCCESS_STORIES = [
  { name: 'Aisha Nair', role: 'Frontend Engineer at Netflora', from: '2nd-year student', time: '3 months', salary: '₹18 LPA', avatar: 'AN', color: '#3b82f6' },
  { name: 'Rohan Patil', role: 'Data Analyst at Razorpay', from: 'Career switcher (BCom)', time: '5 months', salary: '₹14 LPA', avatar: 'RP', color: '#ec4899' },
  { name: 'Priya M.', role: 'React Native Lead at Meesho', from: 'Returnee mom', time: '4 months', salary: '₹26 LPA', avatar: 'PM', color: '#8b5cf6' },
]

export default function CandidatesPage() {
  const [hoveredStep, setHoveredStep] = useState<number | null>(null)

  return (
    <SiteLayout>
      {/* HERO */}
      <section className="relative overflow-hidden border-b">
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-20 -left-20 h-96 w-96 rounded-full bg-pink-500/15 blur-[120px]" />
          <div className="absolute top-40 right-0 h-96 w-96 rounded-full bg-violet-500/10 blur-[120px]" />
        </div>

        <div className="max-w-7xl mx-auto px-6 pt-16 pb-24">
          <div className="grid lg:grid-cols-[1.1fr_1fr] gap-16 items-center">
            <div>
              <SectionLabel n="for / candidates">Career builder</SectionLabel>
              <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-[-0.03em] leading-[0.95]">
                Skip the<br />
                <span className="italic font-light text-muted-foreground">resume graveyard</span>.<br />
                <span style={{ color: '#ec4899' }}>Get hired</span> for what<br />
                you can <em className="not-italic font-light text-muted-foreground">do</em>.
              </h1>
              <p className="text-base text-muted-foreground mt-7 max-w-lg leading-relaxed">
                Train in skills companies actually want. Earn verified certificates. Get matched to roles before you even apply.
              </p>
              <div className="flex flex-wrap gap-3 mt-7">
                <Button size="lg" asChild className="bg-pink-600 hover:bg-pink-700"><Link to="/auth/portal">Start free<ArrowRight className="ml-1.5 h-4 w-4" /></Link></Button>
                <Button size="lg" variant="outline" asChild><Link to="/candidate/courses">Browse courses</Link></Button>
              </div>
              <p className="text-xs text-muted-foreground mt-5 flex items-center gap-2">
                <Check className="h-3.5 w-3.5 text-green-500" />
                Always free for candidates · No card · No catch
              </p>
            </div>

            {/* Floating certificate + course tile */}
            <div className="relative h-[520px]">
              <Reveal delay={100} className="absolute top-0 left-0 right-12 z-10">
                <TiltCard max={5}>
                  <Card className="overflow-hidden border-2 shadow-2xl" style={{ borderColor: '#ec4899' }}>
                    <div className="bg-gradient-to-br from-pink-500/10 via-pink-500/5 to-transparent p-7 text-center relative">
                      <div className="absolute top-3 right-3"><Award className="h-12 w-12 text-pink-500/20" /></div>
                      <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Certificate of Achievement</p>
                      <p className="text-3xl font-bold mt-4">Jane Doe</p>
                      <p className="text-xs text-muted-foreground mt-1">has successfully completed</p>
                      <p className="text-lg font-semibold mt-2 text-pink-600 dark:text-pink-400">React.js — From Zero to Pro</p>
                      <p className="text-[10px] text-muted-foreground mt-1">taught by Aman Sharma</p>
                      <Badge className="mt-4 bg-pink-600 hover:bg-pink-600">Score 92%</Badge>
                      <div className="mt-6 pt-4 border-t grid grid-cols-3 gap-4 text-left">
                        <div><p className="text-[9px] uppercase tracking-wider text-muted-foreground">Issued</p><p className="text-xs font-medium">Mar 2026</p></div>
                        <div><p className="text-[9px] uppercase tracking-wider text-muted-foreground">ID</p><p className="text-xs font-mono">CRT-1042</p></div>
                        <div><p className="text-[9px] uppercase tracking-wider text-muted-foreground">Verify</p><p className="text-xs font-medium">verify.tracket.com</p></div>
                      </div>
                    </div>
                  </Card>
                </TiltCard>
              </Reveal>
              <Reveal delay={300} className="absolute bottom-0 left-12 right-0">
                <TiltCard max={4}>
                  <MockBrowser url="tracket.com / job-match">
                    <div className="p-4 space-y-2">
                      <div className="flex items-center gap-2 mb-2">
                        <Sparkles className="h-3.5 w-3.5 text-pink-500" />
                        <p className="text-[10px] font-semibold">3 new jobs matched your profile</p>
                      </div>
                      {[
                        { c: 'Netflora', t: 'Frontend Engineer', m: 96 },
                        { c: 'BytePay', t: 'React Developer', m: 91 },
                      ].map((j, i) => (
                        <div key={i} className="rounded border bg-background p-2.5 flex items-center gap-2.5">
                          <div className="h-8 w-8 rounded bg-pink-500/15 text-pink-600 dark:text-pink-400 flex items-center justify-center"><Briefcase className="h-3.5 w-3.5" /></div>
                          <div className="flex-1">
                            <p className="text-xs font-semibold">{j.t}</p>
                            <p className="text-[10px] text-muted-foreground">{j.c} · ₹18-25L</p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-bold text-green-600 dark:text-green-400">{j.m}%</p>
                            <p className="text-[9px] text-muted-foreground">match</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </MockBrowser>
                </TiltCard>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* JOURNEY */}
      <section className="max-w-7xl mx-auto px-6 py-24">
        <div className="grid lg:grid-cols-[auto_1fr] gap-12 mb-12 items-end">
          <div>
            <SectionLabel n="01">Your journey</SectionLabel>
            <h2 className="text-4xl sm:text-5xl font-bold tracking-tight max-w-xl">
              From <span className="italic font-light">curious</span><br />
              to <span style={{ color: '#ec4899' }}>hired</span>.
            </h2>
          </div>
          <p className="text-sm text-muted-foreground max-w-md lg:justify-self-end">
            Five steps. The hard work is yours. Everything else — the courses, the certificates, the recruiter intros — is on us.
          </p>
        </div>

        <div className="relative">
          {/* Horizontal connector line */}
          <div className="absolute top-8 left-8 right-8 h-px bg-border hidden md:block" />

          <div className="grid md:grid-cols-5 gap-6 relative">
            {JOURNEY.map((j, i) => {
              const Icon = j.icon
              const hovered = hoveredStep === i
              return (
                <div
                  key={j.step}
                  onMouseEnter={() => setHoveredStep(i)}
                  onMouseLeave={() => setHoveredStep(null)}
                  className="relative cursor-pointer"
                >
                  <Reveal delay={i * 100}>
                    <div className="text-center">
                      <div
                        className={cn(
                          'h-16 w-16 mx-auto rounded-full flex items-center justify-center transition-all duration-300 relative bg-background border-2',
                          hovered ? 'scale-110 shadow-xl' : 'scale-100',
                        )}
                        style={{
                          borderColor: hovered ? j.accent : 'hsl(var(--border))',
                          backgroundColor: hovered ? `${j.accent}10` : undefined,
                          color: hovered ? j.accent : 'hsl(var(--muted-foreground))',
                        }}
                      >
                        <Icon className="h-7 w-7" />
                        <span
                          className="absolute -top-1.5 -right-1.5 h-6 w-6 rounded-full text-[10px] font-bold flex items-center justify-center bg-background border-2"
                          style={{ borderColor: j.accent, color: j.accent }}
                        >
                          {j.step}
                        </span>
                      </div>
                      <p className="text-sm font-semibold mt-5">{j.label}</p>
                    </div>
                  </Reveal>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* TWIN COLUMN: COURSES + RESUME */}
      <section className="bg-muted/30 border-y py-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-16">
            <div>
              <SectionLabel n="02">Train</SectionLabel>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">Learn from people who've shipped at scale.</h2>
              <p className="text-sm text-muted-foreground mt-4 leading-relaxed">
                1,800+ courses across web dev, data, design, product, and management. Every course ends with a final exam — pass it, and a verified certificate appears on your profile.
              </p>
              <ul className="space-y-2 mt-6">
                {[
                  'Free starter courses in every track',
                  'Live workshops with industry experts',
                  'Hands-on projects, not just videos',
                  'Final exam → verified certificate',
                ].map((b) => (
                  <li key={b} className="flex items-center gap-2 text-sm">
                    <Check className="h-4 w-4 text-green-500" />{b}
                  </li>
                ))}
              </ul>
              <Button asChild className="mt-6"><Link to="/candidate/courses">Browse courses<ArrowRight className="ml-1.5 h-4 w-4" /></Link></Button>
            </div>

            <div className="space-y-4">
              {[
                { t: 'React.js — From Zero to Pro', tutor: 'Aman Sharma', rating: 4.8, students: 12480, color: '#3b82f6' },
                { t: 'Data Structures in Java', tutor: 'Pooja Rao', rating: 4.7, students: 8210, color: '#8b5cf6' },
                { t: 'UI/UX Design Masterclass', tutor: 'Nisha Patel', rating: 4.9, students: 14750, color: '#ec4899' },
              ].map((c, i) => (
                <Reveal key={i} delay={i * 100}>
                  <Card className="overflow-hidden hover:border-primary/40 transition-colors group">
                    <CardContent className="p-0 flex">
                      <div className="h-24 w-32 flex items-center justify-center text-white shrink-0" style={{ background: `linear-gradient(135deg, ${c.color}, ${c.color}aa)` }}>
                        <PlayCircle className="h-8 w-8 group-hover:scale-110 transition-transform" />
                      </div>
                      <div className="p-4 flex-1 min-w-0">
                        <p className="text-sm font-semibold">{c.t}</p>
                        <p className="text-[10px] text-muted-foreground">by {c.tutor}</p>
                        <div className="flex items-center gap-3 mt-2 text-[10px] text-muted-foreground">
                          <span className="flex items-center gap-0.5"><Star className="h-3 w-3 fill-amber-400 text-amber-400" />{c.rating}</span>
                          <span className="flex items-center gap-0.5"><Users className="h-3 w-3" />{c.students.toLocaleString()}</span>
                          <Badge variant="outline" className="text-[9px] ml-auto">FREE preview</Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* RESUME SECTION */}
      <section className="max-w-7xl mx-auto px-6 py-24">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <div className="lg:order-2">
            <SectionLabel n="03">Get noticed</SectionLabel>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">A resume that <span className="italic font-light">writes itself</span>.</h2>
            <p className="text-sm text-muted-foreground mt-4 leading-relaxed">
              Every certificate, project, and skill score auto-populates your profile. Pick a template, tweak the order, export to PDF — or share a beautiful public profile link.
            </p>
            <ul className="space-y-2 mt-6">
              {[
                '3 ATS-friendly templates',
                'Public shareable profile (tracket.com/jane)',
                'One-click LinkedIn export',
                'Verified certificates with proof URL',
              ].map((b) => (
                <li key={b} className="flex items-center gap-2 text-sm">
                  <Check className="h-4 w-4 text-green-500" />{b}
                </li>
              ))}
            </ul>
            <Button asChild className="mt-6"><Link to="/candidate/resume">Try the resume builder<ArrowRight className="ml-1.5 h-4 w-4" /></Link></Button>
          </div>

          <Reveal>
            <TiltCard max={4}>
              <MockBrowser url="tracket.com/jane">
                <div className="grid grid-cols-[35%_1fr] min-h-[420px]">
                  <div className="p-5 text-white" style={{ backgroundColor: '#ec4899' }}>
                    <p className="text-base font-bold">Jane Doe</p>
                    <p className="text-[10px] opacity-90">Frontend Engineer</p>
                    <div className="h-px bg-white/30 my-3" />
                    <p className="text-[8px] uppercase tracking-wider opacity-80 mb-1">Skills</p>
                    <div className="flex flex-wrap gap-1">
                      {['React', 'TS', 'Tailwind', 'Node'].map((s) => <span key={s} className="text-[8px] bg-white/20 px-1 rounded">{s}</span>)}
                    </div>
                    <p className="text-[8px] uppercase tracking-wider opacity-80 mt-3 mb-1">Education</p>
                    <p className="text-[9px] font-semibold">B.Tech CS</p>
                    <p className="text-[8px] opacity-80">IIIT Hyderabad · 2022</p>
                  </div>
                  <div className="p-5 bg-white text-zinc-900 space-y-3 text-[10px]">
                    <div>
                      <p className="text-[9px] uppercase tracking-wider font-bold text-pink-600">Summary</p>
                      <p className="mt-1 leading-relaxed">3+ years building modern web apps. Passionate about clean UI and performance.</p>
                    </div>
                    <div>
                      <p className="text-[9px] uppercase tracking-wider font-bold text-pink-600">Experience</p>
                      <div className="mt-1.5">
                        <p className="font-semibold">Frontend Engineer · Netflora</p>
                        <p className="opacity-70">Jan 2024 – Present</p>
                      </div>
                    </div>
                    <div>
                      <p className="text-[9px] uppercase tracking-wider font-bold text-pink-600">Certificates</p>
                      <p className="mt-1 flex items-center gap-1"><Award className="h-2.5 w-2.5 text-pink-600" />React.js Pro · 92%</p>
                      <p className="flex items-center gap-1"><Award className="h-2.5 w-2.5 text-pink-600" />JavaScript · 88%</p>
                    </div>
                  </div>
                </div>
              </MockBrowser>
            </TiltCard>
          </Reveal>
        </div>
      </section>

      {/* SUCCESS STORIES */}
      <section className="bg-foreground text-background py-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-[1fr_auto] gap-8 items-end mb-12">
            <h2 className="text-4xl sm:text-5xl font-bold tracking-tight max-w-2xl">
              People who <span className="italic font-light opacity-70">were like you</span>.<br />
              Now they're hired.
            </h2>
            <Link to="/site/customers" className="text-sm font-medium opacity-80 hover:opacity-100 flex items-center gap-1 hover:gap-2 transition-all">
              All stories <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            {SUCCESS_STORIES.map((s, i) => (
              <Reveal key={s.name} delay={i * 100}>
                <div className="rounded-xl p-7 h-full flex flex-col" style={{ backgroundColor: `${s.color}1f`, borderTop: `2px solid ${s.color}` }}>
                  <p className="text-[10px] uppercase tracking-[0.25em] opacity-70">Was a {s.from.toLowerCase()}</p>
                  <p className="text-3xl font-bold mt-3" style={{ color: s.color }}>{s.salary}</p>
                  <p className="text-[10px] opacity-70">offer · {s.time} on Tracket</p>
                  <div className="flex-1" />
                  <div className="mt-6 pt-5 border-t border-background/10 flex items-center gap-3">
                    <Avatar className="h-10 w-10"><AvatarFallback style={{ backgroundColor: `${s.color}30`, color: s.color }} className="text-xs">{s.avatar}</AvatarFallback></Avatar>
                    <div>
                      <p className="text-xs font-semibold">{s.name}</p>
                      <p className="text-[10px] opacity-70">{s.role}</p>
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* MENTORING TEASE */}
      <section className="max-w-7xl mx-auto px-6 py-24">
        <div className="grid lg:grid-cols-2 gap-12">
          <div>
            <SectionLabel n="04">Mentoring</SectionLabel>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
              Stuck? <span className="italic font-light">Talk to someone who's been there</span>.
            </h2>
            <p className="text-sm text-muted-foreground mt-4 leading-relaxed">
              Book 1:1 sessions with engineers from Google, Microsoft, Razorpay, and more. Resume reviews, mock interviews, career strategy — pick the format that helps you most.
            </p>
            <Button asChild className="mt-6"><Link to="/candidate/mentoring">Browse mentors<ArrowRight className="ml-1.5 h-4 w-4" /></Link></Button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {[
              { n: 'Aman Sharma', co: 'Ex-Google', exp: 'Frontend · React', rate: 1500 },
              { n: 'Pooja Rao', co: 'Microsoft', exp: 'DSA · Java', rate: 1800 },
              { n: 'Karthik V.', co: 'Ex-Amazon', exp: 'System Design', rate: 2500 },
              { n: 'Nisha Patel', co: 'Atlassian', exp: 'Product Design', rate: 2000 },
            ].map((m) => (
              <Card key={m.n} className="hover:border-primary/40 transition-colors">
                <CardContent className="p-4 text-center">
                  <Avatar className="h-12 w-12 mx-auto mb-2"><AvatarFallback className="text-xs">{m.n.split(' ').map(s => s[0]).join('')}</AvatarFallback></Avatar>
                  <p className="text-sm font-semibold">{m.n}</p>
                  <p className="text-[10px] text-muted-foreground">{m.co}</p>
                  <p className="text-[10px] text-muted-foreground mt-1">{m.exp}</p>
                  <p className="text-sm font-bold mt-3">₹{m.rate}<span className="text-[10px] font-normal text-muted-foreground">/hr</span></p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-7xl mx-auto px-6 py-24">
        <Card className="overflow-hidden border-2 border-pink-500/40 relative">
          <div className="absolute inset-0 bg-gradient-to-br from-pink-500/15 via-transparent to-violet-500/10" />
          <div className="relative p-10 sm:p-16 text-center">
            <Sparkles className="h-8 w-8 mx-auto mb-4 text-pink-500" />
            <h2 className="text-3xl sm:text-5xl font-bold tracking-tight">
              Your next chapter<br />
              <span className="italic font-light">starts free</span>.
            </h2>
            <p className="text-sm text-muted-foreground mt-4">No credit card. No paywall on the courses you need most.</p>
            <Button asChild size="lg" className="mt-6 bg-pink-600 hover:bg-pink-700"><Link to="/auth/portal">Create your profile<ArrowRight className="ml-1.5 h-4 w-4" /></Link></Button>
          </div>
        </Card>
      </section>
    </SiteLayout>
  )
}

