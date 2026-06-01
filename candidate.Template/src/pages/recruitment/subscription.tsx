import { useState, useEffect } from 'react'
import { Crown, Check, X as XIcon, Loader2, Users, HardDrive, Briefcase, UserCheck, Calendar, FileText } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { cn } from '@/lib/utils'
import { Spinner } from '@/components/ui/spinner'
import { subscriptionApi, paymentApi } from '@/lib/api-client'
import { toast } from 'sonner'

declare global {
  interface Window { Razorpay: any }
}

export default function SubscriptionPage() {
  const [plans, setPlans] = useState<any[]>([])
  const [current, setCurrent] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [changing, setChanging] = useState('')
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly')

  useEffect(() => {
    async function load() {
      try { const p = await subscriptionApi.getPlans(); setPlans(p || []) } catch {}
      try { const c = await subscriptionApi.getCurrent() as any; setCurrent(c); if (c?.billingCycle) setBillingCycle(c.billingCycle) } catch {}
      setLoading(false)
    }
    load()
  }, [])

  async function handleChangePlan(planCode: string) {
    const plan = plans.find((p: any) => p.code === planCode || p.planCode === planCode)
    if (!plan) { toast.error('Plan not found'); return }

    const price = billingCycle === 'yearly'
      ? (plan.yearlyPrice ?? plan.price ?? 0)
      : (plan.monthlyPrice ?? plan.price ?? 0)

    if (price <= 0) {
      setChanging(planCode)
      try {
        const res = await subscriptionApi.changePlan(planCode, billingCycle)
        if (res.success) {
          toast.success(res.message)
          const c = await subscriptionApi.getCurrent()
          setCurrent(c)
        } else toast.error(res.message)
      } catch (err: any) { toast.error(err.message || 'Failed to change plan') }
      finally { setChanging('') }
      return
    }

    setChanging(planCode)
    try {
      const auth = JSON.parse(localStorage.getItem('auth') || '{}')
      const amountInPaise = Math.round(price * 100)

      const order = await paymentApi.createOrder({
        amount: amountInPaise,
        currency: 'INR',
        planCode,
        billingCycle,
        email: auth.email || '',
        companyName: auth.companyName || '',
      })

      if (!window.Razorpay) {
        await new Promise<void>((resolve, reject) => {
          const script = document.createElement('script')
          script.src = 'https://checkout.razorpay.com/v1/checkout.js'
          script.onload = () => resolve()
          script.onerror = () => reject(new Error('Failed to load Razorpay'))
          document.head.appendChild(script)
        })
      }

      const rzp = new window.Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: 'Tracket Recruitment',
        description: `${plan.name || plan.planName} Plan — ${billingCycle}`,
        order_id: order.orderId,
        prefill: {
          email: auth.email || '',
          contact: auth.mobile || '',
        },
        theme: { color: '#3b82f6' },
        handler: async (response: any) => {
          try {
            const verify = await paymentApi.verify({
              orderId: response.razorpay_order_id,
              paymentId: response.razorpay_payment_id,
              signature: response.razorpay_signature || '',
            })

            if (verify.verified) {
              const res = await subscriptionApi.changePlan(planCode, billingCycle, {
                razorpayPaymentId: response.razorpay_payment_id,
                razorpayOrderId: response.razorpay_order_id,
                razorpaySignature: response.razorpay_signature || '',
                paymentAmount: price,
              })
              if (res.success) {
                toast.success(`Payment successful! ${plan.name || plan.planName} plan activated.`)
                const c = await subscriptionApi.getCurrent()
                setCurrent(c)
              } else {
                toast.error(res.message || 'Payment verified but plan activation failed. Contact support.')
              }
            } else {
              toast.error('Payment verification failed. Please contact support.')
            }
          } catch {
            toast.error('Error verifying payment. Please contact support.')
          }
          setChanging('')
        },
        modal: {
          ondismiss: () => {
            setChanging('')
            toast.info('Payment cancelled')
          },
        },
      })
      rzp.open()
    } catch (err: any) {
      toast.error(err.message || 'Failed to initiate payment')
      setChanging('')
    }
  }

  if (loading) return <div className="flex items-center justify-center py-24"><Spinner size="lg" /></div>

  const currentCode = current?.planCode || 'free'

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Subscription</h1>
        <p className="text-muted-foreground">Manage your plan and view usage.</p>
      </div>

      {/* Current Plan */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <Crown className="h-5 w-5 text-primary" />
              </div>
              <div>
                <CardTitle>{current?.planName || 'Free'} Plan</CardTitle>
                <CardDescription>
                  {current?.status === 'trialing' ? (
                    <>Trial ends {current.trialEndsAt ? new Date(current.trialEndsAt).toLocaleDateString() : 'soon'}</>
                  ) : (
                    <>{current?.billingCycle || 'monthly'} billing</>
                  )}
                </CardDescription>
              </div>
            </div>
            <Badge variant={current?.status === 'active' ? 'default' : 'secondary'} className="capitalize">
              {current?.status || 'active'}
            </Badge>
          </div>
        </CardHeader>
      </Card>

      {/* Usage link */}
      <Card>
        <CardContent className="flex items-center justify-between py-4">
          <div>
            <p className="font-medium text-sm">Usage & Limits</p>
            <p className="text-xs text-muted-foreground">View your daily usage, resource counts, and plan limits.</p>
          </div>
          <Button variant="outline" size="sm" onClick={() => window.location.href = '/recruitment/usage'}>
            View Usage
          </Button>
        </CardContent>
      </Card>

      {/* Billing Toggle */}
      <div className="flex items-center justify-center gap-3">
        <button onClick={() => setBillingCycle('monthly')}
          className={`px-4 py-2 text-sm rounded-full border-2 transition-colors ${billingCycle === 'monthly' ? 'bg-primary text-primary-foreground border-primary' : 'border-border'}`}>Monthly</button>
        <button onClick={() => setBillingCycle('yearly')}
          className={`px-4 py-2 text-sm rounded-full border-2 transition-colors ${billingCycle === 'yearly' ? 'bg-primary text-primary-foreground border-primary' : 'border-border'}`}>Yearly <span className="text-xs opacity-80">Save ~17%</span></button>
      </div>

      {/* Plans */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {plans.map((plan: any) => {
          const price = billingCycle === 'yearly' ? (plan.yearlyPrice || 0) : (plan.monthlyPrice || plan.price || 0)
          const planCode = plan.code || plan.planCode
          const planName = plan.name || plan.planName
          const isCurrent = currentCode === planCode
          const featureList: string[] = plan.features || []
          const colorClass = plan.sortOrder === 4 ? 'text-amber-500' : plan.sortOrder === 3 ? 'text-blue-500' : plan.sortOrder === 2 ? 'text-emerald-500' : 'text-muted-foreground'

          return (
            <Card key={planCode} className={cn('relative flex flex-col', isCurrent && 'ring-2 ring-primary', !isCurrent && plan.isPopular && 'ring-2 ring-blue-500')}>
              {isCurrent && <Badge className="absolute -top-3 left-1/2 -translate-x-1/2">Current</Badge>}
              {!isCurrent && plan.isPopular && <Badge variant="secondary" className="absolute -top-3 left-1/2 -translate-x-1/2 bg-blue-500 text-white">Popular</Badge>}
              <CardHeader className="pb-4">
                <div className="flex items-center gap-2">
                  <Crown className={cn('h-5 w-5', colorClass)} />
                  <CardTitle className="text-lg">{planName}</CardTitle>
                </div>
                {plan.description && <CardDescription className="mt-1">{plan.description}</CardDescription>}
                <div className="mt-4">
                  <span className="text-4xl font-extrabold tracking-tight">
                    {price === -1 ? 'Custom' : price === 0 ? 'Free' : `₹${price.toLocaleString()}`}
                  </span>
                  {price > 0 && <span className="text-muted-foreground text-sm ml-1">/{billingCycle === 'yearly' ? 'year' : 'month'}</span>}
                  {price === -1 && <p className="text-xs text-muted-foreground mt-1">Tailored to your needs</p>}
                </div>
              </CardHeader>

              <CardContent className="flex-1 space-y-4">
                {/* Feature highlights */}
                {featureList.length > 0 && (
                  <div className="space-y-1.5">
                    {featureList.map((f: string, i: number) => (
                      <div key={i} className="flex items-center gap-2">
                        <Check className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                        <span className="text-xs">{f}</span>
                      </div>
                    ))}
                  </div>
                )}

                {featureList.length > 0 && <Separator />}

                {/* Limits */}
                <div className="space-y-2 text-sm">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Limits</p>
                  {(() => {
                    const fmt = (val: number, unit: string) => val === 0 ? `Unlimited ${unit}` : `${val.toLocaleString()} ${unit}`
                    return [
                      { icon: Users, label: fmt(plan.maxUsers || 0, 'users') },
                      { icon: HardDrive, label: fmt(plan.maxStorageActual || plan.maxStorageMB || plan.maxStorage || 0, 'MB storage') },
                      { icon: Briefcase, label: fmt(plan.maxJobs ?? 0, 'jobs') },
                      { icon: UserCheck, label: fmt(plan.maxCandidates ?? 0, 'candidates') },
                      { icon: Calendar, label: fmt(plan.maxInterviews ?? 0, 'interviews') },
                      { icon: FileText, label: fmt(plan.dailyApplicationLimit ?? 0, 'applications/day') },
                    ]
                  })().map((item, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <item.icon className="h-3.5 w-3.5 text-muted-foreground/60 shrink-0" />
                      <span className="text-xs">{item.label}</span>
                    </div>
                  ))}
                </div>

                <Separator />

                {/* Feature flags */}
                <div className="space-y-2 text-sm">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Features</p>
                  {[
                    { label: 'Career site', enabled: plan.allowCareerSite },
                    { label: 'Job boards', enabled: plan.allowJobBoards },
                    { label: 'Bulk operations', enabled: plan.allowBulkOperations },
                    { label: 'Custom domains', enabled: plan.allowCustomDomain },
                    { label: 'Scheduled interviews', enabled: plan.allowScheduledInterviews },
                    { label: 'Advanced reports', enabled: plan.allowAdvancedReports },
                    { label: 'API access', enabled: plan.allowApiAccess },
                    { label: 'Export / Import', enabled: plan.allowExport || plan.allowImport },
                    { label: 'Webhooks', enabled: plan.allowWebhooks },
                    { label: 'Automation', enabled: plan.allowAutomation },
                    { label: 'Role permissions', enabled: plan.allowRolePermissions },
                    { label: 'SSO / SAML', enabled: plan.allowSSO },
                    { label: 'White label', enabled: plan.allowWhiteLabel },
                    { label: 'Audit log', enabled: plan.allowAuditLog },
                    { label: 'Priority support', enabled: plan.allowPrioritySupport },
                    { label: 'Integrations', enabled: plan.allowIntegrations },
                  ].map((feat, i) => (
                    <div key={i} className="flex items-center gap-2">
                      {feat.enabled ? (
                        <Check className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                      ) : (
                        <XIcon className="h-3.5 w-3.5 text-muted-foreground/30 shrink-0" />
                      )}
                      <span className={cn('text-xs', !feat.enabled && 'text-muted-foreground/50')}>{feat.label}</span>
                    </div>
                  ))}
                </div>
              </CardContent>

              <CardFooter className="pt-4">
                {price === -1 ? (
                  <Button className="w-full" variant="outline" asChild>
                    <a href="mailto:sales@tracket.com">Contact Sales</a>
                  </Button>
                ) : (
                  <Button
                    className="w-full"
                    variant={isCurrent ? 'outline' : plan.isPopular ? 'default' : 'outline'}
                    disabled={isCurrent || !!changing}
                    onClick={() => handleChangePlan(planCode)}
                  >
                    {changing === planCode ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                    {isCurrent ? 'Current Plan' : price === 0 ? 'Downgrade' : 'Upgrade'}
                  </Button>
                )}
              </CardFooter>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
