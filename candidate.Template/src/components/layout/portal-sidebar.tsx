import * as React from 'react'
import { NavLink, Link, useLocation } from 'react-router-dom'
import { ChevronLeft, ChevronRight, ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'

export interface NavItem {
  label: string
  href: string
  icon: React.ComponentType<{ className?: string }>
}

export interface NavGroup {
  label: string
  icon: React.ComponentType<{ className?: string }>
  items: NavItem[]
}

export type NavEntry =
  | { kind: 'item'; item: NavItem }
  | { kind: 'group'; group: NavGroup }
  | { kind: 'heading'; label: string }

interface PortalSidebarProps {
  collapsed: boolean
  onCollapse: (collapsed: boolean) => void
  brandName: string
  brandHref: string
  entries: NavEntry[]
  footer?: React.ReactNode
  storageKey?: string
}

export function PortalSidebar({
  collapsed, onCollapse, brandName, brandHref, entries, footer, storageKey = 'portal-sidebar-groups',
}: PortalSidebarProps) {
  const location = useLocation()

  const getDefaultOpen = React.useCallback(() => {
    const open: Record<string, boolean> = {}
    try {
      const stored = localStorage.getItem(storageKey)
      if (stored) return JSON.parse(stored)
    } catch (e) {}
    entries.forEach((e) => {
      if (e.kind === 'group' && e.group.items.some((it) => location.pathname.startsWith(it.href))) {
        open[e.group.label] = true
      }
    })
    return open
  }, [entries, location.pathname, storageKey])

  const [openGroups, setOpenGroups] = React.useState<Record<string, boolean>>(getDefaultOpen)
  const toggleGroup = (label: string) => setOpenGroups((p) => {
    const updated = { ...p, [label]: !p[label] }
    try {
      localStorage.setItem(storageKey, JSON.stringify(updated))
    } catch (e) {}
    return updated
  })

  const renderNavItem = ({ label, href, icon: Icon }: NavItem) => {
    const isActive = location.pathname === href || location.pathname.startsWith(href + '/')

    if (collapsed) {
      return (
        <Tooltip key={`${label}-${href}`} delayDuration={0}>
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
        key={`${label}-${href}`}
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
                <li key={`${item.label}-${item.href}`} className="text-xs opacity-80">{item.label}</li>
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
                  key={`${label}-${href}`}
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

  return (
    <TooltipProvider delayDuration={0}>
      <aside
        className={cn(
          'relative flex h-screen flex-col border-r bg-sidebar transition-all duration-300',
          collapsed ? 'w-16' : 'w-60',
        )}
      >
        <div className="flex h-16 items-center border-b px-4">
          {!collapsed ? (
            <Link to={brandHref} className="flex items-center gap-2.5">
              <img src="/tracket-icon.svg" alt="Tracket" className="h-8 w-8" />
              <span
                className="text-sidebar-foreground tracking-wide text-lg"
                style={{ fontFamily: 'Righteous, sans-serif' }}
              >
                {brandName}
              </span>
            </Link>
          ) : (
            <Link to={brandHref} className="mx-auto">
              <img src="/tracket-icon.svg" alt="Tracket" className="h-8 w-8" />
            </Link>
          )}
        </div>

        <ScrollArea className="flex-1 py-4">
          <nav className="flex flex-col gap-1 px-2">
            {entries.map((e, i) => {
              if (e.kind === 'heading') {
                if (collapsed) return null
                return (
                  <p
                    key={`h-${i}`}
                    className="px-3 pt-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-sidebar-foreground/50"
                  >
                    {e.label}
                  </p>
                )
              }
              if (e.kind === 'item') return renderNavItem(e.item)
              return renderNavGroup(e.group)
            })}
          </nav>
        </ScrollArea>

        {footer && !collapsed && <div className="border-t px-3 py-2">{footer}</div>}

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

