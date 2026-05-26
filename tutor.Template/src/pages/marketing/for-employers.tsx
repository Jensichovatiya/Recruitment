import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight, ArrowUpRight, Briefcase, CheckCircle2, Sparkles, Star,
  Users, Building2, Globe, Zap, ShieldCheck, Award, BarChart3,
  GraduationCap, Search, Target, Brain, Filter, MessageSquare,
  PlayCircle, ChevronDown, X, Check, TrendingUp, Clock, Heart,
  Mail, Phone, Twitter, Linkedin, Youtube, Facebook,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  Accordion, AccordionContent, AccordionItem, AccordionTrigger,
} from '@/components/ui/accordion'
import {
  Tabs, TabsContent, TabsList, TabsTrigger,
} from '@/components/ui/tabs'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'

/* ───────────── Helper: count-up on view ───────────── */
function useCountUp(target: number, duration = 1400) {
  const [val, setVal] = useState(0)
  const ref = useRef<HTMLSpanElement>(null)
  const started = useRef(false)
  useEffect(() => {
    if (!ref.current) return
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true
          const start = performance.now()
          const tick = (t: number) => {
            const p = Math.min((t - start) / duration, 1)
            setVal(Math.floor(p * target))
            if (p < 1) requestAnimationFrame(tick)
          }
          requestAnimationFrame(tick)
        }
      },
      { threshold: 0.3 },
    )
    obs.observe(ref.current)
    return () => obs.disconnect()
  }, [target, duration])
  return { ref, val }
}

function CountUp({ to, suffix = '', prefix = '' }: { to: number; suffix?: string; prefix?: string }) {
  const { ref, val } = useCountUp(to)
  return <span ref={ref}>{prefix}{val.toLocaleString()}{suffix}</span>
}

/* ───────────── Helper: rotating typewriter words ───────────── */
function RotatingWord({ words }: { words: string[] }) {
  const [i, setI] = useState(0)
  const [text, setText] = useState('')
  const [phase, setPhase] = useState<'typing' | 'holding' | 'deleting'>('typing')

  useEffect(() => {
    const word = words[i]
    if (phase === 'typing') {
      if (text.length < word.length) {
        const t = setTimeout(() => setText(word.slice(0, text.length + 1)), 70)
        return () => clearTimeout(t)
      }
      const t = setTimeout(() => setPhase('deleting'), 1500)
      return () => clearTimeout(t)
    }
    if (phase === 'deleting') {
      if (text.length > 0) {
        const t = setTimeout(() => setText(text.slice(0, -1)), 35)
        return () => clearTimeout(t)
      }
      setI((i + 1) % words.length)
      setPhase('typing')
    }
  }, [text, phase, i, words])

  return (
    <span className="text-primary inline-flex items-center">
      {text}
      <span className="ml-0.5 inline-block h-[0.85em] w-[2px] bg-primary animate-pulse" />
    </span>
  )
}

/* ───────────── Marquee logo strip ───────────── */
const LOGOS = [
  'Razorpay', 'Swiggy', 'Zomato', 'Cred', 'Meesho', 'PhonePe', 'Flipkart',
  'Ola', 'Byjus', 'Paytm', 'Dream11', 'Acko', 'Groww', 'Zerodha',
]
function LogoStrip() {
  return (
    <div className="relative overflow-hidden border-y bg-muted/30">
      <div className="flex animate-[scroll_40s_linear_infinite] gap-12 py-6 whitespace-nowrap">
        {[...LOGOS, ...LOGOS, ...LOGOS].map((name, i) => (
          <span
            key={i}
            className="text-lg sm:text-xl font-bold tracking-wide text-muted-foreground/60 hover:text-foreground transition-colors"
          >
            {name}
          </span>
        ))}
      </div>
      <style>{`@keyframes scroll { from { transform: translateX(0) } to { transform: translateX(-50%) } }`}</style>
    </div>
  )
}

