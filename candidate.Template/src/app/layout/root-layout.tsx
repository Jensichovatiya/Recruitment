import * as React from 'react'
import { Outlet, NavLink, useLocation } from 'react-router-dom'
import { Sidebar } from '@/components/layout/sidebar'
import { Navbar } from '@/components/layout/navbar'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Sheet, SheetContent } from '@/components/ui/sheet'
import { useLocalStorage } from '@/hooks/use-local-storage'
import { useIsMobile } from '@/hooks/use-mobile'
import { cn } from '@/lib/utils'
import { LayoutDashboard, FileText, Users, Settings, Briefcase } from 'lucide-react'

const mobileNavItems = [
  { label: 'Dashboard', href: '/recruitment/dashboard', icon: LayoutDashboard },
  { label: 'Jobs', href: '/recruitment/jobs', icon: FileText },
  { label: 'Candidates', href: '/recruitment/candidates', icon: Users },
  { label: 'Settings', href: '/recruitment/settings', icon: Settings },
]

export function RootLayout() {
  const [collapsed, setCollapsed] = useLocalStorage('sidebar-collapsed', false)
  const [mobileOpen, setMobileOpen] = React.useState(false)
  const isMobile = useIsMobile()
  const location = useLocation()

  React.useEffect(() => {
    setMobileOpen(false)
  }, [location.pathname])

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {!isMobile && <Sidebar collapsed={collapsed} onCollapse={setCollapsed} />}

      {isMobile && (
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetContent side="left" className="w-60 p-0 bg-sidebar">
            <div className="flex h-16 items-center border-b px-4">
              <div className="flex items-center gap-2.5">
                <img src="/tracket-icon.svg" alt="Tracket" className="h-8 w-8" />
                <span
                  className="text-sidebar-foreground tracking-wide text-lg"
                  style={{ fontFamily: 'Righteous, sans-serif' }}
                >
                  tracket
                </span>
              </div>
            </div>
            <nav className="flex flex-col gap-1 p-2">
              {mobileNavItems.map(({ label, href, icon: Icon }) => {
                const isActive =
                  href === '/' ? location.pathname === '/' : location.pathname.startsWith(href)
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
              })}
            </nav>
          </SheetContent>
        </Sheet>
      )}

      <div className="flex flex-1 flex-col overflow-hidden">
        <Navbar onMenuClick={() => setMobileOpen(true)} />
        <ScrollArea className="flex-1">
          <main className="p-4 md:p-6">
            <Outlet />
          </main>
        </ScrollArea>
      </div>
    </div>
  )
}

