import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ShoppingCart, Trash2, Tag, Lock, ArrowRight, CheckCircle2,
  CreditCard, Wallet, Smartphone, Award, Gift,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { CandidatePortalLayout } from '@/components/layout/candidate-portal-layout'
import { COURSES } from '@/pages/candidate/courses'
import { toast } from 'sonner'

export default function CartPage() {
  const [items, setItems] = useState(COURSES.filter(c => !c.enrolled).slice(0, 2).map(c => ({ ...c, qty: 1 })))
  const [coupon, setCoupon] = useState('')
  const [appliedDiscount, setAppliedDiscount] = useState(0)

  const subtotal = items.reduce((s, i) => s + (i.price || 0), 0)
  const discount = Math.round(subtotal * appliedDiscount / 100)
  const tax = Math.round((subtotal - discount) * 0.18)
  const total = subtotal - discount + tax

  const applyCoupon = () => {
    if (coupon.toUpperCase() === 'LEARN20') {
      setAppliedDiscount(20)
      toast.success('Coupon LEARN20 applied — 20% off')
    } else {
      toast.error('Invalid coupon')
    }
  }

  return (
    <CandidatePortalLayout title="Cart" subtitle={`${items.length} item${items.length !== 1 ? 's' : ''} ready to checkout`}>
      {items.length === 0 ? (
        <Card><CardContent className="p-12 text-center">
          <ShoppingCart className="h-12 w-12 mx-auto mb-3 text-muted-foreground/30" />
          <p className="text-sm font-medium">Your cart is empty</p>
          <Button asChild className="mt-4"><Link to="/candidate/courses">Browse courses</Link></Button>
        </CardContent></Card>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-3">
            {items.map((c) => (
              <Card key={c.id}>
                <CardContent className="p-4 flex gap-4">
                  <div
                    className="h-16 w-24 rounded-md flex items-center justify-center text-white shrink-0"
                    style={{ background: `linear-gradient(135deg, ${c.thumbColor}, ${c.thumbColor}aa)` }}
                  >
                    <Award className="h-5 w-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <Link to={`/candidate/courses/${c.id}`} className="text-sm font-semibold hover:text-primary">{c.title}</Link>
                    <p className="text-[10px] text-muted-foreground">by {c.tutor} · {c.lessons} lessons · {c.hours}h</p>
                    <Badge variant="outline" className="text-[10px] mt-1.5">{c.level}</Badge>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-base font-bold">₹{c.price}</p>
                    <Button size="icon-sm" variant="ghost" className="text-destructive mt-1" onClick={() => setItems(items.filter(x => x.id !== c.id))}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
            <Card className="bg-primary/5 border-primary/30">
              <CardContent className="p-4 flex items-center gap-3 text-xs">
                <Gift className="h-4 w-4 text-primary" />
                <p>Add 1 more course and save an extra 10% on your bundle</p>
                <Button size="sm" variant="outline" className="ml-auto h-7 text-xs" asChild><Link to="/candidate/courses">Browse</Link></Button>
              </CardContent>
            </Card>
          </div>

          <Card className="h-fit lg:sticky lg:top-20">
            <CardHeader className="pb-2"><CardTitle className="text-sm">Order summary</CardTitle></CardHeader>
            <CardContent className="space-y-3 text-xs">
              <div className="flex gap-2">
                <Input value={coupon} onChange={(e) => setCoupon(e.target.value)} placeholder="Coupon code" className="h-9 text-xs" />
                <Button size="sm" onClick={applyCoupon}>Apply</Button>
              </div>
              {appliedDiscount > 0 && (
                <div className="flex items-center gap-2 p-2 bg-green-500/10 border border-green-500/30 rounded text-green-700 dark:text-green-400 text-[10px]">
                  <CheckCircle2 className="h-3.5 w-3.5" /> {appliedDiscount}% off applied
                </div>
              )}
              <Separator />
              <Row label="Subtotal" value={`₹${subtotal}`} />
              {discount > 0 && <Row label="Discount" value={`-₹${discount}`} className="text-green-600" />}
              <Row label="GST (18%)" value={`₹${tax}`} muted />
              <Separator />
              <Row label="Total" value={`₹${total}`} bold />
              <Button className="w-full" asChild>
                <Link to="/candidate/checkout"><Lock className="h-3.5 w-3.5 mr-1.5" />Checkout securely</Link>
              </Button>
              <p className="text-[10px] text-muted-foreground text-center">7-day money back guarantee · Lifetime access</p>
            </CardContent>
          </Card>
        </div>
      )}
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
