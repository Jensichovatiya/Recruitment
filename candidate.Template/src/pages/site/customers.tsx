import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight, Star, Sparkles, Quote, Building2, ArrowUpRight,
  TrendingUp, Users, Clock, Award, Filter,
} from 'lucide-react'
import { SiteLayout } from '@/pages/site/_shared/site-layout'
import {
  Reveal, SectionLabel, CountUp, TiltCard, Marquee,
} from '@/pages/site/_shared/interactive'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { cn } from '@/lib/utils'

const FILTERS = ['All', 'Tech', 'Fintech', 'E-commerce', 'Healthcare', 'Education']

const STORIES = [
  { co: 'Netflora', industry: 'Tech', headline: 'Cut time-to-hire by 60% in one quarter.', metric: '60%', metricLabel: 'shorter time-to-hire', author: 'Priya Sharma', role: 'Head of Talent', color: '#3b82f6', size: 'lg' },
  { co: 'BytePay', industry: 'Fintech', headline: 'Hired 14 engineers in 4 months.', metric: '14', metricLabel: 'engineers · 4 months', author: 'Karthik V.', role: 'CTO', color: '#8b5cf6', size: 'sm' },
  { co: 'Skillify', industry: 'Education', headline: 'Posted Mon. Hired Fri.', metric: '4 days', metricLabel: 'avg post-to-hire', author: 'Anita Rao', role: 'Founder', color: '#10b981', size: 'sm' },
  { co: 'Acme', industry: 'E-commerce', headline: '94% recruiter satisfaction across 80 hires.', metric: '94%', metricLabel: 'satisfaction', author: 'Manish Lal', role: 'VP People', color: '#f59e0b', size: 'sm' },
  { co: 'Notably', industry: 'Tech', headline: '2.4× more qualified pipeline. Same budget.', metric: '2.4×', metricLabel: 'more qualified pipeline', author: 'Sneha Reddy', role: 'Head of Recruiting', color: '#ec4899', size: 'lg' },
  { co: 'Healwise', industry: 'Healthcare', headline: 'Nurses with verified certifications, hired faster.', metric: '180+', metricLabel: 'nurse hires in 6 months', author: 'Dr. Arjun K.', role: 'Director', color: '#14b8a6', size: 'sm' },
  { co: 'Cargo', industry: 'Tech', headline: 'Replaced two job boards and an agency.', metric: '−42%', metricLabel: 'cost-per-hire', author: 'Ravi Menon', role: 'COO', color: '#0ea5e9', size: 'sm' },
]

