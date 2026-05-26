import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight, Check, DollarSign, Users, Star, Sparkles, Award,
  TrendingUp, Globe, Video, MessageSquare, BookOpen, BarChart3,
  Clock, Heart, Wallet,
} from 'lucide-react'
import { SiteLayout } from '@/pages/site/_shared/site-layout'
import {
  Reveal, CountUp, SectionLabel, MockBrowser, TiltCard,
} from '@/pages/site/_shared/interactive'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Slider } from '@/components/ui/slider'
import { cn } from '@/lib/utils'

const TUTOR_TIERS = [
  { name: 'Starter', students: '0–500', share: 70, color: '#94a3b8' },
  { name: 'Pro', students: '500–5K', share: 80, color: '#8b5cf6', popular: true },
  { name: 'Studio', students: '5K+', share: 90, color: '#f59e0b' },
]

const FEATURED_TUTORS = [
  { name: 'Aman Sharma', co: 'Ex-Google', students: 48210, courses: 12, earned: 14, color: '#3b82f6' },
  { name: 'Pooja Rao', co: 'Microsoft', students: 28150, courses: 8, earned: 9, color: '#8b5cf6' },
  { name: 'Karthik V.', co: 'Ex-Amazon', students: 15440, courses: 5, earned: 7, color: '#0ea5e9' },
  { name: 'Nisha Patel', co: 'Atlassian', students: 22480, courses: 6, earned: 8, color: '#ec4899' },
]

