import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Eye, EyeOff, KeyRound, ArrowLeft, Briefcase, Check, CheckCircle2, Loader2 } from 'lucide-react'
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
import { cn } from '@/lib/utils'
import { authApi } from '@/lib/api-client'

interface StrengthResult {
  score: number
  label: string
  color: string
}

function getPasswordStrength(password: string): StrengthResult {
  if (!password) return { score: 0, label: '', color: '' }
  let score = 0
  if (password.length >= 8) score++
  if (/[A-Z]/.test(password)) score++
  if (/[0-9]/.test(password)) score++
  if (/[^A-Za-z0-9]/.test(password)) score++

  const levels: StrengthResult[] = [
    { score: 0, label: '', color: '' },
    { score: 1, label: 'Weak', color: 'bg-destructive' },
    { score: 2, label: 'Fair', color: 'bg-orange-500' },
    { score: 3, label: 'Good', color: 'bg-yellow-500' },
    { score: 4, label: 'Strong', color: 'bg-green-500' },
  ]
  return levels[score]
}

const requirements = [
  { label: 'At least 8 characters', test: (p: string) => p.length >= 8 },
  { label: 'One uppercase letter', test: (p: string) => /[A-Z]/.test(p) },
  { label: 'One number', test: (p: string) => /[0-9]/.test(p) },
  { label: 'One special character', test: (p: string) => /[^A-Za-z0-9]/.test(p) },
]

export default function ResetPasswordPage() {
  const [params] = useSearchParams()
  const email = params.get('email') || ''
  const token = params.get('token') || ''
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)

  const strength = getPasswordStrength(password)
  const passwordsMatch = !!password && !!confirm && password === confirm

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!passwordsMatch) return
    if (!email || !token) {
      toast.error('Reset link is invalid or has expired.')
      return
    }
    setLoading(true)
    try {
      const res = await authApi.resetPassword({ email, token, newPassword: password })
      if (res.success) {
        setSuccess(true)
        toast.success('Password reset successfully')
      } else {
        toast.error(res.message || 'Failed to reset password')
      }
    } catch (err: any) {
      toast.error(err.message || 'Failed to reset password')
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

        {!success ? (
          <Card>
            <CardHeader className="space-y-3 text-center pb-4">
              <div className="flex justify-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10">
                  <KeyRound className="h-7 w-7 text-primary" />
                </div>
              </div>
              <div className="space-y-1">
                <CardTitle className="text-xl font-bold">Set new password</CardTitle>
                <CardDescription className="text-sm">
                  Your new password must be different from your previous password.
                </CardDescription>
              </div>
            </CardHeader>

            <form onSubmit={handleSubmit}>
              <CardContent className="space-y-4">
                {/* New Password */}
                <div className="space-y-2">
                  <Label htmlFor="new-password">New password</Label>
                  <div className="relative">
                    <Input
                      id="new-password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Create a new password"
                      className="pr-10"
                      size="lg"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>

                  {/* Password strength */}
                  {password && (
                    <div className="space-y-2">
                      <div className="flex gap-1">
                        {[1, 2, 3, 4].map((level) => (
                          <div
                            key={level}
                            className={cn(
                              'h-1 flex-1 rounded-full transition-all duration-300',
                              strength.score >= level ? strength.color : 'bg-muted',
                            )}
                          />
                        ))}
                      </div>
                      {strength.label && (
                        <p className="text-xs text-muted-foreground">
                          Strength:{' '}
                          <span
                            className={cn(
                              'font-medium',
                              strength.score === 1 && 'text-destructive',
                              strength.score === 2 && 'text-orange-500',
                              strength.score === 3 && 'text-yellow-500',
                              strength.score === 4 && 'text-green-500',
                            )}
                          >
                            {strength.label}
                          </span>
                        </p>
                      )}
                      <ul className="grid grid-cols-2 gap-x-4 gap-y-1">
                        {requirements.map((req) => (
                          <li
                            key={req.label}
                            className={cn(
                              'flex items-center gap-1.5 text-xs transition-colors',
                              req.test(password) ? 'text-green-500' : 'text-muted-foreground',
                            )}
                          >
                            <Check
                              className={cn(
                                'h-3 w-3',
                                req.test(password) ? 'opacity-100' : 'opacity-30',
                              )}
                            />
                            {req.label}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {/* Confirm Password */}
                <div className="space-y-2">
                  <Label htmlFor="confirm-password">Confirm new password</Label>
                  <div className="relative">
                    <Input
                      id="confirm-password"
                      type={showConfirm ? 'text' : 'password'}
                      placeholder="Confirm your new password"
                      className={cn(
                        'pr-10',
                        confirm && (passwordsMatch ? 'border-green-500 focus-visible:ring-green-500' : 'border-destructive focus-visible:ring-destructive'),
                      )}
                      size="lg"
                      value={confirm}
                      onChange={(e) => setConfirm(e.target.value)}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirm(!showConfirm)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                      aria-label={showConfirm ? 'Hide password' : 'Show password'}
                    >
                      {showConfirm ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  {confirm && !passwordsMatch && (
                    <p className="text-xs text-destructive">Passwords do not match</p>
                  )}
                  {confirm && passwordsMatch && (
                    <p className="text-xs text-green-500 flex items-center gap-1">
                      <Check className="h-3 w-3" /> Passwords match
                    </p>
                  )}
                </div>
              </CardContent>

              <CardFooter className="flex flex-col space-y-3">
                <Button
                  type="submit"
                  className="w-full"
                  size="lg"
                  disabled={!passwordsMatch || strength.score < 2 || loading}
                >
                  {loading ? <><Loader2 className="h-4 w-4 animate-spin mr-2" /> Resetting...</> : 'Reset password'}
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
                <CardTitle className="text-xl font-bold">Password reset!</CardTitle>
                <CardDescription className="text-sm">
                  Your password has been successfully reset. You can now sign in with your new password.
                </CardDescription>
              </div>
            </CardHeader>
            <CardFooter className="pt-2">
              <Link to="/auth/sign-in" className="w-full">
                <Button className="w-full" size="lg">
                  Sign in
                </Button>
              </Link>
            </CardFooter>
          </Card>
        )}
      </div>
    </div>
  )
}

