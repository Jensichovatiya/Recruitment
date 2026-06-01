export interface AuthUser {
  userId?: string
  username?: string
  email?: string
  mobile?: string
  role?: string
  roleId?: number
  roleType?: string
  companyId?: number
  companyName?: string
  peopleId?: number
  teamId?: number
  locationName?: string
  departmentName?: string
  designation?: string
  token?: string
  accessToken?: string
  permissions?: string[]
  subscription?: any
  onboardingCompleted?: boolean
}

const AUTH_KEY = 'auth'

export const auth = {
  get(): AuthUser | null {
    const raw = localStorage.getItem(AUTH_KEY)
    if (!raw) return null
    try { return JSON.parse(raw) as AuthUser } catch { return null }
  },
  set(user: AuthUser) {
    localStorage.setItem(AUTH_KEY, JSON.stringify(user))
  },
  clear() {
    localStorage.removeItem(AUTH_KEY)
  },
  isAuthenticated(): boolean {
    const u = this.get()
    return !!(u?.token || u?.accessToken)
  },
  getToken(): string | null {
    const u = this.get()
    return u?.token || u?.accessToken || null
  },
  hasPermission(permission: string): boolean {
    const u = this.get()
    if (!u?.permissions) return false
    if (u.role === 'Admin') return true
    return u.permissions.includes(permission)
  },
}

