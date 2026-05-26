import { Link } from 'react-router-dom'
import { Briefcase, Check, Sparkles, Building2, GraduationCap, User } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

const CANDIDATE_PLANS = [
  { name: 'Free', price: 0, badge: '', features: ['Profile & resume builder', '5 mock tests / month', 'Browse all courses', 'Apply to unlimited jobs', 'Basic certificates'], cta: 'Get started' },
  { name: 'Pro', price: 299, period: '/month', badge: 'Most popular', features: ['Everything in Free', 'Unlimited mock tests', 'AI resume review', 'Priority recruiter visibility', 'Career counselling (1/mo)', '20% off all paid courses'], cta: 'Start free trial', highlight: true },
  { name: 'Pro Plus', price: 999, period: '/month', features: ['Everything in Pro', '1:1 mentor session (2/mo)', 'Mock interviews with experts', 'Exclusive premium courses', 'Background-verified badge', 'Salary negotiation toolkit'], cta: 'Talk to sales' },
]

const TUTOR_PLANS = [
  { name: 'Starter', price: 0, features: ['Up to 3 courses', '70/30 revenue share', 'Basic analytics', 'Standard support'], cta: 'Apply to teach' },
  { name: 'Pro', price: 1499, period: '/month', badge: 'Most popular', features: ['Unlimited courses', '85/15 revenue share', 'Advanced analytics', 'Custom landing page', 'Priority support', '1:1 mentoring fees 100% yours'], cta: 'Upgrade', highlight: true },
  { name: 'Studio', price: 'Custom', features: ['White-label option', '90/10 revenue share', 'Dedicated CSM', 'Co-marketing campaigns', 'API access', 'SLA support'], cta: 'Contact sales' },
]

const RECRUITER_PLANS = [
  { name: 'Free', price: 0, features: ['1 active job', 'Basic ATS', 'Career site builder', 'Standard support'], cta: 'Try free' },
  { name: 'Growth', price: 4999, period: '/month', badge: 'Most popular', features: ['Up to 25 active jobs', 'AI candidate matching', 'Skill-score filters', 'Email + LinkedIn outreach', 'Branded career site', 'Team seats: 5'], cta: 'Start trial', highlight: true },
  { name: 'Enterprise', price: 'Custom', features: ['Unlimited jobs', 'SSO + audit logs', 'Custom workflows', 'Vendor + agency portals', 'Dedicated CSM', 'API + integrations'], cta: 'Talk to sales' },
]

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-20 backdrop-blur bg-background/80 border-b">
        <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-md bg-primary text-primary-foreground flex items-center justify-center"><Briefcase className="h-4 w-4" /></div>
            <span className="text-base font-bold">Tracket</span>
          </Link>
          <Button asChild size="sm" className="text-xs"><Link to="/auth/portal">Sign in</Link></Button>
        </div>
      </header>

      <section className="max-w-5xl mx-auto px-6 pt-16 pb-10 text-center">
        <Badge variant="outline" className="text-[10px] mb-3"><Sparkles className="h-3 w-3 mr-1 text-amber-500" />Simple, transparent pricing</Badge>
        <h1 className="text-3xl sm:text-4xl font-bold">A plan for every role.<br />No surprises.</h1>
        <p className="text-sm text-muted-foreground mt-3 max-w-2xl mx-auto">Free forever for getting started. Upgrade when the value clicks.</p>
      </section>

      <section className="max-w-6xl mx-auto px-6 pb-16">
        <Tabs defaultValue="candidate">
          <TabsList className="grid grid-cols-3 max-w-lg mx-auto">
            <TabsTrigger value="candidate" className="text-xs"><User className="h-3.5 w-3.5 mr-1.5" />Candidates</TabsTrigger>
            <TabsTrigger value="tutor" className="text-xs"><GraduationCap className="h-3.5 w-3.5 mr-1.5" />Tutors</TabsTrigger>
            <TabsTrigger value="recruiter" className="text-xs"><Building2 className="h-3.5 w-3.5 mr-1.5" />Recruiters</TabsTrigger>
          </TabsList>

          {[
            { id: 'candidate', plans: CANDIDATE_PLANS },
            { id: 'tutor', plans: TUTOR_PLANS },
            { id: 'recruiter', plans: RECRUITER_PLANS },
          ].map((g) => (
            <TabsContent key={g.id} value={g.id} className="mt-8">
              <div className="grid gap-5 md:grid-cols-3">
                {g.plans.map((p: any) => (
                  <Card key={p.name} className={`relative ${p.highlight ? 'border-primary shadow-lg ring-1 ring-primary/20' : ''}`}>
                    {p.badge && (
                      <Badge className="absolute -top-2.5 left-1/2 -translate-x-1/2 text-[10px]">{p.badge}</Badge>
                    )}
                    <CardContent className="p-6">
                      <p className="text-base font-bold">{p.name}</p>
                      <div className="mt-3 flex items-baseline gap-1">
                        <p className="text-3xl font-bold">{typeof p.price === 'number' ? `₹${p.price}` : p.price}</p>
                        {p.period && <span className="text-xs text-muted-foreground">{p.period}</span>}
                      </div>
                      <Button className="w-full mt-4" variant={p.highlight ? 'default' : 'outline'}>{p.cta}</Button>
                      <div className="mt-5 space-y-2">
                        {p.features.map((f: string) => (
                          <div key={f} className="flex items-start gap-2 text-xs">
                            <Check className="h-3.5 w-3.5 text-green-500 mt-0.5 shrink-0" />
                            <span>{f}</span>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </section>

      <section className="bg-muted/30 border-y py-12">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-xl font-bold">Questions? Talk to us.</h2>
          <p className="text-sm text-muted-foreground mt-2">Our team is happy to help find the right plan.</p>
          <Button className="mt-4" asChild><Link to="/contact">Contact sales</Link></Button>
        </div>
      </section>
    </div>
  )
}

