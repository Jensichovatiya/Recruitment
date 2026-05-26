import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Briefcase, Check, Users, BarChart3, Shield, Globe, ArrowRight, ArrowLeft, Star, Crown, Loader2, LayoutDashboard } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Spinner } from '@/components/ui/spinner'
import { cn } from '@/lib/utils'
import { subscriptionApi, paymentApi, authApi } from '@/lib/api-client'

const PRODUCT_NAME = (typeof __PRODUCT_NAME__ !== 'undefined' ? __PRODUCT_NAME__ : 'recruit').toLowerCase()

declare global {
  interface Window { Razorpay: any }
}

interface StrengthResult { score: number; label: string; color: string }

function getPasswordStrength(password: string): StrengthResult {
  if (!password) return { score: 0, label: '', color: '' }
  let score = 0
  if (password.length >= 8) score++
  if (/[A-Z]/.test(password)) score++
  if (/[0-9]/.test(password)) score++
  if (/[^A-Za-z0-9]/.test(password)) score++
  const levels: StrengthResult[] = [
    { score: 0, label: '', color: '' },
    { score: 1, label: 'Weak', color: 'bg-destructive' },
    { score: 2, label: 'Fair', color: 'bg-orange-500' },
    { score: 3, label: 'Good', color: 'bg-yellow-500' },
    { score: 4, label: 'Strong', color: 'bg-green-500' },
  ]
  return levels[score]
}

const requirements = [
  { label: 'At least 8 characters', test: (p: string) => p.length >= 8 },
  { label: 'One uppercase letter', test: (p: string) => /[A-Z]/.test(p) },
  { label: 'One number', test: (p: string) => /[0-9]/.test(p) },
  { label: 'One special character', test: (p: string) => /[^A-Za-z0-9]/.test(p) },
]

