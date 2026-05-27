import { Link, useNavigate } from 'react-router-dom'
import {
  DollarSign, TrendingUp, Wallet, Download, Calendar, Receipt,
  CreditCard, ChevronRight, BookOpen,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Progress } from '@/components/ui/progress'
import { TutorPortalLayout } from '@/components/layout/tutor-portal-layout'
import { Separator } from '@/components/ui/separator'
import { toast } from 'sonner'

const STATS = [
  { label: 'Lifetime earnings', value: '₹4,82,300', sub: 'After platform fee', icon: DollarSign },
  { label: 'This month', value: '₹68,420', sub: '+18% MoM', icon: TrendingUp },
  { label: 'Available balance', value: '₹52,180', sub: 'Withdrawable now', icon: Wallet },
  { label: 'Pending', value: '₹16,240', sub: 'Clears in 7 days', icon: Calendar },
]

const REVENUE_BY_COURSE = [
  { title: 'React.js — From Zero to Pro', amount: 218400, pct: 45 },
  { title: 'TypeScript Deep Dive', amount: 97200, pct: 20 },
  { title: 'System Design Foundations', amount: 62500, pct: 13 },
  { title: 'Other courses', amount: 104200, pct: 22 },
]

const RECENT_PAYOUTS = [
  { id: 'PO-1029', date: 'Apr 28, 2026', amount: 64200, method: 'UPI · jane@oksbi', status: 'paid' as const },
  { id: 'PO-1028', date: 'Mar 28, 2026', amount: 58400, method: 'Bank · HDFC ****8821', status: 'paid' as const },
  { id: 'PO-1030', date: 'May 9, 2026', amount: 16240, method: 'UPI · jane@oksbi', status: 'processing' as const },
]

const RECENT_INVOICES = [
  { id: 'inv1', number: 'TKR/2026-27/00042', date: 'Apr 28, 2026', amount: 26514, status: 'paid' as const },
  { id: 'inv4', number: 'TKR/2026-27/00059', date: 'May 9, 2026', amount: 8212, status: 'issued' as const },
  { id: 'inv2', number: 'TKR/2026-27/00031', date: 'Mar 28, 2026', amount: 23576, status: 'paid' as const },
]

const TRANSACTIONS = [
  { id: 'TX-2231', when: '2h ago', course: 'React.js Pro', student: 'Aisha N.', amount: 1399, fee: -420, net: 979 },
  { id: 'TX-2230', when: '5h ago', course: 'TypeScript Deep Dive', student: 'Vikram T.', amount: 1499, fee: -450, net: 1049 },
  { id: 'TX-2229', when: '12h ago', course: 'React.js Pro', student: 'Priya M.', amount: 1399, fee: -420, net: 979 },
  { id: 'TX-2228', when: '1d ago', course: 'System Design', student: 'Karan M.', amount: 2499, fee: -750, net: 1749 },
  { id: 'TX-2227', when: '1d ago', course: 'TypeScript Deep Dive', student: 'Sneha R.', amount: 1499, fee: -450, net: 1049 },
]

const STATUS_STYLE = {
  paid: 'bg-green-500/15 text-green-700 dark:text-green-400 border-green-500/30',
  processing: 'bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/30',
  issued: 'bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/30',
}