export default function CustomersPage() {
  const [filter, setFilter] = useState('All')
  const filtered = STORIES.filter((s) => filter === 'All' || s.industry === filter)

  return (
    <SiteLayout>
      {/* HERO */}
      <section className="border-b">
        <div className="max-w-7xl mx-auto px-6 pt-16 pb-16">
          <SectionLabel n="customers">Outcomes, not promises</SectionLabel>
          <div className="grid lg:grid-cols-[1.4fr_1fr] gap-12 items-end">
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-[-0.03em] leading-[0.95]">
              The teams who<br />
              <span className="italic font-light text-muted-foreground">switched</span> —<br />
              and never looked <span className="text-primary">back</span>.
            </h1>
            <div className="grid grid-cols-2 gap-6">
              {[
                { v: 12000, suf: '+', l: 'Companies' },
                { v: 480000, suf: '+', l: 'Hires made' },
                { v: 9, suf: 'd', l: 'Avg time-to-hire' },
                { v: 4.9, suf: '/5', l: 'Avg rating', dec: 1 },
              ].map((s, i) => (
                <Reveal key={i} delay={i * 80}>
                  <p className="text-4xl font-bold tracking-tight"><CountUp to={s.v} suffix={s.suf} decimals={s.dec || 0} /></p>
                  <p className="text-[10px] text-muted-foreground mt-1 uppercase tracking-wider">{s.l}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CUSTOMER LOGO MARQUEE */}
      <section className="border-b bg-muted/20">
        <div className="max-w-7xl mx-auto px-6 py-10">
          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground text-center mb-6">
            Some of the teams who use Tracket every day
          </p>
          <Marquee speed={50}>
            {['Netflora', 'BytePay', 'Skillify', 'Acme', 'Notably', 'Healwise', 'Cargo', 'Razorpay', 'Swiggy', 'Cred', 'Meesho', 'Phonepe'].map((l) => (
              <span key={l} style={{ fontFamily: 'Righteous, sans-serif' }} className="text-2xl text-muted-foreground/70">
                {l}
              </span>
            ))}
          </Marquee>
        </div>
      </section>

      {/* SPOTLIGHT QUOTE */}
      <section className="bg-foreground text-background py-24">
        <div className="max-w-5xl mx-auto px-6 text-center">
          <Quote className="h-10 w-10 mx-auto opacity-30 mb-6" />
          <p className="text-3xl sm:text-4xl lg:text-5xl font-light leading-[1.2] tracking-tight">
            "We replaced three job boards and a hiring agency.<br />
            <span className="font-bold">Tracket alone outperforms all four.</span>"
          </p>
          <div className="mt-12 inline-flex items-center gap-3">
            <Avatar className="h-12 w-12"><AvatarFallback className="bg-background/10 text-background">PS</AvatarFallback></Avatar>
            <div className="text-left">
              <p className="text-sm font-semibold">Priya Sharma</p>
              <p className="text-xs opacity-60">Head of Talent · Netflora Labs</p>
            </div>
          </div>
        </div>
      </section>

      {/* FILTER + MOSAIC */}
      <section className="max-w-7xl mx-auto px-6 py-24">
        <div className="grid lg:grid-cols-[1fr_auto] gap-8 items-end mb-10">
          <div>
            <SectionLabel n="01">Customer stories</SectionLabel>
            <h2 className="text-4xl sm:text-5xl font-bold tracking-tight max-w-2xl">
              The full <span className="italic font-light">case file</span>.
            </h2>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Filter className="h-3.5 w-3.5 text-muted-foreground" />
            {FILTERS.map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={cn(
                  'px-3 py-1.5 rounded-full text-xs transition-colors border',
                  filter === f ? 'bg-foreground text-background border-foreground' : 'bg-background border-border text-muted-foreground hover:text-foreground',
                )}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-4 auto-rows-[minmax(200px,auto)]">
          {filtered.map((s, i) => (
            <Reveal
              key={s.co}
              delay={i * 80}
              className={cn(
                'group cursor-pointer',
                s.size === 'lg' ? 'md:col-span-2 md:row-span-2' : '',
              )}
            >
              <Link to="#" className="block h-full">
                <Card
                  className="h-full overflow-hidden border-2 hover:border-primary/40 transition-all relative"
                >
                  <div
                    className="absolute top-0 left-0 right-0 h-1.5 transition-all group-hover:h-2"
                    style={{ backgroundColor: s.color }}
                  />
                  <CardContent className={cn('p-7 h-full flex flex-col', s.size === 'lg' && 'p-10')}>
                    <div className="flex items-center justify-between mb-5">
                      <span style={{ fontFamily: 'Righteous, sans-serif' }} className="text-2xl tracking-wide opacity-80">
                        {s.co}
                      </span>
                      <Badge variant="outline" className="text-[9px]">{s.industry}</Badge>
                    </div>

                    {s.size === 'lg' && (
                      <p className={cn('font-bold tracking-tight leading-tight mb-6', 'text-3xl sm:text-4xl')}>
                        {s.headline}
                      </p>
                    )}

                    <div>
                      <p
                        className={cn(
                          'font-bold tracking-tight leading-none',
                          s.size === 'lg' ? 'text-7xl sm:text-8xl' : 'text-5xl',
                        )}
                        style={{ color: s.color }}
                      >
                        {s.metric}
                      </p>
                      <p className="text-xs text-muted-foreground mt-3">{s.metricLabel}</p>
                    </div>

                    {s.size !== 'lg' && (
                      <p className="text-sm font-medium mt-4 leading-snug">{s.headline}</p>
                    )}

                    <div className="flex-1" />

                    <div className="mt-6 pt-5 border-t flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Avatar className="h-7 w-7">
                          <AvatarFallback className="text-[9px]" style={{ backgroundColor: `${s.color}20`, color: s.color }}>
                            {s.author.split(' ').map((x) => x[0]).join('')}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="text-[11px] font-semibold leading-tight">{s.author}</p>
                          <p className="text-[9px] text-muted-foreground">{s.role}</p>
                        </div>
                      </div>
                      <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground group-hover:text-foreground group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-all" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="border-t bg-muted/30">
        <div className="max-w-7xl mx-auto px-6 py-24 text-center">
          <h2 className="text-3xl sm:text-5xl font-bold tracking-tight">
            Be next.
          </h2>
          <p className="text-sm text-muted-foreground mt-4 max-w-xl mx-auto">
            Talk to a real human. Walk through a custom demo on your data.
          </p>
          <Button asChild size="lg" className="mt-7"><Link to="/site/contact">Book a demo<ArrowRight className="ml-1.5 h-4 w-4" /></Link></Button>
        </div>
      </section>
    </SiteLayout>
  )
}

