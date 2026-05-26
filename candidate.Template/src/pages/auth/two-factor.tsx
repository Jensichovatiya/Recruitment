import { useState, useEffect } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ShieldCheck, Briefcase, Loader2, CheckCircle2, ArrowLeft } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle,
} from '@/components/ui/card'
import {
  InputOTP, InputOTPGroup, InputOTPSlot, InputOTPSeparator,
} from '@/components/ui/input-otp'
import { REGEXP_ONLY_DIGITS } from 'input-otp'
import { authApi } from '@/lib/api-client'

const PRODUCT_NAME = (typeof __PRODUCT_NAME__ !== 'undefined' ? __PRODUCT_NAME__ : 'recruit').toLowerCase()

export default function TwoFactorPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const emailParam = params.get('email') || ''
  const companyParam = params.get('company') || ''

  const [value, setValue] = useState('')
  const [loading, setLoading] = useState(false)
  const [verified, setVerified] = useState(false)
  const [resendCooldown, setResendCooldown] = useState(0)

  const handleResend = async () => {
    setResendCooldown(30)
    const timer = setInterval(() => {
      setResendCooldown((prev) => {
        if (prev <= 1) { clearInterval(timer); return 0 }
        return prev - 1
      })
    }, 1000)

    try {
      await authApi.resendOtp({ email: emailParam, company: companyParam })
      toast.success('Code resent (template demo)')
    } catch {
      toast.error('Failed to resend code')
    }
  }

  useEffect(() => {
    if (value.length === 6) handleVerify()
  }, [value])

  const handleVerify = async () => {
    if (value.length !== 6) { toast.error('Please enter the 6-digit code'); return }
    setLoading(true)
    try {
      // Template mode — any OTP accepted
      await authApi.verifyOtp({ email: emailParam, otp: value, company: companyParam })
      setVerified(true)
      toast.success('Email verified (template demo)')

      const port = window.location.port ? `:${window.location.port}` : ''
      setTimeout(() => {
        if (companyParam) window.location.href = `http://${companyParam}.${PRODUCT_NAME}.localhost${port}/auth/sign-in`
        else navigate('/auth/find-workspace')
      }, 1500)
    } catch (err: any) {
      toast.error(err?.message || 'Invalid code')
      setValue('')
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen bg-muted/30 flex items-center justify-center p-4">
      <div className="w-full max-w-sm space-y-6">
        <div className="flex justify-center">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
              <Briefcase className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="font-bold text-foreground text-lg">Tracket Template</span>
          </Link>
        </div>

        {!verified ? (
          <Card>
            <CardHeader className="space-y-3 text-center pb-4">
              <div className="flex justify-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10">
                  <ShieldCheck className="h-7 w-7 text-primary" />
                </div>
              </div>
              <div className="space-y-1">
                <CardTitle className="text-xl font-bold">Verify your email</CardTitle>
                <CardDescription>
                  Template mode — any 6-digit code works
                  {emailParam && <><br /><span className="text-[10px]">for {emailParam}</span></>}
                </CardDescription>
              </div>
            </CardHeader>

            <CardContent className="space-y-6">
              <div className="flex justify-center">
                <InputOTP maxLength={6} value={value} onChange={setValue} pattern={REGEXP_ONLY_DIGITS} disabled={loading}>
                  <InputOTPGroup>
                    <InputOTPSlot index={0} />
                    <InputOTPSlot index={1} />
                    <InputOTPSlot index={2} />
                  </InputOTPGroup>
                  <InputOTPSeparator />
                  <InputOTPGroup>
                    <InputOTPSlot index={3} />
                    <InputOTPSlot index={4} />
                    <InputOTPSlot index={5} />
                  </InputOTPGroup>
                </InputOTP>
              </div>

              <div className="text-center text-sm text-muted-foreground">
                Didn't receive the code?{' '}
                {resendCooldown > 0 ? (
                  <span>Resend in {resendCooldown}s</span>
                ) : (
                  <button type="button" onClick={handleResend} className="text-primary hover:underline font-medium">Resend code</button>
                )}
              </div>
            </CardContent>

            <CardFooter className="flex flex-col space-y-3">
              <Button className="w-full h-11" onClick={handleVerify} disabled={value.length !== 6 || loading}>
                {loading ? <><Loader2 className="h-4 w-4 animate-spin mr-2" />Verifying...</> : 'Verify & continue'}
              </Button>
              <button onClick={() => window.history.back()} className="flex items-center justify-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
                <ArrowLeft className="h-3.5 w-3.5" />Back
              </button>
            </CardFooter>
          </Card>
        ) : (
          <Card>
            <CardHeader className="space-y-3 text-center pb-4">
              <div className="flex justify-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-green-500/10">
                  <CheckCircle2 className="h-7 w-7 text-green-500" />
                </div>
              </div>
              <div className="space-y-1">
                <CardTitle className="text-xl font-bold">Email verified!</CardTitle>
                <CardDescription>Your account is confirmed. Redirecting to sign in...</CardDescription>
              </div>
            </CardHeader>
            <CardFooter>
              <Link to="/auth/find-workspace" className="w-full">
                <Button className="w-full h-11">Continue to sign in</Button>
              </Link>
            </CardFooter>
          </Card>
        )}

        <p className="text-xs text-muted-foreground text-center">
          Template preview · no backend · any code accepted
        </p>
      </div>
    </div>
  )
}