export default function TutorEarningsPage() {
  const navigate = useNavigate()

  const downloadStatement = () => {
    const headers = ['Txn ID', 'Date', 'Course', 'Student', 'Gross (₹)', 'Platform fee (₹)', 'Net (₹)']
    const rows = TRANSACTIONS.map(t => [t.id, t.when, t.course, t.student, t.amount, t.fee, t.net].join(','))
    const csv = [headers.join(','), ...rows].join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `tutor-statement-${new Date().toISOString().slice(0, 7)}.csv`
    a.click()
    URL.revokeObjectURL(url)
    toast.success('Statement downloaded')
  }

  return (
    <TutorPortalLayout
      title="Earnings"
      subtitle="Revenue, payouts, and your financial health"
      actions={
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={downloadStatement}>
            <Download className="mr-1.5 h-3.5 w-3.5" />Statement
          </Button>
          <Button size="sm" onClick={() => navigate('/tutor/payouts')}>
            <Wallet className="mr-1.5 h-3.5 w-3.5" />Withdraw ₹52,180
          </Button>
        </div>
      }
    >
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 mb-6">
        {STATS.map((s) => {
          const Icon = s.icon
          return (
            <Card key={s.label}>
              <CardContent className="p-4 flex items-center gap-3">
                <div className="h-9 w-9 rounded-md bg-primary/10 text-primary flex items-center justify-center"><Icon className="h-4 w-4" /></div>
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">{s.label}</p>
                  <p className="text-lg font-bold leading-tight">{s.value}</p>
                  <p className="text-[10px] text-muted-foreground">{s.sub}</p>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-3 mb-6">
        <Card className="lg:col-span-2">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <CardTitle className="text-sm flex items-center gap-2"><BookOpen className="h-4 w-4" />Revenue by course</CardTitle>
            <Button variant="ghost" size="sm" className="h-7 text-[10px]" asChild>
              <Link to="/tutor/analytics">View analytics<ChevronRight className="h-3 w-3 ml-0.5" /></Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {REVENUE_BY_COURSE.map((r) => (
              <div key={r.title}>
                <div className="flex items-center justify-between mb-1">
                  <p className="text-xs font-medium">{r.title}</p>
                  <p className="text-xs font-semibold">₹{r.amount.toLocaleString()}</p>
                </div>
                <Progress value={r.pct} className="h-1.5" />
                <p className="text-[10px] text-muted-foreground mt-0.5">{r.pct}% of total</p>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-sm flex items-center gap-2"><CreditCard className="h-4 w-4" />Payout method</CardTitle>
            <Button variant="ghost" size="sm" className="h-7 text-[10px]" asChild>
              <Link to="/tutor/payouts">Manage<ChevronRight className="h-3 w-3 ml-0.5" /></Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="p-3 rounded-md border bg-muted/30">
              <p className="text-xs font-medium">UPI · jane@oksbi</p>
              <p className="text-[10px] text-muted-foreground">Default · Instant payout</p>
            </div>
            <div className="p-3 rounded-md border">
              <p className="text-xs font-medium">Bank · HDFC ****8821</p>
              <p className="text-[10px] text-muted-foreground">2 day settlement</p>
            </div>
            <Separator />
            <div className="text-[10px] text-muted-foreground space-y-1">
              <p>Schedule: <span className="text-foreground">Monthly · 28th</span></p>
              <p>Min payout: <span className="text-foreground">₹1,000</span></p>
              <p>Tax: <span className="text-foreground">TDS deducted at source</span></p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="transactions" className="mt-2">
        <TabsList>
          <TabsTrigger value="transactions" className="text-xs">Transactions</TabsTrigger>
          <TabsTrigger value="payouts" className="text-xs">Recent payouts</TabsTrigger>
          <TabsTrigger value="invoices" className="text-xs">Recent invoices</TabsTrigger>
        </TabsList>

        <TabsContent value="transactions" className="mt-3">
          <Card>
            <CardContent className="p-0">
              <table className="w-full">
                <thead className="bg-muted/40 border-b">
                  <tr className="text-left text-[10px] uppercase text-muted-foreground">
                    <th className="px-4 py-2.5">Txn</th>
                    <th className="px-4 py-2.5">Course</th>
                    <th className="px-4 py-2.5">Student</th>
                    <th className="px-4 py-2.5 text-right">Amount</th>
                    <th className="px-4 py-2.5 text-right">Fee</th>
                    <th className="px-4 py-2.5 text-right">Net</th>
                    <th className="px-4 py-2.5">When</th>
                  </tr>
                </thead>
                <tbody>
                  {TRANSACTIONS.map((t) => (
                    <tr key={t.id} className="border-b last:border-0 text-xs">
                      <td className="px-4 py-3 font-mono text-[10px]">{t.id}</td>
                      <td className="px-4 py-3">{t.course}</td>
                      <td className="px-4 py-3 text-muted-foreground">{t.student}</td>
                      <td className="px-4 py-3 text-right">₹{t.amount}</td>
                      <td className="px-4 py-3 text-right text-destructive">{t.fee}</td>
                      <td className="px-4 py-3 text-right font-semibold text-green-600 dark:text-green-400">+₹{t.net}</td>
                      <td className="px-4 py-3 text-muted-foreground">{t.when}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="payouts" className="mt-3">
          <Card>
            <CardContent className="p-0">
              <table className="w-full">
                <thead className="bg-muted/40 border-b">
                  <tr className="text-left text-[10px] uppercase text-muted-foreground">
                    <th className="px-4 py-2.5">Payout ID</th>
                    <th className="px-4 py-2.5">Date</th>
                    <th className="px-4 py-2.5">Method</th>
                    <th className="px-4 py-2.5 text-right">Amount</th>
                    <th className="px-4 py-2.5">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {RECENT_PAYOUTS.map((p) => (
                    <tr key={p.id} className="border-b last:border-0 text-xs cursor-pointer hover:bg-muted/30" onClick={() => navigate('/tutor/payouts')}>
                      <td className="px-4 py-3 font-mono text-[10px]">{p.id}</td>
                      <td className="px-4 py-3">{p.date}</td>
                      <td className="px-4 py-3 text-muted-foreground">{p.method}</td>
                      <td className="px-4 py-3 text-right font-semibold">₹{p.amount.toLocaleString()}</td>
                      <td className="px-4 py-3">
                        <Badge variant="outline" className={`text-[10px] ${STATUS_STYLE[p.status]}`}>
                          {p.status === 'paid' ? 'Paid' : 'Processing'}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="border-t p-3 text-center">
                <Button variant="ghost" size="sm" className="text-xs" asChild>
                  <Link to="/tutor/payouts">View all payouts<ChevronRight className="h-3 w-3 ml-0.5" /></Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="invoices" className="mt-3">
          <Card>
            <CardContent className="p-0">
              <table className="w-full">
                <thead className="bg-muted/40 border-b">
                  <tr className="text-left text-[10px] uppercase text-muted-foreground">
                    <th className="px-4 py-2.5">Invoice #</th>
                    <th className="px-4 py-2.5">Date</th>
                    <th className="px-4 py-2.5 text-right">Amount</th>
                    <th className="px-4 py-2.5">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {RECENT_INVOICES.map((inv) => (
                    <tr key={inv.id} className="border-b last:border-0 text-xs cursor-pointer hover:bg-muted/30" onClick={() => navigate('/tutor/invoices')}>
                      <td className="px-4 py-3 font-mono text-[10px]">{inv.number}</td>
                      <td className="px-4 py-3">{inv.date}</td>
                      <td className="px-4 py-3 text-right font-semibold">₹{inv.amount.toLocaleString()}</td>
                      <td className="px-4 py-3">
                        <Badge variant="outline" className={`text-[10px] ${STATUS_STYLE[inv.status]}`}>
                          {inv.status === 'paid' ? 'Paid' : 'Issued'}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="border-t p-3 text-center">
                <Button variant="ghost" size="sm" className="text-xs" asChild>
                  <Link to="/tutor/invoices"><Receipt className="h-3 w-3 mr-1" />View all invoices<ChevronRight className="h-3 w-3 ml-0.5" /></Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </TutorPortalLayout>
  )
}
