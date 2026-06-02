import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Wallet, Download, Search, Filter, MoreVertical, ArrowDownToLine,
  CheckCircle2, Clock, XCircle, AlertCircle, CreditCard, Plus,
  RefreshCw, Eye, IndianRupee, Calendar, Building2,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { TutorPortalLayout } from '@/components/layout/tutor-portal-layout'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

export type PayoutStatus = 'paid' | 'processing' | 'scheduled' | 'failed'
export type PayoutMethod = 'upi' | 'bank'

export interface PayoutMethodConfig {
  id: string
  type: PayoutMethod
  label: string
  detail: string
  isDefault: boolean
  settlementDays: number
  accountHolder?: string
  bankName?: string
  accountNumber?: string
  ifsc?: string
  upiId?: string
}

export interface Payout {
  id: string
  date: string
  periodStart: string
  periodEnd: string
  amount: number
  methodId: string
  methodLabel: string
  status: PayoutStatus
  txnCount: number
  grossSales: number
  platformFee: number
  tdsWithheld: number
  failureReason?: string
}


const MIN_PAYOUT = 1000



const STATUS_META: Record<PayoutStatus, { label: string; cls: string; icon: React.ComponentType<{ className?: string }> }> = {
  paid: { label: 'Paid', cls: 'bg-green-500/15 text-green-700 dark:text-green-400 border-green-500/30', icon: CheckCircle2 },
  processing: { label: 'Processing', cls: 'bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/30', icon: Clock },
  scheduled: { label: 'Scheduled', cls: 'bg-purple-500/15 text-purple-700 dark:text-purple-400 border-purple-500/30', icon: Calendar },
  failed: { label: 'Failed', cls: 'bg-destructive/15 text-destructive border-destructive/30', icon: XCircle },
}

