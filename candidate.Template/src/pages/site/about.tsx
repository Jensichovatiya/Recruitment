import { Link } from 'react-router-dom'
import {
  ArrowRight, Sparkles, MapPin, Heart, Eye, Compass, Zap,
  Users, Globe, Building2, ArrowUpRight, Mail,
} from 'lucide-react'
import { SiteLayout } from '@/pages/site/_shared/site-layout'
import {
  Reveal, SectionLabel, CountUp,
} from '@/pages/site/_shared/interactive'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'

const TIMELINE = [
  { year: '2024', when: 'Q1', title: 'Two engineers, one whiteboard', desc: 'Founders Aman & Nidhi sketch the flywheel in a Bengaluru kitchen at 2 AM.' },
  { year: '2024', when: 'Q3', title: 'First 100 tutors', desc: 'Pre-launch waitlist hits 100 tutors. First cohort of 5,000 candidates onboarded.' },
  { year: '2025', when: 'Q1', title: 'Launch + Sequoia seed', desc: '$8M seed led by Sequoia. First 50 customers signed. SOC 2 begins.' },
  { year: '2025', when: 'Q3', title: 'Series A', desc: '$40M Series A. Lightspeed leads. Tutor count crosses 6,000.' },
  { year: '2026', when: 'Q1', title: '1M candidates', desc: 'Crossed 1M registered candidates. 8,000 active tutors. 4,000 customer logos.' },
  { year: '2026', when: 'Now', title: 'A complete ecosystem', desc: '2.4M candidates · 12K companies · 1,800 courses · 480K certificates issued.' },
]

const PRINCIPLES = [
  {
    icon: Eye, label: 'Proof, not paperwork',
    body: 'A course completed last week says more than a degree from ten years ago. Build for proof. Reward demonstration over declaration.',
  },
  {
    icon: Heart, label: 'Always free for candidates',
    body: 'The people whose careers we change should never have to pay to be considered. Our revenue comes from those who hire and those who teach.',
  },
  {
    icon: Compass, label: 'Compounding ecosystems',
    body: 'A platform whose value compounds for everyone — tutors, candidates, recruiters — is more durable than any single feature.',
  },
  {
    icon: Zap, label: 'Speed is a feature',
    body: 'Hiring at 9 days, not 9 weeks. Onboarding in 24 hours, not a quarter. Speed compounds, just like everything else.',
  },
]

const TEAM = [
  { name: 'Aman Verma', role: 'Co-founder & CEO', from: 'Ex-Google', avatar: 'AV', color: '#3b82f6' },
  { name: 'Nidhi Iyer', role: 'Co-founder & CTO', from: 'Ex-Stripe', avatar: 'NI', color: '#ec4899' },
  { name: 'Karthik V.', role: 'VP Engineering', from: 'Ex-Amazon', avatar: 'KV', color: '#10b981' },
  { name: 'Pooja Rao', role: 'VP Product', from: 'Ex-Microsoft', avatar: 'PR', color: '#8b5cf6' },
  { name: 'Sneha Reddy', role: 'VP Growth', from: 'Ex-Meesho', avatar: 'SR', color: '#f59e0b' },
  { name: 'Manish Lal', role: 'VP People', from: 'Ex-Razorpay', avatar: 'ML', color: '#14b8a6' },
  { name: 'Anita Kapoor', role: 'GM Tutors', from: 'Ex-Coursera', avatar: 'AK', color: '#0ea5e9' },
  { name: 'Ravi Menon', role: 'Head of Design', from: 'Ex-Atlassian', avatar: 'RM', color: '#f43f5e' },
]

const INVESTORS = ['Sequoia', 'Lightspeed', 'Accel', 'Matrix', 'Tiger Global', 'Y Combinator']

