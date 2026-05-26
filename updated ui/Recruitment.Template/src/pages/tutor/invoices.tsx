import { useMemo, useState } from 'react'
import {
  Receipt, Download, Search, Filter, Mail, Printer, FileText,
  CheckCircle2, Clock, AlertCircle, Building2, MoreVertical,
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
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { TutorPortalLayout } from '@/components/layout/tutor-portal-layout'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

type InvoiceStatus = 'issued' | 'paid' | 'overdue'

interface InvoiceLineItem {
  description: string
  hsn: string
  qty: number
  unitPrice: number
  amount: number
}

interface Invoice {
  id: string
  number: string  // e.g. TKR/2026-27/00042
  issuedAt: string
  periodStart: string
  periodEnd: string
  status: InvoiceStatus
  paidAt?: string
  // Recipient (the tutor)
  recipientName: string
  recipientGstin?: string
  recipientPan: string
  recipientState: string
  // Supplier (Tracket platform)
  supplierName: string
  supplierGstin: string
  supplierState: string
  // Computation
  lines: InvoiceLineItem[]
  taxableValue: number
  cgst: number
  sgst: number
  igst: number
  tdsWithheld: number
  total: number
  netPayable: number
  placeOfSupply: string
  isInterState: boolean
}

const TUTOR = {
  name: 'Rohan Kumar',
  gstin: '27AABCT1234F1ZQ',
  pan: 'AABCT1234F',
  state: 'Maharashtra',
}

const PLATFORM = {
  name: 'Tracket Technologies Pvt Ltd',
  gstin: '27AAACT5678G1Z3',
  state: 'Maharashtra',
  address: 'Mindspace, Malad West, Mumbai 400064',
  email: 'billing@tracket.io',
}

const SEED: Invoice[] = [
  {
    id: 'inv1', number: 'TKR/2026-27/00042', issuedAt: '2026-04-28', periodStart: '2026-04-01', periodEnd: '2026-04-30',
    status: 'paid', paidAt: '2026-04-28',
    recipientName: TUTOR.name, recipientGstin: TUTOR.gstin, recipientPan: TUTOR.pan, recipientState: TUTOR.state,
    supplierName: PLATFORM.name, supplierGstin: PLATFORM.gstin, supplierState: PLATFORM.state,
    lines: [
      { description: 'Platform fee — React.js Pro (April sales)', hsn: '999293', qty: 26, unitPrice: 420, amount: 10920 },
      { description: 'Platform fee — TypeScript Deep Dive (April sales)', hsn: '999293', qty: 14, unitPrice: 450, amount: 6300 },
      { description: 'Platform fee — System Design (April sales)', hsn: '999293', qty: 7, unitPrice: 750, amount: 5250 },
    ],
    taxableValue: 22470, cgst: 2022, sgst: 2022, igst: 0,
    tdsWithheld: 642, total: 26514, netPayable: 64200,
    placeOfSupply: TUTOR.state, isInterState: false,
  },
  {
    id: 'inv2', number: 'TKR/2026-27/00031', issuedAt: '2026-03-28', periodStart: '2026-03-01', periodEnd: '2026-03-31',
    status: 'paid', paidAt: '2026-03-28',
    recipientName: TUTOR.name, recipientGstin: TUTOR.gstin, recipientPan: TUTOR.pan, recipientState: TUTOR.state,
    supplierName: PLATFORM.name, supplierGstin: PLATFORM.gstin, supplierState: PLATFORM.state,
    lines: [
      { description: 'Platform fee — React.js Pro (March sales)', hsn: '999293', qty: 24, unitPrice: 420, amount: 10080 },
      { description: 'Platform fee — TypeScript Deep Dive (March sales)', hsn: '999293', qty: 12, unitPrice: 450, amount: 5400 },
      { description: 'Platform fee — System Design (March sales)', hsn: '999293', qty: 6, unitPrice: 750, amount: 4500 },
    ],
    taxableValue: 19980, cgst: 1798, sgst: 1798, igst: 0,
    tdsWithheld: 584, total: 23576, netPayable: 58400,
    placeOfSupply: TUTOR.state, isInterState: false,
  },
  {
    id: 'inv3', number: 'TKR/2026-27/00018', issuedAt: '2026-02-28', periodStart: '2026-02-01', periodEnd: '2026-02-28',
    status: 'paid', paidAt: '2026-02-28',
    recipientName: TUTOR.name, recipientGstin: TUTOR.gstin, recipientPan: TUTOR.pan, recipientState: TUTOR.state,
    supplierName: PLATFORM.name, supplierGstin: PLATFORM.gstin, supplierState: PLATFORM.state,
    lines: [
      { description: 'Platform fee — All courses (February sales)', hsn: '999293', qty: 36, unitPrice: 584.5, amount: 21043 },
    ],
    taxableValue: 21043, cgst: 1894, sgst: 1894, igst: 0,
    tdsWithheld: 491, total: 24831, netPayable: 49100,
    placeOfSupply: TUTOR.state, isInterState: false,
  },
  {
    id: 'inv4', number: 'TKR/2026-27/00059', issuedAt: '2026-05-09', periodStart: '2026-05-01', periodEnd: '2026-05-31',
    status: 'issued',
    recipientName: TUTOR.name, recipientGstin: TUTOR.gstin, recipientPan: TUTOR.pan, recipientState: TUTOR.state,
    supplierName: PLATFORM.name, supplierGstin: PLATFORM.gstin, supplierState: PLATFORM.state,
    lines: [
      { description: 'Platform fee — All courses (May 1–9 sales)', hsn: '999293', qty: 11, unitPrice: 632.7, amount: 6960 },
    ],
    taxableValue: 6960, cgst: 626, sgst: 626, igst: 0,
    tdsWithheld: 162, total: 8212, netPayable: 16240,
    placeOfSupply: TUTOR.state, isInterState: false,
  },
  {
    id: 'inv5', number: 'TKR/2025-26/00271', issuedAt: '2026-01-28', periodStart: '2026-01-01', periodEnd: '2026-01-31',
    status: 'overdue',
    recipientName: TUTOR.name, recipientPan: TUTOR.pan, recipientState: TUTOR.state,
    supplierName: PLATFORM.name, supplierGstin: PLATFORM.gstin, supplierState: PLATFORM.state,
    lines: [
      { description: 'Platform fee — All courses (January sales)', hsn: '999293', qty: 31, unitPrice: 577.9, amount: 17914 },
    ],
    taxableValue: 17914, cgst: 0, sgst: 0, igst: 3224,
    tdsWithheld: 418, total: 21138, netPayable: 41800,
    placeOfSupply: 'Karnataka', isInterState: true,
  },
]

const STATUS_META: Record<InvoiceStatus, { label: string; cls: string; icon: React.ComponentType<{ className?: string }> }> = {
  paid: { label: 'Paid', cls: 'bg-green-500/15 text-green-700 dark:text-green-400 border-green-500/30', icon: CheckCircle2 },
  issued: { label: 'Issued', cls: 'bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/30', icon: Clock },
  overdue: { label: 'Overdue', cls: 'bg-destructive/15 text-destructive border-destructive/30', icon: AlertCircle },
}

export default function TutorInvoicesPage() {
  const [invoices, setInvoices] = useState<Invoice[]>(SEED)
  const [tab, setTab] = useState('all')
  const [search, setSearch] = useState('')
  const [year, setYear] = useState<string>('all')
  const [detail, setDetail] = useState<Invoice | null>(null)
  const [emailInvoice, setEmailInvoice] = useState<Invoice | null>(null)

  const years = useMemo(() => {
    const ys = new Set(invoices.map(i => i.issuedAt.slice(0, 4)))
    return ['all', ...Array.from(ys).sort().reverse()]
  }, [invoices])

  const filtered = useMemo(() => invoices.filter(i => {
    if (tab !== 'all' && i.status !== tab) return false
    if (year !== 'all' && !i.issuedAt.startsWith(year)) return false
    if (search && !i.number.toLowerCase().includes(search.toLowerCase()) && !i.lines.some(l => l.description.toLowerCase().includes(search.toLowerCase()))) return false
    return true
  }), [invoices, tab, year, search])

  const stats = useMemo(() => {
    const taxableYTD = invoices.filter(i => i.issuedAt.startsWith('2026')).reduce((s, i) => s + i.taxableValue, 0)
    const gstYTD = invoices.filter(i => i.issuedAt.startsWith('2026')).reduce((s, i) => s + i.cgst + i.sgst + i.igst, 0)
    const tdsYTD = invoices.filter(i => i.issuedAt.startsWith('2026')).reduce((s, i) => s + i.tdsWithheld, 0)
    return { taxableYTD, gstYTD, tdsYTD, count: invoices.length }
  }, [invoices])

  const renderInvoiceHtml = (inv: Invoice): string => {
    const rows = inv.lines.map(l => `
      <tr>
        <td>${l.description}</td>
        <td style="text-align:center">${l.hsn}</td>
        <td style="text-align:center">${l.qty}</td>
        <td style="text-align:right">₹${l.unitPrice.toLocaleString('en-IN')}</td>
        <td style="text-align:right">₹${l.amount.toLocaleString('en-IN')}</td>
      </tr>`).join('')
    const taxRows = inv.isInterState
      ? `<tr><td colspan="4" style="text-align:right">IGST (18%)</td><td style="text-align:right">₹${inv.igst.toLocaleString('en-IN')}</td></tr>`
      : `<tr><td colspan="4" style="text-align:right">CGST (9%)</td><td style="text-align:right">₹${inv.cgst.toLocaleString('en-IN')}</td></tr>
         <tr><td colspan="4" style="text-align:right">SGST (9%)</td><td style="text-align:right">₹${inv.sgst.toLocaleString('en-IN')}</td></tr>`
    return `<!DOCTYPE html>
<html><head><meta charset="utf-8"><title>${inv.number}</title>
<style>
  body{font-family:system-ui,sans-serif;max-width:760px;margin:32px auto;padding:24px;color:#1f2937}
  h1{font-size:22px;margin:0 0 4px}
  .muted{color:#6b7280;font-size:12px}
  .row{display:flex;justify-content:space-between;gap:24px;margin:16px 0}
  .col{flex:1}
  .label{font-size:11px;text-transform:uppercase;letter-spacing:.05em;color:#6b7280;margin-bottom:4px}
  table{width:100%;border-collapse:collapse;margin:16px 0;font-size:13px}
  th,td{padding:8px 10px;border-bottom:1px solid #e5e7eb;text-align:left}
  th{background:#f9fafb;font-size:11px;text-transform:uppercase;color:#6b7280}
  .total{font-size:16px;font-weight:700}
  .pill{display:inline-block;padding:2px 8px;border-radius:9999px;font-size:11px;font-weight:600}
  .pill-paid{background:#dcfce7;color:#15803d}
  .pill-issued{background:#dbeafe;color:#1d4ed8}
  .pill-overdue{background:#fee2e2;color:#b91c1c}
  @media print { body { margin: 0; padding: 12px } }
</style></head><body>
<div style="display:flex;justify-content:space-between;align-items:start">
  <div><h1>${inv.supplierName}</h1><div class="muted">${PLATFORM.address}<br/>GSTIN: ${inv.supplierGstin}</div></div>
  <div style="text-align:right"><div class="label">Tax invoice</div><div style="font-size:18px;font-weight:700">${inv.number}</div><div class="pill pill-${inv.status}">${STATUS_META[inv.status].label}</div></div>
</div>
<div class="row">
  <div class="col"><div class="label">Billed to</div><div style="font-weight:600">${inv.recipientName}</div><div class="muted">${inv.recipientGstin ? `GSTIN: ${inv.recipientGstin}<br/>` : ''}PAN: ${inv.recipientPan}<br/>State: ${inv.recipientState}</div></div>
  <div class="col"><div class="label">Invoice details</div><div class="muted">Issued: ${inv.issuedAt}<br/>Period: ${inv.periodStart} → ${inv.periodEnd}<br/>Place of supply: ${inv.placeOfSupply}${inv.paidAt ? `<br/>Paid: ${inv.paidAt}` : ''}</div></div>
</div>
<table>
  <thead><tr><th>Description</th><th style="text-align:center">HSN/SAC</th><th style="text-align:center">Qty</th><th style="text-align:right">Unit</th><th style="text-align:right">Amount</th></tr></thead>
  <tbody>
    ${rows}
    <tr><td colspan="4" style="text-align:right;font-weight:600">Taxable value</td><td style="text-align:right;font-weight:600">₹${inv.taxableValue.toLocaleString('en-IN')}</td></tr>
    ${taxRows}
    <tr><td colspan="4" style="text-align:right">TDS u/s 194O (1%)</td><td style="text-align:right">-₹${inv.tdsWithheld.toLocaleString('en-IN')}</td></tr>
    <tr><td colspan="4" style="text-align:right" class="total">Invoice total</td><td style="text-align:right" class="total">₹${inv.total.toLocaleString('en-IN')}</td></tr>
  </tbody>
</table>
<div class="muted" style="margin-top:24px;font-size:11px">
  This is a system-generated invoice. ${inv.isInterState ? 'IGST applied (inter-state supply).' : 'CGST + SGST applied (intra-state supply).'}
  TDS deducted u/s 194O of the Income Tax Act, 1961.
</div>
</body></html>`
  }

  const downloadInvoice = (inv: Invoice) => {
    const html = renderInvoiceHtml(inv)
    const blob = new Blob([html], { type: 'text/html' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${inv.number.replace(/\//g, '-')}.html`
    a.click()
    URL.revokeObjectURL(url)
    toast.success(`Invoice ${inv.number} downloaded`)
  }

  const printInvoice = (inv: Invoice) => {
    const html = renderInvoiceHtml(inv)
    const w = window.open('', '_blank', 'width=800,height=900')
    if (!w) { toast.error('Pop-up blocked — allow pop-ups to print invoice'); return }
    w.document.write(html)
    w.document.close()
    w.onload = () => { w.focus(); w.print() }
  }

  const downloadAllAsCsv = () => {
    if (filtered.length === 0) { toast.error('No invoices to export'); return }
    const headers = ['Invoice number', 'Issued', 'Period start', 'Period end', 'Status', 'Taxable value', 'CGST', 'SGST', 'IGST', 'TDS', 'Total', 'Net payable']
    const rows = filtered.map(i => [
      i.number, i.issuedAt, i.periodStart, i.periodEnd, i.status,
      i.taxableValue, i.cgst, i.sgst, i.igst, i.tdsWithheld, i.total, i.netPayable,
    ].join(','))
    const csv = [headers.join(','), ...rows].join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `tutor-invoices-${year === 'all' ? 'all' : year}.csv`
    a.click()
    URL.revokeObjectURL(url)
    toast.success(`Exported ${filtered.length} invoices`)
  }

  const markPaid = (id: string) => {
    setInvoices(prev => prev.map(i => i.id === id ? { ...i, status: 'paid', paidAt: new Date().toISOString().slice(0, 10) } : i))
    toast.success('Invoice marked as paid')
  }

  return (
    <TutorPortalLayout
      title="Invoices"
      subtitle="GST-compliant tax invoices for your payouts"
      actions={
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={downloadAllAsCsv}>
            <Download className="mr-1.5 h-3.5 w-3.5" />Export CSV
          </Button>
        </div>
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 mb-5">
        <StatCard label="Invoices YTD" value={stats.count.toString()} sub="Across all statuses" icon={<Receipt className="h-4 w-4" />} />
        <StatCard label="Taxable value YTD" value={`₹${stats.taxableYTD.toLocaleString()}`} sub="Platform fee billed to you" icon={<FileText className="h-4 w-4" />} />
        <StatCard label="GST paid YTD" value={`₹${stats.gstYTD.toLocaleString()}`} sub="Input tax credit eligible" icon={<Building2 className="h-4 w-4" />} />
        <StatCard label="TDS withheld YTD" value={`₹${stats.tdsYTD.toLocaleString()}`} sub="Form 26AS credit" icon={<AlertCircle className="h-4 w-4" />} />
      </div>

      <Tabs value={tab} onValueChange={setTab} className="mb-4">
        <TabsList>
          <TabsTrigger value="all" className="text-xs">All ({invoices.length})</TabsTrigger>
          <TabsTrigger value="paid" className="text-xs">Paid ({invoices.filter(i => i.status === 'paid').length})</TabsTrigger>
          <TabsTrigger value="issued" className="text-xs">Issued ({invoices.filter(i => i.status === 'issued').length})</TabsTrigger>
          <TabsTrigger value="overdue" className="text-xs">Overdue ({invoices.filter(i => i.status === 'overdue').length})</TabsTrigger>
        </TabsList>
      </Tabs>

      <Card className="mb-4">
        <CardContent className="p-3 flex gap-2">
          <div className="relative flex-1">
            <Search className="h-3.5 w-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by invoice number or line item…" className="h-9 pl-8 text-xs" />
          </div>
          <Select value={year} onValueChange={setYear}>
            <SelectTrigger className="h-9 w-[140px] text-xs"><SelectValue /></SelectTrigger>
            <SelectContent>
              {years.map(y => (
                <SelectItem key={y} value={y} className="text-xs">{y === 'all' ? 'All years' : y}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          {filtered.length === 0 ? (
            <div className="p-12 text-center">
              <Filter className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">No invoices match this filter</p>
            </div>
          ) : (
            <table className="w-full">
              <thead className="bg-muted/40 border-b">
                <tr className="text-left text-[10px] uppercase text-muted-foreground">
                  <th className="px-4 py-2.5">Invoice #</th>
                  <th className="px-4 py-2.5">Issued</th>
                  <th className="px-4 py-2.5">Period</th>
                  <th className="px-4 py-2.5 text-right">Taxable value</th>
                  <th className="px-4 py-2.5 text-right">GST</th>
                  <th className="px-4 py-2.5 text-right">Total</th>
                  <th className="px-4 py-2.5">Status</th>
                  <th className="px-4 py-2.5 w-10"></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(inv => {
                  const StatusIcon = STATUS_META[inv.status].icon
                  const totalGst = inv.cgst + inv.sgst + inv.igst
                  return (
                    <tr key={inv.id} className="border-b last:border-0 text-xs hover:bg-muted/30 cursor-pointer" onClick={() => setDetail(inv)}>
                      <td className="px-4 py-3 font-mono text-[10px]">{inv.number}</td>
                      <td className="px-4 py-3">{inv.issuedAt}</td>
                      <td className="px-4 py-3 text-muted-foreground">{inv.periodStart} → {inv.periodEnd}</td>
                      <td className="px-4 py-3 text-right">₹{inv.taxableValue.toLocaleString()}</td>
                      <td className="px-4 py-3 text-right text-muted-foreground">₹{totalGst.toLocaleString()}</td>
                      <td className="px-4 py-3 text-right font-semibold">₹{inv.total.toLocaleString()}</td>
                      <td className="px-4 py-3">
                        <Badge variant="outline" className={cn('text-[10px] gap-1', STATUS_META[inv.status].cls)}>
                          <StatusIcon className="h-3 w-3" />{STATUS_META[inv.status].label}
                        </Badge>
                      </td>
                      <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button size="icon-sm" variant="ghost"><MoreVertical className="h-4 w-4" /></Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem className="text-xs" onClick={() => setDetail(inv)}>
                              <FileText className="h-3.5 w-3.5 mr-2" />View invoice
                            </DropdownMenuItem>
                            <DropdownMenuItem className="text-xs" onClick={() => downloadInvoice(inv)}>
                              <Download className="h-3.5 w-3.5 mr-2" />Download
                            </DropdownMenuItem>
                            <DropdownMenuItem className="text-xs" onClick={() => printInvoice(inv)}>
                              <Printer className="h-3.5 w-3.5 mr-2" />Print
                            </DropdownMenuItem>
                            <DropdownMenuItem className="text-xs" onClick={() => setEmailInvoice(inv)}>
                              <Mail className="h-3.5 w-3.5 mr-2" />Email to accountant
                            </DropdownMenuItem>
                            {inv.status !== 'paid' && (
                              <DropdownMenuItem className="text-xs" onClick={() => markPaid(inv.id)}>
                                <CheckCircle2 className="h-3.5 w-3.5 mr-2" />Mark as paid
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

      <InvoiceDetailSheet
        invoice={detail}
        onClose={() => setDetail(null)}
        onDownload={downloadInvoice}
        onPrint={printInvoice}
        onEmail={(inv) => { setDetail(null); setEmailInvoice(inv) }}
      />

      <EmailInvoiceDialog
        invoice={emailInvoice}
        onClose={() => setEmailInvoice(null)}
        onSend={(inv, email) => {
          toast.success(`Invoice ${inv.number} sent to ${email}`)
          setEmailInvoice(null)
        }}
      />
    </TutorPortalLayout>
  )
}

function StatCard({ label, value, sub, icon }: { label: string; value: string; sub: string; icon: React.ReactNode }) {
  return (
    <Card>
      <CardContent className="p-4 flex items-center gap-3">
        <div className="h-9 w-9 rounded-md bg-primary/10 text-primary flex items-center justify-center">{icon}</div>
        <div className="min-w-0">
          <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{label}</p>
          <p className="text-lg font-bold leading-tight truncate">{value}</p>
          <p className="text-[10px] text-muted-foreground truncate">{sub}</p>
        </div>
      </CardContent>
    </Card>
  )
}

function InvoiceDetailSheet({ invoice, onClose, onDownload, onPrint, onEmail }: {
  invoice: Invoice | null
  onClose: () => void
  onDownload: (inv: Invoice) => void
  onPrint: (inv: Invoice) => void
  onEmail: (inv: Invoice) => void
}) {
  if (!invoice) return null
  const StatusIcon = STATUS_META[invoice.status].icon
  const totalGst = invoice.cgst + invoice.sgst + invoice.igst

  return (
    <Sheet open={!!invoice} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="w-[560px] sm:max-w-[560px] p-0 flex flex-col">
        <SheetHeader className="px-5 py-4 border-b shrink-0">
          <SheetTitle className="text-base flex items-center justify-between">
            <span className="font-mono text-sm">{invoice.number}</span>
            <Badge variant="outline" className={cn('text-[10px] gap-1', STATUS_META[invoice.status].cls)}>
              <StatusIcon className="h-3 w-3" />{STATUS_META[invoice.status].label}
            </Badge>
          </SheetTitle>
          <SheetDescription className="text-xs">
            Tax invoice for the period {invoice.periodStart} → {invoice.periodEnd}
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-md border p-3">
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">From</p>
              <p className="text-xs font-medium">{invoice.supplierName}</p>
              <p className="text-[10px] text-muted-foreground">GSTIN: {invoice.supplierGstin}</p>
              <p className="text-[10px] text-muted-foreground">{invoice.supplierState}</p>
            </div>
            <div className="rounded-md border p-3">
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">To</p>
              <p className="text-xs font-medium">{invoice.recipientName}</p>
              <p className="text-[10px] text-muted-foreground">PAN: {invoice.recipientPan}</p>
              {invoice.recipientGstin && <p className="text-[10px] text-muted-foreground">GSTIN: {invoice.recipientGstin}</p>}
              <p className="text-[10px] text-muted-foreground">{invoice.recipientState}</p>
            </div>
          </div>

          <Separator />

          <div>
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-2">Line items</p>
            <div className="border rounded-md overflow-hidden">
              <table className="w-full text-xs">
                <thead className="bg-muted/40">
                  <tr className="text-[10px] uppercase text-muted-foreground">
                    <th className="px-3 py-2 text-left">Description</th>
                    <th className="px-3 py-2">HSN</th>
                    <th className="px-3 py-2 text-right">Qty</th>
                    <th className="px-3 py-2 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {invoice.lines.map((l, idx) => (
                    <tr key={idx} className="border-t">
                      <td className="px-3 py-2">{l.description}</td>
                      <td className="px-3 py-2 text-center font-mono text-[10px]">{l.hsn}</td>
                      <td className="px-3 py-2 text-right">{l.qty}</td>
                      <td className="px-3 py-2 text-right">₹{l.amount.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="space-y-1.5 text-xs">
            <Row label="Taxable value" value={`₹${invoice.taxableValue.toLocaleString()}`} />
            {invoice.isInterState ? (
              <Row label="IGST (18%)" value={`₹${invoice.igst.toLocaleString()}`} />
            ) : (
              <>
                <Row label="CGST (9%)" value={`₹${invoice.cgst.toLocaleString()}`} />
                <Row label="SGST (9%)" value={`₹${invoice.sgst.toLocaleString()}`} />
              </>
            )}
            <Row label="TDS u/s 194O (1%)" value={`-₹${invoice.tdsWithheld.toLocaleString()}`} muted />
            <Separator className="my-1.5" />
            <Row label="Total" value={`₹${invoice.total.toLocaleString()}`} bold />
          </div>

          <div className="rounded-md border bg-muted/30 p-3 text-[11px] space-y-1">
            <div className="flex justify-between"><span className="text-muted-foreground">Place of supply</span><span className="font-medium">{invoice.placeOfSupply}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Tax type</span><span className="font-medium">{invoice.isInterState ? 'IGST (inter-state)' : 'CGST + SGST (intra-state)'}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Issued</span><span className="font-medium">{invoice.issuedAt}</span></div>
            {invoice.paidAt && <div className="flex justify-between"><span className="text-muted-foreground">Paid on</span><span className="font-medium">{invoice.paidAt}</span></div>}
            <div className="flex justify-between"><span className="text-muted-foreground">Net payable to you</span><span className="font-medium text-green-600 dark:text-green-400">₹{invoice.netPayable.toLocaleString()}</span></div>
          </div>

          <p className="text-[10px] text-muted-foreground">
            This is a system-generated tax invoice. The GST shown here is on the platform fee charged to you and is eligible for input tax credit if you are GST-registered. TDS u/s 194O is deducted on gross sales and remitted to the government on your behalf.
          </p>
        </div>

        <div className="border-t px-5 py-3 flex gap-2 shrink-0">
          <Button variant="outline" size="sm" className="flex-1" onClick={() => onEmail(invoice)}>
            <Mail className="h-3.5 w-3.5 mr-1.5" />Email
          </Button>
          <Button variant="outline" size="sm" className="flex-1" onClick={() => onPrint(invoice)}>
            <Printer className="h-3.5 w-3.5 mr-1.5" />Print
          </Button>
          <Button size="sm" className="flex-1" onClick={() => onDownload(invoice)}>
            <Download className="h-3.5 w-3.5 mr-1.5" />Download
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}

function Row({ label, value, bold, muted }: { label: string; value: string; bold?: boolean; muted?: boolean }) {
  return (
    <div className={cn('flex justify-between', bold && 'font-semibold text-sm', muted && 'text-muted-foreground')}>
      <span>{label}</span>
      <span>{value}</span>
    </div>
  )
}

function EmailInvoiceDialog({ invoice, onClose, onSend }: {
  invoice: Invoice | null
  onClose: () => void
  onSend: (inv: Invoice, email: string) => void
}) {
  const [email, setEmail] = useState('')
  const [note, setNote] = useState('')

  if (!invoice) return null

  const handleSend = () => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) { toast.error('Enter a valid email address'); return }
    onSend(invoice, email.trim())
    setEmail(''); setNote('')
  }

  return (
    <Dialog open={!!invoice} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-[440px]">
        <DialogHeader>
          <DialogTitle className="text-base">Email invoice</DialogTitle>
          <DialogDescription className="text-xs">
            Send invoice <span className="font-mono">{invoice.number}</span> as a PDF attachment.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3 py-2">
          <div className="space-y-1.5">
            <Label className="text-xs">Recipient email *</Label>
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="accountant@example.com" className="h-9 text-xs" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Message (optional)</Label>
            <Input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Hi, please find attached…" className="h-9 text-xs" maxLength={200} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" size="sm" onClick={onClose}>Cancel</Button>
          <Button size="sm" onClick={handleSend}>
            <Mail className="h-3.5 w-3.5 mr-1.5" />Send invoice
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