export default function TutorsPage() {
  const [students, setStudents] = useState([2000])
  const [price, setPrice] = useState([1500])
  const [tier, setTier] = useState<'Starter' | 'Pro' | 'Studio'>('Pro')

  const monthly = useMemo(() => {
    const tierMeta = TUTOR_TIERS.find((t) => t.name === tier)!
    const conversion = 0.04 // 4% of audience converts each month
    const gross = students[0] * conversion * price[0]
    const net = gross * (tierMeta.share / 100)
    return { gross, net, share: tierMeta.share }
  }, [students, price, tier])

  return (
    <SiteLayout>
      {/* HERO — sharp, financial vibe */}
      <section className="relative overflow-hidden border-b">
        <div className="absolute inset-0 -z-10">
          <div className="absolute -top-20 -right-20 h-96 w-96 rounded-full bg-violet-500/15 blur-[120px]" />
          <div className="absolute top-40 -left-20 h-80 w-80 rounded-full bg-amber-500/10 blur-[120px]" />
        </div>

        <div className="max-w-7xl mx-auto px-6 pt-16 pb-24">
          <div className="grid lg:grid-cols-[1.1fr_1fr] gap-16 items-center">
            <div>
              <SectionLabel n="for / tutors">Creator economy</SectionLabel>
              <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-[-0.03em] leading-[0.95]">
                Teach what<br />
                you <em className="not-italic font-light text-muted-foreground">already know</em>.<br />
                <span style={{ color: '#8b5cf6' }}>Earn</span> what you're<br />
                actually <em className="not-italic font-light text-muted-foreground">worth</em>.
              </h1>
              <p className="text-base text-muted-foreground mt-7 max-w-lg leading-relaxed">
                Join 12,000+ tutors building course-based income on Tracket. Studio-grade tools, built-in audience, 70-90% revenue share.
              </p>
              <div className="flex flex-wrap gap-3 mt-7">
                <Button size="lg" asChild style={{ backgroundColor: '#8b5cf6' }} className="hover:opacity-90"><Link to="/tutor/onboarding">Apply to teach<ArrowRight className="ml-1.5 h-4 w-4" /></Link></Button>
                <Button size="lg" variant="outline" asChild><Link to="/site/contact">Talk to tutor success</Link></Button>
              </div>

              <div className="mt-10 grid grid-cols-3 gap-6 max-w-md">
                {[
                  { v: 14, suf: 'L', l: 'avg/yr · top 10%' },
                  { v: 70, suf: '–90%', l: 'revenue share' },
                  { v: 2400000, suf: '+', l: 'addressable' },
                ].map((s, i) => (
                  <div key={i}>
                    <p className="text-2xl font-bold tracking-tight"><CountUp to={s.v} suffix={s.suf} /></p>
                    <p className="text-[10px] text-muted-foreground mt-1">{s.l}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Hero side: animated revenue card */}
            <Reveal>
              <TiltCard max={5}>
                <Card className="overflow-hidden border-2 shadow-2xl" style={{ borderColor: '#8b5cf6' }}>
                  <div className="bg-gradient-to-br from-violet-500/15 via-violet-500/5 to-transparent p-7">
                    <div className="flex items-center justify-between mb-5">
                      <div>
                        <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">This month</p>
                        <p className="text-5xl font-bold tracking-tight mt-2" style={{ color: '#8b5cf6' }}>
                          ₹<CountUp to={682400} />
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">+18% from last month</p>
                      </div>
                      <div className="h-12 w-12 rounded-xl bg-violet-500/15 text-violet-500 flex items-center justify-center">
                        <Wallet className="h-6 w-6" />
                      </div>
                    </div>
                    <div className="space-y-3">
                      {[
                        { c: 'React.js Pro', s: 248, e: 218400 },
                        { c: 'TypeScript Deep Dive', s: 124, e: 97200 },
                        { c: 'System Design', s: 64, e: 62500 },
                      ].map((row) => (
                        <div key={row.c} className="flex items-center justify-between text-xs">
                          <div>
                            <p className="font-medium">{row.c}</p>
                            <p className="text-[10px] text-muted-foreground">{row.s} new students</p>
                          </div>
                          <p className="font-bold text-green-600 dark:text-green-400">+₹{row.e.toLocaleString()}</p>
                        </div>
                      ))}
                    </div>
                    <div className="mt-5 pt-4 border-t flex items-center justify-between text-xs">
                      <p className="text-muted-foreground">Next payout</p>
                      <p className="font-mono">28 May · UPI</p>
                    </div>
                  </div>
                </Card>
              </TiltCard>
            </Reveal>
          </div>
        </div>
      </section>

      {/* INTERACTIVE EARNINGS CALCULATOR */}
      <section className="border-t bg-foreground text-background">
        <div className="max-w-7xl mx-auto px-6 py-24">
          <div className="grid lg:grid-cols-[auto_1fr] gap-12 items-end mb-12">
            <div>
              <SectionLabel n="01">Earnings calculator</SectionLabel>
              <h2 className="text-4xl sm:text-5xl font-bold tracking-tight max-w-xl">
                See what your<br />
                <span className="italic font-light opacity-70">expertise</span> is worth.
              </h2>
            </div>
            <p className="text-sm opacity-70 max-w-md lg:justify-self-end">
              Realistic numbers from active Tracket tutors. Drag the sliders to model your own potential.
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-12 items-start">
            {/* Controls */}
            <div className="space-y-7">
              <div>
                <div className="flex items-baseline justify-between mb-3">
                  <p className="text-xs uppercase tracking-[0.25em] opacity-70">Audience size</p>
                  <p className="text-2xl font-bold tracking-tight">{students[0].toLocaleString()}</p>
                </div>
                <Slider value={students} onValueChange={setStudents} min={100} max={20000} step={100} />
                <div className="flex justify-between text-[10px] opacity-50 mt-1.5">
                  <span>100</span><span>20K</span>
                </div>
              </div>

              <div>
                <div className="flex items-baseline justify-between mb-3">
                  <p className="text-xs uppercase tracking-[0.25em] opacity-70">Course price</p>
                  <p className="text-2xl font-bold tracking-tight">₹{price[0].toLocaleString()}</p>
                </div>
                <Slider value={price} onValueChange={setPrice} min={0} max={5000} step={100} />
                <div className="flex justify-between text-[10px] opacity-50 mt-1.5">
                  <span>Free</span><span>₹5K</span>
                </div>
              </div>

              <div>
                <p className="text-xs uppercase tracking-[0.25em] opacity-70 mb-3">Your tier</p>
                <div className="grid grid-cols-3 gap-2">
                  {TUTOR_TIERS.map((t) => (
                    <button
                      key={t.name}
                      onClick={() => setTier(t.name as any)}
                      className={cn(
                        'rounded-lg p-3 text-left transition-all border-2',
                        tier === t.name ? 'bg-background/10 border-current' : 'border-transparent opacity-60 hover:opacity-100',
                      )}
                      style={{ color: tier === t.name ? t.color : undefined }}
                    >
                      <p className="text-[10px] uppercase tracking-wider">{t.name}</p>
                      <p className="text-lg font-bold mt-1">{t.share}%</p>
                      <p className="text-[9px] opacity-70">{t.students} students</p>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Output */}
            <Card className="bg-background/5 border-background/10 backdrop-blur">
              <CardContent className="p-8">
                <div className="text-center pb-7 border-b border-background/10">
                  <p className="text-xs uppercase tracking-[0.25em] opacity-70">You take home</p>
                  <p className="text-7xl font-bold tracking-tight mt-3" style={{ color: TUTOR_TIERS.find((t) => t.name === tier)!.color }}>
                    ₹{Math.round(monthly.net).toLocaleString()}
                  </p>
                  <p className="text-xs opacity-70 mt-2">per month, on average</p>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-7">
                  <div>
                    <p className="text-[10px] uppercase tracking-wider opacity-70">Gross revenue</p>
                    <p className="text-xl font-bold mt-1">₹{Math.round(monthly.gross).toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider opacity-70">Platform fee</p>
                    <p className="text-xl font-bold mt-1 opacity-50">−₹{Math.round(monthly.gross - monthly.net).toLocaleString()}</p>
                  </div>
                </div>

                {/* Revenue split bar */}
                <div className="mt-6">
                  <div className="h-3 rounded-full bg-background/10 overflow-hidden flex">
                    <div className="h-full transition-all duration-500" style={{ width: `${monthly.share}%`, backgroundColor: TUTOR_TIERS.find((t) => t.name === tier)!.color }} />
                    <div className="h-full bg-background/20 transition-all duration-500" style={{ width: `${100 - monthly.share}%` }} />
                  </div>
                  <div className="flex justify-between text-[10px] mt-2 opacity-70">
                    <span>You · {monthly.share}%</span>
                    <span>Tracket · {100 - monthly.share}%</span>
                  </div>
                </div>

                <p className="text-[10px] opacity-50 mt-6 text-center">
                  Based on 4% monthly conversion of audience to paying students. Real tutors range from 2-12% conversion.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* PERKS */}
      <section className="max-w-7xl mx-auto px-6 py-24">
        <SectionLabel n="02">Why Tracket</SectionLabel>
        <h2 className="text-4xl sm:text-5xl font-bold tracking-tight max-w-2xl">
          The platform <em className="font-light italic">designed for educators</em>.
        </h2>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5 mt-12">
          {[
            { icon: Users, title: 'Built-in audience', desc: '2.4M+ candidates browse Tracket weekly. Your course gets surfaced to the right people automatically.' },
            { icon: Award, title: 'Auto certificates', desc: 'Set a pass mark, we auto-issue verifiable, branded certificates that go on student profiles and LinkedIn.' },
            { icon: BarChart3, title: 'Studio-grade tools', desc: 'Course builder, AI quiz generator, drip-feed scheduling, transcripts, captions — everything included.' },
            { icon: Wallet, title: 'Monthly payouts', desc: 'UPI or bank, your choice. GST-compliant invoices auto-generated. Tax-deducted at source for clean accounting.' },
          ].map((p, i) => {
            const Icon = p.icon
            return (
              <Reveal key={i} delay={i * 100}>
                <Card className="h-full border-2 hover:border-violet-500/40 transition-colors group">
                  <CardContent className="p-6">
                    <div className="h-10 w-10 rounded-md bg-violet-500/10 text-violet-500 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                      <Icon className="h-5 w-5" />
                    </div>
                    <p className="text-base font-bold">{p.title}</p>
                    <p className="text-xs text-muted-foreground mt-2 leading-relaxed">{p.desc}</p>
                  </CardContent>
                </Card>
              </Reveal>
            )
          })}
        </div>
      </section>

      {/* FEATURED TUTORS */}
      <section className="bg-muted/30 border-y py-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-[auto_1fr] gap-8 items-end mb-12">
            <div>
              <SectionLabel n="03">Top earners</SectionLabel>
              <h2 className="text-4xl sm:text-5xl font-bold tracking-tight max-w-xl">
                Meet tutors who<br />
                <span className="italic font-light text-muted-foreground">made it work</span>.
              </h2>
            </div>
            <p className="text-sm text-muted-foreground max-w-md lg:justify-self-end">
              Each came in with deep expertise. Each turned it into a sustainable, growing income stream — within their first year.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {FEATURED_TUTORS.map((t, i) => (
              <Reveal key={t.name} delay={i * 100}>
                <Card className="overflow-hidden hover:border-primary/40 transition-colors group">
                  <div className="h-2" style={{ backgroundColor: t.color }} />
                  <CardContent className="p-6">
                    <div className="flex items-start gap-3 mb-5">
                      <Avatar className="h-12 w-12">
                        <AvatarFallback className="text-sm" style={{ backgroundColor: `${t.color}20`, color: t.color }}>
                          {t.name.split(' ').map(s => s[0]).join('')}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-sm font-bold">{t.name}</p>
                        <p className="text-[10px] text-muted-foreground">{t.co}</p>
                      </div>
                    </div>
                    <p className="text-3xl font-bold tracking-tight" style={{ color: t.color }}>
                      ₹{t.earned}L
                    </p>
                    <p className="text-[10px] text-muted-foreground">earned this year</p>
                    <div className="mt-4 pt-4 border-t flex justify-between text-[10px]">
                      <span><span className="font-bold text-foreground">{t.students.toLocaleString()}</span> students</span>
                      <span><span className="font-bold text-foreground">{t.courses}</span> courses</span>
                    </div>
                  </CardContent>
                </Card>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* WHAT YOU CAN OFFER */}
      <section className="max-w-7xl mx-auto px-6 py-24">
        <SectionLabel n="04">Revenue streams</SectionLabel>
        <h2 className="text-4xl sm:text-5xl font-bold tracking-tight max-w-2xl">
          Multiple ways to <em className="italic font-light">earn</em>.
        </h2>
        <p className="text-sm text-muted-foreground mt-4 max-w-xl">
          Don't depend on a single course. Tracket gives you four parallel income streams that compound.
        </p>

        <div className="grid md:grid-cols-2 gap-5 mt-12">
          {[
            { icon: BookOpen, title: 'Recorded courses', desc: 'Upload once, earn forever. Your library compounds with each new release.', accent: '#3b82f6' },
            { icon: Video, title: 'Live workshops', desc: 'Time-boxed cohort sessions with higher price points. Build community while you teach.', accent: '#ec4899' },
            { icon: MessageSquare, title: '1:1 mentoring', desc: 'Set your hourly rate. Resume reviews, mock interviews, career guidance — 100% yours on Pro tier.', accent: '#10b981' },
            { icon: Award, title: 'Premium certifications', desc: 'Tier-locked, exam-gated certificates with high recruiter signal. Earn per issuance.', accent: '#f59e0b' },
          ].map((s, i) => {
            const Icon = s.icon
            return (
              <Reveal key={i} delay={i * 100}>
                <Card className="h-full hover:shadow-lg transition-shadow group">
                  <CardContent className="p-7 flex gap-5">
                    <div
                      className="h-12 w-12 rounded-xl flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform"
                      style={{ backgroundColor: `${s.accent}15`, color: s.accent }}
                    >
                      <Icon className="h-6 w-6" />
                    </div>
                    <div>
                      <p className="text-base font-bold">{s.title}</p>
                      <p className="text-sm text-muted-foreground mt-2 leading-relaxed">{s.desc}</p>
                    </div>
                  </CardContent>
                </Card>
              </Reveal>
            )
          })}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-7xl mx-auto px-6 py-24">
        <Card className="overflow-hidden border-2 relative" style={{ borderColor: '#8b5cf6' }}>
          <div className="absolute inset-0 bg-gradient-to-br from-violet-500/15 via-transparent to-amber-500/10" />
          <div className="relative p-10 sm:p-16 grid lg:grid-cols-2 gap-8 items-center">
            <div>
              <Sparkles className="h-7 w-7 text-violet-500 mb-4" />
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
                Apply today.<br />
                <span className="italic font-light">Teach next month.</span>
              </h2>
              <p className="text-sm text-muted-foreground mt-4 max-w-md">
                Average application-to-first-course timeline: 18 days. Our tutor success team helps with course outline, recording setup, and launch.
              </p>
            </div>
            <div className="flex flex-col gap-3 lg:items-end">
              <Button asChild size="lg" className="lg:w-fit" style={{ backgroundColor: '#8b5cf6' }}>
                <Link to="/tutor/onboarding">Apply to teach<ArrowRight className="ml-1.5 h-4 w-4" /></Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="lg:w-fit"><Link to="/site/contact">Ask a question</Link></Button>
            </div>
          </div>
        </Card>
      </section>
    </SiteLayout>
  )
}

