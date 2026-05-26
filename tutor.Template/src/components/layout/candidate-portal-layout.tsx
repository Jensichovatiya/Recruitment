import * as React from 'react'
import { ReactNode, useState } from 'react'
import { useLocation, NavLink } from 'react-router-dom'
import {
  LayoutDashboard, User, FileText, Heart, BookOpen, GraduationCap,
  Award, ShoppingCart, Bell, Settings, MessageSquare, Briefcase,
  Crown, Star, BarChart2, Compass, Trophy,
} from 'lucide-react'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Sheet, SheetContent } from '@/components/ui/sheet'
import { useLocalStorage } from '@/hooks/use-local-storage'
import { useIsMobile } from '@/hooks/use-mobile'
import { cn } from '@/lib/utils'
import { PortalSidebar, NavEntry } from '@/components/layout/portal-sidebar'
import { PortalNavbar } from '@/components/layout/portal-navbar'
import { useCandidateProfile, setCandidateProfile } from '@/lib/candidate-profile-store'
import { API_BASE_URL } from '@/lib/config'

const ENTRIES: NavEntry[] = [
  { kind: 'heading', label: 'Candidate' },
  { kind: 'item', item: { label: 'Dashboard', href: '/candidate/dashboard', icon: LayoutDashboard } },
  { kind: 'item', item: { label: 'My Profile', href: '/candidate/profile', icon: User } },
  { kind: 'item', item: { label: 'Notifications', href: '/candidate/notifications', icon: Bell } },

  { kind: 'group', group: {
    label: 'Career',
    icon: Compass,
    items: [
      { label: 'Resume Builder', href: '/candidate/resume', icon: FileText },
      { label: 'Job Interests', href: '/candidate/interests', icon: Heart },
      { label: 'Browse Jobs', href: '/careers', icon: Briefcase },
      { label: 'My Applications', href: '/careers/my-applications', icon: Star },
    ],
  }},
  { kind: 'group', group: {
    label: 'Learning',
    icon: GraduationCap,
    items: [
      { label: 'Mock Tests', href: '/candidate/mock-tests', icon: BookOpen },
      { label: 'Courses', href: '/candidate/courses', icon: GraduationCap },
      { label: 'Mentoring', href: '/candidate/mentoring', icon: MessageSquare },
      { label: 'Certificates', href: '/candidate/certificates', icon: Award },
    ],
  }},
  { kind: 'group', group: {
    label: 'Achievements',
    icon: Trophy,
    items: [
      { label: 'Certificates', href: '/candidate/certificates', icon: Award },
      { label: 'Test Scores', href: '/candidate/mock-tests', icon: BarChart2 },
    ],
  }},
  { kind: 'heading', label: 'Account' },
  { kind: 'item', item: { label: 'Cart', href: '/candidate/cart', icon: ShoppingCart } },
  { kind: 'item', item: { label: 'Settings', href: '/candidate/settings', icon: Settings } },
  { kind: 'heading', label: 'Billing & Plan' },
  { kind: 'item', item: { label: 'Subscription', href: '/pricing', icon: Crown } },
]

const ROUTE_LABELS: Record<string, string> = {
  '/candidate/dashboard': 'Dashboard',
  '/candidate/profile': 'My Profile',
  '/candidate/resume': 'Resume Builder',
  '/candidate/interests': 'Job Interests',
  '/candidate/mock-tests': 'Mock Tests',
  '/candidate/courses': 'Courses',
  '/candidate/certificates': 'Certificates',
  '/candidate/cart': 'Cart',
  '/candidate/checkout': 'Checkout',
  '/candidate/notifications': 'Notifications',
  '/candidate/settings': 'Settings',
  '/candidate/mentoring': 'Mentoring',
}

const PROFILE_MENU = [
  { label: 'My Profile', icon: User, to: '/candidate/profile' },
  { label: 'Settings', icon: Settings, to: '/candidate/settings' },
  { label: 'Subscription', icon: Crown, to: '/pricing' },
]

const NOTIFICATIONS = [
  { title: 'New job match: Frontend at Netflora', time: '5 min ago', unread: true },
  { title: 'Certificate issued: React.js Pro', time: '2h ago', unread: true },
  { title: 'Application moved to interview stage', time: '5h ago', unread: true },
  { title: 'New lesson: useTransition deep-dive', time: '1d ago', unread: false },
]

const MOBILE_NAV = [
  { label: 'Dashboard', href: '/candidate/dashboard', icon: LayoutDashboard },
  { label: 'Profile', href: '/candidate/profile', icon: User },
  { label: 'Courses', href: '/candidate/courses', icon: GraduationCap },
  { label: 'Certificates', href: '/candidate/certificates', icon: Award },
]

interface Props {
  children: ReactNode
  title?: string
  subtitle?: string
  actions?: ReactNode
}

export function CandidatePortalLayout({ children, title, subtitle, actions }: Props) {
  const [collapsed, setCollapsed] = useLocalStorage('candidate-sidebar-collapsed', false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const isMobile = useIsMobile()
  const location = useLocation()
  const profile = useCandidateProfile()

  React.useEffect(() => {
    setMobileOpen(false)
  }, [location.pathname])

  React.useEffect(() => {
    const candidateId = localStorage.getItem('candidateId') || '1'
    fetch(`${API_BASE_URL}/api/Student/GetDashboard/${candidateId}`)
      .then((res) => res.json())
      .then((res) => {
        if (res.success && res.data && res.data.profile) {
          const p = res.data.profile
          setCandidateProfile((prev) => ({
            ...prev,
            firstName: p.firstName || prev.firstName,
            lastName: p.lastName || prev.lastName,
            email: p.email || prev.email,
            phone: p.phone || prev.phone,
            location: p.location || prev.location,
            dob: p.dob || prev.dob,
            headline: p.headline || prev.headline,
            about: p.about || prev.about,
            website: p.website || prev.website,
            linkedin: p.linkedin || prev.linkedin,
            github: p.github || prev.github,
            portfolio: p.portfolio || prev.portfolio,
            skills: p.skills ? p.skills.split(',').map((s: string) => s.trim()).filter(Boolean) : prev.skills
          }))
        }
      })
      .catch((err) => console.error('Error syncing profile in layout:', err))
  }, [])

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {!isMobile && (
        <PortalSidebar
          collapsed={collapsed}
          onCollapse={setCollapsed}
          brandName="tracket"
          brandHref="/candidate/dashboard"
          entries={ENTRIES}
          storageKey="candidate-sidebar-groups"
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
          homeHref="/candidate/dashboard"
          homeLabel="Home"
          routeLabels={ROUTE_LABELS}
          user={{
            name: profile.firstName ? `${profile.firstName} ${profile.lastName || ''}`.trim() : 'Candidate',
            email: profile.email || 'maitri@example.com'
          }}
          profileMenu={PROFILE_MENU}
          notifications={NOTIFICATIONS}
          searchPlaceholder="Search jobs, courses, tests..."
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
