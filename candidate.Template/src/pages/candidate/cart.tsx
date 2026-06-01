import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  ShoppingCart, Trash2, Lock,
  Award, Gift,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { CandidatePortalLayout } from '@/components/layout/candidate-portal-layout'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

import { useDynamicCandidateId } from '@/hooks/use-dynamic-candidate'

export default function CartPage() {
  const candidateId = useDynamicCandidateId()
  const [items, setItems] = useState<any[]>([])
  const [coupon, setCoupon] = useState('')
  const [summary, setSummary] = useState({
    subtotal: 0,
    discount: 0,
    tax: 0,
    total: 0,
    couponMessage: '',
    isValidCoupon: false
  })

  const fetchCartData = (code?: string) => {
    if (!candidateId) return
    fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Course/GetCartSummary/${candidateId}${code ? `?couponCode=${code}` : ''}`)
      .then(res => res.json())
      .then(resData => {
        if (resData.success) {
          setSummary(resData.data.summary)
          setItems(resData.data.items)
          if (code && !resData.data.summary.isValidCoupon) {
            toast.error(resData.data.summary.couponMessage || 'Invalid coupon')
          } else if (code && resData.data.summary.isValidCoupon) {
            toast.success('Coupon applied!')
          }
        }
      })
      .catch(err => console.error("Error fetching cart summary:", err))
  }

  useEffect(() => {
    if (!candidateId) return
    fetchCartData()
  }, [candidateId])

  const removeItem = (id: string) => {
    if (!candidateId) return
    fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Course/RemoveFromCart?candidateId=${candidateId}&courseId=${id}`, {
      method: 'DELETE'
    })
      .then(res => res.json())
      .then(resData => {
        if (resData.success) {
          fetchCartData(summary.isValidCoupon ? coupon : undefined)
          toast.success('Item removed')
        } else {
          toast.error(resData.message || 'Failed to remove item')
        }
      })
      .catch(err => console.error("Error removing item:", err))
  }

  const subtotal = summary.subtotal
  const discount = summary.discount
  const tax = summary.tax
  const total = summary.total

  const applyCoupon = () => {
    if (!coupon) return
    fetchCartData(coupon)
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
                    <Button size="icon-sm" variant="ghost" className="text-destructive mt-1" onClick={() => removeItem(c.id)}>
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
              {summary.couponMessage && (
                <p className={cn("text-[10px]", summary.isValidCoupon ? "text-green-500" : "text-destructive")}>
                  {summary.couponMessage}
                </p>
              )}
              <Separator />
              <Row label="Subtotal" value={`₹${subtotal.toLocaleString()}`} />
              {discount > 0 && <Row label="Discount" value={`-₹${discount.toLocaleString()}`} className="text-green-600" />}
              <Row label="GST (18%)" value={`₹${tax.toLocaleString()}`} muted />
              <Separator />
              <Row label="Total" value={`₹${total.toLocaleString()}`} bold />
              <Button className="w-full" asChild>
                <Link to={summary.isValidCoupon ? `/candidate/checkout?coupon=${coupon}` : '/candidate/checkout'}>
                  <Lock className="h-3.5 w-3.5 mr-1.5" />Checkout securely
                </Link>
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

