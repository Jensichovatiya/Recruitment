import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Lock, CreditCard, Wallet, Smartphone, CheckCircle2, ArrowLeft,
  Shield, Award,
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

export default function CheckoutPage() {
  const navigate = useNavigate()
  const [method, setMethod] = useState('card')
  const [done, setDone] = useState(false)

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

  return (
    <CandidatePortalLayout title="Checkout" subtitle="Secure payment · 7-day refund window">
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4">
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

          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm">Payment method</CardTitle></CardHeader>
            <CardContent>
              <RadioGroup value={method} onValueChange={setMethod} className="space-y-2">
                {PAYMENT_METHODS.map((p) => {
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
                  <div className="sm:col-span-2"><Label className="text-xs">Cardholder name</Label><Input defaultValue="Jane Doe" className="mt-1 h-9 text-xs" /></div>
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
            <Row label="Subtotal" value="₹2,798" />
            <Row label="Discount (LEARN20)" value="-₹560" className="text-green-600 dark:text-green-400" />
            <Row label="GST (18%)" value="₹403" muted />
            <Separator />
            <Row label="Total" value="₹2,641" bold />
            <Button className="w-full" onClick={() => { toast.success('Payment successful'); setDone(true) }}>
              <Lock className="h-3.5 w-3.5 mr-1.5" />Pay ₹2,641
            </Button>
            <div className="flex items-center justify-center gap-1.5 text-[10px] text-muted-foreground">
              <Shield className="h-3 w-3" />Encrypted · PCI-DSS compliant
            </div>
          </CardContent>
        </Card>
      </div>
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
