import { useState, useEffect } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Sparkles, Loader2, ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'
import { useNavigate } from 'react-router-dom'
import paymentService from '@/operation/api/paymentService'
import boostService from '@/operation/api/boostService'
import jobService from '@/operation/api/jobService'

export function BoostJobDialog({ open, onOpenChange, jobId, jobOpenings = 1, onBoostSuccess }: {
  open: boolean
  onOpenChange: (open: boolean) => void
  jobId: string | number
  jobOpenings?: number
  onBoostSuccess?: () => void
}) {
  const navigate = useNavigate()
  const [selectedPkg, setSelectedPkg] = useState<number | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [packages, setPackages] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (open) {
      loadPackages()
    }
  }, [open])

  const loadPackages = async () => {
    try {
      setIsLoading(true)
      const res = await jobService.getBoostPackages()
      if (res.success && res.data) {
        setPackages(res.data)
      }
    } catch (err) {
      console.error('Failed to load packages:', err)
      toast.error('Failed to load boost packages')
    } finally {
      setIsLoading(false)
    }
  }

  const handlePayAndBoost = async () => {
    if (!selectedPkg) return
    const pkg = packages.find(p => p.id === selectedPkg)
    if (!pkg) return

    setIsProcessing(true)

    try {
      // Step 1 - Get active gateway
      const gateway = await paymentService.getActiveGateway()

      // Step 2 - Get dynamic Razorpay methods
      const methods = await paymentService.getRazorpayMethods(gateway.keyId)

      // Step 3 - Create boost order
      const order = await boostService.createOrder({
        jobId,
        packageId: pkg.id,
        amount: pkg.price * 100,
        packageLimit: pkg.limit
      })

      // Close modal before navigating
      handleClose()

      // Step 4 - Redirect to checkout page with order details
      navigate('/recruiter/checkout', {
        state: {
          orderId: order.orderId,
          amount: order.amount,
          keyId: gateway.keyId,
          methods: methods,
          jobId: jobId,
          packageId: pkg.id,
          packageLimit: pkg.limit,
          description: `Job Boost - ${pkg.name}`,
          subtotal: pkg.price,
          gst: pkg.price * 0.18,
          total: pkg.price * 1.18
        }
      })
    } catch (err) {
      console.error('[BoostJob] Error during payment:', err)
      toast.error('Something went wrong')
    } finally {
      setIsProcessing(false)
    }
  }

  const handleClose = () => {
    setSelectedPkg(null)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={(val) => { if (!val) handleClose() }}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-amber-500" />
            Boost Job
          </DialogTitle>
          <DialogDescription>
            This job has {jobOpenings} opening(s).
          </DialogDescription>
        </DialogHeader>

        <div className="py-4">
          {isLoading ? (
            <div className="flex justify-center items-center h-24">
              <Loader2 className="h-6 w-6 animate-spin text-amber-500" />
            </div>
          ) : packages.length === 0 ? (
            <div className="text-center text-muted-foreground text-sm">No packages available</div>
          ) : (
            <div className="grid gap-4">
              {packages.map(pkg => (
                <div
                  key={pkg.id}
                  className={cn(
                    "border rounded-lg p-4 cursor-pointer transition-all hover:border-amber-400 hover:bg-amber-50/50",
                    selectedPkg === pkg.id ? "border-amber-500 bg-amber-50/50 ring-1 ring-amber-500" : ""
                  )}
                  onClick={() => setSelectedPkg(pkg.id)}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-semibold text-sm">{pkg.name}</h4>
                      <p className="text-xs text-muted-foreground mt-1">{pkg.description}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-lg">₹{pkg.price}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <DialogFooter>
          <Button disabled={!selectedPkg || isProcessing} onClick={handlePayAndBoost} className="w-full bg-amber-500 hover:bg-amber-600 text-white">
            {isProcessing
              ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Processing...</>
              : <>Pay & Boost <ArrowRight className="ml-2 h-4 w-4" /></>
            }
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
