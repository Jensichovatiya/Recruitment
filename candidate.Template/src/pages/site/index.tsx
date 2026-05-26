import { Link } from 'react-router-dom'
import {
  ArrowRight, ArrowUpRight, Sparkles, Star, Briefcase, GraduationCap,
  User, Building2, Award, BookOpen, MessageSquare, BarChart3, Globe,
  Zap, ShieldCheck, PlayCircle, TrendingUp, Heart, ChevronRight,
} from 'lucide-react'
import { SiteLayout } from '@/pages/site/_shared/site-layout'
import {
  CursorSpotlight, Reveal, CountUp, Typewriter, Marquee, TiltCard,
  MockBrowser, SectionLabel, StickyNarrative,
} from '@/pages/site/_shared/interactive'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { cn } from '@/lib/utils'

/* ─── Logos for the wall ─── */
const LOGOS = ['Razorpay', 'Swiggy', 'Cred', 'Meesho', 'Phonepe', 'Flipkart', 'Ola', 'Zerodha', 'Acko', 'Groww', 'Dream11', 'Zomato']

/* ─── Customer stories for the mosaic ─── */
const STORIES = [
  { co: 'Netflora', metric: '60%', label: 'shorter time-to-hire', tone: 'lg', color: '#3b82f6' },
  { co: 'BytePay', metric: '14', label: 'engineers hired in 4 months', tone: 'sm', color: '#8b5cf6' },
  { co: 'Skillify', metric: '4 days', label: 'average post-to-hire', tone: 'sm', color: '#10b981' },
  { co: 'Acme', metric: '92%', label: 'recruiter satisfaction', tone: 'sm', color: '#f59e0b' },
  { co: 'Notably', metric: '2.4×', label: 'more qualified pipeline', tone: 'lg', color: '#ec4899' },
]

/* ─── Audience cards ─── */
const AUDIENCES = [
  {
    to: '/site/employers', icon: Building2, accent: '#3b82f6',
    label: 'Employers',
    headline: 'Hire pre-trained talent.',
    body: 'Skip resume screening. Get verified, exam-tested, project-proven candidates ready to ship.',
    metric: { v: 9, suf: ' days', sub: 'avg time-to-hire' },
  },
  {
    to: '/site/candidates', icon: User, accent: '#ec4899',
    label: 'Candidates',
    headline: 'Get hired, faster.',
    body: 'Build a profile, train for the role, earn certificates, and land jobs that match your skills.',
    metric: { v: 480000, suf: '+', sub: 'certificates issued' },
  },
  {
    to: '/site/tutors', icon: GraduationCap, accent: '#8b5cf6',
    label: 'Tutors',
    headline: 'Teach. Earn. Repeat.',
    body: 'Publish courses, run live workshops, and earn 70-90% revenue share — built-in audience included.',
    metric: { v: 14, suf: 'L', sub: 'avg top-tutor earnings/yr' },
  },
]

