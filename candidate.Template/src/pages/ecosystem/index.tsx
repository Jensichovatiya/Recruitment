import { Link } from 'react-router-dom'
import {
  Briefcase, GraduationCap, User, Building2, ArrowRight, CheckCircle2,
  Star, TrendingUp, Award, Users, Globe, Sparkles, Zap, Shield,
  PlayCircle,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

const STATS = [
  { value: '2.4M+', label: 'Candidates' },
  { value: '12K+', label: 'Tutors' },
  { value: '38K+', label: 'Companies' },
  { value: '180+', label: 'Countries' },
]

const PILLARS = [
  {
    icon: User, title: 'For candidates', accent: '#3b82f6',
    desc: 'Build a profile, learn from world-class tutors, get certified, and land your dream job — all in one place.',
    bullets: ['Free resume builder', 'Mock tests & courses', 'Verified certificates', 'Smart job matching'],
    cta: { label: 'Find your next job', to: '/candidate/dashboard' },
  },
  {
    icon: GraduationCap, title: 'For tutors', accent: '#8b5cf6',
    desc: 'Turn your expertise into income. Reach millions of motivated learners and earn 70% revenue share.',
    bullets: ['Course builder & analytics', 'Automated certificates', 'Live & 1:1 mentoring', 'Monthly payouts'],
    cta: { label: 'Become a tutor', to: '/tutor/onboarding' },
  },
  {
    icon: Building2, title: 'For recruiters', accent: '#10b981',
    desc: 'Hire from a pre-trained, pre-tested talent pool. Skip the noise, ship hires faster.',
    bullets: ['Career site builder', 'AI candidate matching', 'Verified skill scores', 'ATS pipeline'],
    cta: { label: 'Start hiring', to: '/recruitment/dashboard' },
  },
]

const TESTIMONIALS = [
  { name: 'Aman Sharma', role: 'Tutor · 48K students', text: 'Tracket changed my life. ₹14L last year teaching what I love.', rating: 5 },
  { name: 'Jane Doe', role: 'Frontend Engineer', text: 'Got hired within 30 days of finishing my React certificate.', rating: 5 },
  { name: 'Priya at Netflora', role: 'Head of Talent', text: 'We cut time-to-hire by 60% — candidates already come trained.', rating: 5 },
]

export default function EcosystemLandingPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-20 backdrop-blur bg-background/80 border-b">
        <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-md bg-primary text-primary-foreground flex items-center justify-center">
              <Briefcase className="h-4 w-4" />
            </div>
            <span className="text-base font-bold">Tracket</span>
          </Link>
          <nav className="hidden md:flex items-center gap-6 text-xs">
            <a href="#candidates" className="text-muted-foreground hover:text-foreground">For Candidates</a>
            <a href="#tutors" className="text-muted-foreground hover:text-foreground">For Tutors</a>
            <a href="#recruiters" className="text-muted-foreground hover:text-foreground">For Recruiters</a>
            <Link to="/pricing" className="text-muted-foreground hover:text-foreground">Pricing</Link>
            <Link to="/candidate/courses" className="text-muted-foreground hover:text-foreground">Courses</Link>
            <Link to="/careers" className="text-muted-foreground hover:text-foreground">Jobs</Link>
          </nav>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" asChild className="text-xs"><Link to="/auth/portal">Sign in</Link></Button>
            <Button size="sm" asChild className="text-xs"><Link to="/auth/sign-up">Get started</Link></Button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-background" />
        <div className="relative max-w-5xl mx-auto px-6 py-20 text-center">
          <Badge variant="outline" className="text-[10px] mb-5"><Sparkles className="h-3 w-3 mr-1 text-amber-500" />The complete career ecosystem</Badge>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight">
            Hire. Learn. Get hired.<br />
            <span className="text-primary">All in one place.</span>
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground mt-5 max-w-2xl mx-auto">
            Tracket connects companies hiring talent, tutors selling courses, and candidates building careers — into one seamless ecosystem powering millions of jobs and certifications.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-7">
            <Button size="lg" asChild><Link to="/auth/portal">Get started free<ArrowRight className="ml-1.5 h-4 w-4" /></Link></Button>
            <Button size="lg" variant="outline"><PlayCircle className="mr-1.5 h-4 w-4" />Watch demo</Button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 mt-12 max-w-2xl mx-auto">
            {STATS.map((s) => (
              <div key={s.label}>
                <p className="text-2xl font-bold text-primary">{s.value}</p>
                <p className="text-xs text-muted-foreground">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3 Pillars */}
      <section className="max-w-6xl mx-auto px-6 py-16">
        <div className="text-center mb-10">
          <Badge variant="outline" className="text-[10px] mb-3">One platform · three roles</Badge>
          <h2 className="text-2xl sm:text-3xl font-bold">Built for everyone in the career journey</h2>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {PILLARS.map((p) => {
            const Icon = p.icon
            return (
              <Card key={p.title} className="overflow-hidden border-2 hover:border-primary/40 transition-colors">
                <div className="h-1.5" style={{ backgroundColor: p.accent }} />
                <CardContent className="p-6">
                  <div className="h-10 w-10 rounded-md flex items-center justify-center mb-4" style={{ backgroundColor: `${p.accent}15`, color: p.accent }}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <p className="text-base font-bold">{p.title}</p>
                  <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">{p.desc}</p>
                  <ul className="space-y-1.5 mt-4">
                    {p.bullets.map((b) => (
                      <li key={b} className="flex items-center gap-1.5 text-xs"><CheckCircle2 className="h-3.5 w-3.5 text-green-500" />{b}</li>
                    ))}
                  </ul>
                  <Button asChild size="sm" className="w-full mt-5" style={{ backgroundColor: p.accent }}>
                    <Link to={p.cta.to}>{p.cta.label}<ArrowRight className="ml-1 h-3.5 w-3.5" /></Link>
                  </Button>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </section>

      {/* The flywheel */}
      <section className="bg-muted/30 border-y py-16">
        <div className="max-w-5xl mx-auto px-6">
          <div className="text-center mb-10">
            <Badge variant="outline" className="text-[10px] mb-3"><Zap className="h-3 w-3 mr-1" />The Tracket flywheel</Badge>
            <h2 className="text-2xl sm:text-3xl font-bold">A self-reinforcing ecosystem</h2>
            <p className="text-sm text-muted-foreground mt-2">Every side of the platform makes the others stronger.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6 text-center">
            {[
              { n: '1', title: 'Tutors create courses', desc: 'World-class instructors publish skill-building paths' },
              { n: '2', title: 'Candidates train & certify', desc: 'Learners earn verifiable credentials' },
              { n: '3', title: 'Recruiters hire trained talent', desc: 'Companies hire faster from pre-tested pool' },
            ].map((s) => (
              <div key={s.n}>
                <div className="h-12 w-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center mx-auto mb-3 text-lg font-bold">{s.n}</div>
                <p className="text-base font-semibold">{s.title}</p>
                <p className="text-xs text-muted-foreground mt-1">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="max-w-5xl mx-auto px-6 py-16">
        <div className="text-center mb-10">
          <h2 className="text-2xl sm:text-3xl font-bold">Loved by everyone in the loop</h2>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {TESTIMONIALS.map((t) => (
            <Card key={t.name}>
              <CardContent className="p-5">
                <div className="flex">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-sm mt-3">"{t.text}"</p>
                <p className="text-xs font-semibold mt-3">{t.name}</p>
                <p className="text-[10px] text-muted-foreground">{t.role}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-4xl mx-auto px-6 py-16">
        <Card className="overflow-hidden border-primary/40">
          <div className="bg-gradient-to-br from-primary to-primary/70 text-primary-foreground p-10 text-center">
            <h2 className="text-2xl font-bold">Ready to transform your career?</h2>
            <p className="text-sm opacity-90 mt-2">Join 2.4M+ people building their future with Tracket.</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center mt-6">
              <Button size="lg" variant="secondary" asChild><Link to="/auth/portal">Sign in</Link></Button>
              <Button size="lg" className="bg-white text-primary hover:bg-white/90" asChild><Link to="/auth/sign-up">Create account</Link></Button>
            </div>
          </div>
        </Card>
      </section>

      {/* Footer */}
      <footer className="border-t bg-card">
        <div className="max-w-6xl mx-auto px-6 py-10 grid sm:grid-cols-4 gap-6 text-xs">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="h-7 w-7 rounded bg-primary text-primary-foreground flex items-center justify-center"><Briefcase className="h-3.5 w-3.5" /></div>
              <span className="text-sm font-bold">Tracket</span>
            </div>
            <p className="text-muted-foreground text-[11px]">The complete career ecosystem.</p>
          </div>
          <div>
            <p className="font-semibold mb-2">Product</p>
            <ul className="space-y-1 text-muted-foreground">
              <li><Link to="/careers">Find Jobs</Link></li>
              <li><Link to="/candidate/courses">Courses</Link></li>
              <li><Link to="/pricing">Pricing</Link></li>
            </ul>
          </div>
          <div>
            <p className="font-semibold mb-2">Roles</p>
            <ul className="space-y-1 text-muted-foreground">
              <li><Link to="/candidate/dashboard">Candidates</Link></li>
              <li><Link to="/tutor/dashboard">Tutors</Link></li>
              <li><Link to="/recruitment/dashboard">Recruiters</Link></li>
            </ul>
          </div>
          <div>
            <p className="font-semibold mb-2">Company</p>
            <ul className="space-y-1 text-muted-foreground">
              <li>About</li>
              <li>Careers @ Tracket</li>
              <li>Press</li>
            </ul>
          </div>
        </div>
        <div className="border-t px-6 py-4 text-[10px] text-muted-foreground text-center">
          © 2026 Tracket. All rights reserved.
        </div>
      </footer>
    </div>
  )
}

