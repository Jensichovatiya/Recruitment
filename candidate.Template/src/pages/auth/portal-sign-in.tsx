import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Briefcase, GraduationCap, User, Eye, EyeOff, ArrowRight,
  Building2, CheckCircle2,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { cn } from '@/lib/utils'

const ROLES = [
  { id: 'candidate', icon: User, title: "I'm a candidate", desc: 'Find jobs, learn, earn certificates', color: 'text-blue-500 bg-blue-500/10', to: '/candidate/dashboard' },
  { id: 'tutor', icon: GraduationCap, title: "I'm a tutor", desc: 'Sell courses, teach the world', color: 'text-violet-500 bg-violet-500/10', to: '/tutor/dashboard' },
  { id: 'recruiter', icon: Building2, title: "I'm a recruiter", desc: 'Hire from a pre-trained talent pool', color: 'text-green-500 bg-green-500/10', to: '/recruitment/dashboard' },
]

export default function PortalSignInPage() {
  const navigate = useNavigate()
  const [role, setRole] = useState<string | null>(null)
  const [showPwd, setShowPwd] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  if (!role) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <div className="max-w-2xl w-full">
          <div className="text-center mb-8">
            <div className="h-12 w-12 rounded-xl bg-primary text-primary-foreground flex items-center justify-center mx-auto mb-3">
              <Briefcase className="h-6 w-6" />
            </div>
            <h1 className="text-2xl font-bold">Welcome to Tracket</h1>
            <p className="text-sm text-muted-foreground mt-1">One platform · jobs, courses, certificates. Pick how you'll use it.</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {ROLES.map((r) => {
              const Icon = r.icon
              return (
                <button
                  key={r.id}
                  onClick={() => setRole(r.id)}
                  className="text-left p-5 rounded-lg border bg-card hover:border-primary/40 hover:shadow-sm transition-all group"
                >
                  <div className={cn('h-10 w-10 rounded-md flex items-center justify-center mb-3', r.color)}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <p className="text-sm font-semibold">{r.title}</p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">{r.desc}</p>
                  <p className="text-[10px] text-primary font-medium mt-3 flex items-center gap-1">Continue<ArrowRight className="h-3 w-3" /></p>
                </button>
              )
            })}
          </div>
          <p className="text-xs text-muted-foreground text-center mt-6">
            New here? <Link to="/auth/sign-up" className="text-primary hover:underline">Create an account</Link>
          </p>
        </div>
      </div>
    )
  }

  const selected = ROLES.find(r => r.id === role)!
  const Icon = selected.icon

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <Card className="max-w-sm w-full">
        <CardContent className="p-6">
          <button onClick={() => setRole(null)} className="text-[10px] text-muted-foreground hover:text-foreground mb-4">← Choose a different role</button>
          <div className="flex items-center gap-2 mb-4">
            <div className={cn('h-9 w-9 rounded-md flex items-center justify-center', selected.color)}><Icon className="h-4 w-4" /></div>
            <div><p className="text-sm font-semibold">Sign in as {role}</p><p className="text-[10px] text-muted-foreground">{selected.desc}</p></div>
          </div>
          <form onSubmit={(e) => { e.preventDefault(); navigate(selected.to) }} className="space-y-3">
            <div>
              <Label className="text-xs">Email</Label>
              <Input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="you@example.com" className="mt-1 h-9 text-xs" />
            </div>
            <div>
              <Label className="text-xs">Password</Label>
              <div className="relative mt-1">
                <Input value={password} onChange={(e) => setPassword(e.target.value)} type={showPwd ? 'text' : 'password'} className="h-9 text-xs pr-9" />
                <button type="button" onClick={() => setShowPwd(!showPwd)} className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground">
                  {showPwd ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                </button>
              </div>
            </div>
            <div className="flex items-center justify-between text-[10px]">
              <label className="flex items-center gap-1.5 text-muted-foreground"><input type="checkbox" />Remember me</label>
              <Link to="/auth/forgot-password" className="text-primary hover:underline">Forgot?</Link>
            </div>
            <Button type="submit" className="w-full">Sign in<ArrowRight className="ml-1.5 h-3.5 w-3.5" /></Button>
          </form>
          <Separator className="my-4" />
          <Button variant="outline" className="w-full text-xs">Continue with Google</Button>
          <p className="text-[10px] text-center text-muted-foreground mt-4">New?{' '}
            <Link to="/auth/sign-up" className="text-primary hover:underline">Create account</Link>
          </p>
        </CardContent>
      </Card>
    </div>
  )
}