export default function SiteHomePage() {
  return (
    <SiteLayout>
      {/* ════════════════════════════════════════════════════════════
         HERO — editorial, asymmetric, with corner display number
         ════════════════════════════════════════════════════════════ */}
      <CursorSpotlight className="relative overflow-hidden">
        {/* Background grid */}
        <div className="absolute inset-0 -z-10 [background-image:radial-gradient(theme(colors.foreground/10%)_1px,transparent_1px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]" />

        <div className="max-w-7xl mx-auto px-6 pt-16 pb-24 relative">
          {/* Date stamp */}
          <div className="hidden md:flex items-center gap-3 absolute top-8 right-6 text-[10px] font-mono text-muted-foreground tracking-widest">
            <span>EST. 2024</span>
            <span className="h-px w-6 bg-border" />
            <span>BENGALURU · INDIA</span>
          </div>

          <Reveal>
            <Badge variant="outline" className="text-[10px] backdrop-blur bg-card/60">
              <Sparkles className="h-3 w-3 mr-1 text-amber-500" />
              The career ecosystem · v3.4
            </Badge>
          </Reveal>

          {/* Editorial headline */}
          <div className="grid lg:grid-cols-[1fr_auto] gap-8 items-end mt-8">
            <Reveal delay={100}>
              <h1 className="text-[12vw] sm:text-7xl lg:text-[7.5rem] font-bold tracking-[-0.04em] leading-[0.92]">
                Where talent
                <br />
                <span className="italic font-light text-muted-foreground">trains, certifies,</span>
                <br />
                gets <span className="text-primary"><Typewriter words={['hired.', 'noticed.', 'paid.', 'matched.']} /></span>
              </h1>
            </Reveal>

            <Reveal delay={300} className="hidden lg:block">
              <div className="text-right space-y-1">
                <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Members</p>
                <p className="text-5xl font-bold leading-none"><CountUp to={2400000} suffix="+" /></p>
                <p className="text-[10px] text-muted-foreground">across 180 countries</p>
              </div>
            </Reveal>
          </div>

          {/* Sub */}
          <div className="grid lg:grid-cols-[1fr_320px] gap-12 mt-12 items-end">
            <Reveal delay={200}>
              <p className="text-base sm:text-lg text-muted-foreground max-w-xl leading-relaxed">
                One platform. Three sides. Companies hire pre-trained candidates. Tutors turn expertise into income. Candidates skip the resume graveyard. Everyone wins.
              </p>
            </Reveal>

            <Reveal delay={400} className="flex flex-wrap gap-3">
              <Button asChild size="lg"><Link to="/site/contact">Book a demo<ArrowRight className="ml-1.5 h-4 w-4" /></Link></Button>
              <Button asChild size="lg" variant="outline"><Link to="/auth/portal">Sign in</Link></Button>
            </Reveal>
          </div>

          {/* Trust strip */}
          <Reveal delay={500} className="mt-16 flex flex-wrap items-center gap-x-8 gap-y-3 text-[10px] uppercase tracking-[0.2em] text-muted-foreground/70">
            <span className="flex items-center gap-1.5"><ShieldCheck className="h-3 w-3" />SOC 2 · ISO 27001</span>
            <span className="flex items-center gap-1.5"><Star className="h-3 w-3 fill-amber-400 text-amber-400" />4.9/5 — 2,140 reviews</span>
            <span className="flex items-center gap-1.5"><TrendingUp className="h-3 w-3" />Backed by Sequoia, Lightspeed</span>
            <span className="flex items-center gap-1.5"><Globe className="h-3 w-3" />180+ countries</span>
          </Reveal>
        </div>
      </CursorSpotlight>

      {/* ════════════════════════════════════════════════════════════
         LOGO WALL — static grid, premium feel
         ════════════════════════════════════════════════════════════ */}
      <section className="border-y bg-muted/20">
        <div className="max-w-7xl mx-auto px-6 py-10">
          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground text-center mb-6">
            Trusted by hiring teams at category-defining companies
          </p>
          <Marquee speed={50} className="opacity-70">
            {LOGOS.map((l) => (
              <span
                key={l}
                style={{ fontFamily: 'Righteous, sans-serif' }}
                className="text-2xl sm:text-3xl tracking-wide text-muted-foreground"
              >
                {l}
              </span>
            ))}
          </Marquee>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════
         AUDIENCE CARDS — three asymmetric, each links to /site/*
         ════════════════════════════════════════════════════════════ */}
      <section className="max-w-7xl mx-auto px-6 py-24">
        <div className="grid lg:grid-cols-[auto_1fr] gap-12 mb-12 items-end">
          <div>
            <SectionLabel n="01">Built for everyone in the loop</SectionLabel>
            <h2 className="text-4xl sm:text-5xl font-bold tracking-tight max-w-xl">
              Three sides.<br />
              One <span className="italic font-light">flywheel</span>.
            </h2>
          </div>
          <p className="text-sm text-muted-foreground max-w-md lg:justify-self-end">
            Each side strengthens the others. Tutors create courses. Candidates train. Companies hire trained candidates. The pool keeps growing.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          {AUDIENCES.map((a, i) => {
            const Icon = a.icon
            return (
              <Reveal key={a.to} delay={i * 120}>
                <Link to={a.to}>
                  <TiltCard className="h-full">
                    <Card className="h-full overflow-hidden border-2 hover:border-primary/40 transition-colors group">
                      <div className="h-1.5" style={{ backgroundColor: a.accent }} />
                      <CardContent className="p-7 flex flex-col h-full">
                        <div className="flex items-center justify-between mb-6">
                          <div
                            className="h-11 w-11 rounded-lg flex items-center justify-center transition-transform group-hover:scale-110"
                            style={{ backgroundColor: `${a.accent}20`, color: a.accent }}
                          >
                            <Icon className="h-5 w-5" />
                          </div>
                          <span className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
                            0{i + 1}
                          </span>
                        </div>
                        <p className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground mb-2">{a.label}</p>
                        <h3 className="text-2xl font-bold tracking-tight">{a.headline}</h3>
                        <p className="text-sm text-muted-foreground mt-3 leading-relaxed flex-1">{a.body}</p>

                        <div className="mt-6 pt-5 border-t flex items-end justify-between">
                          <div>
                            <p className="text-3xl font-bold tracking-tight" style={{ color: a.accent }}>
                              <CountUp to={a.metric.v} suffix={a.metric.suf} />
                            </p>
                            <p className="text-[10px] text-muted-foreground mt-0.5">{a.metric.sub}</p>
                          </div>
                          <span className="text-xs font-medium flex items-center gap-1 group-hover:gap-2 transition-all" style={{ color: a.accent }}>
                            Explore<ArrowRight className="h-3 w-3" />
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  </TiltCard>
                </Link>
              </Reveal>
            )
          })}
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════
         STICKY NARRATIVE — text on left, panel sticks on right
         ════════════════════════════════════════════════════════════ */}
      <section className="bg-muted/30 border-y py-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="mb-16 max-w-2xl">
            <SectionLabel n="02">How the flywheel turns</SectionLabel>
            <h2 className="text-4xl sm:text-5xl font-bold tracking-tight">
              Four steps.<br />
              <span className="italic font-light">Compounding</span> outcomes.
            </h2>
          </div>

          <StickyNarrative
            steps={[
              {
                title: 'Tutors create signal.',
                body: 'Industry experts publish courses with structured curriculum, projects, and final-exam certifications. Each course produces verified skill scores.',
                panel: (
                  <MockBrowser url="tracket.com / tutor / courses / new">
                    <div className="p-5 space-y-3 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-violet-500 animate-pulse" />
                        <span className="font-mono text-[10px] text-muted-foreground">building course · 12 lessons</span>
                      </div>
                      <div className="rounded-md border bg-muted/40 p-3 space-y-1.5">
                        {['1. JSX & components', '2. State & hooks', '3. Routing', '4. Data fetching', '5. Final exam (10 Q)'].map((t, i) => (
                          <div key={i} className="flex items-center gap-2 text-[11px]">
                            <span className="h-4 w-4 rounded bg-primary/15 text-primary flex items-center justify-center text-[9px] font-semibold">{i + 1}</span>
                            {t}
                          </div>
                        ))}
                      </div>
                      <div className="rounded-md border-2 border-dashed border-primary/30 p-3 flex items-center gap-2">
                        <Award className="h-4 w-4 text-primary" />
                        <p className="text-[11px]">Certificate auto-issued at 70%+ pass mark</p>
                      </div>
                    </div>
                  </MockBrowser>
                ),
              },
              {
                title: 'Candidates earn proof.',
                body: 'Learners take courses, pass exams, and earn shareable certificates that go on their profile, resume, and a public verification URL.',
                panel: (
                  <div className="rounded-xl border-2 bg-card overflow-hidden shadow-2xl" style={{ borderColor: '#3b82f6' }}>
                    <div className="bg-gradient-to-br from-blue-500/10 to-transparent p-8 text-center">
                      <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Certificate of Achievement</p>
                      <p className="text-2xl font-bold mt-3">Jane Doe</p>
                      <p className="text-xs text-muted-foreground mt-1">has successfully completed</p>
                      <p className="text-base font-semibold mt-2 text-blue-500">React.js — From Zero to Pro</p>
                      <Badge className="mt-4" style={{ backgroundColor: '#3b82f6' }}>Score 92%</Badge>
                      <div className="mt-6 pt-4 border-t flex items-center justify-between text-[10px]">
                        <span className="font-mono">CRT-C1-1042</span>
                        <span className="text-muted-foreground">verify.tracket.com</span>
                      </div>
                    </div>
                  </div>
                ),
              },
              {
                title: 'AI matches at the right moment.',
                body: 'When companies post a role, our matching engine ranks candidates by skill score, project relevance, and proven outcomes — not keyword density.',
                panel: (
                  <MockBrowser url="tracket.com / search">
                    <div className="p-3 space-y-2 text-xs">
                      <div className="rounded-md border bg-muted/30 px-3 py-2 flex items-center gap-2">
                        <span className="font-mono text-[10px] text-muted-foreground">"Senior React, TypeScript, 3+ yrs, Bengaluru"</span>
                        <Badge variant="outline" className="ml-auto text-[9px]">AI</Badge>
                      </div>
                      {[
                        { n: 'Aisha Nair', m: 96, s: ['React', 'TS', 'Next'] },
                        { n: 'Vikram T.', m: 91, s: ['React', 'Node', 'AWS'] },
                        { n: 'Priya M.', m: 88, s: ['RN', 'Redux', 'GQL'] },
                      ].map((c, i) => (
                        <div key={i} className="flex items-center gap-3 rounded-md border bg-background p-2.5">
                          <Avatar className="h-8 w-8"><AvatarFallback className="text-[9px]">{c.n.split(' ').map(s => s[0]).join('')}</AvatarFallback></Avatar>
                          <div className="flex-1 min-w-0">
                            <p className="text-[11px] font-medium">{c.n}</p>
                            <div className="flex gap-1 mt-0.5">{c.s.map((x) => <span key={x} className="text-[9px] px-1 rounded bg-muted">{x}</span>)}</div>
                          </div>
                          <div className="h-8 w-8 rounded-full bg-green-500/15 text-green-600 dark:text-green-400 flex items-center justify-center text-[10px] font-bold">{c.m}</div>
                        </div>
                      ))}
                    </div>
                  </MockBrowser>
                ),
              },
              {
                title: 'Hires happen — fast.',
                body: 'Drag through pipeline stages, schedule interviews, push offers. Every step keeps the verified skill scores attached. Average close: 9 days.',
                panel: (
                  <MockBrowser url="tracket.com / pipeline">
                    <div className="grid grid-cols-4 gap-1.5 p-3">
                      {[
                        { t: 'Applied', c: 84, d: '#94a3b8' },
                        { t: 'Screening', c: 32, d: '#3b82f6' },
                        { t: 'Interview', c: 12, d: '#8b5cf6' },
                        { t: 'Offer', c: 4, d: '#10b981' },
                      ].map((col) => (
                        <div key={col.t} className="space-y-1.5">
                          <div className="flex items-center gap-1.5 px-1.5">
                            <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: col.d }} />
                            <p className="text-[9px] font-semibold">{col.t}</p>
                            <span className="text-[9px] text-muted-foreground ml-auto">{col.c}</span>
                          </div>
                          {[1, 2].map((i) => (
                            <div key={i} className="rounded border bg-background p-1.5 text-[9px]">
                              <p className="font-medium truncate">Candidate {i}</p>
                              <span className="text-[8px] text-muted-foreground">2d</span>
                            </div>
                          ))}
                        </div>
                      ))}
                    </div>
                  </MockBrowser>
                ),
              },
            ]}
          />
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════
         OVERSIZED MANIFESTO — large display typography
         ════════════════════════════════════════════════════════════ */}
      <section className="max-w-7xl mx-auto px-6 py-32">
        <SectionLabel n="03">Manifesto</SectionLabel>
        <Reveal>
          <p className="text-3xl sm:text-4xl lg:text-5xl font-light leading-[1.15] tracking-tight max-w-5xl">
            We believe hiring should be{' '}
            <span className="font-bold text-foreground">about proof, not paperwork</span>.
            That a course completed last week says more than a degree from ten years ago. That careers should be{' '}
            <span className="italic">made</span>, not waited for.
          </p>
        </Reveal>
        <Reveal delay={200}>
          <p className="mt-10 text-sm text-muted-foreground max-w-md">
            — Founders' note, drafted at 2 AM in a Bengaluru kitchen, 2024.
          </p>
        </Reveal>
      </section>

      {/* ════════════════════════════════════════════════════════════
         CUSTOMER MOSAIC — asymmetric grid, big headline
         ════════════════════════════════════════════════════════════ */}
      <section className="bg-foreground text-background py-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-[1fr_auto] gap-8 items-end mb-12">
            <h2 className="text-4xl sm:text-5xl font-bold tracking-tight max-w-2xl">
              Outcomes from teams that <span className="italic font-light">switched</span>.
            </h2>
            <Link to="/site/customers" className="text-sm font-medium flex items-center gap-1 hover:gap-2 transition-all opacity-80 hover:opacity-100">
              Read all stories <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid md:grid-cols-3 gap-4 auto-rows-[minmax(160px,auto)]">
            {STORIES.map((s, i) => (
              <Reveal
                key={s.co}
                delay={i * 80}
                className={cn(
                  'rounded-xl p-7 flex flex-col justify-between transition-transform hover:scale-[1.01]',
                  s.tone === 'lg' ? 'md:col-span-2 md:row-span-2' : '',
                )}
              >
                <div className="rounded-xl p-7 h-full flex flex-col justify-between" style={{ backgroundColor: `${s.color}1a`, borderTop: `2px solid ${s.color}` }}>
                  <span style={{ fontFamily: 'Righteous, sans-serif' }} className="text-xl tracking-wide opacity-70">{s.co}</span>
                  <div>
                    <p
                      className={cn(
                        'font-bold tracking-tight leading-none',
                        s.tone === 'lg' ? 'text-7xl sm:text-8xl' : 'text-5xl',
                      )}
                      style={{ color: s.color }}
                    >
                      {s.metric}
                    </p>
                    <p className="text-xs opacity-70 mt-3">{s.label}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════
         INLINE QUOTE — single, oversized
         ════════════════════════════════════════════════════════════ */}
      <section className="max-w-5xl mx-auto px-6 py-32 text-center">
        <p className="text-3xl sm:text-4xl lg:text-5xl font-light leading-[1.2] tracking-tight">
          "We replaced three job boards and a hiring agency.<br />
          <span className="font-bold">Tracket alone outperforms all four.</span>"
        </p>
        <div className="mt-10 inline-flex items-center gap-3">
          <Avatar className="h-12 w-12"><AvatarFallback className="bg-primary/10 text-primary">PS</AvatarFallback></Avatar>
          <div className="text-left">
            <p className="text-sm font-semibold">Priya Sharma</p>
            <p className="text-xs text-muted-foreground">Head of Talent · Netflora Labs</p>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════
         FINAL CTA
         ════════════════════════════════════════════════════════════ */}
      <section className="border-t">
        <div className="max-w-7xl mx-auto px-6 py-24">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <SectionLabel n="04">Get started</SectionLabel>
              <h2 className="text-4xl sm:text-5xl font-bold tracking-tight">
                The next great hire is<br />
                <span className="italic font-light">already on Tracket</span>.
              </h2>
              <p className="text-sm text-muted-foreground mt-4 max-w-md">
                14 days free. No credit card. Your first hire could land before the trial ends.
              </p>
            </div>
            <div className="flex flex-col gap-3 lg:items-end">
              <Button asChild size="lg" className="lg:w-fit"><Link to="/site/contact">Book a demo<ArrowRight className="ml-1.5 h-4 w-4" /></Link></Button>
              <Button asChild size="lg" variant="outline" className="lg:w-fit"><Link to="/auth/portal">Start free trial</Link></Button>
              <p className="text-[10px] text-muted-foreground mt-2">No card · Cancel anytime · Onboarded in 24h</p>
            </div>
          </div>
        </div>
      </section>
    </SiteLayout>
  )
}

