import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight, MapPin, Mail, Phone, MessageSquare, Sparkles,
  CheckCircle2, Clock, Building2, Users, GraduationCap, User,
  Send,
} from 'lucide-react'
import { SiteLayout } from '@/pages/site/_shared/site-layout'
import { Reveal, SectionLabel } from '@/pages/site/_shared/interactive'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

const REASONS = [
  { value: 'demo', icon: Building2, label: 'Book a demo', desc: "I'd like a walk-through" },
  { value: 'sales', icon: Users, label: 'Talk to sales', desc: 'Custom pricing or enterprise' },
  { value: 'tutor', icon: GraduationCap, label: 'Become a tutor', desc: 'Apply to teach on Tracket' },
  { value: 'support', icon: MessageSquare, label: 'Support', desc: "I'm an existing customer" },
  { value: 'press', icon: Sparkles, label: 'Press / partnerships', desc: 'Media or partner inquiries' },
  { value: 'other', icon: User, label: 'Something else', desc: 'Tell us in the message' },
]

const OFFICES = [
  { city: 'Bengaluru', country: 'India', addr: 'WeWork, Galaxy Tower, MG Road · 560001', tz: 'GMT+5:30 · HQ', team: 'Engineering, Product, Sales, People' },
  { city: 'Mumbai', country: 'India', addr: 'BKC, Bandra · 400051', tz: 'GMT+5:30', team: 'Sales, Customer Success' },
  { city: 'San Francisco', country: 'USA', addr: '550 Howard St · CA 94105', tz: 'GMT-8', team: 'Sales, Partnerships' },
  { city: 'Singapore', country: 'SG', addr: 'Raffles Place · 048616', tz: 'GMT+8', team: 'APAC Sales' },
]

