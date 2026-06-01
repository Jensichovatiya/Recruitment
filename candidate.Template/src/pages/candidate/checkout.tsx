import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  Lock, CreditCard, Wallet, Smartphone, CheckCircle2,
  Shield,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Separator } from '@/components/ui/separator'
import { CandidatePortalLayout } from '@/components/layout/candidate-portal-layout'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

const PAYMENT_METHODS = [
  { id: 'card', icon: CreditCard, label: 'Credit / Debit card', desc: 'Visa, Mastercard, RuPay' },
  { id: 'upi', icon: Smartphone, label: 'UPI', desc: 'GPay, PhonePe, Paytm' },
  { id: 'wallet', icon: Wallet, label: 'Wallet', desc: 'Paytm, Mobikwik, Amazon Pay' },
  { id: 'netbanking', icon: Lock, label: 'Net banking', desc: 'All major banks' },
]

declare global {
  interface Window {
    Razorpay: any
  }
}

import { useDynamicCandidateId } from '@/hooks/use-dynamic-candidate'

export default function CheckoutPage() {
  const candidateId = useDynamicCandidateId()
  const [method, setMethod] = useState('')
  const [subMethod, setSubMethod] = useState('')
  const [dynamicMethods, setDynamicMethods] = useState<any[]>([])
  const [rzpDynamicMethods, setRzpDynamicMethods] = useState<any>(null)
  const [gatewayMetadata, setGatewayMetadata] = useState<any>(null)
  const [done, setDone] = useState(false)
  const [billing, setBilling] = useState({
    name: '',
    email: '',
    country: '',
    phone: '',
    gstin: ''
  })
  const [loading, setLoading] = useState(true)
  const [summary, setSummary] = useState({
    subtotal: 0,
    discount: 0,
    tax: 0,
    total: 0,
    couponMessage: '',
    isValidCoupon: false
  })
  const [couponCode, setCouponCode] = useState('')
  const location = useLocation()

  const fetchCheckoutData = (code?: string) => {
    if (!candidateId) return
    const fetchProfile = fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/GetProfile?candidateId=${candidateId}`).then(res => res.json())
    const fetchSummary = fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Course/GetCartSummary/${candidateId}${code ? `?couponCode=${code}` : ''}`).then(res => res.json())
    const fetchGateway = fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Payment/GetActiveGateway`).then(res => res.json())

    Promise.all([fetchProfile, fetchSummary, fetchGateway])
      .then(([profileRes, summaryRes, gatewayRes]) => {
        if (profileRes.success && profileRes.data) {
          const d = profileRes.data
          setBilling({
            name: `${d.firstName} ${d.lastName}`.trim(),
            email: d.email || '',
            country: d.location || '',
            phone: d.phone || '',
            gstin: d.gstin || ''
          })
        }
        if (summaryRes.success && summaryRes.data) {
          setSummary(summaryRes.data.summary)
          if (code && !summaryRes.data.summary.isValidCoupon) {
            toast.error(summaryRes.data.summary.couponMessage || 'Invalid coupon')
          } else if (code && summaryRes.data.summary.isValidCoupon) {
            toast.success('Coupon applied!')
          }
        }
        
        if (gatewayRes.success && gatewayRes.data) {
          const enabled = gatewayRes.data.enabledMethods?.filter((m: any) => m.isEnabled) || []
          setDynamicMethods(enabled)
          if (enabled.length > 0) {
            setMethod(enabled[0].methodKey)
          }
          
          if (gatewayRes.data.keyId) {
            fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Payment/GetRazorpayMethods?keyId=${gatewayRes.data.keyId}`)
              .then(r => r.json())
              .then(data => setRzpDynamicMethods(data))
              .catch(err => console.error("Failed to load Razorpay dynamic methods", err))
          }

          if (gatewayRes.data.gatewayMetadata) {
            try {
              setGatewayMetadata(JSON.parse(gatewayRes.data.gatewayMetadata))
            } catch (e) {
              console.error("Failed to parse metadata", e)
            }
          }
        }
        
        setLoading(false)
      })
      .catch(err => {
        console.error("Error fetching checkout data:", err)
        setLoading(false)
      })
  }

  useEffect(() => {
    if (!candidateId) return
    const params = new URLSearchParams(location.search)
    const code = params.get('coupon')
    if (code) {
      setCouponCode(code)
      fetchCheckoutData(code)
    } else {
      fetchCheckoutData()
    }
  }, [candidateId])

  const subtotal = summary.subtotal
  const tax = summary.tax
  const total = summary.total
  const discount = summary.discount

  const [showMockModal, setShowMockModal] = useState(false)

  const handlePay = async () => {
    try {
      // Create Razorpay Order from backend to get a real Order ID (or use mock if it fails)
      const orderRes = await fetch(
        `${import.meta.env.VITE_CANDIDATE_API_URL}/api/Payment/CreateOrder?amount=${total}`,
        { method: 'POST' }
      ).then((res) => res.json())

      const orderId = orderRes?.data?.orderId || `order_mock_${Math.random().toString(36).substr(2, 9)}`
      
      // Generate mock payment ID and signature since we are bypassing the modal
      const paymentId = `pay_mock_${Math.random().toString(36).substr(2, 9)}`
      const signature = `sig_mock_${Math.random().toString(36).substr(2, 9)}`

      console.log('[Checkout] Bypassing Razorpay modal. Mocking payment success with:', { orderId, paymentId, signature })

      // Complete the checkout directly with these IDs
      await completeCheckout({
        razorpayOrderId: orderId,
        razorpayPaymentId: paymentId,
        razorpaySignature: signature
      })

    } catch (err) {
      console.error('Error during checkout:', err)
      toast.error('Something went wrong')
    }
  }

  const completeCheckout = async (rzpDetails?: { razorpayOrderId: string, razorpayPaymentId: string, razorpaySignature: string }) => {
    const payload = {
      candidateId: Number(candidateId || '0'),
      billingName: billing.name,
      billingEmail: billing.email,
      billingCountry: billing.country,
      billingPhone: billing.phone,
      billingGstin: billing.gstin,
      paymentMethod: method,
      couponCode: summary.isValidCoupon ? couponCode : null,
      ...(rzpDetails || {})
    }

    const checkoutRes = await fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Course/Checkout`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }).then(res => res.json())

    if (checkoutRes.success) {
      toast.success('Payment successful')
      setDone(true)
      setOrderNumber(checkoutRes.data?.orderNumber || `ORD-${Math.floor(Math.random() * 1000000)}`)
    } else {
      toast.error(checkoutRes.message || 'Payment processing failed')
    }
  }

  const [orderNumber, setOrderNumber] = useState('')

  if (loading) {
    return (
      <CandidatePortalLayout title="Checkout">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </CandidatePortalLayout>
    )
  }

  if (done) {
    return (
      <CandidatePortalLayout title="Payment successful">
        <Card className="max-w-lg mx-auto">
          <CardContent className="p-8 text-center">
            <div className="h-16 w-16 rounded-full bg-green-500/15 text-green-500 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h1 className="text-xl font-bold">You're enrolled!</h1>
            <p className="text-sm text-muted-foreground mt-1">A receipt has been emailed to {billing.email}</p>
            <div className="bg-muted/40 rounded-md p-3 mt-5 text-left text-xs">
              <Row label="Order ID" value={orderNumber} />
              <Row label="Amount paid" value={`₹${total.toLocaleString()}`} />
              <Row label="Method" value={method.toUpperCase()} />
            </div>
            <div className="flex gap-2 justify-center mt-5">
              <Button variant="outline" asChild><Link to="/candidate/courses">All courses</Link></Button>
              <Button asChild><Link to="/candidate/dashboard">Start learning</Link></Button>
            </div>
          </CardContent>
        </Card>
      </CandidatePortalLayout>
    )
  }

  return (
    <CandidatePortalLayout title="Checkout" subtitle="Secure payment · 7-day refund window">
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4">
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm">Billing address</CardTitle></CardHeader>
            <CardContent className="grid sm:grid-cols-2 gap-3">
              <div><Label className="text-xs">Full name</Label><Input value={billing.name} onChange={e => setBilling({ ...billing, name: e.target.value })} className="mt-1 h-9 text-xs" /></div>
              <div><Label className="text-xs">Email</Label><Input value={billing.email} onChange={e => setBilling({ ...billing, email: e.target.value })} className="mt-1 h-9 text-xs" /></div>
              <div><Label className="text-xs">Country</Label><Input value={billing.country} onChange={e => setBilling({ ...billing, country: e.target.value })} className="mt-1 h-9 text-xs" /></div>
              <div><Label className="text-xs">Phone</Label><Input value={billing.phone} onChange={e => setBilling({ ...billing, phone: e.target.value })} className="mt-1 h-9 text-xs" /></div>
              <div className="sm:col-span-2"><Label className="text-xs">GSTIN (optional)</Label><Input value={billing.gstin} onChange={e => setBilling({ ...billing, gstin: e.target.value })} placeholder="For business invoices" className="mt-1 h-9 text-xs" /></div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm">Payment method</CardTitle></CardHeader>
            <CardContent>
              <RadioGroup value={method} onValueChange={(v) => { setMethod(v); setSubMethod(''); }} className="space-y-2">
                {dynamicMethods.length === 0 ? (
                   PAYMENT_METHODS.map((p) => {
                     const Icon = p.icon
                     return (
                       <Label
                         key={p.id}
                         htmlFor={p.id}
                         className={cn(
                           'flex items-center gap-3 p-3 rounded-md border cursor-pointer',
                           method === p.id ? 'border-primary bg-primary/5' : 'hover:bg-accent',
                         )}
                       >
                         <RadioGroupItem id={p.id} value={p.id} />
                         <Icon className="h-4 w-4 text-primary" />
                         <div className="flex-1"><p className="text-xs font-medium">{p.label}</p><p className="text-[10px] text-muted-foreground">{p.desc}</p></div>
                       </Label>
                     )
                   })
                ) : (
                  dynamicMethods.map((p) => {
                    let Icon = CreditCard
                    let desc = ''
                    if (p.methodKey === 'upi') { Icon = Smartphone; desc = 'GPay, PhonePe, Paytm' }
                    else if (p.methodKey === 'wallet') { Icon = Wallet; desc = 'Paytm, Mobikwik, Amazon Pay' }
                    else if (p.methodKey === 'netbanking') { Icon = Lock; desc = 'All major banks' }
                    else if (p.methodKey === 'paylater') { Icon = Wallet; desc = 'Simpl, Lazypay' }
                    else if (p.methodKey === 'cardless_emi') { Icon = CreditCard; desc = 'EMI without card' }
                    
                    const subMethodsObj = rzpDynamicMethods ? rzpDynamicMethods[p.methodKey] : null
                    const hasSubMethods = subMethodsObj && typeof subMethodsObj === 'object' && Object.keys(subMethodsObj).length > 0 && !Array.isArray(subMethodsObj)

                    return (
                      <div key={p.methodKey} className="space-y-2">
                        <Label
                          htmlFor={p.methodKey}
                          className={cn(
                            'flex items-center gap-3 p-3 rounded-md border cursor-pointer',
                            method === p.methodKey ? 'border-primary bg-primary/5' : 'hover:bg-accent',
                          )}
                        >
                          <RadioGroupItem id={p.methodKey} value={p.methodKey} />
                          <Icon className="h-4 w-4 text-primary" />
                          <div className="flex-1">
                            <p className="text-xs font-medium">{p.methodLabel}</p>
                            {desc && <p className="text-[10px] text-muted-foreground">{desc}</p>}
                          </div>
                        </Label>

                        {method === p.methodKey && hasSubMethods && (
                          <div className="pl-9 pr-3 pb-2 pt-1 animate-in fade-in slide-in-from-top-2 duration-200">
                            <Label className="text-[10px] text-muted-foreground mb-2 block uppercase tracking-wider font-bold">Select from list</Label>
                            <div className="grid grid-cols-2 gap-2">
                              {Object.entries(subMethodsObj).map(([key, val]) => {
                                if (!val) return null;
                                let displayName = typeof val === 'string' ? val : key;
                                return (
                                  <div 
                                    key={key} 
                                    onClick={() => setSubMethod(key)}
                                    className={cn(
                                      "flex items-center justify-center p-2 border rounded-md cursor-pointer transition-colors text-[10px] font-bold text-center",
                                      subMethod === key ? "bg-primary text-primary-foreground border-primary" : "bg-card hover:bg-accent text-foreground uppercase"
                                    )}
                                  >
                                    {displayName}
                                  </div>
                                )
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    )
                  })
                )}
              </RadioGroup>

              {method === 'card' && (
                <div className="mt-4 grid sm:grid-cols-2 gap-3">
                  <div className="sm:col-span-2"><Label className="text-xs">Card number</Label><Input placeholder="•••• •••• •••• ••••" className="mt-1 h-9 text-xs font-mono" /></div>
                  <div><Label className="text-xs">Expiry</Label><Input placeholder="MM/YY" className="mt-1 h-9 text-xs" /></div>
                  <div><Label className="text-xs">CVV</Label><Input placeholder="•••" className="mt-1 h-9 text-xs" type="password" /></div>
                  <div className="sm:col-span-2"><Label className="text-xs">Cardholder name</Label><Input value={billing.name} onChange={e => setBilling({ ...billing, name: e.target.value })} className="mt-1 h-9 text-xs" /></div>
                </div>
              )}

              {method === 'upi' && (
                <div className="mt-4">
                  <Label className="text-xs">UPI ID</Label>
                  <Input placeholder="name@upi" className="mt-1 h-9 text-xs" />
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <Card className="h-fit lg:sticky lg:top-20">
          <CardHeader className="pb-2"><CardTitle className="text-sm">You're paying</CardTitle></CardHeader>
          <CardContent className="space-y-3 text-xs">
            <div className="flex gap-2">
              <Input 
                placeholder="Coupon code" 
                value={couponCode} 
                onChange={e => setCouponCode(e.target.value)} 
                className="h-8 text-xs" 
              />
              <Button 
                variant="outline" 
                size="sm" 
                className="h-8 text-[10px]" 
                onClick={() => fetchCheckoutData(couponCode)}
              >
                Apply
              </Button>
            </div>
            {summary.couponMessage && (
              <p className={cn("text-[10px]", summary.isValidCoupon ? "text-green-500" : "text-destructive")}>
                {summary.couponMessage}
              </p>
            )}

            <Separator className="my-2" />
            
            <Row label="Subtotal" value={`₹${subtotal.toLocaleString()}`} />
            {discount > 0 && (
              <Row label="Discount" value={`-₹${discount.toLocaleString()}`} className="text-green-600" />
            )}
            <Row label="GST (18%)" value={`₹${tax.toLocaleString()}`} muted />
            <Separator />
            <Row label="Total" value={`₹${total.toLocaleString()}`} bold />
            <Button className="w-full" onClick={handlePay}>
              <Lock className="h-3.5 w-3.5 mr-1.5" />Pay ₹{total.toLocaleString()}
            </Button>
            <div className="flex items-center justify-center gap-1.5 text-[10px] text-muted-foreground">
              <Shield className="h-3 w-3" />Encrypted · PCI-DSS compliant
            </div>
          </CardContent>
        </Card>
      </div>

      {showMockModal && (
        <MockRazorpayModal 
          amount={total} 
          onClose={() => setShowMockModal(false)} 
          onSuccess={() => {
            setShowMockModal(false);
            completeCheckout();
          }} 
        />
      )}
    </CandidatePortalLayout>
  )
}

function MockRazorpayModal({ amount, onClose, onSuccess }: { amount: number, onClose: () => void, onSuccess: () => void }) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white dark:bg-slate-900 w-full max-w-[400px] rounded-xl overflow-hidden shadow-2xl border border-white/10 animate-in zoom-in-95 duration-300">
        <div className="bg-[#3b82f6] p-4 text-white flex justify-between items-center">
          <div>
            <p className="text-[10px] uppercase tracking-wider opacity-80 font-bold">Tracket Payment Gateway</p>
            <p className="text-lg font-bold">₹{amount.toLocaleString()}</p>
          </div>
          <div className="bg-white/20 p-2 rounded-lg">
            <Shield className="h-6 w-6" />
          </div>
        </div>
        
        <div className="p-6 space-y-6">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-muted-foreground uppercase">Mock Test Mode</p>
            <div className="p-3 bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/30 rounded-lg">
              <p className="text-xs leading-relaxed">
                This is a <strong>simulated payment popup</strong> for testing with placeholder keys. No real money will be charged.
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <Button className="w-full bg-[#3b82f6] hover:bg-[#2563eb] h-12 text-sm font-bold shadow-lg shadow-blue-500/20" onClick={onSuccess}>
              Simulate Success Payment
            </Button>
            <Button variant="ghost" className="w-full text-xs text-muted-foreground" onClick={onClose}>
              Cancel and go back
            </Button>
          </div>
        </div>

        <div className="bg-slate-50 dark:bg-slate-800/50 p-3 border-t flex items-center justify-center gap-2">
          <Lock className="h-3 w-3 text-muted-foreground" />
          <p className="text-[10px] text-muted-foreground font-medium">Secured by MockPay · PCI-DSS Compliant</p>
        </div>
      </div>
    </div>
  )
}


function Row({ label, value, bold, muted, className }: { label: string; value: string; bold?: boolean; muted?: boolean; className?: string }) {
  return (
    <div className={`flex justify-between ${bold ? 'font-bold text-sm' : ''} ${muted ? 'text-muted-foreground' : ''} ${className || ''}`}>
      <span>{label}</span>
      <span>{value}</span>
    </div>
  )
}