export default function AboutPage() {
  return (
    <SiteLayout>
      {/* MANIFESTO HERO */}
      <section className="border-b">
        <div className="max-w-7xl mx-auto px-6 pt-16 pb-24">
          <SectionLabel n="about">Our story</SectionLabel>
          <h1 className="text-5xl sm:text-6xl lg:text-8xl font-bold tracking-[-0.04em] leading-[0.92] max-w-5xl">
            Hiring is broken.<br />
            <span className="italic font-light text-muted-foreground">Learning is fragmented.</span><br />
            Careers shouldn't <span className="text-primary">depend</span> on luck.
          </h1>
          <div className="mt-12 grid lg:grid-cols-[1.5fr_1fr] gap-12">
            <p className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-2xl">
              We started Tracket because the systems we use to find work, build skills, and hire people are stuck in 2005. Resumes lie. Job boards spam. Courses don't connect to outcomes. And the gap between learning and earning keeps widening.
              <br /><br />
              We're building the ecosystem that fixes this — where what you can <em>do</em> matters more than what you can <em>claim</em>.
            </p>
            <div className="space-y-1">
              <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Founded</p>
              <p className="text-3xl font-bold">2024</p>
              <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground mt-4">Headquarters</p>
              <p className="text-base font-semibold flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" />Bengaluru, India</p>
              <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground mt-4">Team</p>
              <p className="text-base font-semibold">187 people · 12 countries</p>
            </div>
          </div>
        </div>
      </section>

      {/* BIG STATS BAND */}
      <section className="border-b bg-foreground text-background">
        <div className="max-w-7xl mx-auto px-6 py-20">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-10">
            {[
              { v: 2400000, suf: '+', l: 'Members' },
              { v: 12000, suf: '+', l: 'Companies' },
              { v: 480000, suf: '+', l: 'Certificates' },
              { v: 180, suf: '', l: 'Countries' },
            ].map((s, i) => (
              <Reveal key={i} delay={i * 100}>
                <p className="text-6xl sm:text-7xl font-bold tracking-tight"><CountUp to={s.v} suffix={s.suf} /></p>
                <p className="text-[10px] uppercase tracking-[0.3em] opacity-60 mt-2">{s.l}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* TIMELINE */}
      <section className="max-w-7xl mx-auto px-6 py-24">
        <SectionLabel n="01">Timeline</SectionLabel>
        <h2 className="text-4xl sm:text-5xl font-bold tracking-tight max-w-2xl">
          From <em className="italic font-light">whiteboard</em> to ecosystem.
        </h2>

        <div className="mt-16 grid lg:grid-cols-[140px_1fr] gap-8">
          <div className="hidden lg:block sticky top-24 h-fit">
            <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Two years</p>
            <p className="text-3xl font-bold mt-2">6 chapters</p>
          </div>

          <div className="relative">
            <div className="absolute left-4 top-2 bottom-2 w-px bg-border" />
            <div className="space-y-12">
              {TIMELINE.map((t, i) => (
                <Reveal key={i} delay={i * 80}>
                  <div className="grid grid-cols-[40px_1fr] gap-6">
                    <div className="relative">
                      <div className="h-8 w-8 rounded-full bg-background border-2 border-primary flex items-center justify-center font-mono text-[10px] font-bold text-primary z-10 relative">
                        {i + 1}
                      </div>
                    </div>
                    <div className="pb-2">
                      <div className="flex items-baseline gap-3 mb-2">
                        <span className="text-2xl font-bold tracking-tight">{t.year}</span>
                        <span className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">{t.when}</span>
                      </div>
                      <p className="text-lg font-semibold">{t.title}</p>
                      <p className="text-sm text-muted-foreground mt-2 max-w-xl leading-relaxed">{t.desc}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* PRINCIPLES */}
      <section className="bg-muted/30 border-y py-24">
        <div className="max-w-7xl mx-auto px-6">
          <SectionLabel n="02">Principles</SectionLabel>
          <h2 className="text-4xl sm:text-5xl font-bold tracking-tight max-w-2xl">
            What we <em className="italic font-light">stand for</em>.
          </h2>

          <div className="grid md:grid-cols-2 gap-5 mt-12">
            {PRINCIPLES.map((p, i) => {
              const Icon = p.icon
              return (
                <Reveal key={i} delay={i * 100}>
                  <Card className="h-full hover:border-primary/40 transition-colors group">
                    <CardContent className="p-7 flex gap-5">
                      <div className="h-11 w-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-base font-bold">{p.label}</p>
                        <p className="text-sm text-muted-foreground mt-2 leading-relaxed">{p.body}</p>
                      </div>
                    </CardContent>
                  </Card>
                </Reveal>
              )
            })}
          </div>
        </div>
      </section>

      {/* TEAM */}
      <section className="max-w-7xl mx-auto px-6 py-24">
        <div className="grid lg:grid-cols-[auto_1fr] gap-12 items-end mb-12">
          <div>
            <SectionLabel n="03">Leadership</SectionLabel>
            <h2 className="text-4xl sm:text-5xl font-bold tracking-tight max-w-xl">
              Built by people who've<br />
              <span className="italic font-light">shipped at scale</span>.
            </h2>
          </div>
          <p className="text-sm text-muted-foreground max-w-md lg:justify-self-end">
            Our team's combined experience spans Google, Stripe, Amazon, Microsoft, Razorpay, and more. We've built and sold products in this space before.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {TEAM.map((m, i) => (
            <Reveal key={m.name} delay={i * 60}>
              <Card className="hover:shadow-lg transition-shadow group">
                <CardContent className="p-6 text-center">
                  <Avatar className="h-16 w-16 mx-auto mb-3">
                    <AvatarFallback className="text-base font-bold" style={{ backgroundColor: `${m.color}20`, color: m.color }}>{m.avatar}</AvatarFallback>
                  </Avatar>
                  <p className="text-sm font-bold">{m.name}</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">{m.role}</p>
                  <p className="text-[10px] text-muted-foreground mt-2 italic">{m.from}</p>
                </CardContent>
              </Card>
            </Reveal>
          ))}
        </div>
      </section>

      {/* INVESTORS */}
      <section className="border-t bg-muted/20">
        <div className="max-w-7xl mx-auto px-6 py-16">
          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground text-center mb-6">
            Backed by
          </p>
          <div className="flex items-center justify-center gap-x-12 gap-y-4 flex-wrap">
            {INVESTORS.map((i) => (
              <span key={i} style={{ fontFamily: 'Righteous, sans-serif' }} className="text-2xl text-muted-foreground/70 hover:text-foreground transition-colors">
                {i}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* CAREERS CTA */}
      <section className="max-w-7xl mx-auto px-6 py-24">
        <Card className="overflow-hidden border-2 border-primary/30 relative">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/15 via-transparent to-violet-500/10" />
          <div className="relative p-10 sm:p-16 grid lg:grid-cols-2 gap-8 items-center">
            <div>
              <Sparkles className="h-7 w-7 text-primary mb-4" />
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
                We're <span className="italic font-light">hiring</span> too.
              </h2>
              <p className="text-sm text-muted-foreground mt-4 max-w-md">
                42 open roles across engineering, design, product, sales. Remote-friendly. We use Tracket to hire ourselves.
              </p>
            </div>
            <div className="flex flex-col gap-3 lg:items-end">
              <Button asChild size="lg" className="lg:w-fit"><Link to="/careers">See open roles<ArrowRight className="ml-1.5 h-4 w-4" /></Link></Button>
              <Button asChild size="lg" variant="outline" className="lg:w-fit"><Link to="/site/contact"><Mail className="mr-1.5 h-3.5 w-3.5" />Press inquiries</Link></Button>
            </div>
          </div>
        </Card>
      </section>
    </SiteLayout>
  )
}

