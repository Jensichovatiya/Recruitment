import * as React from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import {
  Menu, X, ArrowRight, ChevronDown, Briefcase, GraduationCap, User,
  Building2, Globe, Sparkles, BookOpen, Users, MessageSquare, Award,
  BarChart3, Compass, Heart, FileText, Star, Building, Mail,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useTheme } from '@/providers/theme-provider'
import { cn } from '@/lib/utils'

const SOLUTIONS = [
  { to: '/site/employers', icon: Building2, label: 'For Employers', desc: 'Hire pre-trained talent in 9 days' },
  { to: '/site/candidates', icon: User, label: 'For Candidates', desc: 'Build skills, get certified, land jobs' },
  { to: '/site/tutors', icon: GraduationCap, label: 'For Tutors', desc: 'Turn expertise into income' },
]

const PRODUCT = [
  { to: '/site/product#hiring', icon: Briefcase, label: 'Hiring', desc: 'Post jobs, search talent, manage pipeline' },
  { to: '/site/product#learning', icon: BookOpen, label: 'Learning', desc: 'Courses, exams, verified certificates' },
  { to: '/site/product#mentoring', icon: MessageSquare, label: 'Mentoring', desc: '1:1 sessions and live workshops' },
  { to: '/site/product#analytics', icon: BarChart3, label: 'Analytics', desc: 'Live dashboards across hiring funnel' },
]

const COMPANY = [
  { to: '/site/about', label: 'About' },
  { to: '/site/customers', label: 'Customers' },
  { to: '/site/contact', label: 'Contact' },
]

interface MenuKey { key: 'solutions' | 'product' | 'company' | null }