export default function TutorPayoutsPage() {
  const [payouts, setPayouts] = useState<Payout[]>([])
  const [methods, setMethods] = useState<PayoutMethodConfig[]>([])
  const [availableBalance, setAvailableBalance] = useState(52180)
  const [tab, setTab] = useState('all')
  const [search, setSearch] = useState('')
  const [withdrawOpen, setWithdrawOpen] = useState(false)
  const [detailPayout, setDetailPayout] = useState<Payout | null>(null)
  const [addMethodOpen, setAddMethodOpen] = useState(false)
  
  // Dynamic payout methods from gateway config
  const [dynamicMethods, setDynamicMethods] = useState<any[]>([])

  const fetchPayouts = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/Payout/GetAll/1`) // Using TutorID = 1
      const data = await response.json()
      if (data.success) {
        setPayouts(data.data.payouts)
        setMethods(data.data.methods)
        setAvailableBalance(data.data.summary.availableBalance)
      }
    } catch (error) {
      console.error('Error fetching payouts:', error)
    }
  }

  const fetchGatewayConfig = async () => {
    try {
      // Fetch gateway config from candidate API (same as checkout)
      const res = await fetch(`http://localhost:5157/api/Payment/GetActiveGateway`)
      const data = await res.json()
      if (data.success && data.data) {
        const enabled = data.data.enabledMethods?.filter((m: any) => m.isEnabled) || []
        setDynamicMethods(enabled)
      }
    } catch (error) {
      console.error('Error fetching gateway config:', error)
    }
  }

  useEffect(() => {
    fetchPayouts()
    fetchGatewayConfig()
  }, [])

  const filtered = useMemo(() => payouts.filter(p => {

    if (tab !== 'all' && p.status !== tab) return false
    if (search && !p.id.toLowerCase().includes(search.toLowerCase()) && !p.methodLabel.toLowerCase().includes(search.toLowerCase())) return false
    return true
  }), [payouts, tab, search])

  const stats = useMemo(() => ({
    paidTotal: payouts.filter(p => p.status === 'paid').reduce((s, p) => s + p.amount, 0),
    processingTotal: payouts.filter(p => p.status === 'processing').reduce((s, p) => s + p.amount, 0),
    nextScheduled: payouts.find(p => p.status === 'scheduled'),
  }), [payouts])

  const handleWithdraw = async (amount: number, methodId: string) => {
    const method = methods.find(m => m.id?.toString() === methodId)
    if (!method) return
    
    if (amount < MIN_PAYOUT) { toast.error(`Minimum payout is ₹${MIN_PAYOUT.toLocaleString()}`); return }
    if (amount > availableBalance) { toast.error('Insufficient balance'); return }
    
    const numericMethodId = methodId.replace('m', '')
    const tdsWithheld = Math.round(amount * 0.01) // 1% TDS
    
    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/Payout/Withdraw`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tutorId: 1,
          amount: amount,
          methodId: numericMethodId,
          tdsWithheld: tdsWithheld
        })
      })
      const data = await response.json()
      if (data.success) {
        toast.success(`Withdrawal of ₹${amount.toLocaleString()} initiated to ${method.label}`)
        setWithdrawOpen(false)
        fetchPayouts()
      } else {
        toast.error(data.message || 'Failed to initiate withdrawal')
      }
    } catch (error) {
      console.error('Error withdrawing:', error)
      toast.error('Error withdrawing')
    }
  }

  const handleRetry = (id: string) => {
    setPayouts(prev => prev.map(p => p.id === id ? { ...p, status: 'processing', failureReason: undefined } : p))
    toast.success(`Retrying payout ${id}`)
  }

  const handleDownloadReceipt = (p: Payout) => {
    const lines = [
      `Tracket — Payout Receipt`,
      `─────────────────────────────`,
      `Payout ID: ${p.id}`,
      `Date: ${p.date}`,
      `Period: ${p.periodStart} to ${p.periodEnd}`,
      `Method: ${p.methodLabel}`,
      `Status: ${STATUS_META[p.status].label}`,
      ``,
      `Gross sales:      ₹${p.grossSales.toLocaleString()}`,
      `Platform fee:    -₹${p.platformFee.toLocaleString()}`,
      `TDS u/s 194O:    -₹${p.tdsWithheld.toLocaleString()}`,
      `─────────────────────────────`,
      `Net paid out:     ₹${p.amount.toLocaleString()}`,
    ].join('\n')
    const blob = new Blob([lines], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${p.id}-receipt.txt`
    a.click()
    URL.revokeObjectURL(url)
    toast.success(`Receipt for ${p.id} downloaded`)
  }

  const handleAddMethod = async (m: PayoutMethodConfig) => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/Payout/UpsertMethod`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...m, tutorId: 1 })
      })
      const data = await response.json()
      if (data.success) {
        toast.success(`${m.label} added`)
        setAddMethodOpen(false)
        setMethods(prev => [...prev.map(x => m.isDefault ? { ...x, isDefault: false } : x), { ...m, id: `m${data.data}` }])
      } else {
        toast.error(data.message || 'Failed to add method')
      }
    } catch (error) {
      console.error('Error adding method:', error)
      toast.error('Error adding method')
    }
  }

  const handleSetDefault = (id: string) => {
    setMethods(prev => prev.map(m => ({ ...m, isDefault: m.id?.toString() === id })))
    toast.success('Default payout method updated')
  }

  const handleRemoveMethod = async (id: string) => {
    const m = methods.find(x => x.id?.toString() === id)
    if (m?.isDefault) { toast.error('Cannot remove default method — set another as default first'); return }
    
    const numericId = id.replace('m', '')
    
    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/Payout/DeleteMethod/${numericId}/1`, {
        method: 'DELETE'
      })
      const data = await response.json()
      if (data.success) {
        setMethods(prev => prev.filter(x => x.id !== id))
        toast.success('Payout method removed')
      } else {
        toast.error(data.message || 'Failed to remove method')
      }
    } catch (error) {
      console.error('Error removing method:', error)
      toast.error('Error removing method')
    }
  }

  const handleViewDetails = async (id: string) => {
    const numericId = id.replace('PO-', '')
    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/Payout/GetById/${numericId}`)
      const data = await response.json()
      if (data.success) {
        setDetailPayout(data.data)
      } else {
        toast.error(data.message || 'Failed to fetch payout details')
      }
    } catch (error) {
      console.error('Error fetching payout details:', error)
      toast.error('Error fetching payout details')
    }
  }

  return (
    <TutorPortalLayout
      title="Payouts"
      subtitle="Withdrawals to your bank account or UPI"
      actions={
        <Button size="sm" onClick={() => setWithdrawOpen(true)} disabled={availableBalance < MIN_PAYOUT}>
          <Wallet className="mr-1.5 h-3.5 w-3.5" />Withdraw ₹{availableBalance.toLocaleString()}
        </Button>
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 mb-5">
        <StatCard label="Available now" value={`₹${availableBalance.toLocaleString()}`} sub="Withdrawable balance" icon={<Wallet className="h-4 w-4" />} highlight />
        <StatCard label="Paid lifetime" value={`₹${stats.paidTotal.toLocaleString()}`} sub={`${payouts.filter(p => p.status === 'paid').length} successful payouts`} icon={<CheckCircle2 className="h-4 w-4" />} />
        <StatCard label="In transit" value={`₹${stats.processingTotal.toLocaleString()}`} sub="Processing right now" icon={<Clock className="h-4 w-4" />} />
        <StatCard label="Next scheduled" value={stats.nextScheduled ? stats.nextScheduled.date : '—'} sub={stats.nextScheduled ? 'Auto-payout' : 'No payout scheduled'} icon={<Calendar className="h-4 w-4" />} />
      </div>

      <div className="grid lg:grid-cols-3 gap-5 mb-5">
        <div className="lg:col-span-2">
          <Tabs value={tab} onValueChange={setTab} className="mb-3">
            <TabsList>
              <TabsTrigger value="all" className="text-xs">All ({payouts.length})</TabsTrigger>
              <TabsTrigger value="paid" className="text-xs">Paid ({payouts.filter(p => p.status === 'paid').length})</TabsTrigger>
              <TabsTrigger value="processing" className="text-xs">Processing ({payouts.filter(p => p.status === 'processing').length})</TabsTrigger>
              <TabsTrigger value="scheduled" className="text-xs">Scheduled ({payouts.filter(p => p.status === 'scheduled').length})</TabsTrigger>
              <TabsTrigger value="failed" className="text-xs">Failed ({payouts.filter(p => p.status === 'failed').length})</TabsTrigger>
            </TabsList>
          </Tabs>

          <Card className="mb-3">
            <CardContent className="p-3">
              <div className="relative">
                <Search className="h-3.5 w-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by ID or method…" className="h-9 pl-8 text-xs" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-0">
              {filtered.length === 0 ? (
                <div className="p-12 text-center">
                  <Filter className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
                  <p className="text-sm text-muted-foreground">No payouts match this filter</p>
                </div>
              ) : (
                <table className="w-full">
                  <thead className="bg-muted/40 border-b">
                    <tr className="text-left text-[10px] uppercase text-muted-foreground">
                      <th className="px-4 py-2.5">Payout ID</th>
                      <th className="px-4 py-2.5">Date</th>
                      <th className="px-4 py-2.5">Method</th>
                      <th className="px-4 py-2.5 text-right">Amount</th>
                      <th className="px-4 py-2.5">Status</th>
                      <th className="px-4 py-2.5 w-10"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map(p => {
                      const StatusIcon = STATUS_META[p.status].icon
                      return (
                        <tr key={p.id} className="border-b last:border-0 text-xs hover:bg-muted/30 cursor-pointer" onClick={() => handleViewDetails(p.id)}>
                          <td className="px-4 py-3 font-mono text-[10px]">{p.id}</td>
                          <td className="px-4 py-3">{p.date}</td>
                          <td className="px-4 py-3 text-muted-foreground">{p.methodLabel}</td>
                          <td className="px-4 py-3 text-right font-semibold">{p.amount > 0 ? `₹${p.amount.toLocaleString()}` : '—'}</td>
                          <td className="px-4 py-3">
                            <Badge variant="outline" className={cn('text-[10px] gap-1', STATUS_META[p.status].cls)}>
                              <StatusIcon className="h-3 w-3" />{STATUS_META[p.status].label}
                            </Badge>
                            {p.status === 'failed' && p.failureReason && (
                              <div className="text-[10px] text-destructive mt-1 max-w-[150px] truncate" title={p.failureReason}>
                                {p.failureReason}
                              </div>
                            )}
                          </td>
                          <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button size="icon-sm" variant="ghost"><MoreVertical className="h-4 w-4" /></Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem className="text-xs" onClick={() => handleViewDetails(p.id)}>
                                  <Eye className="h-3.5 w-3.5 mr-2" />View details
                                </DropdownMenuItem>
                                {p.status === 'paid' && (
                                  <DropdownMenuItem className="text-xs" onClick={() => handleDownloadReceipt(p)}>
                                    <Download className="h-3.5 w-3.5 mr-2" />Download receipt
                                  </DropdownMenuItem>
                                )}
                                {p.status === 'failed' && (
                                  <DropdownMenuItem className="text-xs" onClick={() => handleRetry(p.id)}>
                                    <RefreshCw className="h-3.5 w-3.5 mr-2" />Retry payout
                                  </DropdownMenuItem>
                                )}
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <CardTitle className="text-sm flex items-center gap-2"><CreditCard className="h-4 w-4" />Payout methods</CardTitle>
              <Button size="icon-sm" variant="ghost" onClick={() => setAddMethodOpen(true)}><Plus className="h-3.5 w-3.5" /></Button>
            </CardHeader>
            <CardContent className="space-y-2">
              {methods.map(m => (
                <div key={m.id} className={cn('p-3 rounded-md border', m.isDefault && 'bg-primary/5 border-primary/30')}>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <p className="text-xs font-medium truncate">{m.label}</p>
                        {m.isDefault && <Badge variant="outline" className="text-[9px] py-0 h-4">Default</Badge>}
                      </div>
                      <p className="text-[10px] text-muted-foreground">{m.detail}</p>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button size="icon-sm" variant="ghost" className="h-6 w-6"><MoreVertical className="h-3 w-3" /></Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        {!m.isDefault && (
                          <DropdownMenuItem className="text-xs" onClick={() => handleSetDefault(m.id)}>
                            <CheckCircle2 className="h-3.5 w-3.5 mr-2" />Set as default
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuItem className="text-xs text-destructive" onClick={() => handleRemoveMethod(m.id)}>
                          <XCircle className="h-3.5 w-3.5 mr-2" />Remove
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              ))}
              <Button variant="outline" size="sm" className="w-full" onClick={() => setAddMethodOpen(true)}>
                <Plus className="h-3 w-3 mr-1" />Add payout method
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm">Payout settings</CardTitle></CardHeader>
            <CardContent className="space-y-2 text-[11px]">
              <SettingsRow label="Schedule" value="Monthly · 28th" />
              <SettingsRow label="Min payout" value={`₹${MIN_PAYOUT.toLocaleString()}`} />
              <SettingsRow label="TDS rate" value="1% (u/s 194O)" />
              <SettingsRow label="Auto-withhold" value="On" />
              <Separator className="my-2" />
              <p className="text-[10px] text-muted-foreground">
                TDS is deducted on gross sales and remitted to the government on your behalf. You'll receive Form 26AS credit.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      <WithdrawSheet
        open={withdrawOpen}
        availableBalance={availableBalance}
        methods={methods}
        onClose={() => setWithdrawOpen(false)}
        onConfirm={handleWithdraw}
      />

      <PayoutDetailSheet
        payout={detailPayout}
        onClose={() => setDetailPayout(null)}
        onRetry={handleRetry}
        onDownload={handleDownloadReceipt}
      />

      <AddMethodSheet
        open={addMethodOpen}
        existingCount={methods.length}
        dynamicMethods={dynamicMethods}
        onClose={() => setAddMethodOpen(false)}
        onAdd={handleAddMethod}
      />
    </TutorPortalLayout>
  )
}

function StatCard({ label, value, sub, icon, highlight }: { label: string; value: string; sub: string; icon: React.ReactNode; highlight?: boolean }) {
  return (
    <Card className={cn(highlight && 'border-primary/40 bg-primary/5')}>
      <CardContent className="p-4 flex items-center gap-3">
        <div className={cn('h-9 w-9 rounded-md flex items-center justify-center', highlight ? 'bg-primary text-primary-foreground' : 'bg-primary/10 text-primary')}>{icon}</div>
        <div className="min-w-0">
          <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{label}</p>
          <p className="text-lg font-bold leading-tight truncate">{value}</p>
          <p className="text-[10px] text-muted-foreground truncate">{sub}</p>
        </div>
      </CardContent>
    </Card>
  )
}

function SettingsRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  )
}

function WithdrawSheet({ open, availableBalance, methods, onClose, onConfirm }: {
  open: boolean
  availableBalance: number
  methods: PayoutMethodConfig[]
  onClose: () => void
  onConfirm: (amount: number, methodId: string) => void
}) {
  const [amount, setAmount] = useState<number>(availableBalance)
  const [methodId, setMethodId] = useState<string>('')

  useEffect(() => {
    if (open) {
      setAmount(availableBalance)
      const defaultM = methods.find(m => m.isDefault) || methods[0]
      if (defaultM?.id) {
        setMethodId(defaultM.id.toString())
      }
    }
  }, [open, availableBalance, methods])

  if (!open) return null

  const method = methods.find(m => m.id?.toString() === methodId) || methods[0]
  const tdsRate = 0.01
  const tdsAmount = Math.round(amount * tdsRate)
  const netAmount = amount - tdsAmount

  const handleConfirm = () => {
    const finalMethodId = methodId || methods[0]?.id?.toString()
    if (amount < MIN_PAYOUT) { toast.error(`Minimum withdrawal is ₹${MIN_PAYOUT.toLocaleString()}`); return }
    if (amount > availableBalance) { toast.error('Amount exceeds available balance'); return }
    if (!finalMethodId) { toast.error('Choose a payout method'); return }
    onConfirm(amount, finalMethodId)
  }

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="w-[440px] sm:max-w-[440px] p-0 flex flex-col">
        <SheetHeader className="px-5 py-4 border-b shrink-0">
          <SheetTitle className="text-base">Withdraw funds</SheetTitle>
          <SheetDescription className="text-xs">Funds will be transferred to your selected method.</SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
          <div className="rounded-md border bg-muted/30 p-4 text-center">
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Available balance</p>
            <p className="text-2xl font-bold mt-1">₹{availableBalance.toLocaleString()}</p>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs">Amount to withdraw *</Label>
            <div className="relative">
              <IndianRupee className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                type="number"
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                min={MIN_PAYOUT}
                max={availableBalance}
                className="h-10 pl-8 text-sm font-semibold"
              />
            </div>
            <div className="flex gap-2 mt-1.5">
              <Button type="button" variant="outline" size="sm" className="h-7 text-[10px]" onClick={() => setAmount(Math.round(availableBalance * 0.25))}>25%</Button>
              <Button type="button" variant="outline" size="sm" className="h-7 text-[10px]" onClick={() => setAmount(Math.round(availableBalance * 0.5))}>50%</Button>
              <Button type="button" variant="outline" size="sm" className="h-7 text-[10px]" onClick={() => setAmount(Math.round(availableBalance * 0.75))}>75%</Button>
              <Button type="button" variant="outline" size="sm" className="h-7 text-[10px]" onClick={() => setAmount(availableBalance)}>Max</Button>
            </div>
            <p className="text-[10px] text-muted-foreground">Minimum: ₹{MIN_PAYOUT.toLocaleString()}</p>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs">Payout method *</Label>
            <Select value={methodId ? methodId.toString() : undefined} onValueChange={setMethodId}>
              <SelectTrigger className="h-10"><SelectValue placeholder="Choose a method" /></SelectTrigger>
              <SelectContent>
                {methods.map(m => (
                  <SelectItem key={m.id} value={m.id.toString()} className="text-xs">
                    {m.label}{m.isDefault ? ' · default' : ''}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {method && (
              <p className="text-[10px] text-muted-foreground">{method.detail}</p>
            )}
          </div>

          <Separator />

          <div className="space-y-2 text-xs">
            <Row label="Gross withdrawal" value={`₹${amount.toLocaleString()}`} />
            <Row label="TDS u/s 194O (1%)" value={`-₹${tdsAmount.toLocaleString()}`} muted />
            <Separator className="my-1" />
            <Row label="You will receive" value={`₹${netAmount.toLocaleString()}`} bold success />
          </div>

          <div className="rounded-md border border-blue-500/30 bg-blue-500/5 p-3 text-[11px] text-blue-700 dark:text-blue-400">
            <p className="font-medium mb-0.5">Estimated arrival</p>
            <p className="text-[10px] opacity-80">
              {method?.type === 'upi' ? 'Within 5 minutes' : `${method?.settlementDays || 2} working days`}
            </p>
          </div>
        </div>

        <div className="border-t px-5 py-3 flex gap-2 shrink-0">
          <Button variant="outline" className="flex-1" onClick={onClose}>Cancel</Button>
          <Button className="flex-1" onClick={handleConfirm}>
            <ArrowDownToLine className="h-3.5 w-3.5 mr-1.5" />Confirm withdrawal
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}

function Row({ label, value, bold, muted, success }: { label: string; value: string; bold?: boolean; muted?: boolean; success?: boolean }) {
  return (
    <div className={cn('flex justify-between', bold && 'font-semibold', muted && 'text-muted-foreground', success && 'text-green-600 dark:text-green-400')}>
      <span>{label}</span>
      <span>{value}</span>
    </div>
  )
}

function PayoutDetailSheet({ payout, onClose, onRetry, onDownload }: {
  payout: Payout | null
  onClose: () => void
  onRetry: (id: string) => void
  onDownload: (p: Payout) => void
}) {
  if (!payout) return null
  const StatusIcon = STATUS_META[payout.status].icon

  return (
    <Sheet open={!!payout} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="w-[460px] sm:max-w-[460px] p-0 flex flex-col">
        <SheetHeader className="px-5 py-4 border-b shrink-0">
          <SheetTitle className="text-base flex items-center justify-between">
            <span>Payout details</span>
            <Badge variant="outline" className={cn('text-[10px] gap-1', STATUS_META[payout.status].cls)}>
              <StatusIcon className="h-3 w-3" />{STATUS_META[payout.status].label}
            </Badge>
          </SheetTitle>
          <SheetDescription className="text-xs font-mono">{payout.id}</SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
          {payout.status === 'failed' && payout.failureReason && (
            <div className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-xs text-destructive">
              <div className="flex items-start gap-2">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium">Payout failed</p>
                  <p className="text-[11px] opacity-90 mt-0.5">{payout.failureReason}</p>
                </div>
              </div>
            </div>
          )}

          <div>
            <p className="text-2xl font-bold">₹{payout.amount.toLocaleString()}</p>
            <p className="text-xs text-muted-foreground mt-0.5">Net paid out</p>
          </div>

          <Separator />

          <div className="space-y-2 text-xs">
            <Row label="Period" value={`${payout.periodStart} → ${payout.periodEnd}`} />
            <Row label="Transactions" value={`${payout.txnCount}`} />
            <Row label="Method" value={payout.methodLabel} />
            <Row label="Initiated" value={payout.date} />
          </div>

          <Separator />

          <div>
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-2">Breakdown</p>
            <div className="space-y-2 text-xs">
              <Row label="Gross sales" value={`₹${payout.grossSales.toLocaleString()}`} />
              <Row label="Platform fee (30%)" value={`-₹${payout.platformFee.toLocaleString()}`} muted />
              <Row label="TDS u/s 194O (1%)" value={`-₹${payout.tdsWithheld.toLocaleString()}`} muted />
              <Separator className="my-1" />
              <Row label="Net payout" value={`₹${payout.amount.toLocaleString()}`} bold success />
            </div>
          </div>
        </div>

        <div className="border-t px-5 py-3 flex gap-2 shrink-0">
          <Button variant="outline" className="flex-1" onClick={onClose}>Close</Button>
          {payout.status === 'failed' ? (
            <Button className="flex-1" onClick={() => { onRetry(payout.id); onClose() }}>
              <RefreshCw className="h-3.5 w-3.5 mr-1.5" />Retry
            </Button>
          ) : payout.status === 'paid' ? (
            <Button className="flex-1" onClick={() => onDownload(payout)}>
              <Download className="h-3.5 w-3.5 mr-1.5" />Receipt
            </Button>
          ) : null}
        </div>
      </SheetContent>
    </Sheet>
  )
}

function AddMethodSheet({ open, existingCount, dynamicMethods, onClose, onAdd }: {
  open: boolean
  existingCount: number
  dynamicMethods: any[]
  onClose: () => void
  onAdd: (m: PayoutMethodConfig) => void
}) {
  const [type, setType] = useState<string>('upi')
  const [upiId, setUpiId] = useState('')
  const [bankName, setBankName] = useState('')
  const [accountNumber, setAccountNumber] = useState('')
  const [ifsc, setIfsc] = useState('')
  const [holder, setHolder] = useState('')
  const [genericId, setGenericId] = useState('') // For other types like wallet/card
  const [makeDefault, setMakeDefault] = useState(existingCount === 0)

  const lastKeyRef = useRef<string>('')
  if (lastKeyRef.current !== (open ? 'open' : 'closed')) {
    lastKeyRef.current = open ? 'open' : 'closed'
    if (open) {
      if (dynamicMethods.length > 0) {
        setType(dynamicMethods[0].methodKey)
      }
      setUpiId(''); setBankName(''); setAccountNumber(''); setIfsc(''); setHolder(''); setGenericId('')
      setMakeDefault(existingCount === 0)
    }
  }

  if (!open) return null

  const handleSubmit = () => {
    if (type === 'upi') {
      if (!/^[\w.-]+@[\w]+$/.test(upiId.trim())) { toast.error('Enter a valid UPI ID (e.g. name@oksbi)'); return }
      onAdd({
        id: `m${Date.now()}`,
        type: 'upi',
        label: `UPI · ${upiId.trim()}`,
        detail: 'Instant settlement',
        isDefault: makeDefault,
        settlementDays: 0,
        upiId: upiId.trim(),
      })
    } else if (type === 'netbanking' || type === 'bank') {
      if (!holder.trim()) { toast.error('Account holder name required'); return }
      if (!bankName.trim()) { toast.error('Bank name required'); return }
      if (!/^\d{9,18}$/.test(accountNumber.trim())) { toast.error('Account number must be 9–18 digits'); return }
      if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(ifsc.trim().toUpperCase())) { toast.error('Invalid IFSC code'); return }
      const masked = `****${accountNumber.slice(-4)}`
      onAdd({
        id: `m${Date.now()}`,
        type: 'bank',
        label: `${bankName.trim()} ${masked}`,
        detail: `IFSC ${ifsc.toUpperCase()} · 2-day settlement`,
        isDefault: makeDefault,
        settlementDays: 2,
        accountHolder: holder.trim(),
        bankName: bankName.trim(),
        accountNumber: accountNumber.trim(),
        ifsc: ifsc.trim().toUpperCase(),
      })
    } else {
      // Generic handler for other methods (Wallet, Card, etc)
      if (!genericId.trim()) { toast.error('Please enter details'); return }
      onAdd({
        id: `m${Date.now()}`,
        type: type as any,
        label: `${type} · ${genericId.trim()}`,
        detail: 'Standard settlement',
        isDefault: makeDefault,
        settlementDays: 2,
      })
    }
  }

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="w-[440px] sm:max-w-[440px] p-0 flex flex-col">
        <SheetHeader className="px-5 py-4 border-b shrink-0">
          <SheetTitle className="text-base">Add payout method</SheetTitle>
          <SheetDescription className="text-xs">Where should we send your withdrawals?</SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
          <div className="grid grid-cols-2 gap-2">
            {dynamicMethods.map((m: any) => (
              <button
                key={m.methodKey}
                type="button"
                onClick={() => setType(m.methodKey)}
                className={cn('p-3 rounded-md border text-left transition-colors',
                  type === m.methodKey ? 'border-primary bg-primary/5' : 'hover:border-foreground/30')}
              >
                <p className="text-xs font-medium capitalize">
                  {m.methodKey === 'netbanking' ? 'Bank Account' : m.methodKey}
                </p>
                <p className="text-[10px] text-muted-foreground">
                  {m.methodKey === 'upi' ? 'Instant · No fee' : 'Standard settlement'}
                </p>
              </button>
            ))}
          </div>

          {type === 'upi' ? (
            <div className="space-y-1.5">
              <Label className="text-xs">UPI ID *</Label>
              <Input value={upiId} onChange={(e) => setUpiId(e.target.value)} placeholder="name@oksbi" className="h-9 text-xs" />
              <p className="text-[10px] text-muted-foreground">A small ₹1 verification deposit will be sent.</p>
            </div>
          ) : type === 'netbanking' || type === 'bank' ? (
            <>
              <div className="space-y-1.5">
                <Label className="text-xs">Account holder *</Label>
                <Input value={holder} onChange={(e) => setHolder(e.target.value)} placeholder="Name as per bank records" className="h-9 text-xs" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Bank name *</Label>
                <Input value={bankName} onChange={(e) => setBankName(e.target.value)} placeholder="HDFC Bank" className="h-9 text-xs" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs">Account number *</Label>
                  <Input value={accountNumber} onChange={(e) => setAccountNumber(e.target.value.replace(/\D/g, ''))} placeholder="123456789012" className="h-9 text-xs" inputMode="numeric" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">IFSC *</Label>
                  <Input value={ifsc} onChange={(e) => setIfsc(e.target.value.toUpperCase())} placeholder="HDFC0001234" className="h-9 text-xs font-mono" maxLength={11} />
                </div>
              </div>
            </>
          ) : (
            <div className="space-y-1.5">
              <Label className="text-xs capitalize">{type} Details *</Label>
              <Input value={genericId} onChange={(e) => setGenericId(e.target.value)} placeholder={`Enter your ${type} details`} className="h-9 text-xs" />
            </div>
          )}

          <Separator />

          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={makeDefault} onChange={(e) => setMakeDefault(e.target.checked)} className="rounded" />
            <span className="text-xs">Set as default payout method</span>
          </label>

          <div className="rounded-md border border-amber-500/30 bg-amber-500/5 p-3 text-[11px] text-amber-700 dark:text-amber-400">
            <Building2 className="h-4 w-4 inline mr-1" />
            <span>Make sure the account is in your name. Mismatched names cause payouts to fail.</span>
          </div>
        </div>

        <div className="border-t px-5 py-3 flex gap-2 shrink-0">
          <Button variant="outline" className="flex-1" onClick={onClose}>Cancel</Button>
          <Button className="flex-1" onClick={handleSubmit}>Add method</Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}
