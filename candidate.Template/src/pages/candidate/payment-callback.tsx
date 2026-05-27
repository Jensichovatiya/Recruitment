import { useEffect, useState } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { CheckCircle2, XCircle, Loader2 } from 'lucide-react'
import { toast } from 'sonner'

export default function PaymentCallback() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const [status, setStatus] = useState<'processing' | 'success' | 'failed'>('processing')
  const [orderNumber, setOrderNumber] = useState('')
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    const razorpayOrderId = searchParams.get('razorpay_order_id') || ''
    const razorpayPaymentId = searchParams.get('razorpay_payment_id') || ''
    const razorpaySignature = searchParams.get('razorpay_signature') || ''

    if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
      setStatus('failed')
      setErrorMsg('Invalid payment response. Missing required parameters.')
      return
    }

    // Read checkout data saved in localStorage before Razorpay redirect
    const savedCheckout = localStorage.getItem('rzp_pending_checkout')
    if (!savedCheckout) {
      setStatus('failed')
      setErrorMsg('Session expired. Please try again.')
      return
    }

    const checkoutData = JSON.parse(savedCheckout)

    const processPayment = async () => {
      try {
        // Step 1: Verify signature
        const verifyRes = await fetch(
          `${import.meta.env.VITE_CANDIDATE_API_URL}/api/Payment/VerifyPayment`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ razorpayOrderId, razorpayPaymentId, razorpaySignature }),
          }
        ).then((r) => r.json())

        if (!verifyRes.success) {
          setStatus('failed')
          setErrorMsg(verifyRes.message || 'Payment verification failed.')
          return
        }

        // Step 2: Complete checkout — save order to DB with Razorpay IDs
        const checkoutRes = await fetch(
          `${import.meta.env.VITE_CANDIDATE_API_URL}/api/Course/Checkout`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              ...checkoutData,
              razorpayOrderId,
              razorpayPaymentId,
              razorpaySignature,
            }),
          }
        ).then((r) => r.json())

        if (checkoutRes.success) {
          localStorage.removeItem('rzp_pending_checkout')
          setOrderNumber(checkoutRes.data?.orderNumber || '')
          setStatus('success')
          toast.success('Payment successful!')
        } else {
          setStatus('failed')
          setErrorMsg(checkoutRes.message || 'Order could not be completed.')
        }
      } catch (err) {
        console.error(err)
        setStatus('failed')
        setErrorMsg('An unexpected error occurred. Please contact support.')
      }
    }

    processPayment()
  }, [])

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="w-full max-w-md text-center space-y-6 p-8 border rounded-2xl shadow-lg bg-card">

        {status === 'processing' && (
          <>
            <Loader2 className="mx-auto h-16 w-16 text-primary animate-spin" />
            <h1 className="text-2xl font-bold">Processing Payment...</h1>
            <p className="text-muted-foreground">
              Please wait while we confirm your payment. Do not close this window.
            </p>
          </>
        )}

        {status === 'success' && (
          <>
            <CheckCircle2 className="mx-auto h-16 w-16 text-green-500" />
            <h1 className="text-2xl font-bold text-green-600">Payment Successful!</h1>
            {orderNumber && (
              <p className="text-muted-foreground">
                Order <span className="font-semibold text-foreground">#{orderNumber}</span> confirmed.
              </p>
            )}
            <p className="text-muted-foreground text-sm">
              You have been enrolled in your course(s). Head to your dashboard to start learning.
            </p>
            <button
              onClick={() => navigate('/candidate/courses')}
              className="w-full bg-primary text-primary-foreground rounded-lg py-3 font-semibold hover:bg-primary/90 transition-colors"
            >
              Go to My Courses
            </button>
          </>
        )}

        {status === 'failed' && (
          <>
            <XCircle className="mx-auto h-16 w-16 text-destructive" />
            <h1 className="text-2xl font-bold text-destructive">Payment Failed</h1>
            <p className="text-muted-foreground text-sm">{errorMsg}</p>
            <button
              onClick={() => navigate('/candidate/checkout')}
              className="w-full bg-primary text-primary-foreground rounded-lg py-3 font-semibold hover:bg-primary/90 transition-colors"
            >
              Try Again
            </button>
          </>
        )}

      </div>
    </div>
  )
}