export default function ContactPage() {
  const [reason, setReason] = useState('demo')
  const [submitted, setSubmitted] = useState(false)
  const [form, setForm] = useState({
    name: '', email: '', company: '', size: '', role: '', message: '',
  })

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.email || !form.email.includes('@')) { toast.error('Enter a valid work email'); return }
    if (!form.name) { toast.error('Tell us your name'); return }
    setSubmitted(true)
    toast.success("We'll be in touch within 1 business day")
  }

  return (
    <SiteLayout>
      {/* HERO + FORM */}
      <section className="border-b">
        <div className="max-w-7xl mx-auto px-6 pt-16 pb-20 grid lg:grid-cols-[1fr_1.1fr] gap-16">
          {/* Left — content */}
          <div>
            <SectionLabel n="contact">Talk to us</SectionLabel>
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-[-0.03em] leading-[0.95]">
              Let's<br />
              <span className="italic font-light text-muted-foreground">talk</span>.
            </h1>
            <p className="text-base text-muted-foreground mt-7 max-w-md leading-relaxed">
              Real humans on the other end. We respond to every message within 1 business day — usually much faster.
            </p>

            {/* Reason picker */}
            <div className="mt-10">
              <p className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground mb-3">What's this about?</p>
              <div className="grid grid-cols-2 gap-2">
                {REASONS.map((r) => {
                  const Icon = r.icon
                  return (
                    <button
                      key={r.value}
                      onClick={() => setReason(r.value)}
                      className={cn(
                        'rounded-lg p-3 text-left border-2 transition-all',
                        reason === r.value
                          ? 'border-primary bg-primary/5'
                          : 'border-border hover:border-primary/30 hover:bg-accent/30',
                      )}
                    >
                      <Icon className={cn('h-4 w-4 mb-2', reason === r.value ? 'text-primary' : 'text-muted-foreground')} />
                      <p className="text-xs font-semibold">{r.label}</p>
                      <p className="text-[10px] text-muted-foreground mt-0.5">{r.desc}</p>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Direct contact */}
            <div className="mt-10 pt-8 border-t space-y-3 text-sm">
              <p className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">Or reach us directly</p>
              <a href="mailto:hello@tracket.com" className="flex items-center gap-3 text-foreground hover:text-primary group">
                <Mail className="h-4 w-4" />
                hello@tracket.com
                <ArrowRight className="h-3.5 w-3.5 ml-auto opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
              </a>
              <a href="tel:+918045678900" className="flex items-center gap-3 text-foreground hover:text-primary group">
                <Phone className="h-4 w-4" />
                +91 80 4567 8900
              </a>
              <p className="flex items-center gap-3 text-muted-foreground">
                <Clock className="h-4 w-4" />
                Mon–Fri · 9 AM – 7 PM IST
              </p>
            </div>
          </div>

          {/* Right — form */}
          <div className="lg:sticky lg:top-24 h-fit">
            {!submitted ? (
              <Card className="border-2 shadow-2xl">
                <CardContent className="p-7 sm:p-9">
                  <p className="text-base font-bold">Tell us about you</p>
                  <p className="text-xs text-muted-foreground mt-1">We'll route to the right person.</p>

                  <form onSubmit={submit} className="mt-6 space-y-4">
                    <div className="grid sm:grid-cols-2 gap-3">
                      <div>
                        <Label className="text-xs">Full name</Label>
                        <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Jane Doe" className="mt-1.5 h-10" />
                      </div>
                      <div>
                        <Label className="text-xs">Work email</Label>
                        <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="jane@company.com" className="mt-1.5 h-10" />
                      </div>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-3">
                      <div>
                        <Label className="text-xs">Company</Label>
                        <Input value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} placeholder="Netflora Inc." className="mt-1.5 h-10" />
                      </div>
                      <div>
                        <Label className="text-xs">Role</Label>
                        <Input value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} placeholder="Head of Talent" className="mt-1.5 h-10" />
                      </div>
                    </div>
                    <div>
                      <Label className="text-xs">Team size</Label>
                      <Select value={form.size} onValueChange={(v) => setForm({ ...form, size: v })}>
                        <SelectTrigger className="mt-1.5 h-10"><SelectValue placeholder="Pick one" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="1-10">1 – 10</SelectItem>
                          <SelectItem value="11-50">11 – 50</SelectItem>
                          <SelectItem value="51-200">51 – 200</SelectItem>
                          <SelectItem value="201-1000">201 – 1,000</SelectItem>
                          <SelectItem value="1000+">1,000+</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-xs">Message</Label>
                      <Textarea
                        rows={5}
                        value={form.message}
                        onChange={(e) => setForm({ ...form, message: e.target.value })}
                        placeholder="Tell us a little about your hiring or learning needs..."
                        className="mt-1.5 resize-none"
                      />
                    </div>
                    <Button type="submit" size="lg" className="w-full">
                      <Send className="mr-1.5 h-4 w-4" />
                      Send message
                    </Button>
                    <p className="text-[10px] text-muted-foreground text-center">
                      By submitting, you agree to our <Link to="#" className="underline">Terms</Link> and <Link to="#" className="underline">Privacy Policy</Link>.
                    </p>
                  </form>
                </CardContent>
              </Card>
            ) : (
              <Card className="border-2 border-green-500/30 bg-green-500/5">
                <CardContent className="p-10 text-center">
                  <div className="h-16 w-16 rounded-full bg-green-500/15 text-green-500 flex items-center justify-center mx-auto mb-5">
                    <CheckCircle2 className="h-8 w-8" />
                  </div>
                  <h2 className="text-2xl font-bold">Thanks, {form.name.split(' ')[0]}!</h2>
                  <p className="text-sm text-muted-foreground mt-3 max-w-sm mx-auto">
                    We've routed your message to the right team. Expect a reply at <span className="font-semibold text-foreground">{form.email}</span> within 1 business day — usually faster.
                  </p>
                  <div className="mt-7 flex gap-2 justify-center">
                    <Button asChild variant="outline"><Link to="/site">Back to home</Link></Button>
                    <Button asChild><Link to="/site/customers">Read customer stories</Link></Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </section>

      {/* OFFICES */}
      <section className="max-w-7xl mx-auto px-6 py-24">
        <div className="grid lg:grid-cols-[auto_1fr] gap-12 items-end mb-12">
          <div>
            <SectionLabel n="01">Offices</SectionLabel>
            <h2 className="text-4xl sm:text-5xl font-bold tracking-tight max-w-xl">
              Wherever you<br />
              <span className="italic font-light">happen to be</span>.
            </h2>
          </div>
          <p className="text-sm text-muted-foreground max-w-md lg:justify-self-end">
            HQ in Bengaluru. Sales pods in four cities. Half the team is remote across 12 countries.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {OFFICES.map((o, i) => (
            <Reveal key={o.city} delay={i * 80}>
              <Card className="h-full hover:border-primary/40 transition-colors group">
                <CardContent className="p-6">
                  <div className="flex items-baseline justify-between mb-1">
                    <p className="text-xl font-bold">{o.city}</p>
                    <span className="text-[10px] font-mono text-muted-foreground">{o.country}</span>
                  </div>
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{o.tz}</p>
                  <p className="text-xs text-muted-foreground mt-4 leading-relaxed">{o.addr}</p>
                  <div className="mt-4 pt-4 border-t">
                    <p className="text-[9px] uppercase tracking-wider text-muted-foreground">Team</p>
                    <p className="text-xs mt-1">{o.team}</p>
                  </div>
                </CardContent>
              </Card>
            </Reveal>
          ))}
        </div>
      </section>

      {/* TRUST STRIP */}
      <section className="border-t bg-muted/30">
        <div className="max-w-5xl mx-auto px-6 py-16 text-center">
          <p className="text-sm text-muted-foreground max-w-xl mx-auto">
            Trusted by 12,000+ companies and 2.4M+ candidates worldwide. SOC 2 Type II · ISO 27001 · GDPR · DPDP compliant.
          </p>
        </div>
      </section>
    </SiteLayout>
  )
}

