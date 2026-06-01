import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight, Briefcase, BookOpen, MessageSquare, BarChart3, Check,
  Sparkles, Search, Brain, Filter, Award, Users, Video, FileText,
  Globe, ShieldCheck, Zap, Target, GraduationCap, PlayCircle,
} from 'lucide-react'
import { SiteLayout } from '@/pages/site/_shared/site-layout'
import {
  Reveal, SectionLabel, MockBrowser, TiltCard, CountUp,
} from '@/pages/site/_shared/interactive'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { cn } from '@/lib/utils'

const SECTIONS = [
  { id: 'hiring', label: 'Hiring', icon: Briefcase, accent: '#3b82f6' },
  { id: 'learning', label: 'Learning', icon: BookOpen, accent: '#ec4899' },
  { id: 'mentoring', label: 'Mentoring', icon: MessageSquare, accent: '#10b981' },
  { id: 'analytics', label: 'Analytics', icon: BarChart3, accent: '#f59e0b' },
]

export default function ProductPage() {
  const [active, setActive] = useState('hiring')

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
      {/* HERO */}
      <section className="relative overflow-hidden border-b">
        <div className="max-w-7xl mx-auto px-6 pt-16 pb-20 text-center">
          <SectionLabel n="product">All four pillars</SectionLabel>
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-[-0.03em] leading-[0.95] max-w-4xl mx-auto">
            One platform.<br />
            <span className="italic font-light text-muted-foreground">Four products.</span><br />
            Built to <span className="text-primary">work as one.</span>
          </h1>
          <p className="text-base text-muted-foreground mt-7 max-w-xl mx-auto">
            Tracket is the only career platform that bundles hiring, learning, mentoring, and analytics into a single workflow.
          </p>

          {/* Pillar grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-14 max-w-5xl mx-auto">
            {SECTIONS.map((s) => {
              const Icon = s.icon
              return (
                <a key={s.id} href={`#${s.id}`}>
                  <TiltCard max={4}>
                    <Card className="hover:border-primary/40 transition-colors group cursor-pointer">
                      <CardContent className="p-6 text-left">
                        <div
                          className="h-10 w-10 rounded-md flex items-center justify-center group-hover:scale-110 transition-transform"
                          style={{ backgroundColor: `${s.accent}15`, color: s.accent }}
                        >
                          <Icon className="h-5 w-5" />
                        </div>
                        <p className="text-sm font-bold mt-4">{s.label}</p>
                        <p className="text-[10px] text-muted-foreground mt-1.5 flex items-center gap-1 group-hover:gap-1.5 transition-all">
                          Explore <ArrowRight className="h-3 w-3" />
                        </p>
                      </CardContent>
                    </Card>
                  </TiltCard>
                </a>
              )
            })}
          </div>
        </div>
      </section>

      {/* Sticky TOC */}
      <div className="sticky top-16 z-30 bg-background/85 backdrop-blur border-b">
        <div className="max-w-7xl mx-auto px-6 h-12 flex items-center gap-1 overflow-x-auto">
          {SECTIONS.map((s) => {
            const Icon = s.icon
            return (
              <a
                key={s.id}
                href={`#${s.id}`}
                className={cn(
                  'px-3 py-1.5 text-xs whitespace-nowrap rounded-md transition-colors flex items-center gap-1.5',
                  active === s.id ? 'bg-primary/10 text-primary font-medium' : 'text-muted-foreground hover:text-foreground',
                )}
              >
                <Icon className="h-3 w-3" />
                {s.label}
              </a>
            )
          })}
        </div>
      </div>

      {/* HIRING */}
      <ProductBlock id="hiring" n="01" label="Hiring" accent="#3b82f6"
        title="Source, screen, and hire — all in one window."
        body="Post a job once and it's surfaced to 2.4M+ pre-trained candidates. Search by skill score, not keyword. Move candidates through pipeline stages without switching tools."
        features={[
          { icon: Search, t: 'Natural-language search', d: 'Type "Senior React, Bengaluru, 3+ yrs" — get ranked results in milliseconds.' },
          { icon: Brain, t: 'AI candidate matching', d: 'Skill-weighted ranking, not keyword density. Quality over noise.' },
          { icon: Filter, t: 'Drag-drop pipeline', d: 'Customizable stages, team mentions, integrated scheduling.' },
          { icon: Globe, t: 'Branded career site', d: 'Auto-generated, no developer needed. Your colors, your domain.' },
        ]}
        mock={
          <MockBrowser url="tracket.com / pipeline">
            <div className="grid grid-cols-4 gap-1.5 p-3">
              {[
                { t: 'Applied', n: 84, c: '#94a3b8' },
                { t: 'Screening', n: 32, c: '#3b82f6' },
                { t: 'Interview', n: 12, c: '#8b5cf6' },
                { t: 'Offer', n: 4, c: '#10b981' },
              ].map((col) => (
                <div key={col.t} className="space-y-1">
                  <div className="flex items-center gap-1 px-1">
                    <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: col.c }} />
                    <p className="text-[9px] font-semibold">{col.t}</p>
                    <span className="text-[9px] text-muted-foreground ml-auto">{col.n}</span>
                  </div>
                  {[1, 2, 3].map((i) => (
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

      {/* LEARNING */}
      <ProductBlock id="learning" n="02" label="Learning" accent="#ec4899"
        title="Courses, exams, certificates — that companies trust."
        body="1,800+ courses across web dev, data, design, and management. Every course ends with a final exam. Pass it, earn a verifiable certificate that recruiters can confirm."
        reverse
        features={[
          { icon: PlayCircle, t: 'Studio-grade course builder', d: 'Sections, lessons, quizzes, drip-feed scheduling, AI captions.' },
          { icon: Award, t: 'Auto certificates', d: 'Branded, verifiable, shareable. Auto-issued at your pass mark.' },
          { icon: FileText, t: 'AI quiz generator', d: 'Generate quiz questions from lesson transcripts in seconds.' },
          { icon: Users, t: 'Built-in community', d: 'Per-course Q&A, discussion forums, student-tutor messaging.' },
        ]}
        mock={
          <MockBrowser url="tracket.com / course / react-pro">
            <div className="p-4 space-y-3">
              <div className="aspect-video rounded-md flex items-center justify-center text-white relative" style={{ background: 'linear-gradient(135deg, #ec4899, #ec4899aa)' }}>
                <PlayCircle className="h-12 w-12" />
                <Badge className="absolute top-2 left-2 bg-white/95 text-zinc-900 hover:bg-white text-[9px]">Preview · 4 min</Badge>
              </div>
              <div>
                <p className="text-xs font-bold">React.js — From Zero to Pro</p>
                <p className="text-[10px] text-muted-foreground">86 lessons · 28 hrs · Certificate</p>
              </div>
              <div className="flex items-center gap-3 text-[10px]">
                <span className="flex items-center gap-0.5">⭐ 4.8</span>
                <span>·</span>
                <span>12,480 students</span>
                <Badge variant="outline" className="ml-auto text-[9px]">Beginner</Badge>
              </div>
            </div>
          </MockBrowser>
        }
      />

      {/* MENTORING */}
      <ProductBlock id="mentoring" n="03" label="Mentoring" accent="#10b981"
        title="Live workshops, 1:1 sessions, mock interviews."
        body="Bring synchronous teaching alongside on-demand. Run cohort workshops, schedule 1:1 sessions, or host live mock interviews — all integrated into the candidate dashboard."
        features={[
          { icon: Video, t: 'Live workshops', d: 'Time-boxed cohort sessions with built-in video, no Zoom needed.' },
          { icon: MessageSquare, t: '1:1 mentoring', d: 'Tutors set hourly rates. Calendar integrated. Session recording included.' },
          { icon: Target, t: 'Mock interviews', d: 'Coding, system design, behavioral. Detailed scorecards after each session.' },
          { icon: ShieldCheck, t: 'Verified mentor badges', d: 'Background-checked, peer-rated, outcome-tracked.' },
        ]}
        reverse
        mock={
          <MockBrowser url="tracket.com / mentoring">
            <div className="p-4 space-y-2">
              {[
                { n: 'Aman Sharma', co: 'Ex-Google · React', r: 1500, av: 'AS' },
                { n: 'Karthik V.', co: 'Ex-Amazon · System Design', r: 2500, av: 'KV' },
              ].map((m, i) => (
                <div key={i} className="flex items-center gap-3 rounded-md border p-3">
                  <Avatar className="h-10 w-10"><AvatarFallback className="bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-[10px]">{m.av}</AvatarFallback></Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold">{m.n}</p>
                    <p className="text-[10px] text-muted-foreground">{m.co}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold">₹{m.r}</p>
                    <p className="text-[9px] text-muted-foreground">/ hr</p>
                  </div>
                </div>
              ))}
            </div>
          </MockBrowser>
        }
      />

      {/* ANALYTICS */}
      <ProductBlock id="analytics" n="04" label="Analytics" accent="#f59e0b"
        title="Hiring, learning, and revenue — measured."
        body="Live dashboards across the full funnel. Recruiters see source quality, time-to-hire, drop-off by stage. Tutors see enrollment, completion, revenue. One source of truth."
        features={[
          { icon: BarChart3, t: 'Funnel analytics', d: 'Source-of-hire, drop-off rates, recruiter productivity per stage.' },
          { icon: Target, t: 'Cohort tracking', d: 'Completion rates, time-on-task, score distribution across cohorts.' },
          { icon: Zap, t: 'Real-time webhooks', d: 'Push events to your data warehouse, BI tool, or CRM.' },
          { icon: Globe, t: 'Diversity reporting', d: 'EEOC-compliant fields and dashboards out of the box.' },
        ]}
        mock={
          <MockBrowser url="tracket.com / analytics">
            <div className="p-5 space-y-4">
              <div className="grid grid-cols-3 gap-2">
                {[
                  { l: 'Time to hire', v: '9d', t: '−3d' },
                  { l: 'Cost / hire', v: '₹4.8K', t: '−22%' },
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
                  <div key={i} className="flex-1 rounded-t" style={{ height: `${h / 1.6}%`, backgroundColor: '#f59e0b' }} />
                ))}
              </div>
            </div>
          </MockBrowser>
        }
      />

      {/* CTA */}
      <section className="border-t">
        <div className="max-w-7xl mx-auto px-6 py-24">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <h2 className="text-4xl sm:text-5xl font-bold tracking-tight">
              See it work on<br />
              <span className="italic font-light">your data</span>.
            </h2>
            <div className="flex flex-col gap-3 lg:items-end">
              <Button asChild size="lg" className="lg:w-fit"><Link to="/site/contact">Book a demo<ArrowRight className="ml-1.5 h-4 w-4" /></Link></Button>
              <Button asChild size="lg" variant="outline" className="lg:w-fit"><Link to="/site/pricing">See pricing</Link></Button>
            </div>
          </div>
        </div>
      </section>
    </SiteLayout>
  )
}

function ProductBlock({
  id, n, label, accent, title, body, features, mock, reverse,
}: {
  id: string; n: string; label: string; accent: string;
  title: string; body: string;
  features: { icon: any; t: string; d: string }[];
  mock: React.ReactNode; reverse?: boolean
}) {
  return (
    <section id={id} className="scroll-mt-32 border-t">
      <div className="max-w-7xl mx-auto px-6 py-24">
        <div className="grid lg:grid-cols-2 gap-12 items-center mb-12">
          <Reveal className={cn(reverse && 'lg:order-2')}>
            <SectionLabel n={n}>{label}</SectionLabel>
            <h2 className="text-4xl sm:text-5xl font-bold tracking-tight">{title}</h2>
            <p className="text-sm text-muted-foreground mt-5 leading-relaxed max-w-md">{body}</p>
          </Reveal>
          <Reveal delay={150}><TiltCard max={3}>{mock}</TiltCard></Reveal>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {features.map((f, i) => {
            const Icon = f.icon
            return (
              <Reveal key={i} delay={i * 80}>
                <div className="p-5 rounded-lg border h-full hover:border-primary/40 hover:bg-accent/30 transition-colors">
                  <div className="h-9 w-9 rounded-md flex items-center justify-center mb-3" style={{ backgroundColor: `${accent}15`, color: accent }}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <p className="text-sm font-bold">{f.t}</p>
                  <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">{f.d}</p>
                </div>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}

