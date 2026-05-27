import * as React from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  ChevronLeft,
  ChevronRight,
  Briefcase,
  CalendarDays,
  Inbox,
  FileText,
  Workflow,
  Users,
  Globe,
  UserPlus,
  Building2,
  BarChart2,
  Settings2,
  Puzzle,
  MapPin,
  Award,
  Crown,
  Gauge,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { useIsMobile } from '@/hooks/use-mobile'

interface NavItem {
  label: string
  href: string
  icon: React.ComponentType<{ className?: string }>
}

interface NavGroup {
  label: string
  icon: React.ComponentType<{ className?: string }>
  items: NavItem[]
}

const recruitmentGroups: NavGroup[] = []

const recruitmentNav: NavItem[] = [
  { label: 'Jobs', href: '/recruitment/jobs', icon: FileText },
  { label: 'Candidates', href: '/recruitment/candidates', icon: Users },
  { label: 'Career Site', href: '/recruitment/career-site', icon: Globe },
]

const organizationNav: NavItem[] = [
  { label: 'Employee', href: '/recruitment/employees', icon: UserPlus },
  { label: 'Departments', href: '/recruitment/departments', icon: Building2 },
  { label: 'Locations', href: '/recruitment/locations', icon: MapPin },
  { label: 'Designations', href: '/recruitment/designations', icon: Award },
]

const settingsNav: NavItem[] = [
  { label: 'Pipeline', href: '/recruitment/hiring-pipeline', icon: Workflow },
  { label: 'Pipeline Manager', href: '/recruitment/pipeline-manager', icon: Workflow },
  { label: 'Integrations', href: '/recruitment/integrations', icon: Puzzle },
]

const billingNav: NavItem[] = [
  { label: 'Subscription', href: '/recruitment/subscription', icon: Crown },
  { label: 'Usage', href: '/recruitment/usage', icon: Gauge },
  { label: 'Payout Approvals', href: '/recruitment/payout-approvals', icon: Briefcase },
]

interface SidebarProps {
  collapsed: boolean
  onCollapse: (collapsed: boolean) => void
}

export function Sidebar({ collapsed, onCollapse }: SidebarProps) {
  const location = useLocation()
  const isMobile = useIsMobile()

  if (isMobile) return null

  const renderNavItem = ({ label, href, icon: Icon }: NavItem) => {
    const isActive =
      href === '/' ? location.pathname === '/' : location.pathname.startsWith(href)

    if (collapsed) {
      return (
        <Tooltip key={href} delayDuration={0}>
          <TooltipTrigger asChild>
            <NavLink
              to={href}
              className={cn(
                'flex h-9 w-full items-center justify-center rounded-md text-sm transition-colors',
                isActive
                  ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                  : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
              )}
            >
              <Icon className="h-4 w-4" />
            </NavLink>
          </TooltipTrigger>
          <TooltipContent side="right">{label}</TooltipContent>
        </Tooltip>
      )
    }

    return (
      <NavLink
        key={href}
        to={href}
        className={cn(
          'flex h-9 items-center gap-3 rounded-md px-3 text-sm font-medium transition-colors',
          isActive
            ? 'bg-sidebar-accent text-sidebar-accent-foreground'
            : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
        )}
      >
        <Icon className="h-4 w-4 shrink-0" />
        {label}
      </NavLink>
    )
  }



  return (
    <TooltipProvider delayDuration={0}>
    <aside
      className={cn(
        'relative flex h-screen flex-col border-r bg-sidebar transition-all duration-300',
        collapsed ? 'w-16' : 'w-60',
      )}
    >
      <div className="flex h-16 items-center border-b px-4">
        {!collapsed && (
          <div className="flex items-center gap-2.5">
            <img src="/tracket-icon.svg" alt="Tracket" className="h-8 w-8" />
            <span className="text-sidebar-foreground tracking-wide text-lg" style={{ fontFamily: 'Righteous, sans-serif' }}>
              tracket
            </span>
          </div>
        )}
        {collapsed && (
          <img src="/tracket-icon.svg" alt="Tracket" className="h-8 w-8 mx-auto" />
        )}
      </div>

      <ScrollArea className="flex-1 py-4">
        <nav className="flex flex-col gap-1 px-2">
          {renderNavItem({ label: 'Dashboard', href: '/recruitment/dashboard', icon: LayoutDashboard })}
          {renderNavItem({ label: 'Inbox', href: '/recruitment/inbox', icon: Inbox })}
          {renderNavItem({ label: 'Calendar', href: '/recruitment/calendar', icon: CalendarDays })}

          {!collapsed && <p className="px-3 pt-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-sidebar-foreground/50">Recruitment</p>}
          {recruitmentNav.map((item) => renderNavItem(item))}

          {!collapsed && <p className="px-3 pt-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-sidebar-foreground/50">Organization</p>}
          {organizationNav.map((item) => renderNavItem(item))}

          {!collapsed && <p className="px-3 pt-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-sidebar-foreground/50">Reports</p>}
          {renderNavItem({ label: 'Reports', href: '/recruitment/reports', icon: BarChart2 })}

          {!collapsed && <p className="px-3 pt-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-sidebar-foreground/50">Billing</p>}
          {billingNav.map((item) => renderNavItem(item))}

          {!collapsed && <p className="px-3 pt-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-sidebar-foreground/50">Settings</p>}
          {settingsNav.map((item) => renderNavItem(item))}
          {renderNavItem({ label: 'Settings', href: '/recruitment/settings', icon: Settings2 })}
        </nav>
      </ScrollArea>

      <div className="border-t p-2">
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => onCollapse(!collapsed)}
          className="w-full text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </Button>
      </div>
    </aside>
    </TooltipProvider>
  )
}
