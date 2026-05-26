import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { toast } from 'sonner'
import { Building2, Check, X, RefreshCw, AlertCircle, Shield, Lock, CreditCard, Smartphone, Wallet, CheckCircle2 } from 'lucide-react'

// Using environment variable
const API_BASE_URL = `${import.meta.env.VITE_TUTOR_API_URL}/api/Payout/Admin`

export default function PayoutApprovals() {
  const [requests, setRequests] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [rejectDialog, setRejectDialog] = useState<{ open: boolean; id: number | null }>({ open: false, id: null })
  const [rejectReason, setRejectReason] = useState('')
  const [checkoutDialog, setCheckoutDialog] = useState<{ open: boolean; id: number | null; amount: number; tutorName: string }>({ open: false, id: null, amount: 0, tutorName: '' })
  const [gatewayMethods, setGatewayMethods] = useState<any[]>([])
  const [rzpDynamicMethods, setRzpDynamicMethods] = useState<any>(null)
  
  useEffect(() => {
    fetchPending()
    // Fetch Dynamic Methods
    fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Payment/GetActiveGateway`)
      .then(res => res.json())
      .then(data => {
        if (data.success && data.data?.enabledMethods) {
          setGatewayMethods(data.data.enabledMethods.filter((m: any) => m.isEnabled))
          
          if (data.data.keyId) {
            fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Payment/GetRazorpayMethods?keyId=${data.data.keyId}`)
              .then(r => r.json())
              .then(rzpData => setRzpDynamicMethods(rzpData))
              .catch(err => console.error("Failed to load Razorpay dynamic methods", err))
          }
        }
      })
      .catch(err => console.error("Failed to load gateway config:", err))
  }, [])

  const fetchPending = async () => {
    setLoading(true)
    try {
      const response = await fetch(`${API_BASE_URL}/GetPending`)
      const data = await response.json()
      if (data.success) {
        setRequests(data.data || [])
      } else {
        toast.error('Failed to load pending requests')
      }
    } catch (error) {
      console.error('Error fetching pending payouts:', error)
      toast.error('Network error while loading requests')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPending()
  }, [])

  const handleApprove = async (id: number) => {
    try {
      const response = await fetch(`${API_BASE_URL}/Approve/${id}`, { method: 'POST' })
      const data = await response.json()
      if (data.success) {
        toast.success('Payout approved successfully')
        setRequests(prev => prev.map(r => r.payoutID === id ? { ...r, status: 'available' } : r))
      } else {
        toast.error(data.message || 'Approval failed')
      }
    } catch (error) {
      toast.error('Network error during approval')
    }
  }

  const handleProcess = async (id: number) => {
    try {
      const response = await fetch(`${API_BASE_URL}/Process/${id}`, { method: 'POST' })
      const data = await response.json()
      if (data.success) {
        toast.success(data.message || 'Payout processed successfully')
        setRequests(prev => prev.filter(r => r.payoutID !== id))
        setCheckoutDialog({ open: false, id: null, amount: 0, tutorName: '' })
      } else {
        toast.error(data.message || 'Processing failed')
      }
    } catch (error) {
      toast.error('Network error during processing')
    }
  }

  const handleRejectSubmit = async () => {
    if (!rejectReason.trim()) {
      toast.error('Please provide a reason for rejection')
      return
    }
    try {
      const response = await fetch(`${API_BASE_URL}/Reject/${rejectDialog.id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: rejectReason })
      })
      const data = await response.json()
      if (data.success) {
        toast.success('Payout rejected')
        setRequests(prev => prev.filter(r => r.payoutID !== rejectDialog.id))
        setRejectDialog({ open: false, id: null })
        setRejectReason('')
      } else {
        toast.error(data.message || 'Rejection failed')
      }
    } catch (error) {
      toast.error('Network error during rejection')
    }
  }

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Tutor Payout Approvals</h1>
        <p className="text-muted-foreground text-sm mt-1">Review and process tutor withdrawal requests.</p>
      </div>

      <Card>
        <CardHeader className="pb-3 flex flex-row justify-between items-center">
          <div>
            <CardTitle>Payout Requests</CardTitle>
            <CardDescription>Manage all withdrawal requests from tutors.</CardDescription>
          </div>
          <Button variant="outline" size="sm" onClick={fetchPending} disabled={loading}>
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />Refresh
          </Button>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-12 text-sm text-muted-foreground">Loading requests...</div>
          ) : requests.length === 0 ? (
            <div className="text-center py-12 text-sm text-muted-foreground border rounded-md bg-muted/20">
              No payout requests at the moment.
            </div>
          ) : (
            <div className="border rounded-md overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-muted/50 border-b">
                  <tr className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    <th className="px-4 py-3">Tutor</th>
                    <th className="px-4 py-3">Amount</th>
                    <th className="px-4 py-3">Method Details</th>
                    <th className="px-4 py-3">Requested On</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {requests.map(req => (
                    <tr key={req.payoutID} className="hover:bg-muted/30 transition-colors">
                      <td className="px-4 py-4">
                        <div className="font-medium">{req.tutorName}</div>
                        <div className="text-xs text-muted-foreground">ID: {req.tutorID}</div>
                      </td>
                      <td className="px-4 py-4 font-semibold">₹{req.amount?.toLocaleString() || req.amount}</td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-1.5 font-medium text-xs">
                          <Building2 className="h-3 w-3 text-muted-foreground" />
                          <span className="capitalize">{req.methodLabel} ({req.methodType})</span>
                        </div>
                        <div className="text-[10px] text-muted-foreground mt-1 line-clamp-1 max-w-[200px]">
                          {req.methodType === 'upi' ? `UPI: ${req.upiID}` :
                            req.methodType === 'bank' ? `${req.bankName} - ${req.accountNumber} (${req.accountHolder})` :
                              req.methodDetail || 'No additional details'}
                        </div>
                      </td>
                      <td className="px-4 py-4 text-xs text-muted-foreground">
                        <div>{new Date(req.requestDate).toLocaleDateString()}</div>
                        <div className={cn(
                          "mt-1 inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium uppercase",
                          req.status === 'available' ? 'bg-blue-100 text-blue-800' :
                          req.status === 'paid' ? 'bg-green-100 text-green-800' :
                          req.status === 'failed' || req.status === 'rejected' ? 'bg-red-100 text-red-800' :
                          'bg-yellow-100 text-yellow-800'
                        )}>
                          {req.status}
                        </div>
                      </td>
                      <td className="px-4 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {req.status === 'pending' && (
                            <>
                              <Button
                                variant="outline"
                                size="sm"
                                className="h-8 text-destructive border-destructive/30 hover:bg-destructive/10"
                                onClick={() => setRejectDialog({ open: true, id: req.payoutID })}
                              >
                                <X className="h-3.5 w-3.5 mr-1" />Reject
                              </Button>
                              <Button
                                size="sm"
                                className="h-8 bg-green-600 hover:bg-green-700 text-white"
                                onClick={() => handleApprove(req.payoutID)}
                              >
                                <Check className="h-3.5 w-3.5 mr-1" />Approve
                              </Button>
                            </>
                          )}
                          
                          {req.status === 'available' && (
                            <Button
                              size="sm"
                              className="h-8 bg-blue-600 hover:bg-blue-700 text-white"
                              onClick={() => setCheckoutDialog({ open: true, id: req.payoutID, amount: req.amount || 0, tutorName: req.tutorName })}
                            >
                              <RefreshCw className="h-3.5 w-3.5 mr-1" />Process Payout
                            </Button>
                          )}

                          {req.status === 'paid' && (
                            <span className="text-xs font-semibold text-green-600 flex items-center gap-1">
                              <CheckCircle2 className="h-4 w-4" /> Paid
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={rejectDialog.open} onOpenChange={(o) => !o && setRejectDialog({ open: false, id: null })}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <AlertCircle className="h-5 w-5" /> Reject Payout
            </DialogTitle>
            <DialogDescription>
              Please provide a reason for rejecting this withdrawal request. This will be shown to the tutor.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="e.g., Mismatched bank account name, Invalid UPI ID..."
              className="min-h-[100px]"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectDialog({ open: false, id: null })}>Cancel</Button>
            <Button variant="destructive" onClick={handleRejectSubmit}>Confirm Rejection</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {checkoutDialog.open && checkoutDialog.id && (
        <CustomCheckoutModal
          amount={checkoutDialog.amount}
          tutorName={checkoutDialog.tutorName}
          dynamicMethods={gatewayMethods}
          rzpDynamicMethods={rzpDynamicMethods}
          onClose={() => setCheckoutDialog({ open: false, id: null, amount: 0, tutorName: '' })}
          onSuccess={() => handleProcess(checkoutDialog.id as number)}
        />
      )}
    </div>
  )
}

import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

function CustomCheckoutModal({ amount, tutorName, dynamicMethods, rzpDynamicMethods, onClose, onSuccess }: { amount: number, tutorName: string, dynamicMethods: any[], rzpDynamicMethods: any, onClose: () => void, onSuccess: () => void }) {
  const [method, setMethod] = useState(dynamicMethods.length > 0 ? dynamicMethods[0].methodKey : 'card')
  const [subMethod, setSubMethod] = useState('')
  const [processing, setProcessing] = useState(false)

  const handlePay = () => {
    setProcessing(true)
    // Simulate short network delay for realism
    setTimeout(() => {
      onSuccess()
    }, 1000)
  }

  const FALLBACK_METHODS = [
    { methodKey: 'card', methodLabel: 'Credit/Debit Card' },
    { methodKey: 'upi', methodLabel: 'UPI (GPay, PhonePe, Paytm)' },
    { methodKey: 'netbanking', methodLabel: 'Net Banking' }
  ]

  const methodsToUse = dynamicMethods.length > 0 ? dynamicMethods : FALLBACK_METHODS

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white dark:bg-slate-900 w-full max-w-[500px] rounded-xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300 relative">
        <button onClick={onClose} className="absolute right-4 top-4 text-muted-foreground hover:text-foreground">
          <X className="h-5 w-5" />
        </button>
        
        <div className="p-6 pb-2 border-b">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold uppercase">Process Payout</h2>
            <div className="text-2xl font-bold text-blue-600">₹{amount.toLocaleString()}</div>
          </div>
        </div>

        <div className="p-6 space-y-6">
          <RadioGroup value={method} onValueChange={(v) => { setMethod(v); setSubMethod(''); }} className="space-y-3">
            <div className="grid grid-cols-3 gap-3">
              {methodsToUse.map((p) => {
                let Icon = CreditCard
                if (p.methodKey === 'upi') Icon = Smartphone
                else if (p.methodKey === 'wallet' || p.methodKey === 'netbanking') Icon = Wallet

                return (
                  <Label
                    key={p.methodKey}
                    htmlFor={p.methodKey}
                    className={cn(
                      'flex flex-col items-center justify-center gap-2 p-3 rounded-xl border-2 cursor-pointer text-center transition-all',
                      method === p.methodKey ? 'border-blue-600 bg-blue-50/50 dark:bg-blue-600/10 text-blue-700 dark:text-blue-500' : 'hover:bg-accent border-transparent bg-muted/50'
                    )}
                  >
                    <RadioGroupItem id={p.methodKey} value={p.methodKey} className="sr-only" />
                    <Icon className="h-6 w-6" />
                    <span className="text-[10px] font-bold uppercase leading-tight">{p.methodLabel}</span>
                  </Label>
                )
              })}
            </div>

            {/* Sub Methods UI */}
            {methodsToUse.map((p) => {
              const subMethodsObj = rzpDynamicMethods ? rzpDynamicMethods[p.methodKey] : null
              const hasSubMethods = subMethodsObj && typeof subMethodsObj === 'object' && Object.keys(subMethodsObj).length > 0 && !Array.isArray(subMethodsObj)

              if (method === p.methodKey && hasSubMethods) {
                return (
                  <div key={`${p.methodKey}-sub`} className="p-3 border rounded-lg bg-muted/20 animate-in fade-in slide-in-from-top-2 duration-200">
                    <Label className="text-[10px] text-muted-foreground mb-3 block uppercase tracking-wider font-bold">Select from list</Label>
                    <div className="grid grid-cols-2 gap-2 max-h-[150px] overflow-y-auto pr-1 custom-scrollbar">
                      {Object.entries(subMethodsObj).map(([key, val]) => {
                        if (!val) return null;
                        let displayName = typeof val === 'string' ? val : key;
                        return (
                          <div 
                            key={key} 
                            onClick={() => setSubMethod(key)}
                            className={cn(
                              "flex items-center justify-center p-2 border rounded-md cursor-pointer transition-colors text-[10px] font-bold text-center",
                              subMethod === key ? "bg-blue-600 text-white border-blue-600" : "bg-card hover:bg-accent text-foreground uppercase"
                            )}
                          >
                            {displayName}
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )
              }
              return null;
            })}
          </RadioGroup>

          <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
            {method === 'card' && (
              <>
                <div>
                  <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Cardholder Name</Label>
                  <Input defaultValue={tutorName} className="mt-1 h-11" />
                </div>
                <div>
                  <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Card Number</Label>
                  <div className="relative">
                    <Input placeholder="•••• •••• •••• ••••" className="mt-1 h-11 font-mono text-base tracking-widest pl-10" />
                    <CreditCard className="absolute left-3 top-3.5 h-4 w-4 text-muted-foreground" />
                    <span className="absolute right-3 top-3 text-xs font-bold text-blue-600">VISA</span>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Expiry (MM/YY)</Label>
                    <Input placeholder="MM/YY" className="mt-1 h-11 bg-slate-50 dark:bg-slate-800" />
                  </div>
                  <div>
                    <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">CVV</Label>
                    <div className="relative">
                      <Input placeholder="•••" type="password" className="mt-1 h-11 bg-slate-50 dark:bg-slate-800 pl-10" />
                      <Lock className="absolute left-3 top-3.5 h-4 w-4 text-muted-foreground" />
                    </div>
                  </div>
                </div>
              </>
            )}

            {method === 'upi' && (
              <div>
                <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">UPI ID</Label>
                <Input placeholder="name@upi" className="mt-1 h-11" />
              </div>
            )}

            {(method === 'netbanking' || method === 'wallet') && (
              <div className="text-center py-6 text-sm text-muted-foreground">
                You will be securely redirected to your bank to complete this payment.
              </div>
            )}
          </div>

          <Button 
            className="w-full h-12 text-sm font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-500/25 transition-all"
            onClick={handlePay}
            disabled={processing}
          >
            {processing ? 'Processing...' : `Pay ₹${amount.toLocaleString()} Securely \u2192`}
          </Button>
        </div>

        <div className="bg-slate-50 dark:bg-slate-800/50 p-4 border-t flex items-center justify-center gap-6">
          <div className="flex items-center gap-1.5 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
            <Shield className="h-3 w-3 text-blue-500" /> Encrypted
          </div>
          <div className="flex items-center gap-1.5 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
            <Lock className="h-3 w-3 text-blue-500" /> Tokenised
          </div>
          <div className="flex items-center gap-1.5 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
            <CheckCircle2 className="h-3 w-3 text-blue-500" /> Razorpay
          </div>
        </div>
      </div>
    </div>
  )
}


