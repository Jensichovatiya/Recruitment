import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { toast } from 'sonner'
import { Building2, Check, X, RefreshCw, AlertCircle } from 'lucide-react'

// Using environment variable
const API_BASE_URL = `${import.meta.env.VITE_TUTOR_API_URL}/api/Payout/Admin`

export default function PayoutApprovals() {
  const [requests, setRequests] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [rejectDialog, setRejectDialog] = useState<{ open: boolean; id: number | null }>({ open: false, id: null })
  const [rejectReason, setRejectReason] = useState('')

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
        setRequests(prev => prev.filter(r => r.payoutID !== id))
      } else {
        toast.error(data.message || 'Approval failed')
      }
    } catch (error) {
      toast.error('Network error during approval')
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
            <CardTitle>Pending Requests</CardTitle>
            <CardDescription>All withdrawal requests currently awaiting your approval.</CardDescription>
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
              No pending payout requests at the moment.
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
                        {new Date(req.requestDate).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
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
    </div>
  )
}
