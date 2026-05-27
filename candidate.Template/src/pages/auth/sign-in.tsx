import { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { Eye, EyeOff, Briefcase, Shield, Lock, Star, Globe } from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { authApi } from '@/lib/api-client'
import { useAuth } from '@/hooks/use-auth'

const PRODUCT_NAME = (typeof __PRODUCT_NAME__ !== 'undefined' ? __PRODUCT_NAME__ : 'recruit').toLowerCase()

function getCompanyFromHostname(): string | null {
  const hostname = window.location.hostname.toLowerCase()
  if (hostname === `${PRODUCT_NAME}.localhost` || hostname === 'localhost' || hostname === '127.0.0.1') {
    return null
  }
  const parts = hostname.split('.')
  if (parts.length >= 2) {
    const first = parts[0]
    if (first === PRODUCT_NAME) return null
    return first
  }
  return null
}

export default function SignInPage() {
  const [showPassword, setShowPassword] = useState(false)
  const [username, setUsername] = useState('Demo User')
  const [password, setPassword] = useState('password')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [companyName, setCompanyName] = useState<string | null>(null)
  const navigate = useNavigate()
  const location = useLocation()
  const { login } = useAuth()

  useEffect(() => {
    setCompanyName(getCompanyFromHostname())
  }, [])

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      // Try to login via backend API first
      const apiBase = import.meta.env.VITE_CANDIDATE_API_URL || ''
      try {
        const response = await fetch(`${apiBase}/api/Admin/login`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ username, password })
        })
        
        if (response.ok) {
          const result = await response.json()
          if (result.success && result.data) {
            const authData = result.data
            // Store token in localStorage
            localStorage.setItem('token', authData.token)
            
            login({
              token: authData.token,
              accessToken: authData.token,
              username: authData.username,
              email: authData.email,
              role: authData.role,
              roleType: authData.role,
              permissions: [],
              onboardingCompleted: true
            })
            
            toast.success('Signed in successfully via secure database auth!')
            const from = (location.state as any)?.from?.pathname
            if (from && from !== '/auth/sign-in') navigate(from, { replace: true })
            else navigate('/', { replace: true })
            return
          }
        } else if (response.status === 401 || response.status === 403) {
          const result = await response.json()
          setError(result.message || 'Invalid username or password')
          setLoading(false)
          return
        }
      } catch (apiErr) {
        console.warn('Backend authentication failed or is offline. Falling back to template mode.', apiErr)
      }

      const res = await authApi.login({
        username: username.includes('@') ? undefined : username,
        email: username.includes('@') ? username : undefined,
        password,
        company: companyName || undefined,
      })

      login({
        token: res.token,
        accessToken: res.token,
        ...res.data,
        permissions: res.permissions,
        subscription: res.subscription,
        onboardingCompleted: res.onboardingCompleted,
      })

      toast.success('Signed in (template demo)')

      const from = (location.state as any)?.from?.pathname
      if (from && from !== '/auth/sign-in') navigate(from, { replace: true })
      else navigate('/', { replace: true })
    } catch (err: any) {
      setError(err?.message || 'Sign in failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex bg-background">
      <div className="hidden lg:flex lg:w-[45%] bg-gradient-to-br from-primary via-primary to-blue-700 relative overflow-hidden flex-col justify-between p-10">
        <div className="absolute -top-32 -right-32 h-96 w-96 rounded-full bg-white/5" />
        <div className="absolute top-1/4 -right-20 h-64 w-64 rounded-full bg-white/5" />
        <div className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-white/5" />

        <div className="relative flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 backdrop-blur-sm">
            <Briefcase className="h-5 w-5 text-white" />
          </div>
          <span className="font-bold text-white text-xl tracking-tight">Tracket Recruitment <span className="opacity-60 text-xs">· Template</span></span>
        </div>

        <div className="relative space-y-8 -mt-6">
          <div className="space-y-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 backdrop-blur-sm">
              <Lock className="h-6 w-6 text-white" />
            </div>
            <h2 className="text-white text-3xl font-bold leading-tight">Template preview<br />no backend required</h2>
            <p className="text-white/60 text-sm leading-relaxed max-w-xs">
              Any credentials work. Data is stored in your browser's localStorage.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {[
              { value: '100%', label: 'Offline', icon: Globe },
              { value: 'Local', label: 'Storage', icon: Shield },
              { value: 'Demo', label: 'Data', icon: Lock },
            ].map((stat) => (
              <div key={stat.label} className="rounded-xl bg-white/10 backdrop-blur-sm p-3 text-center space-y-1">
                <stat.icon className="h-4 w-4 text-white/60 mx-auto" />
                <p className="text-white text-sm font-bold">{stat.value}</p>
                <p className="text-white/40 text-[9px]">{stat.label}</p>
              </div>
            ))}
          </div>

          <div className="rounded-xl bg-white/10 backdrop-blur-sm p-5 space-y-3">
            <div className="flex gap-0.5">{[1,2,3,4,5].map(i => <Star key={i} className="h-3.5 w-3.5 text-yellow-400 fill-yellow-400" />)}</div>
            <p className="text-white/80 text-sm leading-relaxed italic">"Clone, customise, ship. Template includes every page you need to demo the product."</p>
          </div>
        </div>

        <div className="relative flex items-center gap-3 text-white/40 text-[10px]">
          <span>Template preview</span>
          <span>·</span>
          <span>No API calls</span>
          <span>·</span>
          <span>localStorage-backed</span>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-4 sm:p-8 lg:p-12">
        <div className="w-full max-w-md space-y-6">
          <div className="flex items-center gap-2 lg:hidden">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
              <Briefcase className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="font-bold text-foreground text-lg">Tracket Template</span>
          </div>

          <Card>
            <form onSubmit={handleSignIn}>
              <CardHeader className="space-y-1 pb-4">
                <CardTitle className="text-2xl font-bold">Welcome back</CardTitle>
                <CardDescription>
                  {companyName
                    ? <>Sign in to <strong className="text-foreground capitalize">{companyName}</strong></>
                    : 'Any credentials work in template mode'}
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-4">
                <div className={cn('rounded-md border border-blue-500/30 bg-blue-500/5 p-3 text-xs text-blue-800 dark:text-blue-200')}>
                  Template mode — the default credentials below are pre-filled. Sign in to explore the UI.
                </div>

                <div className="space-y-2">
                  <Label htmlFor="username">Username</Label>
                  <Input
                    id="username"
                    type="text"
                    placeholder="Any username"
                    size="lg"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="password">Password</Label>
                    <Link to="/auth/forgot-password" className="text-xs text-primary hover:underline underline-offset-4">Forgot password?</Link>
                  </div>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Any password"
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
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox id="remember" />
                  <Label htmlFor="remember" className="font-normal cursor-pointer">Remember me for 30 days</Label>
                </div>

                {error && <p className="text-sm text-destructive">{error}</p>}
              </CardContent>

              <CardFooter className="flex flex-col space-y-3 pt-2">
                <Button className="w-full" size="lg" type="submit" disabled={loading}>
                  {loading ? 'Signing in...' : 'Sign in'}
                </Button>
                <p className="text-sm text-muted-foreground text-center">
                  Don't have an account?{' '}
                  <Link to="/auth/sign-up" className="text-primary hover:underline underline-offset-4 font-medium">Sign up</Link>
                </p>
                <p className="text-sm text-muted-foreground text-center">
                  Not sure of your workspace?{' '}
                  <Link to="/auth/find-workspace" className="text-primary hover:underline underline-offset-4 font-medium">Find workspace</Link>
                </p>
              </CardFooter>
            </form>
          </Card>

          <p className="text-xs text-muted-foreground text-center">
            Template preview · no backend · data stored in your browser
          </p>
        </div>
      </div>
    </div>
  )
}

