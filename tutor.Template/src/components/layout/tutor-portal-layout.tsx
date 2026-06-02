import * as React from 'react'
import { ReactNode, useState } from 'react'
import { Link, useLocation, NavLink } from 'react-router-dom'
import {
  LayoutDashboard, BookOpen, Users, DollarSign, MessageSquare,
  BarChart3, Settings, PlusCircle, Crown, User,
  CreditCard, Receipt, Wallet, Tag, Megaphone, FileText,
  ShieldCheck, BookOpen as Book2, Video,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Sheet, SheetContent } from '@/components/ui/sheet'
import { useLocalStorage } from '@/hooks/use-local-storage'
import { useIsMobile } from '@/hooks/use-mobile'
import { cn } from '@/lib/utils'
import { PortalSidebar, NavEntry } from '@/components/layout/portal-sidebar'
import { PortalNavbar } from '@/components/layout/portal-navbar'

const ENTRIES: NavEntry[] = [
  { kind: 'heading', label: 'Tutor Studio' },
  { kind: 'item', item: { label: 'Dashboard', href: '/tutor/dashboard', icon: LayoutDashboard } },

  { kind: 'group', group: {
    label: 'Teaching',
    icon: BookOpen,
    items: [
      { label: 'My Courses', href: '/tutor/courses', icon: BookOpen },
      { label: 'New Course', href: '/tutor/courses/new', icon: PlusCircle },
      { label: 'Students', href: '/tutor/students', icon: Users },
      { label: 'Q&A', href: '/tutor/qa', icon: MessageSquare },
      { label: 'Messages', href: '/tutor/messages', icon: MessageSquare },
      { label: 'Mock Tests', href: '/tutor/mock-tests', icon: FileText },
      { label: 'Mentoring', href: '/tutor/mentoring', icon: Video },
    ],
  }},
  { kind: 'group', group: {
    label: 'Business',
    icon: DollarSign,
    items: [
      { label: 'Earnings', href: '/tutor/earnings', icon: DollarSign },
      { label: 'Payouts', href: '/tutor/payouts', icon: Wallet },
      { label: 'Invoices', href: '/tutor/invoices', icon: Receipt },
    ],
  }},
  { kind: 'group', group: {
    label: 'Marketing',
    icon: Megaphone,
    items: [
      { label: 'Coupons', href: '/tutor/coupons', icon: Tag },
      { label: 'Promotions', href: '/tutor/promotions', icon: Megaphone },
    ],
  }},
  { kind: 'item', item: { label: 'Analytics', href: '/tutor/analytics', icon: BarChart3 } },
  { kind: 'heading', label: 'Knowledge' },
  { kind: 'item', item: { label: 'Tutor Handbook', href: '/tutor/onboarding', icon: Book2 } },
  { kind: 'item', item: { label: 'Trust & Safety', href: '/tutor/trust-safety', icon: ShieldCheck } },
  { kind: 'heading', label: 'Account' },
  { kind: 'item', item: { label: 'Profile', href: '/tutor/profile', icon: User } },
  { kind: 'item', item: { label: 'Settings', href: '/tutor/settings', icon: Settings } },
  { kind: 'heading', label: 'Billing & Plan' },
  { kind: 'item', item: { label: 'Subscription', href: '/pricing', icon: Crown } },
  { kind: 'item', item: { label: 'Payment Methods', href: '/tutor/payouts', icon: CreditCard } },
]

const ROUTE_LABELS: Record<string, string> = {
  '/tutor/dashboard': 'Dashboard',
  '/tutor/courses': 'My Courses',
  '/tutor/courses/new': 'New Course',
  '/tutor/students': 'Students',
  '/tutor/qa': 'Q&A Management',
  '/tutor/earnings': 'Earnings',
  '/tutor/messages': 'Messages',
  '/tutor/analytics': 'Analytics',
  '/tutor/coupons': 'Coupons',
  '/tutor/promotions': 'Promotions',
  '/tutor/payouts': 'Payouts',
  '/tutor/invoices': 'Invoices',
  '/tutor/profile': 'Profile',
  '/tutor/settings': 'Settings',
  '/tutor/trust-safety': 'Trust & Safety',
  '/tutor/onboarding': 'Become a Tutor',
  '/tutor/mock-tests': 'Mock Tests',
  '/tutor/mentoring': 'Mentoring',
}

const PROFILE_MENU = [
  { label: 'Profile', icon: User, to: '/tutor/profile' },
  { label: 'Settings', icon: Settings, to: '/tutor/settings' },
  { label: 'Subscription', icon: Crown, to: '/pricing' },
]

const NOTIFICATIONS = [
  { title: 'New enrollment in React.js Pro', time: '5 min ago', unread: true },
  { title: 'Vikram T. asked a question', time: '1h ago', unread: true },
  { title: 'Payout ₹64,200 sent to your UPI', time: '3h ago', unread: false },
  { title: 'Course "TypeScript Deep Dive" approved', time: '1d ago', unread: false },
]

const MOBILE_NAV = [
  { label: 'Dashboard', href: '/tutor/dashboard', icon: LayoutDashboard },
  { label: 'Courses', href: '/tutor/courses', icon: BookOpen },
  { label: 'Q&A', href: '/tutor/qa', icon: MessageSquare },
  { label: 'Students', href: '/tutor/students', icon: Users },
  { label: 'Earnings', href: '/tutor/earnings', icon: DollarSign },
]

interface Props {
  children: ReactNode
  title?: string
  subtitle?: string
  actions?: ReactNode
}

export function TutorPortalLayout({ children, title, subtitle, actions }: Props) {
  const [collapsed, setCollapsed] = useLocalStorage('tutor-sidebar-collapsed', false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const isMobile = useIsMobile()
  const location = useLocation()

  React.useEffect(() => {
    setMobileOpen(false)
  }, [location.pathname])

  const sidebarFooter = (
    <Button asChild className="w-full" size="sm">
      <Link to="/tutor/courses/new">
        <PlusCircle className="mr-1.5 h-3.5 w-3.5" />
        New Course
      </Link>
    </Button>
  )

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {!isMobile && (
        <PortalSidebar
          collapsed={collapsed}
          onCollapse={setCollapsed}
          brandName="tracket"
          brandHref="/tutor/dashboard"
          entries={ENTRIES}
          footer={sidebarFooter}
          storageKey="tutor-sidebar-groups"
        />
      )}

      {isMobile && (
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetContent side="left" className="w-60 p-0 bg-sidebar">
            <div className="flex h-16 items-center border-b px-4">
              <div className="flex items-center gap-2">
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
              {MOBILE_NAV.map(({ label, href, icon: Icon }) => {
                const isActive = location.pathname.startsWith(href)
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
        <PortalNavbar
          onMenuClick={() => setMobileOpen(true)}
          homeHref="/tutor/dashboard"
          homeLabel="Home"
          routeLabels={ROUTE_LABELS}
          user={{ name: 'Rohan Kumar', email: 'tutor@example.com' }}
          profileMenu={PROFILE_MENU}
          notifications={NOTIFICATIONS}
          searchPlaceholder="Search courses, students..."
          signOutHref="/auth/portal"
        />

        <ScrollArea className="flex-1">
          <main className="p-4 md:p-6">
            {(title || actions) && (
              <div className="mb-6 flex items-start justify-between gap-3 flex-wrap">
                <div>
                  {title && <h1 className="text-xl font-bold">{title}</h1>}
                  {subtitle && <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>}
                </div>
                {actions && <div className="flex items-center gap-2">{actions}</div>}
              </div>
            )}
            {children}
          </main>
        </ScrollArea>
      </div>
    </div>
  )
}
