import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight, Check, X, Sparkles, Building2, GraduationCap, User,
  Star, Zap,
} from 'lucide-react'
import { SiteLayout } from '@/pages/site/_shared/site-layout'
import { Reveal, SectionLabel } from '@/pages/site/_shared/interactive'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Switch } from '@/components/ui/switch'
import { cn } from '@/lib/utils'

const RECRUITER = [
  {
    name: 'Free', price: 0, blurb: 'For solo recruiters and tiny teams getting started.',
    features: ['1 active job', 'Basic ATS', 'Career site builder', 'Email support'],
    cta: 'Start free', highlight: false,
  },
  {
    name: 'Growth', price: 4999, yearly: 49990, blurb: 'Most teams hiring 5+ people per quarter.',
    features: ['Up to 25 active jobs', 'AI candidate matching', 'Skill-score filters', 'Branded career site', 'Email + LinkedIn outreach', 'Team seats: 5'],
    cta: 'Start trial', highlight: true,
  },
  {
    name: 'Enterprise', price: 'Custom', blurb: 'For organizations hiring at scale.',
    features: ['Unlimited jobs & seats', 'SSO + audit logs', 'Custom workflows', 'Dedicated CSM', 'API + integrations', 'SLA support'],
    cta: 'Talk to sales', highlight: false,
  },
]

const TUTOR = [
  {
    name: 'Starter', price: 0, blurb: 'Test the waters. Up to 3 courses.',
    features: ['Up to 3 courses', '70/30 revenue share', 'Basic analytics', 'Standard support'],
    cta: 'Apply to teach', highlight: false,
  },
  {
    name: 'Pro', price: 1499, yearly: 14990, blurb: 'For tutors building serious income.',
    features: ['Unlimited courses', '85/15 revenue share', 'Advanced analytics', 'Custom landing page', '1:1 mentoring fees: 100% yours', 'Priority support'],
    cta: 'Upgrade', highlight: true,
  },
  {
    name: 'Studio', price: 'Custom', blurb: 'For tutor brands and academies.',
    features: ['White-label option', '90/10 revenue share', 'Dedicated CSM', 'Co-marketing campaigns', 'API access', 'SLA support'],
    cta: 'Contact sales', highlight: false,
  },
]

const CANDIDATE = [
  {
    name: 'Free', price: 0, blurb: 'Always free. Forever. No catch.',
    features: ['Profile & resume builder', '5 mock tests / month', 'Browse all courses', 'Apply to unlimited jobs', 'Basic certificates'],
    cta: 'Sign up free', highlight: false,
  },
  {
    name: 'Pro', price: 299, yearly: 2990, blurb: 'For serious career builders.',
    features: ['Everything in Free', 'Unlimited mock tests', 'AI resume review', 'Priority recruiter visibility', '1 career counselling/mo', '20% off all paid courses'],
    cta: 'Start trial', highlight: true,
  },
  {
    name: 'Pro Plus', price: 999, yearly: 9990, blurb: 'White-glove career acceleration.',
    features: ['Everything in Pro', '2 mentor sessions/mo', 'Mock interviews with experts', 'Exclusive premium courses', 'Background-verified badge', 'Salary negotiation toolkit'],
    cta: 'Upgrade', highlight: false,
  },
]

const COMPARISON_RECRUITER = [
  { feat: 'Active jobs', free: '1', growth: '25', ent: 'Unlimited' },
  { feat: 'Team seats', free: '1', growth: '5', ent: 'Unlimited' },
  { feat: 'AI candidate matching', free: false, growth: true, ent: true },
  { feat: 'Branded career site', free: true, growth: true, ent: true },
  { feat: 'Skill-score filters', free: false, growth: true, ent: true },
  { feat: 'LinkedIn outreach', free: false, growth: true, ent: true },
  { feat: 'SSO + audit logs', free: false, growth: false, ent: true },
  { feat: 'Custom workflows', free: false, growth: false, ent: true },
  { feat: 'Dedicated CSM', free: false, growth: false, ent: true },
  { feat: 'API access', free: false, growth: 'limited', ent: true },
  { feat: 'Support', free: 'Email', growth: 'Email + chat', ent: '24/7 + SLA' },
]

