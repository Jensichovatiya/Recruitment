import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight, Check, X, Sparkles, Briefcase, Users, Brain, Zap,
  ShieldCheck, BarChart3, Filter, Search, Star, Building2, Globe,
  Award, MessageSquare, Bell, Clock, Target, Layers, FileText,
} from 'lucide-react'
import { SiteLayout } from '@/pages/site/_shared/site-layout'
import {
  Reveal, CountUp, SectionLabel, MockBrowser, TiltCard,
} from '@/pages/site/_shared/interactive'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { cn } from '@/lib/utils'

const SECTIONS = [
  { id: 'overview', label: 'Overview' },
  { id: 'sourcing', label: 'Sourcing' },
  { id: 'screening', label: 'Screening' },
  { id: 'pipeline', label: 'Pipeline' },
  { id: 'analytics', label: 'Analytics' },
  { id: 'integrations', label: 'Integrations' },
]

export default function EmployersPage() {
  const [active, setActive] = useState('overview')

  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
        if (visible) setActive(visible.target.id)
      },
      { rootMargin: '-30% 0px -50% 0px', threshold: [0, 0.25, 0.5, 0.75, 1] },
    )
    SECTIONS.forEach((s) => {
      const el = document.getElementById(s.id)
      if (el) obs.observe(el)
    })
    return () => obs.disconnect()
  }, [])

  return (
    <SiteLayout>
      {/* ════════ HERO ════════ */}
      <section className="relative overflow-hidden border-b">
        <div className="absolute inset-0 -z-10 [background-image:radial-gradient(theme(colors.foreground/8%)_1px,transparent_1px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
        <div className="max-w-7xl mx-auto px-6 pt-16 pb-20">
          <div className="grid lg:grid-cols-[1.2fr_1fr] gap-12 items-center">
            <div>
              <SectionLabel n="for / employers">Hiring</SectionLabel>
              <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-[-0.03em] leading-[0.95]">
                Hire from a<br />
                <span className="italic font-light text-muted-foreground">pre-trained,</span><br />
                pre-tested<br />
                <span className="text-primary">talent pool.</span>
              </h1>
              <p className="text-base text-muted-foreground mt-7 max-w-lg leading-relaxed">
                Stop digging through outdated resumes. Tracket candidates arrive with verified skill scores, real certifications, and shipped projects.
              </p>
              <div className="flex flex-wrap gap-3 mt-7">
                <Button size="lg" asChild><Link to="/site/contact">Book a demo<ArrowRight className="ml-1.5 h-4 w-4" /></Link></Button>
                <Button size="lg" variant="outline" asChild><Link to="/recruitment/dashboard">Start free</Link></Button>
              </div>
              <div className="mt-10 grid grid-cols-3 gap-6 max-w-md">
                {[
                  { v: 9, suf: 'd', label: 'Avg time-to-hire' },
                  { v: 60, suf: '%', label: 'Faster than industry' },
                  { v: 12000, suf: '+', label: 'Companies' },
                ].map((s, i) => (
                  <div key={i}>
                    <p className="text-3xl font-bold tracking-tight"><CountUp to={s.v} suffix={s.suf} /></p>
                    <p className="text-[10px] text-muted-foreground mt-1">{s.label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Floating product collage */}
            <div className="relative h-[500px] hidden lg:block">
              <Reveal delay={100} className="absolute top-0 right-0 w-72">
                <TiltCard max={4}>
                  <MockBrowser url="tracket.com/post-a-job">
                    <div className="p-4 space-y-2">
                      <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Job title</p>
                      <div className="h-8 rounded border bg-muted/40 px-2.5 flex items-center text-xs">Senior React Engineer</div>
                      <div className="rounded border-2 border-primary/30 bg-primary/5 p-2.5 flex items-center gap-2">
                        <Sparkles className="h-3.5 w-3.5 text-primary" />
                        <span className="text-[10px]">AI suggested ₹18-28L</span>
                      </div>
                    </div>
                  </MockBrowser>
                </TiltCard>
              </Reveal>
              <Reveal delay={300} className="absolute top-32 left-0 w-72">
                <TiltCard max={4}>
                  <MockBrowser url="tracket.com/search">
                    <div className="p-3 space-y-1.5">
                      <div className="rounded border bg-muted/30 px-2 py-1.5 text-[10px] flex items-center gap-1.5">
                        <Search className="h-3 w-3" />"React, TS, Bengaluru"
                      </div>
                      {[{ n: 'Aisha N.', m: 96 }, { n: 'Vikram T.', m: 91 }].map((c, i) => (
                        <div key={i} className="flex items-center gap-2 rounded border p-1.5">
                          <Avatar className="h-6 w-6"><AvatarFallback className="text-[8px]">{c.n.split(' ').map(s => s[0]).join('')}</AvatarFallback></Avatar>
                          <span className="text-[10px] flex-1">{c.n}</span>
                          <span className="text-[9px] font-bold text-green-600 dark:text-green-400">{c.m}</span>
                        </div>
                      ))}
                    </div>
                  </MockBrowser>
                </TiltCard>
              </Reveal>
              <Reveal delay={500} className="absolute bottom-0 right-8 w-80">
                <TiltCard max={4}>
                  <MockBrowser url="tracket.com/analytics">
                    <div className="p-4">
                      <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-2">Hires this quarter</p>
                      <div className="flex items-end gap-1 h-16">
                        {[40, 60, 50, 80, 70, 95, 85, 110, 100, 130, 140, 155].map((h, i) => (
                          <div key={i} className="flex-1 bg-primary rounded-t-sm" style={{ height: `${h / 1.6}%` }} />
                        ))}
                      </div>
                    </div>
                  </MockBrowser>
                </TiltCard>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* Sticky in-page TOC */}
      <div className="sticky top-16 z-30 bg-background/85 backdrop-blur border-b">
        <div className="max-w-7xl mx-auto px-6 h-12 flex items-center gap-1 overflow-x-auto">
          {SECTIONS.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              className={cn(
                'px-3 py-1.5 text-xs whitespace-nowrap rounded-md transition-colors',
                active === s.id ? 'bg-primary/10 text-primary font-medium' : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {s.label}
            </a>
          ))}
        </div>
      </div>

      {/* OVERVIEW */}
      <section id="overview" className="max-w-7xl mx-auto px-6 py-24 scroll-mt-32">
        <SectionLabel n="01">Why Tracket</SectionLabel>
        <h2 className="text-4xl sm:text-5xl font-bold tracking-tight max-w-3xl">
          Hiring shouldn't feel like <span className="italic font-light">archeology</span>.
        </h2>
        <p className="text-base text-muted-foreground mt-5 max-w-2xl">
          Stop excavating outdated resumes. Get candidates who learned the skill <em>last week</em>, certified, ready, and — most importantly — interested in your role.
        </p>

        <div className="grid md:grid-cols-3 gap-5 mt-14">
          {[
            { icon: Award, title: 'Pre-tested talent', desc: 'Every candidate brings verified scores from real coursework, exams, and projects — not resume claims.' },
            { icon: Brain, title: 'AI that actually matches', desc: 'Smart ranking weights skill alignment over keyword density. Qualified candidates rise to the top.' },
            { icon: Zap, title: '9-day avg close', desc: 'From job post to signed offer. Drag-and-drop pipeline, one-click outreach, integrated scheduling.' },
          ].map((c, i) => {
            const Icon = c.icon
            return (
              <Reveal key={i} delay={i * 100}>
                <Card className="h-full border-2 hover:border-primary/40 transition-colors group">
                  <CardContent className="p-7">
                    <div className="h-10 w-10 rounded-md bg-primary/10 text-primary flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="text-lg font-bold">{c.title}</h3>
                    <p className="text-sm text-muted-foreground mt-2 leading-relaxed">{c.desc}</p>
                  </CardContent>
                </Card>
              </Reveal>
            )
          })}
        </div>
      </section>

      {/* SOURCING */}
      <FeatureBand
        id="sourcing"
        n="02"
        label="Sourcing"
        title="Reach 2.4M+ verified candidates"
        body="One job post amplifies across our network: career site, partner job boards, in-app feeds, push notifications to relevant skill matches, and weekly digest emails."
        bullets={['AI-suggested salary based on 1.2K similar roles', 'Auto-translate listings to 12 languages', 'Built-in EEOC-compliant fields', 'Branded career site, no developer needed']}
        mock={
          <MockBrowser url="tracket.com/post-a-job">
            <div className="p-5 space-y-3">
              <div>
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1.5">Job title</p>
                <div className="h-9 rounded-md border bg-muted/40 px-3 flex items-center text-sm">Senior React Engineer</div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div><p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1.5">Location</p><div className="h-9 rounded-md border bg-muted/40 px-3 flex items-center text-xs">Bengaluru / Remote</div></div>
                <div><p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1.5">Experience</p><div className="h-9 rounded-md border bg-muted/40 px-3 flex items-center text-xs">3-6 years</div></div>
              </div>
              <div className="rounded-md border-2 border-primary/40 bg-primary/5 p-3 flex items-center gap-2.5">
                <Sparkles className="h-4 w-4 text-primary" />
                <div className="flex-1"><p className="text-xs font-semibold">AI salary band</p><p className="text-[10px] text-muted-foreground">From 1,240 similar listings</p></div>
                <span className="text-sm font-bold text-primary">₹18-28L</span>
              </div>
              <div className="flex items-center justify-between pt-2 border-t">
                <p className="text-[10px] text-muted-foreground">Will publish to <span className="text-foreground font-medium">2.4M+ candidates</span></p>
                <Badge>Reach: 24K matches</Badge>
              </div>
            </div>
          </MockBrowser>
        }
      />

      {/* SCREENING */}
      <FeatureBand
        id="screening"
        n="03"
        label="Screening"
        title="Skip resume screening entirely"
        body="Every Tracket candidate has a verified skill profile — exam scores, project portfolios, and certificates that link back to course completion data. Sort by what they've actually proven."
        bullets={['Verified course certificates with exam scores', 'Skill scores per discipline (frontend, SQL, DSA…)', 'Project artifacts and live links, not PDFs', 'No-show predictor based on response history']}
        reverse
        mock={
          <MockBrowser url="tracket.com/candidate/aisha-nair">
            <div className="p-5 space-y-3">
              <div className="flex items-center gap-3">
                <Avatar className="h-12 w-12"><AvatarFallback className="bg-primary/15 text-primary">AN</AvatarFallback></Avatar>
                <div>
                  <p className="text-sm font-bold flex items-center gap-1">Aisha Nair <ShieldCheck className="h-3.5 w-3.5 text-blue-500" /></p>
                  <p className="text-[10px] text-muted-foreground">Frontend Engineer · 4 yrs · Bengaluru</p>
                </div>
                <div className="ml-auto text-right">
                  <div className="h-10 w-10 rounded-full bg-green-500/15 text-green-600 dark:text-green-400 flex items-center justify-center text-sm font-bold">96</div>
                  <p className="text-[9px] text-muted-foreground mt-0.5">match</p>
                </div>
              </div>
              <div className="space-y-1.5">
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Verified skills</p>
                {[
                  { s: 'React', v: 92 }, { s: 'TypeScript', v: 88 }, { s: 'Next.js', v: 85 },
                ].map((s) => (
                  <div key={s.s} className="flex items-center gap-2 text-xs">
                    <span className="w-20 truncate">{s.s}</span>
                    <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden"><div className="h-full bg-primary" style={{ width: `${s.v}%` }} /></div>
                    <span className="font-mono text-[10px] w-8 text-right">{s.v}</span>
                  </div>
                ))}
              </div>
              <div className="rounded border bg-muted/30 p-2.5 flex items-center gap-2">
                <Award className="h-3.5 w-3.5 text-amber-500" />
                <p className="text-[11px]">3 certificates · React.js Pro, TS Deep Dive, SQL</p>
              </div>
            </div>
          </MockBrowser>
        }
      />

      {/* PIPELINE */}
      <FeatureBand
        id="pipeline"
        n="04"
        label="Pipeline"
        title="Drag, drop, hire"
        body="Move candidates through customizable stages without leaving the board. Match scores, certificates, and notes follow them at every step."
        bullets={['Customizable stages per role', 'Team mentions and shared notes', 'Calendar-integrated scheduling', '2-way ATS sync (Greenhouse, Lever, Workable)']}
        mock={
          <MockBrowser url="tracket.com/pipeline">
            <div className="grid grid-cols-5 gap-1.5 p-3">
              {[
                { t: 'Applied', n: 84, c: '#94a3b8' },
                { t: 'Screening', n: 32, c: '#3b82f6' },
                { t: 'Interview', n: 12, c: '#8b5cf6' },
                { t: 'Offer', n: 4, c: '#f59e0b' },
                { t: 'Hired', n: 2, c: '#10b981' },
              ].map((col) => (
                <div key={col.t} className="space-y-1">
                  <div className="flex items-center gap-1 px-1">
                    <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: col.c }} />
                    <p className="text-[9px] font-semibold">{col.t}</p>
                    <span className="text-[9px] text-muted-foreground ml-auto">{col.n}</span>
                  </div>
                  {[1, 2].map((i) => (
                    <div key={i} className="rounded border bg-background p-1.5">
                      <p className="text-[9px] font-medium">Cand {i}</p>
                      <span className="text-[8px] px-1 rounded bg-green-500/15 text-green-600 dark:text-green-400">{Math.floor(Math.random() * 20) + 80}</span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </MockBrowser>
        }
      />

      {/* ANALYTICS */}
      <FeatureBand
        id="analytics"
        n="05"
        label="Analytics"
        title="Hiring metrics that matter"
        body="Live dashboards on time-to-hire, cost-per-hire, source quality, drop-off by stage, recruiter productivity. Cohort analysis built in."
        bullets={['Source-of-hire breakdown', 'Funnel drop-off by stage', 'Diversity / EEOC reporting', 'Cost-per-hire across teams and roles']}
        reverse
        mock={
          <MockBrowser url="tracket.com/analytics">
            <div className="p-5 space-y-4">
              <div className="grid grid-cols-3 gap-2">
                {[
                  { l: 'Time to hire', v: '9d', t: '-3d' },
                  { l: 'Cost / hire', v: '₹4.8K', t: '-22%' },
                  { l: 'Quality', v: '4.6/5', t: '+0.3' },
                ].map((s) => (
                  <div key={s.l} className="rounded border p-2.5 bg-background">
                    <p className="text-[9px] uppercase tracking-wider text-muted-foreground">{s.l}</p>
                    <p className="text-base font-bold mt-1">{s.v}</p>
                    <p className="text-[9px] text-green-600 dark:text-green-400">{s.t}</p>
                  </div>
                ))}
              </div>
              <div className="h-32 flex items-end gap-1">
                {[40, 60, 50, 80, 70, 95, 85, 110, 100, 130, 140, 155].map((h, i) => (
                  <div key={i} className="flex-1 bg-primary rounded-t" style={{ height: `${h / 1.6}%` }} />
                ))}
              </div>
            </div>
          </MockBrowser>
        }
      />

      {/* INTEGRATIONS */}
      <section id="integrations" className="border-y bg-muted/30 py-24 scroll-mt-32">
        <div className="max-w-7xl mx-auto px-6">
          <SectionLabel n="06">Integrations</SectionLabel>
          <h2 className="text-4xl sm:text-5xl font-bold tracking-tight max-w-2xl">
            Plays well with your stack.
          </h2>
          <p className="text-sm text-muted-foreground mt-4 max-w-xl">
            Two-way sync with major ATS. Outreach via Slack, email, WhatsApp. SSO via Okta or Google Workspace. API and webhooks for the rest.
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mt-10">
            {['Greenhouse', 'Lever', 'Workable', 'Slack', 'Gmail', 'Zoom', 'Calendly', 'Okta', 'Google', 'Workday', 'Zoho', 'BambooHR'].map((tool) => (
              <Card key={tool} className="aspect-[3/2] hover:border-primary/40 transition-colors">
                <CardContent className="p-4 h-full flex items-center justify-center">
                  <span style={{ fontFamily: 'Righteous, sans-serif' }} className="text-base text-muted-foreground tracking-wide">{tool}</span>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* COMPARISON */}
      <section className="max-w-5xl mx-auto px-6 py-24">
        <SectionLabel n="07">Tracket vs the rest</SectionLabel>
        <h2 className="text-4xl sm:text-5xl font-bold tracking-tight max-w-2xl">
          Why teams switch.
        </h2>
        <Card className="mt-12 overflow-hidden border-2">
          <div className="grid grid-cols-[1fr_120px_120px] sm:grid-cols-[1fr_180px_180px] border-b bg-muted/40">
            <div className="px-5 py-4 text-xs font-semibold uppercase tracking-wider">Feature</div>
            <div className="px-5 py-4 text-xs font-semibold text-center text-primary">Tracket</div>
            <div className="px-5 py-4 text-xs font-semibold text-center text-muted-foreground">Job boards</div>
          </div>
          {[
            ['Verified skill scores', true, false],
            ['AI candidate matching', true, 'partial'],
            ['Built-in career site', true, false],
            ['Drag-drop pipeline', true, 'partial'],
            ['Pre-trained candidates', true, false],
            ['Free starter plan', true, false],
            ['Embedded mock interviews', true, false],
            ['Real-time analytics', true, 'partial'],
          ].map(([feat, us, them], i) => (
            <div key={i} className={cn('grid grid-cols-[1fr_120px_120px] sm:grid-cols-[1fr_180px_180px] border-b last:border-0', i % 2 ? 'bg-muted/10' : '')}>
              <div className="px-5 py-4 text-sm">{feat as string}</div>
              <div className="px-5 py-4 flex justify-center">
                {us === true && <div className="h-6 w-6 rounded-full bg-green-500/15 text-green-500 flex items-center justify-center"><Check className="h-3.5 w-3.5" /></div>}
              </div>
              <div className="px-5 py-4 flex justify-center">
                {them === false && <div className="h-6 w-6 rounded-full bg-red-500/10 text-red-500/70 flex items-center justify-center"><X className="h-3.5 w-3.5" /></div>}
                {them === 'partial' && <div className="h-6 w-6 rounded-full bg-amber-500/15 text-amber-500 flex items-center justify-center text-[10px] font-bold">~</div>}
              </div>
            </div>
          ))}
        </Card>
      </section>

      {/* FINAL CTA */}
      <section className="max-w-7xl mx-auto px-6 py-24">
        <Card className="overflow-hidden border-2 border-primary/30 relative">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/15 via-transparent to-violet-500/10" />
          <div className="relative p-10 sm:p-16 grid lg:grid-cols-2 gap-8 items-center">
            <div>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
                Stop scrolling resumes.<br />
                <span className="italic font-light">Start hiring talent.</span>
              </h2>
              <p className="text-sm text-muted-foreground mt-4 max-w-md">14 days free. No credit card. Onboarded in 24 hours by a real human.</p>
            </div>
            <div className="flex flex-col gap-3 lg:items-end">
              <Button asChild size="lg" className="lg:w-fit"><Link to="/site/contact">Book a demo<ArrowRight className="ml-1.5 h-4 w-4" /></Link></Button>
              <Button asChild size="lg" variant="outline" className="lg:w-fit"><Link to="/auth/portal">Start free trial</Link></Button>
            </div>
          </div>
        </Card>
      </section>
    </SiteLayout>
  )
}

function FeatureBand({
  id, n, label, title, body, bullets, mock, reverse,
}: { id: string; n: string; label: string; title: string; body: string; bullets: string[]; mock: React.ReactNode; reverse?: boolean }) {
  return (
    <section id={id} className="border-t scroll-mt-32">
      <div className="max-w-7xl mx-auto px-6 py-24">
        <div className={cn('grid lg:grid-cols-2 gap-12 items-center', reverse && 'lg:[&>:first-child]:order-2')}>
          <Reveal>
            <SectionLabel n={n}>{label}</SectionLabel>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight">{title}</h2>
            <p className="text-sm text-muted-foreground mt-4 leading-relaxed max-w-md">{body}</p>
            <ul className="space-y-2 mt-6">
              {bullets.map((b) => (
                <li key={b} className="flex items-start gap-2 text-sm">
                  <Check className="h-4 w-4 text-green-500 mt-0.5 shrink-0" />
                  {b}
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={150}>
            <TiltCard max={3}>{mock}</TiltCard>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