export function SiteHeader() {
  const location = useLocation()
  const [open, setOpen] = React.useState<MenuKey['key']>(null)
  const [mobileOpen, setMobileOpen] = React.useState(false)
  const [scrolled, setScrolled] = React.useState(false)
  const navRef = React.useRef<HTMLDivElement>(null)
  const closeTimer = React.useRef<number | null>(null)

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  React.useEffect(() => { setOpen(null); setMobileOpen(false) }, [location.pathname])

  const enter = (k: MenuKey['key']) => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current)
    setOpen(k)
  }
  const leave = () => {
    closeTimer.current = window.setTimeout(() => setOpen(null), 150)
  }

  return (
    <header
      className={cn(
        'sticky top-0 z-50 transition-all duration-300',
        scrolled ? 'border-b backdrop-blur-xl bg-background/80' : 'bg-background',
      )}
    >
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center gap-8">
        {/* Brand */}
        <Link to="/site" className="flex items-center gap-2.5 shrink-0">
          <img src="/tracket-icon.svg" alt="Tracket" className="h-7 w-7" />
          <span style={{ fontFamily: 'Righteous, sans-serif' }} className="text-lg tracking-wide">tracket</span>
        </Link>

        {/* Desktop nav */}
        <nav ref={navRef} className="hidden lg:flex items-center gap-1 text-sm" onMouseLeave={leave}>
          <MenuTrigger label="Solutions" active={open === 'solutions'} onEnter={() => enter('solutions')} />
          <MenuTrigger label="Product" active={open === 'product'} onEnter={() => enter('product')} />
          <NavLink to="/site/customers" className={navLinkClass} onMouseEnter={leave}>Customers</NavLink>
          <NavLink to="/site/pricing" className={navLinkClass} onMouseEnter={leave}>Pricing</NavLink>
          <MenuTrigger label="Company" active={open === 'company'} onEnter={() => enter('company')} />
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <Button asChild variant="ghost" size="sm" className="text-xs hidden sm:inline-flex"><Link to="/auth/portal">Sign in</Link></Button>
          <Button asChild size="sm" className="text-xs"><Link to="/site/contact">Book a demo<ArrowRight className="ml-1 h-3 w-3" /></Link></Button>
          <button className="lg:hidden ml-1" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mega panel */}
      <div
        className={cn(
          'absolute inset-x-0 top-16 hidden lg:block bg-background border-b shadow-lg transition-all duration-300 origin-top',
          open ? 'opacity-100 translate-y-0 pointer-events-auto' : 'opacity-0 -translate-y-2 pointer-events-none',
        )}
        onMouseEnter={() => closeTimer.current && window.clearTimeout(closeTimer.current)}
        onMouseLeave={leave}
      >
        <div className="max-w-7xl mx-auto px-6 py-8">
          {open === 'solutions' && (
            <div className="grid grid-cols-3 gap-4">
              {SOLUTIONS.map((s) => {
                const Icon = s.icon
                return (
                  <Link key={s.to} to={s.to} className="group flex items-start gap-4 p-4 rounded-lg border hover:border-primary/40 hover:bg-accent transition-colors">
                    <div className="h-10 w-10 rounded-md bg-primary/10 text-primary flex items-center justify-center group-hover:scale-110 transition-transform shrink-0">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold flex items-center gap-1">{s.label} <ArrowRight className="h-3 w-3 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" /></p>
                      <p className="text-xs text-muted-foreground mt-1">{s.desc}</p>
                    </div>
                  </Link>
                )
              })}
            </div>
          )}

          {open === 'product' && (
            <div className="grid grid-cols-4 gap-4">
              {PRODUCT.map((p) => {
                const Icon = p.icon
                return (
                  <Link key={p.to} to={p.to} className="group flex items-start gap-3 p-4 rounded-lg border hover:border-primary/40 hover:bg-accent transition-colors">
                    <div className="h-9 w-9 rounded-md bg-primary/10 text-primary flex items-center justify-center shrink-0"><Icon className="h-4 w-4" /></div>
                    <div>
                      <p className="text-sm font-semibold">{p.label}</p>
                      <p className="text-[11px] text-muted-foreground mt-0.5">{p.desc}</p>
                    </div>
                  </Link>
                )
              })}
            </div>
          )}

          {open === 'company' && (
            <div className="grid grid-cols-3 gap-4 max-w-2xl">
              {COMPANY.map((c) => (
                <Link key={c.to} to={c.to} className="text-sm font-medium p-3 rounded-md hover:bg-accent">{c.label}</Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t">
          <div className="px-6 py-4 space-y-1">
            <MobileSection label="Solutions" items={SOLUTIONS.map(s => ({ to: s.to, label: s.label }))} />
            <MobileSection label="Product" items={PRODUCT.map(p => ({ to: p.to, label: p.label }))} />
            <MobileLink to="/site/customers" label="Customers" />
            <MobileLink to="/site/pricing" label="Pricing" />
            <MobileSection label="Company" items={COMPANY} />
            <div className="pt-3 border-t mt-3 flex gap-2">
              <Button asChild variant="outline" className="flex-1"><Link to="/auth/portal">Sign in</Link></Button>
              <Button asChild className="flex-1"><Link to="/site/contact">Book a demo</Link></Button>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}

function MenuTrigger({ label, active, onEnter }: { label: string; active: boolean; onEnter: () => void }) {
  return (
    <button
      onMouseEnter={onEnter}
      className={cn(
        'flex items-center gap-1 px-3 py-1.5 rounded-md transition-colors',
        active ? 'text-foreground' : 'text-muted-foreground hover:text-foreground',
      )}
    >
      {label}<ChevronDown className={cn('h-3.5 w-3.5 transition-transform', active && 'rotate-180')} />
    </button>
  )
}

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  cn('px-3 py-1.5 rounded-md transition-colors',
    isActive ? 'text-foreground' : 'text-muted-foreground hover:text-foreground')

function MobileSection({ label, items }: { label: string; items: { to: string; label: string }[] }) {
  const [open, setOpen] = React.useState(false)
  return (
    <div>
      <button onClick={() => setOpen(!open)} className="w-full flex items-center justify-between py-2 text-sm font-medium">
        {label}<ChevronDown className={cn('h-4 w-4 transition-transform', open && 'rotate-180')} />
      </button>
      {open && (
        <div className="pl-4 space-y-1 pb-2">
          {items.map((it) => (
            <Link key={it.to} to={it.to} className="block py-1.5 text-sm text-muted-foreground hover:text-foreground">{it.label}</Link>
          ))}
        </div>
      )}
    </div>
  )
}

function MobileLink({ to, label }: { to: string; label: string }) {
  return <Link to={to} className="block py-2 text-sm font-medium">{label}</Link>
}

