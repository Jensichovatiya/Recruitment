import { useState, useEffect } from 'react'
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

const STATS_META = [
  { key: 'lifetimeEarnings', label: 'Lifetime earnings', sub: 'After platform fee', icon: DollarSign },
  { key: 'thisMonth', label: 'This month', sub: '+18% MoM', icon: TrendingUp },
  { key: 'availableBalance', label: 'Available balance', sub: 'Withdrawable now', icon: Wallet },
  { key: 'pending', label: 'Pending', sub: 'Clears in 7 days', icon: Calendar },
]

const STATUS_STYLE = {
  paid: 'bg-green-500/15 text-green-700 dark:text-green-400 border-green-500/30',
  processing: 'bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/30',
  issued: 'bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/30',
}



const getDynamicTutorId = (): string => {
  if (typeof window === 'undefined') return '1'
  const params = new URLSearchParams(window.location.search)
  const queryId = params.get('tutorId')
  if (queryId) {
    window.localStorage.setItem('tutorId', queryId)
    return queryId
  }
  const savedId = window.localStorage.getItem('tutorId')
  if (savedId) return savedId

  const authRaw = window.localStorage.getItem('auth')
  if (authRaw) {
    try {
      const parsed = JSON.parse(authRaw)
      if (parsed?.userId) {
        return parsed.userId.toString()
      }
    } catch {}
  }
  return '1'
}

export default function TutorEarningsPage() {
  const navigate = useNavigate()
  const tutorId = getDynamicTutorId()
  const [summary, setSummary] = useState<any>(null)
  const [revenueByCourse, setRevenueByCourse] = useState<any[]>([])
  const [transactions, setTransactions] = useState<any[]>([])
  const [recentPayouts, setRecentPayouts] = useState<any[]>([])
  const [payoutMethods, setPayoutMethods] = useState<any[]>([])
  const [recentInvoices, setRecentInvoices] = useState<any[]>([])

  useEffect(() => {
    const fetchEarnings = async () => {
      try {
        const response = await fetch(`${import.meta.env.VITE_TUTOR_API_URL}/api/Earnings/GetAll/${tutorId}`)
        const data = await response.json()
        if (data.success) {
          setSummary(data.data.summary)
          setRevenueByCourse(data.data.revenueByCourse)
          setTransactions(data.data.transactions)
          setRecentPayouts(data.data.recentPayouts)
        }
      } catch (error) {
        console.error('Error fetching earnings:', error)
      }
    }
    fetchEarnings()
  }, [tutorId])

  useEffect(() => {
    const fetchMethods = async () => {
      try {
        const response = await fetch(`${import.meta.env.VITE_TUTOR_API_URL}/api/Payout/GetMethods/${tutorId}`)
        const data = await response.json()
        if (data.success) {
          setPayoutMethods(data.data)
        }
      } catch (error) {
        console.error('Error fetching payout methods:', error)
      }
    }
    fetchMethods()
  }, [tutorId])

  useEffect(() => {
    const fetchInvoices = async () => {
      try {
        const response = await fetch(`${import.meta.env.VITE_TUTOR_API_URL}/api/Invoice/GetAll/${tutorId}`)
        const data = await response.json()
        if (data.success && data.data) {
          const mapped = data.data.slice(0, 3).map((inv: any) => ({
            id: inv.id,
            number: inv.number,
            date: inv.issuedAt,
            amount: inv.total,
            status: inv.status
          }))
          setRecentInvoices(mapped)
        }
      } catch (e) {
        console.error('Error fetching recent invoices:', e)
      }
    }
    fetchInvoices()
  }, [tutorId])


  const downloadStatement = () => {
    const headers = ['Txn ID', 'Date', 'Course', 'Student', 'Gross (₹)', 'Platform fee (₹)', 'Net (₹)']
    const rows = transactions.map((t: any) => [t.id, t.when, t.course, t.student, t.amount, t.fee, t.net].join(','))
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
            <Wallet className="mr-1.5 h-3.5 w-3.5" />Withdraw ₹{summary?.availableBalance?.toLocaleString() || '0'}
          </Button>
        </div>
      }
    >
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 mb-6">
        {STATS_META.map((s) => {
          const Icon = s.icon
          const value = summary ? summary[s.key] : 0
          return (
            <Card key={s.label}>
              <CardContent className="p-4 flex items-center gap-3">
                <div className="h-9 w-9 rounded-md bg-primary/10 text-primary flex items-center justify-center"><Icon className="h-4 w-4" /></div>
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">{s.label}</p>
                  <p className="text-lg font-bold leading-tight">₹{value.toLocaleString()}</p>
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
            {revenueByCourse.map((r) => (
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
            {payoutMethods.length > 0 ? payoutMethods.map((m) => (
              <div key={m.id} className={`p-3 rounded-md border ${m.isDefault ? 'bg-muted/30' : ''}`}>
                <p className="text-xs font-medium">{m.label}</p>
                <p className="text-[10px] text-muted-foreground">{m.isDefault ? 'Default · ' : ''}{(m?.label || '').startsWith('UPI') ? 'Instant payout' : '2 day settlement'}</p>
              </div>
            )) : (
              <div className="text-xs text-muted-foreground text-center py-4">No payout methods added</div>
            )}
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
                  {transactions.map((t) => (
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
                  {recentPayouts.map((p) => (
                    <tr key={p.id} className="border-b last:border-0 text-xs cursor-pointer hover:bg-muted/30" onClick={() => navigate('/tutor/payouts')}>
                      <td className="px-4 py-3 font-mono text-[10px]">{p.id}</td>
                      <td className="px-4 py-3">{p.date}</td>
                      <td className="px-4 py-3 text-muted-foreground">{p.method}</td>
                      <td className="px-4 py-3 text-right font-semibold">₹{p.amount.toLocaleString()}</td>
                      <td className="px-4 py-3">
                        <Badge variant="outline" className={`text-[10px] ${STATUS_STYLE[p.status as keyof typeof STATUS_STYLE]}`}>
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
                  {recentInvoices.map((inv) => (
                    <tr key={inv.id} className="border-b last:border-0 text-xs cursor-pointer hover:bg-muted/30" onClick={() => navigate('/tutor/invoices')}>
                      <td className="px-4 py-3 font-mono text-[10px]">{inv.number}</td>
                      <td className="px-4 py-3">{inv.date}</td>
                      <td className="px-4 py-3 text-right font-semibold">₹{inv.amount.toLocaleString()}</td>
                      <td className="px-4 py-3">
                        <Badge variant="outline" className={`text-[10px] ${STATUS_STYLE[inv.status as keyof typeof STATUS_STYLE]}`}>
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
