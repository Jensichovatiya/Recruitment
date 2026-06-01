import { useEffect } from 'react'
import { useAuth } from '@/hooks/use-auth'

interface Props {
  children: React.ReactNode
}

/**
 * Template-mode ProtectedRoute.
 * Auto-signs in a demo user on first render so the app is immediately
 * accessible without any backend.
 */
export function ProtectedRoute({ children }: Props) {
  const { user, login } = useAuth()

  useEffect(() => {
    if (!user) {
      login({
        token: 'template-token',
        accessToken: 'template-token',
        username: 'Demo User',
        email: 'demo@template.local',
        role: 'Admin',
        roleType: 'Admin',
        companyId: 1,
        companyName: 'Template Co',
        permissions: [],
        subscription: null,
        onboardingCompleted: true,
      })
    }
  }, [user, login])

  return <>{children}</>
}