const FAQ = [
  { q: 'Can I switch plans anytime?', a: 'Yes, upgrades take effect immediately. Downgrades apply at the end of your current billing cycle.' },
  { q: 'Is there a setup fee?', a: 'No setup fees on any plan. Enterprise customers get a dedicated 30-min onboarding session at no cost.' },
  { q: 'Do candidates pay anything?', a: 'Never. Candidates always apply, browse, and use core features for free. They only pay for premium courses or mentoring if they choose.' },
  { q: 'What payment methods do you accept?', a: 'Cards, UPI, net banking, and bank transfers (annual plans). We use Razorpay for India and Stripe globally.' },
  { q: 'Can I get a refund?', a: '14-day money-back guarantee on all paid plans, no questions asked.' },
]

export default function PricingPage() {
  const [yearly, setYearly] = useState(true)
  const [audience, setAudience] = useState<'recruiter' | 'tutor' | 'candidate'>('recruiter')

  const plans = audience === 'recruiter' ? RECRUITER : audience === 'tutor' ? TUTOR : CANDIDATE

  return (
    <SiteLayout>
      {/* HERO */}
      <section className="border-b">
        <div className="max-w-7xl mx-auto px-6 pt-16 pb-12 text-center">
          <SectionLabel n="pricing">Simple, transparent</SectionLabel>
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-[-0.03em] leading-[0.95] max-w-4xl mx-auto">
            One plan per <em className="italic font-light text-muted-foreground">role</em>.<br />
            <span className="text-primary">No surprise</span> overages.
          </h1>
          <p className="text-base text-muted-foreground mt-6 max-w-xl mx-auto">
            Free forever for getting started. Pay only when the value clicks. 14-day money-back on every paid plan.
          </p>

          {/* Billing toggle */}
          <div className="mt-10 inline-flex items-center gap-4">
            <span className={cn('text-sm', !yearly && 'font-semibold')}>Monthly</span>
            <Switch checked={yearly} onCheckedChange={setYearly} />
            <span className={cn('text-sm', yearly && 'font-semibold')}>Yearly</span>
            <Badge variant="outline" className="text-[10px] bg-green-500/15 text-green-700 dark:text-green-400 border-green-500/30">
              Save 17%
            </Badge>
          </div>
        </div>
      </section>

      {/* AUDIENCE TABS */}
      <section className="max-w-7xl mx-auto px-6 py-12">
        <Tabs value={audience} onValueChange={(v) => setAudience(v as any)}>
          <TabsList className="grid grid-cols-3 max-w-xl mx-auto">
            <TabsTrigger value="recruiter" className="text-xs"><Building2 className="h-3.5 w-3.5 mr-1.5" />Recruiters</TabsTrigger>
            <TabsTrigger value="tutor" className="text-xs"><GraduationCap className="h-3.5 w-3.5 mr-1.5" />Tutors</TabsTrigger>
            <TabsTrigger value="candidate" className="text-xs"><User className="h-3.5 w-3.5 mr-1.5" />Candidates</TabsTrigger>
          </TabsList>
        </Tabs>

        {/* PLAN CARDS */}
        <div className="grid md:grid-cols-3 gap-5 mt-10">
          {plans.map((p, i) => (
            <Reveal key={p.name} delay={i * 100}>
              <Card className={cn(
                'h-full relative overflow-hidden transition-all',
                p.highlight ? 'border-primary border-2 shadow-2xl ring-1 ring-primary/20 scale-[1.02]' : 'hover:border-primary/40',
              )}>
                {p.highlight && (
                  <div className="absolute top-0 inset-x-0 bg-primary text-primary-foreground text-[10px] uppercase tracking-[0.3em] font-bold py-1.5 text-center">
                    Most popular
                  </div>
                )}
                <CardContent className={cn('p-7 flex flex-col h-full', p.highlight && 'pt-12')}>
                  <p className="text-base font-bold">{p.name}</p>
                  <p className="text-xs text-muted-foreground mt-2 min-h-[36px]">{p.blurb}</p>

                  <div className="mt-7 flex items-baseline gap-1">
                    <span className="text-5xl font-bold tracking-tight">
                      {typeof p.price === 'number' ? `₹${yearly && p.yearly ? Math.round(p.yearly / 12).toLocaleString() : p.price.toLocaleString()}` : p.price}
                    </span>
                    {typeof p.price === 'number' && p.price > 0 && (
                      <span className="text-xs text-muted-foreground">/mo</span>
                    )}
                  </div>
                  {typeof p.price === 'number' && p.price > 0 && yearly && p.yearly && (
                    <p className="text-[10px] text-muted-foreground mt-1">
                      ₹{p.yearly.toLocaleString()} billed annually
                    </p>
                  )}

                  <Button asChild className="mt-6 w-full" variant={p.highlight ? 'default' : 'outline'}>
                    <Link to={audience === 'tutor' ? '/tutor/onboarding' : '/auth/portal'}>{p.cta}<ArrowRight className="ml-1.5 h-3.5 w-3.5" /></Link>
                  </Button>

                  <div className="mt-7 pt-6 border-t space-y-2.5">
                    {p.features.map((f) => (
                      <div key={f} className="flex items-start gap-2 text-xs">
                        <Check className="h-3.5 w-3.5 text-green-500 mt-0.5 shrink-0" />
                        <span>{f}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </Reveal>
          ))}
        </div>
      </section>

      {/* COMPARISON TABLE — only for recruiters since it's the most complex */}
      {audience === 'recruiter' && (
        <section className="bg-muted/30 border-y py-24">
          <div className="max-w-5xl mx-auto px-6">
            <SectionLabel n="01">Side by side</SectionLabel>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
              Every feature, <em className="italic font-light">compared</em>.
            </h2>

            <Card className="mt-12 overflow-hidden border-2">
              <div className="grid grid-cols-[1.5fr_1fr_1fr_1fr] border-b bg-muted/40">
                <div className="px-5 py-4 text-xs uppercase tracking-wider font-semibold">Feature</div>
                <div className="px-5 py-4 text-xs uppercase tracking-wider font-semibold text-center">Free</div>
                <div className="px-5 py-4 text-xs uppercase tracking-wider font-semibold text-center text-primary">Growth</div>
                <div className="px-5 py-4 text-xs uppercase tracking-wider font-semibold text-center">Enterprise</div>
              </div>
              {COMPARISON_RECRUITER.map((row, i) => (
                <div key={i} className={cn('grid grid-cols-[1.5fr_1fr_1fr_1fr] border-b last:border-0', i % 2 ? 'bg-muted/10' : '')}>
                  <div className="px-5 py-3.5 text-sm">{row.feat}</div>
                  {[row.free, row.growth, row.ent].map((v, j) => (
                    <div key={j} className="px-5 py-3.5 flex justify-center text-xs">
                      {v === true && <Check className="h-4 w-4 text-green-500" />}
                      {v === false && <X className="h-4 w-4 text-red-500/50" />}
                      {typeof v === 'string' && (
                        <span className={cn('text-center', j === 1 && 'font-medium text-foreground')}>{v}</span>
                      )}
                    </div>
                  ))}
                </div>
              ))}
            </Card>
          </div>
        </section>
      )}

      {/* FAQ */}
      <section className="max-w-3xl mx-auto px-6 py-24">
        <SectionLabel n={audience === 'recruiter' ? '02' : '01'}>FAQs</SectionLabel>
        <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
          Pricing questions, <em className="italic font-light">answered</em>.
        </h2>
        <div className="mt-10 space-y-3">
          {FAQ.map((f, i) => (
            <details key={i} className="group rounded-lg border px-5 py-4 [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex items-center justify-between gap-3 cursor-pointer list-none">
                <span className="text-sm font-semibold">{f.q}</span>
                <span className="h-6 w-6 rounded-full border flex items-center justify-center text-muted-foreground group-open:rotate-45 transition-transform text-base leading-none">+</span>
              </summary>
              <p className="text-sm text-muted-foreground mt-3 leading-relaxed">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="border-t bg-muted/30">
        <div className="max-w-7xl mx-auto px-6 py-24 text-center">
          <Sparkles className="h-7 w-7 mx-auto text-primary mb-4" />
          <h2 className="text-3xl sm:text-5xl font-bold tracking-tight">
            Still have questions?
          </h2>
          <p className="text-sm text-muted-foreground mt-4 max-w-xl mx-auto">
            Talk to a real human about your specific needs.
          </p>
          <Button asChild size="lg" className="mt-7"><Link to="/site/contact">Talk to sales<ArrowRight className="ml-1.5 h-4 w-4" /></Link></Button>
        </div>
      </section>
    </SiteLayout>
  )
}

