import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Mail, ArrowLeft, Briefcase, CheckCircle2, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { authApi } from '@/lib/api-client'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await authApi.forgotPassword(email)
      if (res.success) {
        setSubmitted(true)
        toast.success(res.message || 'Reset link sent')
      } else {
        toast.error(res.message || 'Unable to send reset link')
      }
    } catch (err: any) {
      toast.error(err.message || 'Unable to send reset link')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-muted/30 flex items-center justify-center p-4">
      <div className="w-full max-w-sm space-y-6">
        {/* Brand */}
        <div className="flex justify-center">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
              <Briefcase className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="font-bold text-foreground text-lg">Recruitment</span>
          </div>
        </div>

        {!submitted ? (
          /* Request form */
          <Card>
            <CardHeader className="space-y-3 text-center pb-4">
              <div className="flex justify-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10">
                  <Mail className="h-7 w-7 text-primary" />
                </div>
              </div>
              <div className="space-y-1">
                <CardTitle className="text-xl font-bold">Forgot your password?</CardTitle>
                <CardDescription className="text-sm">
                  No worries! Enter your email and we'll send you a reset link.
                </CardDescription>
              </div>
            </CardHeader>

            <form onSubmit={handleSubmit}>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email address</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="name@example.com"
                    size="lg"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </CardContent>

              <CardFooter className="flex flex-col space-y-3">
                <Button type="submit" className="w-full" size="lg" disabled={loading}>
                  {loading ? <><Loader2 className="h-4 w-4 animate-spin mr-2" /> Sending...</> : 'Send reset link'}
                </Button>
                <Link
                  to="/auth/sign-in"
                  className="flex items-center justify-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back to sign in
                </Link>
              </CardFooter>
            </form>
          </Card>
        ) : (
          /* Success state */
          <Card>
            <CardHeader className="space-y-3 text-center pb-4">
              <div className="flex justify-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-green-500/10">
                  <CheckCircle2 className="h-7 w-7 text-green-500" />
                </div>
              </div>
              <div className="space-y-1">
                <CardTitle className="text-xl font-bold">Check your email</CardTitle>
                <CardDescription className="text-sm">
                  We sent a password reset link to{' '}
                  <span className="font-medium text-foreground">{email}</span>
                </CardDescription>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="rounded-lg bg-muted/60 p-4 text-sm text-muted-foreground text-center space-y-1">
                <p>Didn't receive the email?</p>
                <p>Check your spam folder or</p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="text-primary hover:underline underline-offset-4 font-medium"
                >
                  try another email address
                </button>
              </div>
            </CardContent>

            <CardFooter className="flex flex-col space-y-3 pt-0">
              <Link
                to="/auth/sign-in"
                className="flex items-center justify-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to sign in
              </Link>
            </CardFooter>
          </Card>
        )}

        <p className="text-xs text-muted-foreground text-center">
          The link will expire in 24 hours for security.
        </p>
      </div>
    </div>
  )
}

