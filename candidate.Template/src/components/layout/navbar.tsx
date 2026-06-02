import * as React from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Bell, Moon, Search, Sun, SunMoon, LogOut, User, Settings, Menu, Crown } from 'lucide-react'
import { toast } from 'sonner'
import { useTheme } from '@/providers/theme-provider'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from '@/components/ui/breadcrumb'
import { Input } from '@/components/ui/input'
import { useAuth } from '@/hooks/use-auth'

const routeLabels: Record<string, string> = {
  '/': 'Dashboard',
  '/recruitment/dashboard': 'Dashboard',
  '/recruitment/inbox': 'Inbox',
  '/recruitment/calendar': 'Calendar',
  '/recruitment/todos/new': 'Create Todo',
  '/recruitment/appointments': 'Appointments',
  '/recruitment/appointments/new': 'New Appointment',
  '/recruitment/jobs': 'Jobs',
  '/recruitment/jobs/new': 'Create New Job',
  '/recruitment/hiring-pipeline': 'Hiring Flow / Pipeline',
  '/recruitment/candidates': 'Candidates',
  '/recruitment/pipeline': 'Jobs Pipeline',
  '/recruitment/jobs/detail': 'Job Detail',
  '/recruitment/candidates/detail': 'Candidate Details',
  '/recruitment/jobs/public-link': 'Job Public Link',
  '/recruitment/job-board': 'Job Board',
  '/recruitment/job-board/editor': 'Job Board Editor',
  '/recruitment/employees': 'Employees',
  '/recruitment/employees/new': 'New Employee',
  '/recruitment/employees/detail': 'Employee Detail',
  '/recruitment/structures': 'Org Structures',
  '/recruitment/structures/editor': 'Structure Editor',
  '/recruitment/reports': 'Reports',
  '/recruitment/settings': 'Settings',
  '/recruitment/subscription': 'Subscription',
  '/recruitment/usage': 'Usage',
  '/recruitment/settings/payment-gateways': 'Payment Gateways',
  '/recruitment/payout-approvals': 'Payout Approvals',
}

interface NavbarProps {
  onMenuClick?: () => void
}

export function Navbar({ onMenuClick }: NavbarProps) {
  const { theme, setTheme } = useTheme()
  const location = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const [searchOpen, setSearchOpen] = React.useState(false)
  const currentLabel = routeLabels[location.pathname] ?? 'Page'
  const cycleTheme = () => { if (theme === 'light') setTheme('dark'); else if (theme === 'dark') setTheme('system'); else setTheme('light') }
  const ThemeIcon = theme === 'light' ? Sun : theme === 'dark' ? Moon : SunMoon

  const displayName = user?.username || user?.email || 'User'
  const displayEmail = user?.email || ''
  const initials = (user?.username || user?.email || 'U')
    .split(/[\s@._-]/)
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase())
    .join('') || 'U'

  const handleLogout = () => {
    logout()
    toast.success('Logged out successfully')
    navigate('/auth/sign-in', { replace: true })
  }

  return (
    <header className="flex h-16 items-center gap-2 border-b px-4 md:px-6">
      {onMenuClick && (
        <Button variant="ghost" size="icon-sm" className="md:hidden" onClick={onMenuClick}>
          <Menu className="h-5 w-5" />
        </Button>
      )}
      <div className="flex flex-1 items-center gap-4">
        <Breadcrumb className="hidden md:flex"><BreadcrumbList>
          <BreadcrumbItem><BreadcrumbLink asChild><Link to="/">Home</Link></BreadcrumbLink></BreadcrumbItem>
          {location.pathname !== '/' && <><BreadcrumbSeparator /><BreadcrumbItem><BreadcrumbPage>{currentLabel}</BreadcrumbPage></BreadcrumbItem></>}
        </BreadcrumbList></Breadcrumb>
      </div>
      <div className="flex items-center gap-2">
        {searchOpen ? <Input autoFocus placeholder="Search..." className="w-48 md:w-64" onBlur={() => setSearchOpen(false)} /> : <Button variant="ghost" size="icon" onClick={() => setSearchOpen(true)}><Search className="h-4 w-4" /></Button>}
        <Button variant="ghost" size="icon" onClick={cycleTheme} aria-label="Toggle theme"><ThemeIcon className="h-4 w-4" /></Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="relative"><Bell className="h-4 w-4" /><Badge variant="destructive" className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center p-0 text-[10px]">4</Badge></Button></DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80"><DropdownMenuLabel>Notifications</DropdownMenuLabel><DropdownMenuSeparator />
            {[{ title: 'New application: Senior React Developer', time: '5 min ago', unread: true }, { title: 'Interview scheduled with Priya Sharma', time: '1 hr ago', unread: true }, { title: 'Offer accepted by James Park', time: '3 hrs ago', unread: true }, { title: 'Job posting JOB-010 expiring soon', time: '1 day ago', unread: false }].map((n, i) => (
              <DropdownMenuItem key={i} className="flex flex-col items-start gap-0.5 py-2" onClick={() => toast.info(n.title)}>
                <div className="flex w-full items-center justify-between"><span className={n.unread ? 'font-medium' : ''}>{n.title}</span>{n.unread && <span className="h-2 w-2 rounded-full bg-primary" />}</div>
                <span className="text-xs text-muted-foreground">{n.time}</span>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
        <DropdownMenu>
          <DropdownMenuTrigger asChild><Button variant="ghost" className="relative h-9 w-9 rounded-full" size="icon"><Avatar size="sm"><AvatarImage src="" alt={displayName} /><AvatarFallback>{initials}</AvatarFallback></Avatar></Button></DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium">{displayName}</p>
                <p className="text-xs text-muted-foreground">{displayEmail}</p>
                {user?.companyName && <p className="text-xs text-muted-foreground">{user.companyName}</p>}
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem asChild><Link to="/recruitment/settings"><User className="mr-2 h-4 w-4" />Profile</Link></DropdownMenuItem>
              <DropdownMenuItem asChild><Link to="/recruitment/subscription"><Crown className="mr-2 h-4 w-4" />Subscription</Link></DropdownMenuItem>
              <DropdownMenuItem asChild><Link to="/recruitment/settings"><Settings className="mr-2 h-4 w-4" />Settings</Link></DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem destructive onClick={handleLogout}><LogOut className="mr-2 h-4 w-4" />Log out</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}

