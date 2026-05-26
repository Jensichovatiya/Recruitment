import * as React from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  Bell, Moon, Search, Sun, SunMoon, LogOut, Menu, ChevronRight,
} from 'lucide-react'
import { toast } from 'sonner'
import { useTheme } from '@/providers/theme-provider'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList,
  BreadcrumbPage, BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import { Input } from '@/components/ui/input'

export interface ProfileMenuItem {
  label: string
  icon: React.ComponentType<{ className?: string }>
  to: string
}

export interface PortalNotification {
  title: string
  time: string
  unread: boolean
}

interface PortalNavbarProps {
  onMenuClick?: () => void
  homeHref: string
  homeLabel: string
  routeLabels: Record<string, string>
  user: { name: string; email: string; avatarUrl?: string }
  profileMenu: ProfileMenuItem[]
  notifications: PortalNotification[]
  searchPlaceholder?: string
  signOutHref: string
}

export function PortalNavbar({
  onMenuClick, homeHref, homeLabel, routeLabels, user, profileMenu,
  notifications, searchPlaceholder = 'Search...', signOutHref,
}: PortalNavbarProps) {
  const { theme, setTheme } = useTheme()
  const location = useLocation()
  const navigate = useNavigate()
  const [searchOpen, setSearchOpen] = React.useState(false)

  const currentLabel = routeLabels[location.pathname] ?? routeLabels[matchPrefix(location.pathname, routeLabels)] ?? 'Page'

  const cycleTheme = () => {
    if (theme === 'light') setTheme('dark')
    else if (theme === 'dark') setTheme('system')
    else setTheme('light')
  }
  const ThemeIcon = theme === 'light' ? Sun : theme === 'dark' ? Moon : SunMoon

  const initials = (user.name || user.email || 'U')
    .split(/[\s@._-]/)
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase())
    .join('') || 'U'

  const unread = notifications.filter((n) => n.unread).length

  const handleLogout = () => {
    toast.success('Logged out successfully')
    navigate(signOutHref, { replace: true })
  }

  return (
    <header className="flex h-16 items-center gap-2 border-b px-4 md:px-6">
      {onMenuClick && (
        <Button variant="ghost" size="icon-sm" className="md:hidden" onClick={onMenuClick}>
          <Menu className="h-5 w-5" />
        </Button>
      )}
      <div className="flex flex-1 items-center gap-4">
        <Breadcrumb className="hidden md:flex">
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild><Link to={homeHref}>{homeLabel}</Link></BreadcrumbLink>
            </BreadcrumbItem>
            {location.pathname !== homeHref && (
              <>
                <BreadcrumbSeparator />
                <BreadcrumbItem><BreadcrumbPage>{currentLabel}</BreadcrumbPage></BreadcrumbItem>
              </>
            )}
          </BreadcrumbList>
        </Breadcrumb>
      </div>
      <div className="flex items-center gap-2">
        {searchOpen ? (
          <Input autoFocus placeholder={searchPlaceholder} className="w-48 md:w-64" onBlur={() => setSearchOpen(false)} />
        ) : (
          <Button variant="ghost" size="icon" onClick={() => setSearchOpen(true)}>
            <Search className="h-4 w-4" />
          </Button>
        )}

        <Button variant="ghost" size="icon" onClick={cycleTheme} aria-label="Toggle theme">
          <ThemeIcon className="h-4 w-4" />
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="h-4 w-4" />
              {unread > 0 && (
                <Badge variant="destructive" className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center p-0 text-[10px]">{unread}</Badge>
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80">
            <DropdownMenuLabel>Notifications</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {notifications.map((n, i) => (
              <DropdownMenuItem key={i} className="flex flex-col items-start gap-0.5 py-2">
                <div className="flex w-full items-center justify-between">
                  <span className={n.unread ? 'font-medium' : ''}>{n.title}</span>
                  {n.unread && <span className="h-2 w-2 rounded-full bg-primary" />}
                </div>
                <span className="text-xs text-muted-foreground">{n.time}</span>
              </DropdownMenuItem>
            ))}
            {notifications.length === 0 && (
              <div className="px-3 py-6 text-center text-xs text-muted-foreground">No notifications</div>
            )}
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="relative h-9 w-9 rounded-full" size="icon">
              <Avatar size="sm">
                <AvatarImage src={user.avatarUrl} alt={user.name} />
                <AvatarFallback>{initials}</AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium">{user.name}</p>
                <p className="text-xs text-muted-foreground">{user.email}</p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              {profileMenu.map((m) => {
                const Icon = m.icon
                return (
                  <DropdownMenuItem key={m.to} asChild>
                    <Link to={m.to}><Icon className="mr-2 h-4 w-4" />{m.label}</Link>
                  </DropdownMenuItem>
                )
              })}
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem destructive onClick={handleLogout}>
              <LogOut className="mr-2 h-4 w-4" />Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}

function matchPrefix(pathname: string, labels: Record<string, string>): string {
  const keys = Object.keys(labels).sort((a, b) => b.length - a.length)
  return keys.find((k) => pathname.startsWith(k)) ?? ''
}