/* ───────────── Mock UI panels for product tabs ───────────── */
function MockJobPost() {
  return (
    <div className="rounded-xl border bg-card overflow-hidden shadow-2xl">
      <div className="flex items-center gap-1.5 px-4 py-2.5 border-b bg-muted/30">
        <span className="h-2.5 w-2.5 rounded-full bg-red-500" />
        <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
        <span className="h-2.5 w-2.5 rounded-full bg-green-500" />
        <span className="ml-3 text-[10px] text-muted-foreground">tracket.com / post-a-job</span>
      </div>
      <div className="p-5 space-y-3">
        <div>
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1.5">Job title</p>
          <div className="h-9 rounded-md border bg-background px-3 flex items-center text-sm">Senior React Engineer</div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div><p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1.5">Location</p><div className="h-9 rounded-md border bg-background px-3 flex items-center text-sm">Bengaluru / Remote</div></div>
          <div><p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1.5">Experience</p><div className="h-9 rounded-md border bg-background px-3 flex items-center text-sm">3-6 years</div></div>
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1.5">Required skills</p>
          <div className="flex gap-1.5 flex-wrap">
            {['React', 'TypeScript', 'Tailwind', 'Next.js', 'GraphQL', '+ 4 more'].map((s) => (
              <Badge key={s} variant="secondary" className="text-[10px]">{s}</Badge>
            ))}
          </div>
        </div>
        <div className="rounded-md border-2 border-primary/40 bg-primary/5 p-3 flex items-center gap-2.5">
          <Sparkles className="h-4 w-4 text-primary" />
          <div className="flex-1">
            <p className="text-xs font-semibold">AI-suggested salary range</p>
            <p className="text-[10px] text-muted-foreground">Based on 1,240 similar listings</p>
          </div>
          <span className="text-sm font-bold text-primary">₹18-28L</span>
        </div>
        <Button size="sm" className="w-full">Publish to 2.4M+ candidates</Button>
      </div>
    </div>
  )
}

