import { Link, useLocation } from 'react-router-dom'
import {
  Briefcase, Home, Search, ArrowLeft, GraduationCap, User,
  Building2, Compass,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

const QUICK_LINKS = [
  { to: '/candidate/dashboard', icon: User, label: 'Candidate Portal', color: 'text-blue-500 bg-blue-500/10' },
  { to: '/tutor/dashboard', icon: GraduationCap, label: 'Tutor Studio', color: 'text-violet-500 bg-violet-500/10' },
  { to: '/recruitment/dashboard', icon: Building2, label: 'Recruiter Dashboard', color: 'text-green-500 bg-green-500/10' },
  { to: '/careers', icon: Briefcase, label: 'Browse Jobs', color: 'text-orange-500 bg-orange-500/10' },
]

export default function NotFoundPage() {
  const { pathname } = useLocation()
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <div className="max-w-xl w-full text-center">
        <div className="relative mb-6 inline-block">
          <div className="absolute inset-0 bg-primary/20 blur-2xl rounded-full" />
          <div className="relative h-20 w-20 mx-auto rounded-2xl bg-primary text-primary-foreground flex items-center justify-center">
            <Compass className="h-10 w-10" />
          </div>
        </div>
        <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Error 404</p>
        <h1 className="text-3xl font-bold mt-2">We couldn't find that page</h1>
        <p className="text-sm text-muted-foreground mt-2">
          The link <code className="text-xs bg-muted px-1.5 py-0.5 rounded font-mono">{pathname}</code> doesn't lead anywhere on Tracket.
        </p>

        <div className="flex flex-col sm:flex-row gap-2 justify-center mt-6">
          <Button asChild>
            <Link to="/home"><Home className="mr-1.5 h-3.5 w-3.5" />Go home</Link>
          </Button>
          <Button variant="outline" onClick={() => window.history.back()}>
            <ArrowLeft className="mr-1.5 h-3.5 w-3.5" />Go back
          </Button>
        </div>

        <Card className="mt-8 text-left">
          <CardContent className="p-5">
            <p className="text-xs font-semibold mb-3">Or jump into a portal</p>
            <div className="grid grid-cols-2 gap-2">
              {QUICK_LINKS.map((q) => {
                const Icon = q.icon
                return (
                  <Link
                    key={q.to}
                    to={q.to}
                    className="flex items-center gap-2.5 p-2.5 rounded-md border hover:border-primary/40 hover:bg-accent transition-colors"
                  >
                    <div className={`h-7 w-7 rounded-md flex items-center justify-center ${q.color}`}>
                      <Icon className="h-3.5 w-3.5" />
                    </div>
                    <span className="text-xs font-medium">{q.label}</span>
                  </Link>
                )
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