export default function SignUpPage() {
  const navigate = useNavigate()
  const [step, setStep] = useState<1 | 2>(1)

  // Step 1 — Plan
  const [plans, setPlans] = useState<any[]>([])
  const [plansLoading, setPlansLoading] = useState(true)
  const [selectedPlan, setSelectedPlan] = useState<string>('')
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly')

  // Step 2 — Account
  const [companyName, setCompanyName] = useState('')
  const [email, setEmail] = useState('')
  const [mobile, setMobile] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const strength = getPasswordStrength(password)

  useEffect(() => {
    async function loadPlans() {
      try {
        const data = await subscriptionApi.getPlans()
        setPlans(data || [])
        const freePlan = (data || []).find((p: any) => (p.monthlyPrice || p.price || 0) === 0)
        if (freePlan) setSelectedPlan(freePlan.code || freePlan.planCode)
        else if (data?.length) setSelectedPlan(data[0].code || data[0].planCode)
      } catch {
        setPlans([])
      }
      setPlansLoading(false)
    }
    loadPlans()
  }, [])

  useEffect(() => {
    const hostname = window.location.hostname.toLowerCase()
    if (hostname !== `${PRODUCT_NAME}.localhost` && hostname !== 'localhost' && hostname !== '127.0.0.1') {
      window.location.href = '/auth/sign-in'
    }
  }, [])

  const selectedPlanData = plans.find((p: any) => (p.code || p.planCode) === selectedPlan)
  const selectedPrice = selectedPlanData
    ? billingCycle === 'yearly'
      ? (selectedPlanData.yearlyPrice || 0)
      : (selectedPlanData.monthlyPrice || selectedPlanData.price || 0)
    : 0
  const selectedPlanName = selectedPlanData?.name || selectedPlanData?.planName || 'Free'

  async function loadRazorpay() {
    if (window.Razorpay) return
    await new Promise<void>((resolve, reject) => {
      const script = document.createElement('script')
      script.src = 'https://checkout.razorpay.com/v1/checkout.js'
      script.onload = () => resolve()
      script.onerror = () => reject(new Error('Failed to load Razorpay'))
      document.head.appendChild(script)
    })
  }

  async function doSignup(_razorpayData?: {
    razorpayPaymentId: string
    razorpayOrderId: string
    razorpaySignature: string
    paymentAmount: number
  }) {
    // Template mode — no backend. Stubbed signup always succeeds.
    await authApi.signup({
      companyName: companyName.trim(), email, mobile, password, planCode: selectedPlan, billingCycle,
    })
    return { success: true }
  }

  function redirectToOtp() {
    const cleanCompany = companyName.trim().toLowerCase().replace(/\s+/g, '')
    navigate(`/auth/two-factor?email=${encodeURIComponent(email)}&company=${encodeURIComponent(cleanCompany)}`)
  }

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (password !== confirmPassword) { setError('Passwords do not match'); return }
    if (!companyName.trim()) { setError('Company name is required'); return }
    const cleanCompany = companyName.trim().toLowerCase().replace(/\s+/g, '')
    if (cleanCompany === PRODUCT_NAME) { setError(`"${PRODUCT_NAME}" is reserved. Please choose a different workspace name.`); return }

    setLoading(true)

    try {
      if (selectedPrice <= 0) {
        await doSignup()
        toast.success('Account created! Please verify your email.')
        setTimeout(redirectToOtp, 1000)
        return
      }

      const amountInPaise = Math.round(selectedPrice * 100)
      const order = await paymentApi.createOrder({
        amount: amountInPaise, currency: 'INR', planCode: selectedPlan,
        billingCycle, email, companyName: companyName.trim(),
      })
      await loadRazorpay()

      const rzp = new window.Razorpay({
        key: order.keyId, amount: order.amount, currency: order.currency,
        name: 'Tracket Recruitment',
        description: `${selectedPlanName} Plan — ${billingCycle}`,
        order_id: order.orderId,
        prefill: { email, contact: mobile },
        theme: { color: '#3b82f6' },
        handler: async (response: any) => {
          try {
            const verify = await paymentApi.verify({
              orderId: response.razorpay_order_id,
              paymentId: response.razorpay_payment_id,
              signature: response.razorpay_signature || '',
            })
            if (verify.verified) {
              await doSignup({
                razorpayPaymentId: response.razorpay_payment_id,
                razorpayOrderId: response.razorpay_order_id,
                razorpaySignature: response.razorpay_signature || '',
                paymentAmount: selectedPrice,
              })
              toast.success(`Payment successful! ${selectedPlanName} plan activated.`)
              setTimeout(redirectToOtp, 1000)
            } else {
              setError('Payment verification failed. Please try again.')
              toast.error('Payment verification failed.')
            }
          } catch (err: any) {
            setError(err.message || 'Error after payment. Please contact support.')
            toast.error('Error verifying payment.')
          }
          setLoading(false)
        },
        modal: {
          ondismiss: () => {
            setLoading(false)
            toast.info('Payment cancelled.')
          },
        },
      })
      rzp.open()
      return
    } catch (err: any) {
      setError(err.message)
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex bg-background">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-[45%] bg-gradient-to-br from-primary via-primary to-blue-700 relative overflow-hidden flex-col justify-between p-10">
        <div className="absolute -top-32 -right-32 h-96 w-96 rounded-full bg-white/5" />
        <div className="absolute top-1/4 -right-20 h-64 w-64 rounded-full bg-white/5" />
        <div className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-white/5" />
        <div className="absolute top-1/2 left-1/3 h-40 w-40 rounded-full bg-white/3" />

        <div className="relative flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 backdrop-blur-sm">
            <Briefcase className="h-5 w-5 text-white" />
          </div>
          <span className="font-bold text-white text-xl tracking-tight">Tracket Recruitment</span>
        </div>

        <div className="relative space-y-8 -mt-10">
          <div className="space-y-3">
            <h2 className="text-white text-3xl font-bold leading-tight">
              {step === 1 ? <>Choose the right<br />plan for your team</> : <>End-to-end<br />hiring platform</>}
            </h2>
            <p className="text-white/60 text-sm leading-relaxed max-w-sm">
              {step === 1
                ? 'Start free and upgrade anytime. All plans include core recruitment features.'
                : 'From job posts to candidate pipelines and interviews — Tracket Recruitment handles your entire hiring workflow.'}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className={cn('flex items-center gap-2 px-3 py-2 rounded-lg transition-all', step === 1 ? 'bg-white/15' : 'bg-white/5')}>
              <div className={cn('flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold', step === 1 ? 'bg-white text-primary' : step === 2 ? 'bg-green-400 text-white' : 'bg-white/20 text-white/60')}>
                {step > 1 ? <Check className="h-3.5 w-3.5" /> : '1'}
              </div>
              <span className={cn('text-xs font-medium', step === 1 ? 'text-white' : 'text-white/50')}>Select Plan</span>
            </div>
            <div className="w-6 h-px bg-white/20" />
            <div className={cn('flex items-center gap-2 px-3 py-2 rounded-lg transition-all', step === 2 ? 'bg-white/15' : 'bg-white/5')}>
              <div className={cn('flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold', step === 2 ? 'bg-white text-primary' : 'bg-white/20 text-white/60')}>
                2
              </div>
              <span className={cn('text-xs font-medium', step === 2 ? 'text-white' : 'text-white/50')}>Create Account</span>
            </div>
          </div>

          {step === 1 ? (
            <div className="grid grid-cols-2 gap-3">
              {[
                { icon: Briefcase, title: 'Job Management', desc: 'Post, track & organize openings' },
                { icon: Users, title: 'Candidate Pipeline', desc: 'Visualize every hiring stage' },
                { icon: LayoutDashboard, title: 'Career Site', desc: 'Branded public jobs page' },
                { icon: BarChart3, title: 'Analytics & Reports', desc: 'Time-to-hire, source, funnel' },
              ].map(f => (
                <div key={f.title} className="rounded-xl bg-white/10 backdrop-blur-sm p-4 space-y-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/15">
                    <f.icon className="h-4 w-4 text-white" />
                  </div>
                  <p className="text-white text-xs font-semibold">{f.title}</p>
                  <p className="text-white/50 text-[10px]">{f.desc}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center gap-1">
                {[1,2,3,4,5].map(i => <Star key={i} className="h-3.5 w-3.5 text-yellow-400 fill-yellow-400" />)}
                <span className="text-white/60 text-xs ml-1.5">4.9/5 rating</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex -space-x-2">
                  {['bg-blue-400', 'bg-green-400', 'bg-purple-400', 'bg-pink-400'].map((c, i) => (
                    <div key={i} className={cn('h-7 w-7 rounded-full border-2 border-primary flex items-center justify-center text-[9px] font-bold text-white', c)}>
                      {String.fromCharCode(65 + i)}
                    </div>
                  ))}
                </div>
                <p className="text-white/50 text-xs">Trusted by 2,000+ teams worldwide</p>
              </div>
            </div>
          )}
        </div>

        <div className="relative flex items-center justify-between">
          <div className="flex items-center gap-4 text-white/40 text-[10px]">
            <span className="flex items-center gap-1"><Shield className="h-3 w-3" />SOC 2 Compliant</span>
            <span className="flex items-center gap-1"><Globe className="h-3 w-3" />99.9% Uptime</span>
          </div>
          <p className="text-white/30 text-[10px]">Free plan available · No credit card required</p>
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-4 sm:p-8 lg:p-12 overflow-y-auto">
        <div className="w-full max-w-md space-y-6">
          <div className="flex items-center gap-2 lg:hidden">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
              <Briefcase className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="font-bold text-foreground text-lg">Tracket</span>
          </div>

          {/* ════════ STEP 1: Plan Selection ════════ */}
          {step === 1 && (
            <Card>
              <CardHeader className="space-y-1 pb-4">
                <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground text-[10px] font-bold">1</span>
                  Step 1 of 2
                </div>
                <CardTitle className="text-2xl font-bold">Choose your plan</CardTitle>
                <CardDescription>Select a plan that fits your team. You can change it later.</CardDescription>
              </CardHeader>

              <CardContent className="space-y-4">
                {plans.length > 1 && (
                  <div className="flex justify-center">
                    <div className="inline-flex items-center rounded-full border p-0.5 bg-muted/50">
                      <button
                        onClick={() => setBillingCycle('monthly')}
                        className={cn(
                          'px-4 py-1.5 text-xs font-medium rounded-full transition-all',
                          billingCycle === 'monthly' ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground'
                        )}
                      >
                        Monthly
                      </button>
                      <button
                        onClick={() => setBillingCycle('yearly')}
                        className={cn(
                          'px-4 py-1.5 text-xs font-medium rounded-full transition-all flex items-center gap-1.5',
                          billingCycle === 'yearly' ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground'
                        )}
                      >
                        Yearly
                        <span className={cn('text-[9px] font-bold px-1.5 py-0.5 rounded-full',
                          billingCycle === 'yearly' ? 'bg-white/20' : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400'
                        )}>-17%</span>
                      </button>
                    </div>
                  </div>
                )}

                {plansLoading ? (
                  <div className="flex justify-center py-8"><Spinner size="sm" /></div>
                ) : plans.length > 0 ? (
                  <div className="space-y-2.5">
                    {plans.filter((p: any) => p.isActive !== false).map((plan: any) => {
                      const planCode = plan.code || plan.planCode
                      const planName = plan.name || plan.planName
                      const price = billingCycle === 'yearly' ? (plan.yearlyPrice || 0) : (plan.monthlyPrice || plan.price || 0)
                      const isSelected = selectedPlan === planCode
                      const isCustom = price === -1
                      const colorClass = plan.sortOrder === 4 ? 'text-amber-500' : plan.sortOrder === 3 ? 'text-blue-500' : plan.sortOrder === 2 ? 'text-emerald-500' : 'text-muted-foreground'
                      const featureList: string[] = plan.features || []

                      return (
                        <button
                          key={planCode}
                          type="button"
                          onClick={() => {
                            if (isCustom) {
                              const freePlan = plans.find((fp: any) => (fp.monthlyPrice || fp.price || 0) === 0)
                              if (freePlan) setSelectedPlan(freePlan.code || freePlan.planCode)
                              toast.info(`${planName} requires custom pricing. We've selected the Free plan. Contact our sales team after signup to upgrade.`, { duration: 6000 })
                              return
                            }
                            setSelectedPlan(planCode)
                          }}
                          className={cn(
                            'w-full flex items-start gap-3 p-4 rounded-xl border-2 text-left transition-all',
                            isCustom && 'opacity-70',
                            isSelected
                              ? 'border-primary bg-primary/5 shadow-sm'
                              : 'border-border hover:border-primary/30 hover:bg-muted/30'
                          )}
                        >
                          <div className={cn(
                            'flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 mt-0.5 transition-colors',
                            isSelected ? 'border-primary bg-primary' : 'border-muted-foreground/30'
                          )}>
                            {isSelected && <Check className="h-3 w-3 text-primary-foreground" />}
                          </div>

                          <div className="flex-1 min-w-0 space-y-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <Crown className={cn('h-4 w-4', colorClass)} />
                              <span className="font-semibold text-sm">{planName}</span>
                              {plan.isPopular && <Badge className="text-[9px] px-1.5 py-0 h-4">Popular</Badge>}
                              {isCustom && <Badge variant="outline" className="text-[9px] px-1.5 py-0 h-4">Contact Sales</Badge>}
                            </div>
                            {plan.description && (
                              <p className="text-[11px] text-muted-foreground leading-relaxed">{plan.description}</p>
                            )}
                            {featureList.length > 0 && (
                              <div className="flex flex-wrap gap-x-3 gap-y-0.5 pt-0.5">
                                {featureList.slice(0, 4).map((f: string, i: number) => (
                                  <span key={i} className="text-[10px] text-muted-foreground flex items-center gap-1">
                                    <Check className="h-2.5 w-2.5 text-emerald-500" />{f}
                                  </span>
                                ))}
                                {featureList.length > 4 && (
                                  <span className="text-[10px] text-muted-foreground">+{featureList.length - 4} more</span>
                                )}
                              </div>
                            )}
                          </div>

                          <div className="text-right shrink-0">
                            <span className="font-bold text-sm">
                              {isCustom ? 'Custom' : price === 0 ? 'Free' : `₹${price.toLocaleString()}`}
                            </span>
                            {price > 0 && (
                              <p className="text-[10px] text-muted-foreground">/{billingCycle === 'yearly' ? 'yr' : 'mo'}</p>
                            )}
                          </div>
                        </button>
                      )
                    })}
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground text-center py-4">Free plan will be applied automatically</p>
                )}
              </CardContent>

              <CardFooter className="flex flex-col space-y-3 pt-2">
                <Button className="w-full" size="lg" onClick={() => setStep(2)} disabled={!selectedPlan}>
                  Continue with {selectedPlanName}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
                <p className="text-sm text-muted-foreground text-center">
                  Already have an account?{' '}
                  <Link to="/auth/sign-in" className="text-primary hover:underline underline-offset-4 font-medium">Sign in</Link>
                </p>
              </CardFooter>
            </Card>
          )}

          {/* ════════ STEP 2: Account Details ════════ */}
          {step === 2 && (
            <Card>
              <form onSubmit={handleSignUp}>
                <CardHeader className="space-y-1 pb-4">
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground text-[10px] font-bold">2</span>
                      Step 2 of 2
                    </div>
                    <button type="button" onClick={() => setStep(1)} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors">
                      <ArrowLeft className="h-3 w-3" /> Change plan
                    </button>
                  </div>
                  <CardTitle className="text-2xl font-bold">Create your account</CardTitle>
                  <CardDescription>
                    Setting up with the <strong className="text-foreground">{selectedPlanName}</strong> plan
                    {selectedPrice > 0 && <> · ₹{selectedPrice.toLocaleString()}/{billingCycle === 'yearly' ? 'year' : 'month'}</>}
                  </CardDescription>
                </CardHeader>

                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50 border">
                    <div className="flex items-center gap-2">
                      <Crown className="h-4 w-4 text-primary" />
                      <span className="text-sm font-medium">{selectedPlanName} Plan</span>
                    </div>
                    <span className="text-sm font-bold">
                      {selectedPrice === 0 ? 'Free' : `₹${selectedPrice.toLocaleString()}`}
                      {selectedPrice > 0 && <span className="text-xs text-muted-foreground font-normal">/{billingCycle === 'yearly' ? 'yr' : 'mo'}</span>}
                    </span>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="company-name">Company Name</Label>
                    <Input id="company-name" type="text" placeholder="Your company name" size="lg" value={companyName} onChange={(e) => setCompanyName(e.target.value)} required />
                    <p className="text-xs text-muted-foreground">
                      Your workspace URL: <strong>{companyName.trim().toLowerCase().replace(/\s+/g, '') || 'company'}.{PRODUCT_NAME}.localhost</strong>
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" type="email" placeholder="name@example.com" size="lg" value={email} onChange={(e) => setEmail(e.target.value)} required />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="mobile">Mobile Number</Label>
                    <Input id="mobile" type="tel" placeholder="Your mobile number" size="lg" value={mobile} onChange={(e) => setMobile(e.target.value)} required />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="password">Password</Label>
                    <div className="relative">
                      <Input id="password" type={showPassword ? 'text' : 'password'} placeholder="Create a password" className="pr-10" size="lg" value={password} onChange={(e) => setPassword(e.target.value)} required />
                      <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                    {password && (
                      <div className="space-y-2">
                        <div className="flex gap-1">
                          {[1, 2, 3, 4].map((level) => (
                            <div key={level} className={cn('h-1 flex-1 rounded-full transition-all duration-300', strength.score >= level ? strength.color : 'bg-muted')} />
                          ))}
                        </div>
                        {strength.label && (
                          <p className="text-xs text-muted-foreground">
                            Password strength:{' '}
                            <span className={cn('font-medium', strength.score === 1 && 'text-destructive', strength.score === 2 && 'text-orange-500', strength.score === 3 && 'text-yellow-500', strength.score === 4 && 'text-green-500')}>
                              {strength.label}
                            </span>
                          </p>
                        )}
                        <ul className="grid grid-cols-2 gap-x-4 gap-y-1">
                          {requirements.map((req) => (
                            <li key={req.label} className={cn('flex items-center gap-1.5 text-xs transition-colors', req.test(password) ? 'text-green-500' : 'text-muted-foreground')}>
                              <Check className={cn('h-3 w-3', req.test(password) ? 'opacity-100' : 'opacity-30')} />
                              {req.label}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="confirm-password">Confirm password</Label>
                    <div className="relative">
                      <Input id="confirm-password" type={showConfirm ? 'text' : 'password'} placeholder="Confirm your password" className="pr-10" size="lg" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required />
                      <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
                        {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  {selectedPrice > 0 && (
                    <div className="flex items-center gap-2 p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/20">
                      <Shield className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0" />
                      <p className="text-[11px] text-amber-700 dark:text-amber-300">
                        You'll be redirected to secure payment (₹{selectedPrice.toLocaleString()}/{billingCycle === 'yearly' ? 'year' : 'month'}) before your account is created.
                      </p>
                    </div>
                  )}

                  <div className="flex items-start space-x-2">
                    <Checkbox id="terms" className="mt-0.5" />
                    <Label htmlFor="terms" className="font-normal cursor-pointer text-sm leading-relaxed">
                      I agree to the{' '}
                      <a href="#" className="text-primary hover:underline underline-offset-4">Terms of Service</a>{' '}and{' '}
                      <a href="#" className="text-primary hover:underline underline-offset-4">Privacy Policy</a>
                    </Label>
                  </div>

                  {error && <p className="text-sm text-destructive">{error}</p>}
                </CardContent>

                <CardFooter className="flex flex-col space-y-3 pt-2">
                  <Button className="w-full" size="lg" type="submit" disabled={loading}>
                    {loading ? (
                      <><Loader2 className="h-4 w-4 animate-spin mr-2" />{selectedPrice > 0 ? 'Processing...' : 'Creating account...'}</>
                    ) : selectedPrice > 0 ? (
                      <>Pay ₹{selectedPrice.toLocaleString()} & Create account</>
                    ) : (
                      'Create account'
                    )}
                  </Button>
                  <p className="text-sm text-muted-foreground text-center">
                    Already have an account?{' '}
                    <Link to="/auth/sign-in" className="text-primary hover:underline underline-offset-4 font-medium">Sign in</Link>
                  </p>
                  <p className="text-sm text-muted-foreground text-center">
                    Know your workspace?{' '}
                    <Link to="/auth/find-workspace" className="text-primary hover:underline underline-offset-4 font-medium">Find workspace</Link>
                  </p>
                </CardFooter>
              </form>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}

