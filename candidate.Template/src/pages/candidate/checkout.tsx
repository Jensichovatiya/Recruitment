import { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import {
  Lock, CreditCard, Wallet, Smartphone, CheckCircle2, ArrowLeft,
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
import boostService from '@/operation/api/boostService'
import paymentService from '@/operation/api/paymentService'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { cn } from '@/lib/utils'

const PAYMENT_METHODS = [
  { id: 'card', icon: CreditCard, label: 'Credit / Debit card', desc: 'Visa, Mastercard, RuPay' },
  { id: 'upi', icon: Smartphone, label: 'UPI', desc: 'GPay, PhonePe, Paytm' },
  { id: 'wallet', icon: Wallet, label: 'Wallet', desc: 'Paytm, Mobikwik, Amazon Pay' },
  { id: 'netbanking', icon: Lock, label: 'Net banking', desc: 'All major banks' },
]

export default function CheckoutPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const [method, setMethod] = useState('card')
  const [done, setDone] = useState(false)
  const [isVerifying, setIsVerifying] = useState(false)
  const [rzpMethods, setRzpMethods] = useState<any>(null)
  const [selectedBank, setSelectedBank] = useState<string>('')
  const [selectedWallet, setSelectedWallet] = useState<string>('')
  
  const state = location.state || {}
  const isRecruiter = location.pathname.includes('/recruiter/')

  useEffect(() => {
    const fetchMethods = async () => {
      try {
        const gw = await paymentService.getActiveGateway()
        if (gw && gw.keyId) {
          const methods = await paymentService.getRazorpayMethods(gw.keyId)
          if (methods) {
            setRzpMethods(methods)
          }
        }
      } catch (err) {
        console.error('Failed to load payment methods', err)
      }
    }
    fetchMethods()
  }, [])
  
  // Dynamic methods
  const availableMethods: typeof PAYMENT_METHODS = []
  if (!state.methods || state.methods.card) availableMethods.push(PAYMENT_METHODS[0])
  if (!state.methods || state.methods.upi) availableMethods.push(PAYMENT_METHODS[1])
  if (!state.methods || state.methods.wallet) availableMethods.push(PAYMENT_METHODS[2])
  if (!state.methods || state.methods.netbanking) availableMethods.push(PAYMENT_METHODS[3])

  const subtotal = state.subtotal || 2798
  const gst = state.gst || 403
  const total = state.total || 2641
  
  const handlePaymentSubmit = async () => {
    if (isRecruiter && state.orderId) {
      setIsVerifying(true)
      try {
        // Generate mock Razorpay IDs since we are bypassing the real Razorpay UI as per rule
        const razorpay_payment_id = `pay_mock_${Math.random().toString(36).substr(2, 9)}`
        const razorpay_signature = `sig_mock_${Math.random().toString(36).substr(2, 9)}`
        
        const verified = await boostService.verifyPayment({
          razorpay_order_id: state.orderId,
          razorpay_payment_id,
          razorpay_signature,
          jobId: state.jobId,
          packageId: state.packageId,
          packageLimit: state.packageLimit
        })
        
        if (verified.success || typeof verified === 'boolean' || (verified as any)?.data) {
          // Save to localStorage so it persists across refreshes
          const stored = JSON.parse(localStorage.getItem('boosted_jobs') || '[]')
          if (!stored.includes(state.jobId)) {
            stored.push(state.jobId)
            localStorage.setItem('boosted_jobs', JSON.stringify(stored))
          }

          toast.success('⚡ Boost activated successfully!')
          setDone(true)
          // Navigate back to jobs page after short delay
          setTimeout(() => navigate('/recruitment/jobs'), 2000)
        } else {
          toast.error(verified.message || 'Failed to verify payment')
        }
      } catch (err) {
        console.error(err)
        toast.error("An error occurred during verification")
      } finally {
        setIsVerifying(false)
      }
    } else {
      toast.success('Payment successful')
      setDone(true)
    }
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
            <p className="text-sm text-muted-foreground mt-1">A receipt has been emailed to jane@example.com</p>
            <div className="bg-muted/40 rounded-md p-3 mt-5 text-left text-xs">
              <Row label="Order ID" value="ORD-1029281" />
              <Row label="Amount paid" value="₹3,303" />
              <Row label="Method" value="UPI" />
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

  const content = (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2 space-y-4">
          {!isRecruiter && (
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm">Billing address</CardTitle></CardHeader>
              <CardContent className="grid sm:grid-cols-2 gap-3">
                <div><Label className="text-xs">Full name</Label><Input defaultValue="Jane Doe" className="mt-1 h-9 text-xs" /></div>
                <div><Label className="text-xs">Email</Label><Input defaultValue="jane@example.com" className="mt-1 h-9 text-xs" /></div>
                <div><Label className="text-xs">Country</Label><Input defaultValue="India" className="mt-1 h-9 text-xs" /></div>
                <div><Label className="text-xs">Phone</Label><Input defaultValue="+91 98xxxx2210" className="mt-1 h-9 text-xs" /></div>
                <div className="sm:col-span-2"><Label className="text-xs">GSTIN (optional)</Label><Input placeholder="For business invoices" className="mt-1 h-9 text-xs" /></div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm">Payment method</CardTitle></CardHeader>
            <CardContent>
              <RadioGroup value={method} onValueChange={setMethod} className="space-y-2">
                {availableMethods.map((p) => {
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
                })}
              </RadioGroup>

              {method === 'card' && (
                <div className="mt-4 grid sm:grid-cols-2 gap-3">
                  <div className="sm:col-span-2"><Label className="text-xs">Card number</Label><Input placeholder="•••• •••• •••• ••••" className="mt-1 h-9 text-xs font-mono" /></div>
                  <div><Label className="text-xs">Expiry</Label><Input placeholder="MM/YY" className="mt-1 h-9 text-xs" /></div>
                  <div><Label className="text-xs">CVV</Label><Input placeholder="•••" className="mt-1 h-9 text-xs" type="password" /></div>
                  <div className="sm:col-span-2"><Label className="text-xs">Cardholder name</Label><Input defaultValue={!isRecruiter ? "Jane Doe" : ""} className="mt-1 h-9 text-xs" /></div>
                </div>
              )}

              {method === 'upi' && (
                <div className="mt-4">
                  <Label className="text-xs">UPI ID</Label>
                  <Input placeholder="name@upi" className="mt-1 h-9 text-xs" />
                </div>
              )}

              {method === 'netbanking' && rzpMethods?.netbanking && (
                <div className="mt-4">
                  <Label className="text-xs mb-3 block">Select Bank</Label>
                  <div className="grid grid-cols-2 gap-2 max-h-[240px] overflow-y-auto p-1 scrollbar-thin">
                    {Object.entries(rzpMethods.netbanking).map(([code, bank]: [string, any]) => {
                      const name = typeof bank === 'string' ? bank : bank.name
                      return (
                        <div
                          key={code}
                          onClick={() => setSelectedBank(code)}
                          className={cn(
                            "border rounded-md p-2 cursor-pointer transition-all flex items-center justify-center text-center h-12 text-xs font-medium hover:bg-accent",
                            selectedBank === code ? "border-primary bg-primary/5 ring-1 ring-primary" : "border-border"
                          )}
                        >
                          {name}
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}

              {method === 'wallet' && rzpMethods?.wallet && (
                <div className="mt-4">
                  <Label className="text-xs mb-3 block">Select Wallet</Label>
                  <div className="grid grid-cols-2 gap-2 max-h-[240px] overflow-y-auto p-1 scrollbar-thin">
                    {Object.entries(rzpMethods.wallet).map(([code, val]: [string, any]) => {
                      if (val === true || val?.name) {
                        const name = typeof val === 'string' ? val : val.name || code.replace('_', ' ')
                        return (
                          <div
                            key={code}
                            onClick={() => setSelectedWallet(code)}
                            className={cn(
                              "border rounded-md p-2 cursor-pointer transition-all flex items-center justify-center text-center capitalize h-12 text-xs font-medium hover:bg-accent",
                              selectedWallet === code ? "border-primary bg-primary/5 ring-1 ring-primary" : "border-border"
                            )}
                          >
                            {name}
                          </div>
                        )
                      }
                      return null
                    })}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <Card className="h-fit lg:sticky lg:top-20">
          <CardHeader className="pb-2"><CardTitle className="text-sm">You're paying</CardTitle></CardHeader>
          <CardContent className="space-y-3 text-xs">
            {state.description && <Row label="Item" value={state.description} className="mb-2 font-medium" />}
            <Row label="Subtotal" value={`₹${subtotal.toFixed(2)}`} />
            {!isRecruiter && <Row label="Discount (LEARN20)" value="-₹560" className="text-green-600 dark:text-green-400" />}
            <Row label="GST (18%)" value={`₹${gst.toFixed(2)}`} muted />
            <Separator />
            <Row label="Total" value={`₹${total.toFixed(2)}`} bold />
            <Button className="w-full" disabled={isVerifying} onClick={handlePaymentSubmit}>
              <Lock className="h-3.5 w-3.5 mr-1.5" />Pay ₹{total.toFixed(2)}
            </Button>
            <div className="flex items-center justify-center gap-1.5 text-[10px] text-muted-foreground">
              <Shield className="h-3 w-3" />Encrypted · PCI-DSS compliant
            </div>
          </CardContent>
        </Card>
      </div>
  )

  if (isRecruiter) {
    return (
      <div className="max-w-5xl mx-auto p-4 md:p-6 space-y-6">
        <div className="flex items-center gap-3 mb-2">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}><ArrowLeft className="h-4 w-4" /></Button>
          <div>
            <h1 className="text-xl font-bold">Checkout</h1>
            <p className="text-xs text-muted-foreground mt-0.5">Secure payment · 7-day refund window</p>
          </div>
        </div>
        {content}
      </div>
    )
  }

  return (
    <CandidatePortalLayout title="Checkout" subtitle="Secure payment · 7-day refund window">
      {content}
    </CandidatePortalLayout>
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