function MockSearch() {
  const candidates = [
    { name: 'Aisha Nair', title: 'Frontend Engineer · 4y', match: 96, skills: ['React', 'TS', 'Next.js'] },
    { name: 'Vikram Tiwari', title: 'Full-Stack Dev · 5y', match: 91, skills: ['React', 'Node', 'AWS'] },
    { name: 'Priya M.', title: 'React Native Lead · 6y', match: 88, skills: ['RN', 'Redux', 'GQL'] },
  ]
  return (
    <div className="rounded-xl border bg-card overflow-hidden shadow-2xl">
      <div className="px-4 py-2.5 border-b bg-muted/30 flex items-center gap-2">
        <Search className="h-3.5 w-3.5 text-muted-foreground" />
        <span className="text-xs">"Senior React engineer with TypeScript, 3+ years, Bengaluru"</span>
        <Badge variant="outline" className="ml-auto text-[10px]"><Brain className="h-2.5 w-2.5 mr-0.5" />AI</Badge>
      </div>
      <div className="p-3 space-y-2">
        {candidates.map((c, i) => (
          <div key={i} className="flex items-center gap-3 p-3 rounded-md border bg-background hover:border-primary/40 transition-colors">
            <Avatar className="h-9 w-9"><AvatarFallback className="text-[10px] bg-primary/10 text-primary">{c.name.split(' ').map(s => s[0]).join('')}</AvatarFallback></Avatar>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <p className="text-sm font-medium">{c.name}</p>
                <ShieldCheck className="h-3 w-3 text-blue-500" />
              </div>
              <p className="text-[10px] text-muted-foreground">{c.title}</p>
              <div className="flex gap-1 mt-1">{c.skills.map((s) => <span key={s} className="text-[9px] px-1.5 py-0.5 rounded bg-muted">{s}</span>)}</div>
            </div>
            <div className="text-right">
              <div className="h-9 w-9 rounded-full bg-green-500/15 text-green-600 dark:text-green-400 flex items-center justify-center text-xs font-bold">{c.match}</div>
              <p className="text-[9px] text-muted-foreground mt-0.5">match</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function MockPipeline() {
  const cols = [
    { title: 'Applied', count: 84, color: 'bg-zinc-400', cards: ['Aisha N.', 'Karan M.', 'Sneha R.'] },
    { title: 'Screening', count: 32, color: 'bg-blue-500', cards: ['Vikram T.', 'Rohan P.'] },
    { title: 'Interview', count: 12, color: 'bg-violet-500', cards: ['Priya M.', 'Amit S.'] },
    { title: 'Offer', count: 4, color: 'bg-amber-500', cards: ['Nidhi K.'] },
    { title: 'Hired', count: 2, color: 'bg-green-500', cards: ['Arjun D.'] },
  ]
  return (
    <div className="rounded-xl border bg-card overflow-hidden shadow-2xl">
      <div className="px-4 py-2.5 border-b bg-muted/30 flex items-center gap-2">
        <span className="text-xs font-semibold">Senior React Engineer · Pipeline</span>
        <Badge variant="outline" className="ml-auto text-[10px]">134 candidates</Badge>
      </div>
      <div className="p-3 grid grid-cols-5 gap-2">
        {cols.map((c) => (
          <div key={c.title} className="space-y-1.5">
            <div className="flex items-center gap-1.5 px-2">
              <span className={cn('h-1.5 w-1.5 rounded-full', c.color)} />
              <p className="text-[10px] font-semibold">{c.title}</p>
              <span className="text-[10px] text-muted-foreground ml-auto">{c.count}</span>
            </div>
            {c.cards.map((name, i) => (
              <div key={i} className="rounded border bg-background p-2 text-[10px]">
                <p className="font-medium truncate">{name}</p>
                <div className="flex items-center justify-between mt-1">
                  <span className="text-[9px] text-muted-foreground">2d</span>
                  <span className="text-[9px] px-1 rounded bg-green-500/15 text-green-600">{Math.floor(Math.random() * 20) + 80}%</span>
                </div>
              </div>
            ))}
            <button className="w-full text-[10px] text-muted-foreground hover:text-foreground py-1.5 border border-dashed rounded">+ Add</button>
          </div>
        ))}
      </div>
    </div>
  )
}

function MockAnalytics() {
  const bars = [40, 65, 50, 80, 72, 95, 88, 110, 102, 124, 132, 148]
  return (
    <div className="rounded-xl border bg-card overflow-hidden shadow-2xl">
      <div className="px-4 py-2.5 border-b bg-muted/30 flex items-center justify-between">
        <span className="text-xs font-semibold">Hiring Analytics · Last 12 weeks</span>
        <Badge variant="outline" className="text-[10px] bg-green-500/15 text-green-600 dark:text-green-400 border-green-500/30">
          <TrendingUp className="h-2.5 w-2.5 mr-0.5" />+ 38%
        </Badge>
      </div>
      <div className="p-5 space-y-4">
        <div className="grid grid-cols-3 gap-3">
          <Stat label="Time to hire" value="9 days" trend="-3d" up />
          <Stat label="Cost per hire" value="₹4,820" trend="-22%" up />
          <Stat label="Quality score" value="4.6/5" trend="+0.3" up />
        </div>
        <div className="h-32 flex items-end gap-1.5">
          {bars.map((h, i) => (
            <div key={i} className="flex-1 bg-primary rounded-t-sm transition-all hover:bg-primary/80" style={{ height: `${h / 1.5}%` }} />
          ))}
        </div>
        <div className="flex items-center justify-between text-[10px] text-muted-foreground">
          <span>Wk 1</span><span>Wk 12</span>
        </div>
      </div>
    </div>
  )
}

function Stat({ label, value, trend, up }: { label: string; value: string; trend: string; up?: boolean }) {
  return (
    <div className="rounded-md border bg-background p-3">
      <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className="text-base font-bold mt-1">{value}</p>
      <p className={cn('text-[10px] mt-0.5', up ? 'text-green-600 dark:text-green-400' : 'text-destructive')}>{trend}</p>
    </div>
  )
}

/* ───────────── Industries ───────────── */
const INDUSTRIES = [
  { name: 'Technology', count: '420K+', icon: Zap },
  { name: 'Finance', count: '180K+', icon: TrendingUp },
  { name: 'Healthcare', count: '95K+', icon: Heart },
  { name: 'Education', count: '210K+', icon: GraduationCap },
  { name: 'E-commerce', count: '160K+', icon: Building2 },
  { name: 'Manufacturing', count: '88K+', icon: Briefcase },
  { name: 'Logistics', count: '72K+', icon: Globe },
  { name: 'Media', count: '54K+', icon: PlayCircle },
]

/* ───────────── Testimonials ───────────── */
const TESTIMONIALS = [
  {
    name: 'Priya Sharma', role: 'Head of Talent · Netflora', quote: 'Tracket cut our time-to-hire by 60%. The pre-trained candidate pool means we skip the resume-screening graveyard entirely.',
    rating: 5, color: '#3b82f6',
  },
  {
    name: 'Karthik V.', role: 'CTO · BytePay', quote: "We've hired 14 engineers in 4 months. Verified skill scores from their courses are gold — we know who can ship before the first interview.",
    rating: 5, color: '#8b5cf6',
  },
  {
    name: 'Anita Rao', role: 'Founder · Skillify', quote: 'The AI matching is spookily accurate. Posted a role on Monday, had 6 great candidates by Wednesday, hired by Friday.',
    rating: 5, color: '#10b981',
  },
]

/* ───────────── Comparison ───────────── */
const COMPARISON = [
  { feature: 'Verified skill scores from real courses', us: true, them: false },
  { feature: 'AI-powered candidate matching', us: true, them: 'partial' },
  { feature: 'Built-in career-site builder', us: true, them: false },
  { feature: 'Drag-and-drop hiring pipeline', us: true, them: 'partial' },
  { feature: 'Pre-trained candidates with certificates', us: true, them: false },
  { feature: 'Free starter plan', us: true, them: false },
  { feature: 'No outdated resumes', us: true, them: false },
  { feature: 'Embedded mock interviews', us: true, them: false },
]

/* ───────────── FAQ ───────────── */
const FAQ = [
  { q: 'How is Tracket different from a regular job board?', a: 'Tracket is an ecosystem — candidates train through our courses, pass verified exams, earn shareable certificates, and arrive on your shortlist with proven skills. Job boards just collect resumes.' },
  { q: 'Can I post jobs for free?', a: 'Yes. The Free plan includes 1 active job, ATS, and a branded career site. Upgrade when you need more volume or AI features.' },
  { q: 'How fast can I hire?', a: 'Average time-to-hire across our customers is 9 days, vs. industry average of 42. Pre-tested candidates and AI matching make the difference.' },
  { q: 'Do candidates pay to apply?', a: 'Never. Candidates always apply for free. Tutors and recruiters power the revenue model — candidates only pay if they choose premium courses or mentoring.' },
  { q: 'Can I use my own ATS?', a: 'Yes. Two-way sync with Greenhouse, Lever, Workable, and Zoho via our API and webhooks.' },
  { q: 'Is my data safe?', a: 'SOC 2 Type II, ISO 27001, and GDPR compliant. End-to-end encryption, audit logs, SSO, and granular role-based access controls on all paid plans.' },
]

/* ───────────── Page ───────────── */
export default function ForEmployersPage() {
  const [email, setEmail] = useState('')
  const [demoSent, setDemoSent] = useState(false)

  const submitDemo = () => {
    if (!email.includes('@')) { toast.error('Enter a valid work email'); return }
    setDemoSent(true)
    toast.success('Got it! We will reach out within 1 business day.')
  }

  return (
    <div className="min-h-screen bg-background">
      {/* ── Sticky header ── */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-background/70 border-b">
        <div className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between">
          <Link to="/home" className="flex items-center gap-2.5">
            <img src="/tracket-icon.svg" alt="Tracket" className="h-7 w-7" />
            <span style={{ fontFamily: 'Righteous, sans-serif' }} className="text-lg tracking-wide">tracket</span>
            <Badge variant="outline" className="text-[9px] ml-1">for employers</Badge>
          </Link>
          <nav className="hidden md:flex items-center gap-6 text-xs">
            <a href="#why" className="text-muted-foreground hover:text-foreground">Why Tracket</a>
            <a href="#product" className="text-muted-foreground hover:text-foreground">Product</a>
            <a href="#pricing" className="text-muted-foreground hover:text-foreground">Pricing</a>
            <a href="#faq" className="text-muted-foreground hover:text-foreground">FAQs</a>
            <Link to="/candidate/courses" className="text-muted-foreground hover:text-foreground">For Candidates</Link>
          </nav>
          <div className="flex items-center gap-2">
            <Button asChild variant="ghost" size="sm" className="text-xs hidden sm:inline-flex"><Link to="/auth/portal">Sign in</Link></Button>
            <Button asChild size="sm" className="text-xs"><Link to="/recruitment/dashboard">Post a job<ArrowRight className="ml-1 h-3 w-3" /></Link></Button>
          </div>
        </div>
      </header>

      {/* ── Hero ── */}
      <section className="relative overflow-hidden">
        {/* Animated mesh gradient */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-0 left-1/4 h-96 w-96 rounded-full bg-primary/15 blur-3xl animate-pulse" />
          <div className="absolute top-32 right-1/4 h-96 w-96 rounded-full bg-violet-500/10 blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
          <div className="absolute top-64 left-1/2 h-72 w-72 rounded-full bg-pink-500/10 blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />
        </div>

        <div className="max-w-6xl mx-auto px-6 pt-20 pb-12 text-center">
          <Badge variant="outline" className="text-[10px] mb-5 backdrop-blur bg-card/50">
            <Sparkles className="h-3 w-3 mr-1 text-amber-500" />
            India's only platform where candidates arrive pre-trained
          </Badge>
          <h1 className="text-4xl sm:text-6xl font-bold tracking-tight leading-[1.05]">
            Hire pre-trained{' '}
            <RotatingWord words={['Engineers', 'Designers', 'Managers', 'Analysts', 'Marketers']} />
            <br />
            in <span className="text-primary">9 days</span>, not 9 weeks.
          </h1>
          <p className="text-base sm:text-lg text-muted-foreground mt-6 max-w-2xl mx-auto">
            Skip resume screening. Tracket candidates arrive with verified skill scores, real certifications, and proven projects from courses on our platform.
          </p>

          {/* Inline demo form */}
          {!demoSent ? (
            <div className="mt-9 flex flex-col sm:flex-row gap-2 max-w-lg mx-auto">
              <Input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your work email"
                className="h-11 text-sm"
                onKeyDown={(e) => e.key === 'Enter' && submitDemo()}
              />
              <Button size="lg" onClick={submitDemo} className="h-11">Get a demo<ArrowRight className="ml-1.5 h-4 w-4" /></Button>
            </div>
          ) : (
            <div className="mt-9 max-w-lg mx-auto">
              <Card className="border-green-500/40 bg-green-500/5">
                <CardContent className="p-4 flex items-center gap-3 justify-center">
                  <CheckCircle2 className="h-5 w-5 text-green-500" />
                  <p className="text-sm">We'll reach out to <span className="font-semibold">{email}</span> within 1 business day.</p>
                </CardContent>
              </Card>
            </div>
          )}

          <p className="text-[10px] text-muted-foreground mt-3">
            <CheckCircle2 className="inline h-3 w-3 text-green-500 mr-1" />Free 14-day trial · No credit card · Cancel anytime
          </p>

          {/* Hero stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 mt-14 max-w-3xl mx-auto">
            {[
              { v: 2400000, suf: '+', label: 'Pre-trained candidates' },
              { v: 12000, suf: '+', label: 'Companies hiring' },
              { v: 9, suf: ' days', label: 'Avg time-to-hire' },
              { v: 95, suf: '%', label: 'Recruiter satisfaction' },
            ].map((s, i) => (
              <div key={i} className="text-left sm:text-center">
                <p className="text-2xl sm:text-3xl font-bold text-primary"><CountUp to={s.v} suffix={s.suf} /></p>
                <p className="text-xs text-muted-foreground mt-1">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Logo strip ── */}
      <LogoStrip />

      {/* ── Why Tracket ── */}
      <section id="why" className="max-w-6xl mx-auto px-6 py-20">
        <div className="text-center mb-12">
          <Badge variant="outline" className="text-[10px] mb-3">Why Tracket</Badge>
          <h2 className="text-3xl sm:text-4xl font-bold">Hiring shouldn't feel like archeology.</h2>
          <p className="text-sm text-muted-foreground mt-3 max-w-2xl mx-auto">Stop digging through outdated resumes. Get candidates who learned the skill <em>last week</em>, certified, ready.</p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {[
            { icon: Award, title: 'Pre-tested talent', desc: 'Every candidate brings verified scores from real courses, exams, and projects — not resume claims.', accent: '#3b82f6' },
            { icon: Brain, title: 'AI that actually matches', desc: 'Smart matching ranks candidates by skill alignment, not keyword count. Spot the right fit in seconds.', accent: '#8b5cf6' },
            { icon: Zap, title: 'From post to hire in 9 days', desc: 'Drag-and-drop pipeline, one-click outreach, live interview scheduling. The whole loop in one window.', accent: '#f59e0b' },
          ].map((c, i) => {
            const Icon = c.icon
            return (
              <Card key={i} className="group relative overflow-hidden border-2 transition-all hover:border-primary/40 hover:shadow-xl">
                <div
                  className="absolute -top-12 -right-12 h-32 w-32 rounded-full opacity-10 group-hover:opacity-20 group-hover:scale-125 transition-all duration-500"
                  style={{ backgroundColor: c.accent }}
                />
                <CardContent className="p-7 relative">
                  <div
                    className="h-12 w-12 rounded-xl flex items-center justify-center mb-5 transition-transform group-hover:scale-110"
                    style={{ backgroundColor: `${c.accent}20`, color: c.accent }}
                  >
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-bold">{c.title}</h3>
                  <p className="text-sm text-muted-foreground mt-2 leading-relaxed">{c.desc}</p>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </section>

      {/* ── Interactive product showcase ── */}
      <section id="product" className="bg-muted/30 border-y py-20">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-10">
            <Badge variant="outline" className="text-[10px] mb-3">Product tour</Badge>
            <h2 className="text-3xl sm:text-4xl font-bold">Everything you need to hire faster.</h2>
            <p className="text-sm text-muted-foreground mt-3">Click through to see what your team will use every day.</p>
          </div>

          <Tabs defaultValue="post" className="space-y-6">
            <TabsList className="grid grid-cols-2 sm:grid-cols-4 w-full max-w-2xl mx-auto h-auto">
              <TabsTrigger value="post" className="text-xs py-2.5"><Briefcase className="h-3.5 w-3.5 mr-1.5" />Post a Job</TabsTrigger>
              <TabsTrigger value="search" className="text-xs py-2.5"><Search className="h-3.5 w-3.5 mr-1.5" />Search Talent</TabsTrigger>
              <TabsTrigger value="pipeline" className="text-xs py-2.5"><Filter className="h-3.5 w-3.5 mr-1.5" />Pipeline</TabsTrigger>
              <TabsTrigger value="analytics" className="text-xs py-2.5"><BarChart3 className="h-3.5 w-3.5 mr-1.5" />Analytics</TabsTrigger>
            </TabsList>

            {[
              { value: 'post', title: 'Post in 60 seconds. Reach 2.4M+.', desc: 'AI-suggested salary, smart skill tagging, and instant amplification across our network. Branded career-site link auto-generated.', mock: <MockJobPost /> },
              { value: 'search', title: 'Type what you want. Find who you need.', desc: 'Natural-language search powered by skill scores from real coursework. Verified profiles only — no padded resumes.', mock: <MockSearch /> },
              { value: 'pipeline', title: 'Drag, drop, hire.', desc: 'Move candidates through stages, leave team notes, schedule interviews — without leaving the board. Match scores stay attached at every step.', mock: <MockPipeline /> },
              { value: 'analytics', title: 'See what works. Fix what doesn\'t.', desc: 'Live dashboards on time-to-hire, cost-per-hire, source quality, and team velocity. Cohort analysis built in.', mock: <MockAnalytics /> },
            ].map((t) => (
              <TabsContent key={t.value} value={t.value} className="grid lg:grid-cols-2 gap-8 items-center">
                <div>
                  <h3 className="text-2xl sm:text-3xl font-bold">{t.title}</h3>
                  <p className="text-sm text-muted-foreground mt-3 leading-relaxed">{t.desc}</p>
                  <div className="space-y-2 mt-5">
                    {['Built-in to every plan', 'Mobile-friendly', 'Exportable to your ATS'].map((f) => (
                      <div key={f} className="flex items-center gap-2 text-xs"><CheckCircle2 className="h-3.5 w-3.5 text-green-500" />{f}</div>
                    ))}
                  </div>
                  <Button asChild className="mt-6"><Link to="/recruitment/dashboard">Try it free<ArrowRight className="ml-1.5 h-4 w-4" /></Link></Button>
                </div>
                <div>{t.mock}</div>
              </TabsContent>
            ))}
          </Tabs>
        </div>
      </section>

      {/* ── Talent pool stats ── */}
      <section className="max-w-6xl mx-auto px-6 py-20">
        <div className="text-center mb-12">
          <Badge variant="outline" className="text-[10px] mb-3">Talent pool</Badge>
          <h2 className="text-3xl sm:text-4xl font-bold">A talent pool that grows itself.</h2>
          <p className="text-sm text-muted-foreground mt-3 max-w-2xl mx-auto">
            12,000+ tutors keep training the candidates you'll hire next quarter.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
          {[
            { v: 2400000, suf: '+', label: 'Candidate profiles' },
            { v: 480000, suf: '+', label: 'Verified certificates issued' },
            { v: 12000, suf: '+', label: 'Active tutors' },
            { v: 1800, suf: '+', label: 'Live courses' },
          ].map((s, i) => (
            <Card key={i} className="text-center border-2 hover:border-primary/40 transition-colors">
              <CardContent className="p-6">
                <p className="text-3xl sm:text-4xl font-bold text-primary"><CountUp to={s.v} suffix={s.suf} /></p>
                <p className="text-xs text-muted-foreground mt-2">{s.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Industries */}
        <p className="text-sm text-muted-foreground text-center mb-5">Across every industry that matters</p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {INDUSTRIES.map((ind) => {
            const Icon = ind.icon
            return (
              <Card key={ind.name} className="group hover:border-primary/40 hover:shadow-md transition-all">
                <CardContent className="p-4 flex items-center gap-3">
                  <div className="h-9 w-9 rounded-md bg-primary/10 text-primary flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">{ind.name}</p>
                    <p className="text-[10px] text-muted-foreground">{ind.count}</p>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </section>

      {/* ── Testimonials ── */}
      <section className="bg-muted/30 border-y py-20">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-12">
            <Badge variant="outline" className="text-[10px] mb-3"><Star className="h-3 w-3 mr-1 fill-amber-400 text-amber-400" />4.9/5 from 2,140+ reviews</Badge>
            <h2 className="text-3xl sm:text-4xl font-bold">Loved by hiring teams that ship fast.</h2>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <Card key={t.name} className="relative overflow-hidden hover:shadow-xl transition-shadow">
                <div className="h-1.5" style={{ backgroundColor: t.color }} />
                <CardContent className="p-6">
                  <div className="flex">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <p className="text-sm mt-4 leading-relaxed">"{t.quote}"</p>
                  <div className="flex items-center gap-3 mt-5">
                    <Avatar className="h-9 w-9">
                      <AvatarFallback className="text-[10px]" style={{ backgroundColor: `${t.color}20`, color: t.color }}>{t.name.split(' ').map(s => s[0]).join('')}</AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-xs font-semibold">{t.name}</p>
                      <p className="text-[10px] text-muted-foreground">{t.role}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ── Comparison table ── */}
      <section className="max-w-4xl mx-auto px-6 py-20">
        <div className="text-center mb-10">
          <Badge variant="outline" className="text-[10px] mb-3">Tracket vs Generic Job Boards</Badge>
          <h2 className="text-3xl sm:text-4xl font-bold">Why teams switch.</h2>
        </div>
        <Card className="overflow-hidden border-2">
          <CardContent className="p-0">
            <div className="grid grid-cols-[1fr_120px_120px] sm:grid-cols-[1fr_160px_160px] border-b bg-muted/40">
              <div className="px-5 py-3 text-xs font-semibold">Feature</div>
              <div className="px-5 py-3 text-xs font-semibold text-center text-primary">Tracket</div>
              <div className="px-5 py-3 text-xs font-semibold text-center text-muted-foreground">Generic boards</div>
            </div>
            {COMPARISON.map((c, i) => (
              <div key={i} className={cn('grid grid-cols-[1fr_120px_120px] sm:grid-cols-[1fr_160px_160px] border-b last:border-0', i % 2 ? 'bg-muted/10' : '')}>
                <div className="px-5 py-3.5 text-xs">{c.feature}</div>
                <div className="px-5 py-3.5 flex justify-center">
                  <div className="h-6 w-6 rounded-full bg-green-500/15 text-green-500 flex items-center justify-center"><Check className="h-3.5 w-3.5" /></div>
                </div>
                <div className="px-5 py-3.5 flex justify-center">
                  {c.them === false && <div className="h-6 w-6 rounded-full bg-red-500/10 text-red-500/70 flex items-center justify-center"><X className="h-3.5 w-3.5" /></div>}
                  {c.them === 'partial' && <div className="h-6 w-6 rounded-full bg-amber-500/15 text-amber-500 flex items-center justify-center text-[10px] font-bold">~</div>}
                  {c.them === true && <div className="h-6 w-6 rounded-full bg-green-500/15 text-green-500 flex items-center justify-center"><Check className="h-3.5 w-3.5" /></div>}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>

      {/* ── Pricing teaser ── */}
      <section id="pricing" className="bg-muted/30 border-y py-20">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <Badge variant="outline" className="text-[10px] mb-3">Simple pricing</Badge>
          <h2 className="text-3xl sm:text-4xl font-bold">Free to start. Predictable as you scale.</h2>
          <p className="text-sm text-muted-foreground mt-3 max-w-xl mx-auto">No per-applicant fees. No surprise overages. One flat rate for unlimited postings on the team plan.</p>
          <div className="grid sm:grid-cols-3 gap-4 mt-10">
            {[
              { name: 'Free', price: '₹0', desc: '1 active job, ATS, career site' },
              { name: 'Growth', price: '₹4,999', sub: '/mo', desc: 'Up to 25 jobs, AI matching, 5 seats', highlight: true },
              { name: 'Enterprise', price: 'Custom', desc: 'Unlimited, SSO, dedicated CSM' },
            ].map((p) => (
              <Card key={p.name} className={cn('text-left', p.highlight && 'border-primary shadow-lg ring-1 ring-primary/20')}>
                <CardContent className="p-6">
                  {p.highlight && <Badge className="mb-2 text-[10px]">Most popular</Badge>}
                  <p className="text-sm font-semibold">{p.name}</p>
                  <p className="text-3xl font-bold mt-2">{p.price}<span className="text-sm font-normal text-muted-foreground">{p.sub || ''}</span></p>
                  <p className="text-xs text-muted-foreground mt-2">{p.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
          <Button asChild size="lg" className="mt-8"><Link to="/pricing">See full pricing<ArrowRight className="ml-1.5 h-4 w-4" /></Link></Button>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section id="faq" className="max-w-3xl mx-auto px-6 py-20">
        <div className="text-center mb-10">
          <Badge variant="outline" className="text-[10px] mb-3">FAQs</Badge>
          <h2 className="text-3xl sm:text-4xl font-bold">Everything else you might ask.</h2>
        </div>
        <Accordion type="single" collapsible className="space-y-2">
          {FAQ.map((f, i) => (
            <AccordionItem
              key={i}
              value={`q-${i}`}
              className="border rounded-lg px-5 data-[state=open]:bg-muted/30 transition-colors"
            >
              <AccordionTrigger className="text-sm font-semibold hover:no-underline py-4">
                {f.q}
              </AccordionTrigger>
              <AccordionContent className="text-sm text-muted-foreground leading-relaxed pb-4">
                {f.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      {/* ── Final CTA ── */}
      <section className="max-w-5xl mx-auto px-6 py-20">
        <Card className="overflow-hidden border-primary/40 relative">
          <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary to-violet-600 opacity-95" />
          <div className="absolute top-0 left-0 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
          <div className="absolute bottom-0 right-0 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
          <div className="relative p-10 sm:p-14 text-center text-primary-foreground">
            <Sparkles className="h-8 w-8 mx-auto mb-4 text-amber-300" />
            <h2 className="text-3xl sm:text-4xl font-bold">Stop scrolling resumes. Start hiring talent.</h2>
            <p className="text-sm sm:text-base opacity-90 mt-3 max-w-2xl mx-auto">14 days free. No credit card. Your first hire could land before the trial ends.</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center mt-7">
              <Button size="lg" variant="secondary" asChild className="shadow-xl"><Link to="/auth/portal">Start free trial<ArrowRight className="ml-1.5 h-4 w-4" /></Link></Button>
              <Button size="lg" className="bg-white/10 backdrop-blur border-white/30 text-white hover:bg-white/20" asChild>
                <Link to="/recruitment/dashboard"><PlayCircle className="mr-1.5 h-4 w-4" />Watch 2-min demo</Link>
              </Button>
            </div>
            <div className="flex items-center justify-center gap-5 mt-7 text-xs opacity-80">
              <span className="flex items-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5" />SOC 2 · ISO 27001</span>
              <span className="flex items-center gap-1.5"><Users className="h-3.5 w-3.5" />12K+ teams</span>
              <span className="hidden sm:flex items-center gap-1.5"><Star className="h-3.5 w-3.5 fill-current" />4.9/5</span>
            </div>
          </div>
        </Card>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t bg-card">
        <div className="max-w-6xl mx-auto px-6 py-12 grid grid-cols-2 sm:grid-cols-5 gap-8 text-xs">
          <div className="col-span-2">
            <div className="flex items-center gap-2 mb-3">
              <img src="/tracket-icon.svg" alt="Tracket" className="h-7 w-7" />
              <span style={{ fontFamily: 'Righteous, sans-serif' }} className="text-base">tracket</span>
            </div>
            <p className="text-muted-foreground text-[11px] max-w-xs">The complete career ecosystem — connecting talent, tutors, and teams.</p>
            <div className="flex gap-2 mt-4">
              {[Twitter, Linkedin, Youtube, Facebook].map((Icon, i) => (
                <a key={i} href="#" className="h-7 w-7 rounded-md border flex items-center justify-center text-muted-foreground hover:text-foreground hover:border-primary/40">
                  <Icon className="h-3.5 w-3.5" />
                </a>
              ))}
            </div>
          </div>
          <div>
            <p className="font-semibold mb-3">Product</p>
            <ul className="space-y-1.5 text-muted-foreground">
              <li><a href="#why" className="hover:text-foreground">Why Tracket</a></li>
              <li><a href="#product" className="hover:text-foreground">Product tour</a></li>
              <li><Link to="/pricing" className="hover:text-foreground">Pricing</Link></li>
              <li><a href="#faq" className="hover:text-foreground">FAQs</a></li>
            </ul>
          </div>
          <div>
            <p className="font-semibold mb-3">Company</p>
            <ul className="space-y-1.5 text-muted-foreground">
              <li><Link to="/home" className="hover:text-foreground">About</Link></li>
              <li><Link to="/careers" className="hover:text-foreground">Careers</Link></li>
              <li><a href="#" className="hover:text-foreground">Press</a></li>
              <li><a href="#" className="hover:text-foreground">Contact</a></li>
            </ul>
          </div>
          <div>
            <p className="font-semibold mb-3">Get in touch</p>
            <ul className="space-y-1.5 text-muted-foreground">
              <li className="flex items-center gap-1.5"><Mail className="h-3 w-3" />sales@tracket.com</li>
              <li className="flex items-center gap-1.5"><Phone className="h-3 w-3" />+91 80 4567 8900</li>
            </ul>
          </div>
        </div>
        <div className="border-t px-6 py-4 text-[10px] text-muted-foreground flex items-center justify-between max-w-6xl mx-auto">
          <span>© 2026 Tracket. All rights reserved.</span>
          <div className="flex gap-4">
            <a href="#" className="hover:text-foreground">Privacy</a>
            <a href="#" className="hover:text-foreground">Terms</a>
            <a href="#" className="hover:text-foreground">Security</a>
          </div>
        </div>
      </footer>
    </div>
  )
}
