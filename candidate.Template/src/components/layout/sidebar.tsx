import * as React from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  Inbox,
  FileText,
  Workflow,
  Users,
  Globe, LayoutTemplate, LayoutGrid, Sparkles,
  UserPlus,
  Building2,
  BarChart2,
  Settings2,
  Puzzle,
  MapPin,
  Award,
  Gauge,
  Briefcase,
  Crown,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
// import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { useIsMobile } from '@/hooks/use-mobile'
import { useAuth } from '@/hooks/use-auth'

interface NavItem {
  label: string
  href: string
  icon: React.ComponentType<{ className?: string }>
}

/*
interface NavGroup {
  label: string
  icon: React.ComponentType<{ className?: string }>
  items: NavItem[]
}
*/

// const recruitmentGroups: NavGroup[] = []

const recruitmentNav: NavItem[] = [
  { label: 'Jobs', href: '/recruitment/jobs', icon: FileText },
  { label: 'Candidates', href: '/recruitment/candidates', icon: Users },
  { label: 'Career Site', href: '/recruitment/career-site', icon: Globe },
  { label: 'My Sites', href: '/recruitment/website-sites', icon: LayoutGrid },
  { label: 'Website Templates', href: '/recruitment/website-templates', icon: LayoutTemplate },
  { label: 'Advance Builder', href: '/recruitment/advance-website-builder', icon: Sparkles },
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
  const { user } = useAuth()
  const isAdmin = user?.role === 'Admin' && user?.token !== 'template-token'

  /*
  const getDefaultOpen = React.useCallback(() => {
    const openGroups: Record<string, boolean> = {}
    recruitmentGroups.forEach((group) => {
      if (group.items.some((item) => location.pathname.startsWith(item.href))) {
        openGroups[group.label] = true
      }
    })
    return openGroups
  }, [location.pathname])

  const [openGroups, setOpenGroups] = React.useState<Record<string, boolean>>(getDefaultOpen)

  const toggleGroup = (label: string) => {
    setOpenGroups((prev) => ({ ...prev, [label]: !prev[label] }))
  }
  */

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

  /*
  const renderNavGroup = (group: NavGroup) => {
    const GroupIcon = group.icon
    const isGroupActive = group.items.some((item) => location.pathname.startsWith(item.href))
    const isOpen = !!openGroups[group.label]

    if (collapsed) {
      return (
        <Tooltip key={group.label} delayDuration={0}>
          <TooltipTrigger asChild>
            <button
              className={cn(
                'flex h-9 w-full items-center justify-center rounded-md text-sm transition-colors',
                isGroupActive
                  ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                  : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
              )}
            >
              <GroupIcon className="h-4 w-4" />
            </button>
          </TooltipTrigger>
          <TooltipContent side="right">
            <p className="font-medium mb-1">{group.label}</p>
            <ul className="space-y-0.5">
              {group.items.map((item) => (
                <li key={item.href} className="text-xs opacity-80">{item.label}</li>
              ))}
            </ul>
          </TooltipContent>
        </Tooltip>
      )
    }

    return (
      <Collapsible key={group.label} open={isOpen} onOpenChange={() => toggleGroup(group.label)}>
        <CollapsibleTrigger asChild>
          <button
            className={cn(
              'flex h-9 w-full items-center gap-3 rounded-md px-3 text-sm font-medium transition-colors',
              isGroupActive
                ? 'text-sidebar-accent-foreground'
                : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
            )}
          >
            <GroupIcon className="h-4 w-4 shrink-0" />
            <span className="flex-1 text-left">{group.label}</span>
            <ChevronDown
              className={cn(
                'h-3.5 w-3.5 shrink-0 text-sidebar-foreground/50 transition-transform duration-200',
                isOpen && 'rotate-180',
              )}
            />
          </button>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <div className="ml-3 mt-0.5 border-l border-sidebar-accent pl-3 space-y-0.5 pb-1">
            {group.items.map(({ label, href, icon: Icon }) => {
              const isActive = location.pathname.startsWith(href)
              return (
                <NavLink
                  key={href}
                  to={href}
                  className={cn(
                    'flex h-8 items-center gap-2.5 rounded-md px-2 text-sm transition-colors',
                    isActive
                      ? 'bg-sidebar-accent text-sidebar-accent-foreground font-medium'
                      : 'text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
                  )}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  {label}
                </NavLink>
              )
            })}
          </div>
        </CollapsibleContent>
      </Collapsible>
    )
  }
  */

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
          {isAdmin && renderNavItem({ label: 'Payment Gateways', href: '/recruitment/settings/payment-gateways', icon: Settings2 })}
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

