import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Mail, Phone, Lock, Bell, Shield,
  Globe, Building2, Plug, Monitor, AlertTriangle, Download,
  ChevronRight, ChevronLeft, Check, X, Smartphone, Key, LogOut, Trash2,
  Eye, EyeOff, Calendar, Video, Youtube, FileText, RefreshCw, Send,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { TutorPortalLayout } from '@/components/layout/tutor-portal-layout'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { API_BASE_URL } from '@/lib/config'

type Section = 'account' | 'notifications' | 'security' | 'tax' | 'integrations' | 'localization' | 'danger'

const NAV: { id: Section; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'account', label: 'Account', icon: Mail },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'security', label: 'Security', icon: Shield },
  { id: 'tax', label: 'Tax & Compliance', icon: Building2 },
  { id: 'integrations', label: 'Connected apps', icon: Plug },
  { id: 'localization', label: 'Localization', icon: Globe },
  { id: 'danger', label: 'Danger zone', icon: AlertTriangle },
]

interface NotificationPrefs {
  newEnrollment: { email: boolean; push: boolean; sms: boolean }
  newQuestion: { email: boolean; push: boolean; sms: boolean }
  newReview: { email: boolean; push: boolean; sms: boolean }
  payoutSent: { email: boolean; push: boolean; sms: boolean }
  courseApproval: { email: boolean; push: boolean; sms: boolean }
  marketing: { email: boolean; push: boolean; sms: boolean }
}

interface Session {
  id: string
  device: string
  location: string
  ip: string
  lastActive: string
  current: boolean
}

interface ConnectedApp {
  id: string
  name: string
  description: string
  icon: React.ComponentType<{ className?: string }>
  connected: boolean
  account?: string
}

const INITIAL_NOTIFICATIONS: NotificationPrefs = {
  newEnrollment: { email: true, push: true, sms: false },
  newQuestion: { email: true, push: true, sms: false },
  newReview: { email: true, push: false, sms: false },
  payoutSent: { email: true, push: true, sms: true },
  courseApproval: { email: true, push: true, sms: false },
  marketing: { email: false, push: false, sms: false },
}

const NOTIFICATION_ROWS: { key: keyof NotificationPrefs; label: string; desc: string }[] = [
  { key: 'newEnrollment', label: 'New enrollment', desc: 'When a student enrolls in your course' },
  { key: 'newQuestion', label: 'New question', desc: 'When a student asks a question in Q&A' },
  { key: 'newReview', label: 'New review', desc: 'When a student leaves a course review' },
  { key: 'payoutSent', label: 'Payout sent', desc: 'When a withdrawal is initiated or settled' },
  { key: 'courseApproval', label: 'Course approval', desc: 'When a submitted course is reviewed' },
  { key: 'marketing', label: 'Tracket updates', desc: 'Product news and tutor success tips' },
]

const SESSIONS: Session[] = [
  { id: 's1', device: 'MacBook Pro · Chrome 132', location: 'Bengaluru, IN', ip: '203.0.113.42', lastActive: 'Active now', current: true },
  { id: 's2', device: 'iPhone 16 · Safari', location: 'Bengaluru, IN', ip: '203.0.113.7', lastActive: '2 hours ago', current: false },
  { id: 's3', device: 'Windows PC · Edge', location: 'Pune, IN', ip: '49.207.183.112', lastActive: '3 days ago', current: false },
]

const APPS: ConnectedApp[] = [
  { id: 'gcal', name: 'Google Calendar', description: 'Sync live classes and appointments', icon: Calendar, connected: true, account: 'rohan@example.com' },
  { id: 'zoom', name: 'Zoom', description: 'Host live cohort sessions', icon: Video, connected: false },
  { id: 'youtube', name: 'YouTube', description: 'Auto-publish course intros', icon: Youtube, connected: false },
]

const DEFAULT_TIMEZONES = ['Asia/Kolkata', 'Asia/Singapore', 'Asia/Dubai', 'Europe/London', 'America/New_York', 'America/Los_Angeles', 'Australia/Sydney']
const DEFAULT_LANGUAGES = ['English', 'Hindi', 'Marathi', 'Tamil', 'Telugu', 'Kannada', 'Bengali']
const DEFAULT_CURRENCIES = ['INR', 'USD', 'EUR', 'GBP', 'SGD']
const DEFAULT_STATES = ['Andhra Pradesh', 'Karnataka', 'Kerala', 'Maharashtra', 'Tamil Nadu', 'Telangana', 'Gujarat', 'Rajasthan', 'Delhi', 'Uttar Pradesh', 'West Bengal']

export default function TutorSettingsPage() {
  const [section, setSection] = useState<Section>('account')
  const [settings, setSettings] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  // Lookup states fetched dynamically from database
  const [timezones, setTimezones] = useState<string[]>(DEFAULT_TIMEZONES)
  const [languages, setLanguages] = useState<string[]>(DEFAULT_LANGUAGES)
  const [currencies, setCurrencies] = useState<string[]>(DEFAULT_CURRENCIES)
  const [states, setStates] = useState<string[]>(DEFAULT_STATES)

  useEffect(() => {
    async function loadSettingsAndLookups() {
      try {
        const tutorId = localStorage.getItem('tutorId') || '1'
        const settingsResponse = await fetch(`${API_BASE_URL}/api/TutorSettings/Get/${tutorId}`)
        const settingsJson = await settingsResponse.json()
        if (settingsJson.statusCode === 200) {
          setSettings(settingsJson.data)
        } else {
          toast.error(settingsJson.message || 'Error loading settings')
        }

        // Fetch lookups from General Master table dynamically
        const lookupsResponse = await fetch(`${API_BASE_URL}/api/Lookup/GetAll`)
        const lookupsJson = await lookupsResponse.json()
        if (lookupsJson.success && lookupsJson.data) {
          const list: any[] = lookupsJson.data
          const tz = list.filter(l => l.lookupType === 'Timezone').map(l => l.lookupValue)
          const lg = list.filter(l => l.lookupType === 'Language').map(l => l.lookupValue)
          const cr = list.filter(l => l.lookupType === 'Currency').map(l => l.lookupValue)
          const st = list.filter(l => l.lookupType === 'State').map(l => l.lookupValue)

          if (tz.length > 0) setTimezones(tz)
          if (lg.length > 0) setLanguages(lg)
          if (cr.length > 0) setCurrencies(cr)
          if (st.length > 0) setStates(st)
        }
      } catch (err) {
        toast.error('Could not connect to the API server')
      } finally {
        setLoading(false)
      }
    }
    loadSettingsAndLookups()
  }, [])

  const saveSettings = async (updated: any): Promise<boolean> => {
    try {
      const tutorId = parseInt(localStorage.getItem('tutorId') || '1', 10)
      const payload = { ...updated, tutorId }
      const response = await fetch(`${API_BASE_URL}/api/TutorSettings/Update`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
      const json = await response.json()
      if (json.statusCode === 200) {
        setSettings(payload)
        toast.success('Settings updated successfully')
        return true
      } else {
        toast.error(json.message || 'Failed to update settings')
        return false
      }
    } catch (err) {
      toast.error('Could not connect to the API server')
      return false
    }
  }

  return (
    <TutorPortalLayout title="Settings" subtitle="Account, notifications, security, and more">
      <div className="grid lg:grid-cols-[220px_1fr] gap-5">
        <aside>
          <nav className="space-y-0.5">
            {NAV.map(item => {
              const Icon = item.icon
              const isActive = section === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSection(item.id)}
                  className={cn(
                    'w-full flex items-center gap-2 px-3 py-2 rounded-md text-xs transition-colors text-left',
                    isActive ? 'bg-primary/10 text-primary font-medium' : 'text-foreground hover:bg-muted',
                    item.id === 'danger' && !isActive && 'text-destructive/80 hover:text-destructive',
                  )}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span className="flex-1">{item.label}</span>
                  {isActive && <ChevronRight className="h-3 w-3" />}
                </button>
              )
            })}
          </nav>
        </aside>

        <main className="min-w-0">
          {loading ? (
            <Card className="h-[300px] flex flex-col items-center justify-center border border-dashed">
              <CardContent className="flex flex-col items-center justify-center p-6">
                <RefreshCw className="h-8 w-8 text-primary animate-spin" />
                <p className="text-xs text-muted-foreground mt-3">Loading settings from database...</p>
              </CardContent>
            </Card>
          ) : (
            <>
              {section === 'account' && <AccountSection settings={settings} onSave={saveSettings} />}
              {section === 'notifications' && <NotificationsSection settings={settings} onSave={saveSettings} />}
              {section === 'security' && <SecuritySection settings={settings} onSave={saveSettings} />}
              {section === 'tax' && <TaxSection settings={settings} onSave={saveSettings} states={states} />}
              {section === 'integrations' && <IntegrationsSection />}
              {section === 'localization' && <LocalizationSection settings={settings} onSave={saveSettings} timezones={timezones} languages={languages} currencies={currencies} />}
              {section === 'danger' && <DangerSection />}
            </>
          )}
        </main>
      </div>
    </TutorPortalLayout>
  )
}

function AccountSection({ settings, onSave }: { settings: any; onSave: (s: any) => Promise<boolean> }) {
  const [email, setEmail] = useState(settings?.email || '')
  const [pendingEmail, setPendingEmail] = useState('')
  const [phone, setPhone] = useState(settings?.phone || '')
  const [phoneChangeOpen, setPhoneChangeOpen] = useState(false)
  const [pwd, setPwd] = useState({ current: '', next: '', confirm: '' })
  const [showCurrent, setShowCurrent] = useState(false)

  useEffect(() => {
    if (settings) {
      setEmail(settings.email || '')
      setPhone(settings.phone || '')
    }
  }, [settings])

  const handleEmailChange = async () => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(pendingEmail.trim())) { toast.error('Enter a valid email'); return }
    if (pendingEmail.trim() === email) { toast.error('That is your current email'); return }
    const updated = { ...settings, email: pendingEmail.trim() }
    const success = await onSave(updated)
    if (success) {
      setPendingEmail('')
    }
  }

  const handlePhoneVerified = async (newPhone: string) => {
    const updated = { ...settings, phone: newPhone }
    const success = await onSave(updated)
    if (success) {
      setPhoneChangeOpen(false)
    }
  }

  const handlePasswordChange = () => {
    if (!pwd.current) { toast.error('Enter your current password'); return }
    if (pwd.next.length < 12) { toast.error('New password must be at least 12 characters'); return }
    if (!/[A-Z]/.test(pwd.next) || !/[a-z]/.test(pwd.next) || !/\d/.test(pwd.next)) {
      toast.error('Password needs uppercase, lowercase, and a number'); return
    }
    if (pwd.next !== pwd.confirm) { toast.error('Passwords do not match'); return }
    toast.success('Password updated')
    setPwd({ current: '', next: '', confirm: '' })
  }

  return (
    <div className="space-y-5">
      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><Mail className="h-4 w-4" />Email address</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between gap-3 p-3 rounded-md border bg-muted/30">
            <div className="min-w-0">
              <p className="text-xs font-medium truncate">{email}</p>
              <p className="text-[10px] text-muted-foreground">Used for login and notifications</p>
            </div>
            <Badge variant="outline" className="text-[10px] bg-green-500/15 text-green-700 dark:text-green-400 border-green-500/30">
              <Check className="h-3 w-3 mr-1" />Verified
            </Badge>
          </div>
          <div className="flex gap-2">
            <Input
              type="email"
              value={pendingEmail}
              onChange={(e) => setPendingEmail(e.target.value)}
              placeholder="new@example.com"
              className="h-9 text-xs flex-1"
            />
            <Button size="sm" onClick={handleEmailChange} disabled={!pendingEmail.trim()}>Send verification</Button>
          </div>
          <p className="text-[10px] text-muted-foreground">We'll send a confirmation link before changing your email.</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><Phone className="h-4 w-4" />Phone number</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between gap-3 p-3 rounded-md border bg-muted/30">
            <div className="min-w-0">
              <p className="text-xs font-medium truncate">{phone}</p>
              <p className="text-[10px] text-muted-foreground">Used for SMS notifications and 2FA</p>
            </div>
            <Badge variant="outline" className="text-[10px] bg-green-500/15 text-green-700 dark:text-green-400 border-green-500/30">
              <Check className="h-3 w-3 mr-1" />Verified
            </Badge>
          </div>
          <Button size="sm" variant="outline" onClick={() => setPhoneChangeOpen(true)}>Change phone number</Button>
        </CardContent>
      </Card>

      <ChangePhoneDialog
        open={phoneChangeOpen}
        currentPhone={phone}
        onClose={() => setPhoneChangeOpen(false)}
        onVerified={handlePhoneVerified}
      />

      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><Lock className="h-4 w-4" />Password</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-1.5">
            <Label className="text-xs">Current password</Label>
            <div className="relative">
              <Input
                type={showCurrent ? 'text' : 'password'}
                value={pwd.current}
                onChange={(e) => setPwd({ ...pwd, current: e.target.value })}
                className="h-9 text-xs pr-9"
              />
              <button
                type="button"
                onClick={() => setShowCurrent(!showCurrent)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                aria-label={showCurrent ? 'Hide password' : 'Show password'}
              >
                {showCurrent ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              </button>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">New password</Label>
              <Input
                type="password"
                value={pwd.next}
                onChange={(e) => setPwd({ ...pwd, next: e.target.value })}
                className="h-9 text-xs"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Confirm new password</Label>
              <Input
                type="password"
                value={pwd.confirm}
                onChange={(e) => setPwd({ ...pwd, confirm: e.target.value })}
                className="h-9 text-xs"
              />
            </div>
          </div>
          {pwd.next && (
            <PasswordStrength password={pwd.next} />
          )}
          <p className="text-[10px] text-muted-foreground">
            12+ characters, including uppercase, lowercase, and a number.
            <Link to="/auth/forgot-password" className="text-primary ml-1 hover:underline">Forgot password?</Link>
          </p>
          <Button size="sm" onClick={handlePasswordChange}>Update password</Button>
        </CardContent>
      </Card>
    </div>
  )
}

function PasswordStrength({ password }: { password: string }) {
  const checks = [
    { label: '12+ characters', ok: password.length >= 12 },
    { label: 'Uppercase letter', ok: /[A-Z]/.test(password) },
    { label: 'Lowercase letter', ok: /[a-z]/.test(password) },
    { label: 'Number', ok: /\d/.test(password) },
    { label: 'Special character', ok: /[^A-Za-z0-9]/.test(password) },
  ]
  const score = checks.filter(c => c.ok).length
  const strength = score < 3 ? 'Weak' : score < 5 ? 'Good' : 'Strong'
  const color = score < 3 ? 'bg-destructive' : score < 5 ? 'bg-amber-500' : 'bg-green-500'
  return (
    <div className="rounded-md border bg-muted/30 p-3 space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Strength</span>
        <span className="text-xs font-medium">{strength}</span>
      </div>
      <div className="flex gap-1">
        {[0, 1, 2, 3, 4].map(i => (
          <div key={i} className={cn('h-1 flex-1 rounded-full', i < score ? color : 'bg-muted')} />
        ))}
      </div>
      <ul className="grid grid-cols-2 gap-1 text-[10px]">
        {checks.map(c => (
          <li key={c.label} className={cn('flex items-center gap-1', c.ok ? 'text-green-600 dark:text-green-400' : 'text-muted-foreground')}>
            {c.ok ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}{c.label}
          </li>
        ))}
      </ul>
    </div>
  )
}

function NotificationsSection({ settings, onSave }: { settings: any; onSave: (s: any) => Promise<boolean> }) {
  const events: (keyof NotificationPrefs)[] = ['newEnrollment', 'newQuestion', 'newReview', 'payoutSent', 'courseApproval', 'marketing']

  const getInitialPrefs = (): NotificationPrefs => {
    const prefs: any = {}
    events.forEach(event => {
      prefs[event] = {
        email: settings?.emailPrefs?.[event] ?? INITIAL_NOTIFICATIONS[event].email,
        push: settings?.pushPrefs?.[event] ?? INITIAL_NOTIFICATIONS[event].push,
        sms: settings?.smsPrefs?.[event] ?? INITIAL_NOTIFICATIONS[event].sms,
      }
    })
    return prefs as NotificationPrefs
  }

  const [prefs, setPrefs] = useState<NotificationPrefs>(getInitialPrefs)
  const [digest, setDigest] = useState<'realtime' | 'daily' | 'weekly'>(settings?.emailDigest || 'realtime')

  useEffect(() => {
    if (settings) {
      setPrefs(getInitialPrefs())
      setDigest(settings.emailDigest || 'realtime')
    }
  }, [settings])

  const toggle = (key: keyof NotificationPrefs, channel: 'email' | 'push' | 'sms') => {
    setPrefs(prev => ({ ...prev, [key]: { ...prev[key], [channel]: !prev[key][channel] } }))
  }

  const setAll = (channel: 'email' | 'push' | 'sms', value: boolean) => {
    setPrefs(prev => Object.fromEntries(Object.entries(prev).map(([k, v]) => [k, { ...v, [channel]: value }])) as NotificationPrefs)
  }

  const handleSave = async () => {
    const emailPrefs: any = {}
    const pushPrefs: any = {}
    const smsPrefs: any = {}
    events.forEach(event => {
      emailPrefs[event] = prefs[event].email
      pushPrefs[event] = prefs[event].push
      smsPrefs[event] = prefs[event].sms
    })

    const updated = {
      ...settings,
      emailDigest: digest,
      emailPrefs,
      pushPrefs,
      smsPrefs,
    }
    await onSave(updated)
  }

  return (
    <div className="space-y-5">
      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><Bell className="h-4 w-4" />Notification preferences</CardTitle></CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-muted/40 border-b">
                <tr className="text-left text-[10px] uppercase text-muted-foreground">
                  <th className="px-4 py-2.5">Event</th>
                  <th className="px-4 py-2.5 text-center">Email</th>
                  <th className="px-4 py-2.5 text-center">Push</th>
                  <th className="px-4 py-2.5 text-center">SMS</th>
                </tr>
              </thead>
              <tbody>
                {NOTIFICATION_ROWS.map(row => (
                  <tr key={row.key} className="border-b last:border-0">
                    <td className="px-4 py-3">
                      <p className="text-xs font-medium">{row.label}</p>
                      <p className="text-[10px] text-muted-foreground">{row.desc}</p>
                    </td>
                    <td className="px-4 py-3 text-center"><Switch checked={prefs[row.key].email} onCheckedChange={() => toggle(row.key, 'email')} /></td>
                    <td className="px-4 py-3 text-center"><Switch checked={prefs[row.key].push} onCheckedChange={() => toggle(row.key, 'push')} /></td>
                    <td className="px-4 py-3 text-center"><Switch checked={prefs[row.key].sms} onCheckedChange={() => toggle(row.key, 'sms')} /></td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-muted/20 border-t">
                <tr className="text-[10px]">
                  <td className="px-4 py-2 text-muted-foreground">Quick actions</td>
                  <td className="px-4 py-2 text-center"><button onClick={() => setAll('email', false)} className="text-primary hover:underline">Mute</button></td>
                  <td className="px-4 py-2 text-center"><button onClick={() => setAll('push', false)} className="text-primary hover:underline">Mute</button></td>
                  <td className="px-4 py-2 text-center"><button onClick={() => setAll('sms', false)} className="text-primary hover:underline">Mute</button></td>
                </tr>
              </tfoot>
            </table>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-sm">Email digest</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          {(['realtime', 'daily', 'weekly'] as const).map(opt => (
            <button
              key={opt}
              type="button"
              onClick={() => setDigest(opt)}
              className={cn('w-full text-left p-3 rounded-md border text-xs transition-colors',
                digest === opt ? 'border-primary bg-primary/5' : 'hover:border-foreground/30')}
            >
              <p className="font-medium capitalize">{opt}</p>
              <p className="text-[10px] text-muted-foreground">
                {opt === 'realtime' ? 'Send emails as events happen' : opt === 'daily' ? 'One digest at 8 AM your local time' : 'One digest every Monday at 8 AM'}
              </p>
            </button>
          ))}
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button size="sm" onClick={handleSave}>Save preferences</Button>
      </div>
    </div>
  )
}

function SecuritySection({ settings, onSave }: { settings: any; onSave: (s: any) => Promise<boolean> }) {
  const [twoFa, setTwoFa] = useState<'off' | 'app' | 'sms'>(settings?.twoFa || 'app')
  const [sessions, setSessions] = useState<Session[]>(SESSIONS)
  const [revokeAllOpen, setRevokeAllOpen] = useState(false)

  useEffect(() => {
    if (settings) {
      setTwoFa(settings.twoFa || 'app')
    }
  }, [settings])

  const handleTwoFaChange = async (val: 'off' | 'app' | 'sms') => {
    setTwoFa(val)
    const updated = { ...settings, twoFa: val }
    await onSave(updated)
  }

  const revokeSession = (id: string) => {
    setSessions(prev => prev.filter(s => s.id !== id))
    toast.success('Session revoked')
  }

  const revokeAll = () => {
    setSessions(prev => prev.filter(s => s.current))
    toast.success('All other sessions signed out')
    setRevokeAllOpen(false)
  }

  return (
    <div className="space-y-5">
      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><Shield className="h-4 w-4" />Two-factor authentication</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <button
            type="button"
            onClick={() => handleTwoFaChange('app')}
            className={cn('w-full text-left p-3 rounded-md border text-xs transition-colors flex items-start gap-3',
              twoFa === 'app' ? 'border-primary bg-primary/5' : 'hover:border-foreground/30')}
          >
            <Smartphone className="h-4 w-4 mt-0.5 text-muted-foreground" />
            <div className="flex-1">
              <div className="flex items-center gap-2"><p className="font-medium">Authenticator app</p><Badge variant="outline" className="text-[9px] bg-green-500/15 text-green-700 dark:text-green-400 border-green-500/30">Recommended</Badge></div>
              <p className="text-[10px] text-muted-foreground">Google Authenticator, Authy, 1Password, etc.</p>
            </div>
            {twoFa === 'app' && <Check className="h-4 w-4 text-primary mt-0.5" />}
          </button>
          <button
            type="button"
            onClick={() => handleTwoFaChange('sms')}
            className={cn('w-full text-left p-3 rounded-md border text-xs transition-colors flex items-start gap-3',
              twoFa === 'sms' ? 'border-primary bg-primary/5' : 'hover:border-foreground/30')}
          >
            <Phone className="h-4 w-4 mt-0.5 text-muted-foreground" />
            <div className="flex-1">
              <p className="font-medium">SMS code</p>
              <p className="text-[10px] text-muted-foreground">Codes sent to +91 98XXXXXX21</p>
            </div>
            {twoFa === 'sms' && <Check className="h-4 w-4 text-primary mt-0.5" />}
          </button>
          <button
            type="button"
            onClick={() => handleTwoFaChange('off')}
            className={cn('w-full text-left p-3 rounded-md border text-xs transition-colors flex items-start gap-3',
              twoFa === 'off' ? 'border-destructive bg-destructive/5' : 'hover:border-foreground/30')}
          >
            <X className="h-4 w-4 mt-0.5 text-muted-foreground" />
            <div className="flex-1">
              <p className="font-medium">Off</p>
              <p className="text-[10px] text-muted-foreground">Not recommended — your account is more vulnerable</p>
            </div>
            {twoFa === 'off' && <Check className="h-4 w-4 text-destructive mt-0.5" />}
          </button>

          {twoFa !== 'off' && (
            <Button size="sm" variant="outline" className="w-full" onClick={() => toast('Backup codes generated', { description: 'Save them somewhere safe' })}>
              <Key className="h-3.5 w-3.5 mr-1.5" />Generate backup codes
            </Button>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2 flex flex-row items-center justify-between">
          <CardTitle className="text-sm flex items-center gap-2"><Monitor className="h-4 w-4" />Active sessions</CardTitle>
          {sessions.filter(s => !s.current).length > 0 && (
            <Button size="sm" variant="outline" className="h-7 text-[10px]" onClick={() => setRevokeAllOpen(true)}>
              <LogOut className="h-3 w-3 mr-1" />Sign out everywhere else
            </Button>
          )}
        </CardHeader>
        <CardContent className="space-y-2">
          {sessions.map(s => (
            <div key={s.id} className={cn('p-3 rounded-md border flex items-center justify-between gap-3', s.current && 'bg-primary/5 border-primary/30')}>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-xs font-medium truncate">{s.device}</p>
                  {s.current && <Badge variant="outline" className="text-[9px] py-0 h-4">This device</Badge>}
                </div>
                <p className="text-[10px] text-muted-foreground">{s.location} · {s.ip}</p>
                <p className="text-[10px] text-muted-foreground">{s.lastActive}</p>
              </div>
              {!s.current && (
                <Button size="sm" variant="outline" className="h-7 text-[10px]" onClick={() => revokeSession(s.id)}>Revoke</Button>
              )}
            </div>
          ))}
        </CardContent>
      </Card>

      <Dialog open={revokeAllOpen} onOpenChange={setRevokeAllOpen}>
        <DialogContent className="sm:max-w-[420px]">
          <DialogHeader>
            <DialogTitle className="text-base">Sign out of all other sessions?</DialogTitle>
            <DialogDescription className="text-xs">
              You'll stay signed in on this device. Anyone signed in on your account from other devices or browsers will be signed out immediately.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setRevokeAllOpen(false)}>Cancel</Button>
            <Button size="sm" variant="destructive" onClick={revokeAll}>Sign them out</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function TaxSection({ settings, onSave, states }: { settings: any; onSave: (s: any) => Promise<boolean>; states: string[] }) {
  const [form, setForm] = useState({
    legalName: settings?.legalName || '',
    pan: settings?.pan || '',
    gstin: settings?.gstin || '',
    state: settings?.state || 'Maharashtra',
    address: settings?.address || '',
  })

  useEffect(() => {
    if (settings) {
      setForm({
        legalName: settings.legalName || '',
        pan: settings.pan || '',
        gstin: settings.gstin || '',
        state: settings.state || 'Maharashtra',
        address: settings.address || '',
      })
    }
  }, [settings])

  const validate = (): string | null => {
    if (!/^[A-Z]{5}\d{4}[A-Z]$/.test(form.pan)) return 'PAN must be 10 chars: AAAAA9999A'
    if (form.gstin && !/^\d{2}[A-Z]{5}\d{4}[A-Z]\d[A-Z\d]Z[A-Z\d]$/.test(form.gstin)) return 'Invalid GSTIN format'
    if (!form.legalName.trim()) return 'Legal name is required'
    return null
  }

  const handleSave = async () => {
    const err = validate()
    if (err) { toast.error(err); return }
    const updated = {
      ...settings,
      legalName: form.legalName,
      pan: form.pan,
      gstin: form.gstin,
      state: form.state,
      address: form.address,
    }
    await onSave(updated)
  }

  return (
    <div className="space-y-5">
      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><Building2 className="h-4 w-4" />Tax & compliance</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label className="text-xs">Legal name (as per PAN) *</Label>
            <Input value={form.legalName} onChange={(e) => setForm({ ...form, legalName: e.target.value })} className="h-9 text-xs" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">PAN *</Label>
              <Input
                value={form.pan}
                onChange={(e) => setForm({ ...form, pan: e.target.value.toUpperCase() })}
                placeholder="AAAAA9999A"
                maxLength={10}
                className="h-9 text-xs font-mono"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">GSTIN <span className="text-muted-foreground">(optional)</span></Label>
              <Input
                value={form.gstin}
                onChange={(e) => setForm({ ...form, gstin: e.target.value.toUpperCase() })}
                placeholder="22AAAAA0000A1Z5"
                maxLength={15}
                className="h-9 text-xs font-mono"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">State *</Label>
              <Select value={form.state} onValueChange={(v) => setForm({ ...form, state: v })}>
                <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {states.map(s => <SelectItem key={s} value={s} className="text-xs">{s}</SelectItem>)}
                </SelectContent>
              </Select>
              <p className="text-[10px] text-muted-foreground">Determines CGST+SGST vs IGST on platform fees.</p>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Billing address *</Label>
              <Input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="h-9 text-xs" />
            </div>
          </div>

          <div className="rounded-md border border-blue-500/30 bg-blue-500/5 p-3 text-[11px] text-blue-700 dark:text-blue-400 space-y-1">
            <p className="font-medium">TDS u/s 194O</p>
            <p className="text-[10px] opacity-90">Tracket deducts 1% TDS on gross sales as required by the Income Tax Act and remits it to the government. Form 26AS reflects the credit.</p>
          </div>

          <div className="flex justify-end">
            <Button size="sm" onClick={handleSave}>Save tax details</Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-sm">Related links</CardTitle></CardHeader>
        <CardContent className="space-y-1">
          <RelatedLink to="/tutor/invoices" icon={<FileText className="h-3.5 w-3.5" />} label="Tax invoices" desc="GST-compliant invoices for every payout" />
          <RelatedLink to="/tutor/payouts" icon={<Download className="h-3.5 w-3.5" />} label="Payout history" desc="Receipts and TDS deductions" />
        </CardContent>
      </Card>
    </div>
  )
}

function RelatedLink({ to, icon, label, desc }: { to: string; icon: React.ReactNode; label: string; desc: string }) {
  return (
    <Link to={to} className="flex items-center gap-3 p-3 rounded-md hover:bg-muted transition-colors">
      <div className="h-7 w-7 rounded-md bg-muted flex items-center justify-center text-muted-foreground">{icon}</div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium">{label}</p>
        <p className="text-[10px] text-muted-foreground">{desc}</p>
      </div>
      <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
    </Link>
  )
}

function IntegrationsSection() {
  const [apps, setApps] = useState<ConnectedApp[]>(APPS)

  const toggle = (id: string) => {
    setApps(prev => prev.map(a => a.id === id ? { ...a, connected: !a.connected, account: a.connected ? undefined : 'rohan@example.com' } : a))
    const app = apps.find(a => a.id === id)
    toast.success(app?.connected ? `Disconnected ${app.name}` : `Connected to ${app?.name}`)
  }

  return (
    <Card>
      <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><Plug className="h-4 w-4" />Connected apps</CardTitle></CardHeader>
      <CardContent className="space-y-2">
        {apps.map(app => {
          const Icon = app.icon
          return (
            <div key={app.id} className="p-3 rounded-md border flex items-center gap-3">
              <div className="h-9 w-9 rounded-md bg-muted flex items-center justify-center"><Icon className="h-4 w-4" /></div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-xs font-medium">{app.name}</p>
                  {app.connected && <Badge variant="outline" className="text-[9px] py-0 h-4 bg-green-500/15 text-green-700 dark:text-green-400 border-green-500/30">Connected</Badge>}
                </div>
                <p className="text-[10px] text-muted-foreground">{app.connected && app.account ? app.account : app.description}</p>
              </div>
              <Button size="sm" variant={app.connected ? 'outline' : 'default'} className="h-7 text-[10px]" onClick={() => toggle(app.id)}>
                {app.connected ? 'Disconnect' : 'Connect'}
              </Button>
            </div>
          )
        })}
      </CardContent>
    </Card>
  )
}

function LocalizationSection({
  settings,
  onSave,
  timezones,
  languages,
  currencies,
}: {
  settings: any
  onSave: (s: any) => Promise<boolean>
  timezones: string[]
  languages: string[]
  currencies: string[]
}) {
  const [locale, setLocale] = useState({
    timezone: settings?.timezone || 'Asia/Kolkata',
    language: settings?.language || 'English',
    currency: settings?.currency || 'INR',
    dateFormat: (settings?.dateFormat || 'DD/MM/YYYY') as 'DD/MM/YYYY' | 'MM/DD/YYYY' | 'YYYY-MM-DD',
  })

  useEffect(() => {
    if (settings) {
      setLocale({
        timezone: settings.timezone || 'Asia/Kolkata',
        language: settings.language || 'English',
        currency: settings.currency || 'INR',
        dateFormat: (settings.dateFormat || 'DD/MM/YYYY') as any,
      })
    }
  }, [settings])

  const handleSave = async () => {
    const updated = {
      ...settings,
      timezone: locale.timezone,
      language: locale.language,
      currency: locale.currency,
      dateFormat: locale.dateFormat,
    }
    await onSave(updated)
  }

  return (
    <Card>
      <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><Globe className="h-4 w-4" />Localization</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label className="text-xs">Timezone</Label>
            <Select value={locale.timezone} onValueChange={(v) => setLocale({ ...locale, timezone: v })}>
              <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>{timezones.map(t => <SelectItem key={t} value={t} className="text-xs">{t}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Interface language</Label>
            <Select value={locale.language} onValueChange={(v) => setLocale({ ...locale, language: v })}>
              <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>{languages.map(l => <SelectItem key={l} value={l} className="text-xs">{l}</SelectItem>)}</SelectContent>
            </Select>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label className="text-xs">Currency display</Label>
            <Select value={locale.currency} onValueChange={(v) => setLocale({ ...locale, currency: v })}>
              <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>{currencies.map(c => <SelectItem key={c} value={c} className="text-xs">{c}</SelectItem>)}</SelectContent>
            </Select>
            <p className="text-[10px] text-muted-foreground">Payouts always settle in INR.</p>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Date format</Label>
            <Select value={locale.dateFormat} onValueChange={(v) => setLocale({ ...locale, dateFormat: v as typeof locale.dateFormat })}>
              <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="DD/MM/YYYY" className="text-xs">DD/MM/YYYY</SelectItem>
                <SelectItem value="MM/DD/YYYY" className="text-xs">MM/DD/YYYY</SelectItem>
                <SelectItem value="YYYY-MM-DD" className="text-xs">YYYY-MM-DD</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="flex justify-end">
          <Button size="sm" onClick={handleSave}>Save</Button>
        </div>
      </CardContent>
    </Card>
  )
}

function DangerSection() {
  const [confirmText, setConfirmText] = useState('')
  const [deleteOpen, setDeleteOpen] = useState(false)
  const expectedConfirm = 'DELETE MY ACCOUNT'

  const exportData = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      note: 'This is a placeholder. A real export bundles courses, revenue, students, and messages as a downloadable zip emailed to your verified address.',
    }
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `tracket-data-export-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    toast.success('Data export started. Full bundle will be emailed within 24 hours.')
  }

  const handleDelete = () => {
    if (confirmText !== expectedConfirm) { toast.error(`Type "${expectedConfirm}" to confirm`); return }
    toast.success('Account deletion scheduled for 30 days from now. Sign in to cancel.')
    setDeleteOpen(false)
    setConfirmText('')
  }

  return (
    <div className="space-y-5">
      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><Download className="h-4 w-4" />Export your data</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <p className="text-xs text-muted-foreground">
            Get a copy of your courses, students, revenue, messages, and uploaded files. We'll email a download link to your verified address within 24 hours.
          </p>
          <Button size="sm" variant="outline" onClick={exportData}>Request data export</Button>
        </CardContent>
      </Card>

      <Card className="border-destructive/30 bg-destructive/5">
        <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2 text-destructive"><Trash2 className="h-4 w-4" />Delete account</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <p className="text-xs text-muted-foreground">
            Permanently delete your tutor account, courses, and student data. There's a 30-day grace period — signing in cancels the deletion. Payouts owed to you are processed before the account closes.
          </p>
          <ul className="text-[10px] text-muted-foreground space-y-1 ml-4 list-disc">
            <li>Courses are removed from the catalog immediately</li>
            <li>Enrolled students get an email notice and a refund window</li>
            <li>Tax invoices and payout history remain in our records for 8 years (legal requirement)</li>
          </ul>
          <Button size="sm" variant="destructive" onClick={() => setDeleteOpen(true)}>
            <Trash2 className="h-3.5 w-3.5 mr-1.5" />Delete my account
          </Button>
        </CardContent>
      </Card>

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent className="sm:max-w-[460px]">
          <DialogHeader>
            <DialogTitle className="text-base text-destructive">Delete your account?</DialogTitle>
            <DialogDescription className="text-xs">
              This will deactivate your account and remove your courses from the catalog. The deletion completes in 30 days unless you sign in to cancel.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 py-2">
            <Label className="text-xs">Type <span className="font-mono bg-muted px-1.5 py-0.5 rounded">{expectedConfirm}</span> to confirm</Label>
            <Input value={confirmText} onChange={(e) => setConfirmText(e.target.value)} className="h-9 text-xs font-mono" />
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => { setDeleteOpen(false); setConfirmText('') }}>Cancel</Button>
            <Button size="sm" variant="destructive" onClick={handleDelete} disabled={confirmText !== expectedConfirm}>
              <Trash2 className="h-3.5 w-3.5 mr-1.5" />Delete account
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

// ──────────────────────────────────────────────────────────────────────────────
// Change phone number — two-step flow: enter new number → enter OTP

interface CountryCode { code: string; label: string; flag: string; digits: number }
const COUNTRIES: CountryCode[] = [
  { code: '+91', label: 'India', flag: '🇮🇳', digits: 10 },
  { code: '+1', label: 'United States', flag: '🇺🇸', digits: 10 },
  { code: '+44', label: 'United Kingdom', flag: '🇬🇧', digits: 10 },
  { code: '+65', label: 'Singapore', flag: '🇸🇬', digits: 8 },
  { code: '+971', label: 'UAE', flag: '🇦🇪', digits: 9 },
  { code: '+61', label: 'Australia', flag: '🇦🇺', digits: 9 },
]

const DEMO_OTP = '123456'
const RESEND_AFTER = 30

function ChangePhoneDialog({ open, currentPhone, onClose, onVerified }: {
  open: boolean
  currentPhone: string
  onClose: () => void
  onVerified: (newPhone: string) => void
}) {
  const [step, setStep] = useState<1 | 2>(1)
  const [country, setCountry] = useState<CountryCode>(COUNTRIES[0])
  const [number, setNumber] = useState('')
  const [otp, setOtp] = useState<string[]>(['', '', '', '', '', ''])
  const [resendIn, setResendIn] = useState(RESEND_AFTER)
  const [verifying, setVerifying] = useState(false)
  const otpRefs = useRef<(HTMLInputElement | null)[]>([])

  // Reset whenever the dialog opens
  const lastKeyRef = useRef<string>('')
  if (lastKeyRef.current !== (open ? 'open' : 'closed')) {
    lastKeyRef.current = open ? 'open' : 'closed'
    if (open) {
      setStep(1); setCountry(COUNTRIES[0]); setNumber('')
      setOtp(['', '', '', '', '', '']); setResendIn(RESEND_AFTER); setVerifying(false)
    }
  }

  // Resend timer
  useEffect(() => {
    if (!open || step !== 2 || resendIn <= 0) return
    const id = setTimeout(() => setResendIn((n) => n - 1), 1000)
    return () => clearTimeout(id)
  }, [open, step, resendIn])

  if (!open) return null

  const formattedNew = `${country.code} ${number}`
  const isSameAsCurrent = formattedNew.replace(/\s|X/gi, '') === currentPhone.replace(/\s|X/gi, '')
  const digitsOk = number.length === country.digits
  const indiaMobileOk = country.code !== '+91' || /^[6-9]/.test(number)
  const canSendOtp = digitsOk && indiaMobileOk && !isSameAsCurrent

  const sendOtp = () => {
    if (!digitsOk) { toast.error(`${country.label} numbers are ${country.digits} digits`); return }
    if (!indiaMobileOk) { toast.error('Indian mobile numbers start with 6, 7, 8, or 9'); return }
    if (isSameAsCurrent) { toast.error('That is already your current number'); return }
    toast.success(`OTP sent to ${formattedNew}`, { description: `Demo code: ${DEMO_OTP}` })
    setStep(2); setResendIn(RESEND_AFTER); setOtp(['', '', '', '', '', ''])
    setTimeout(() => otpRefs.current[0]?.focus(), 50)
  }

  const resendOtp = () => {
    if (resendIn > 0) return
    toast.success(`OTP resent to ${formattedNew}`, { description: `Demo code: ${DEMO_OTP}` })
    setResendIn(RESEND_AFTER); setOtp(['', '', '', '', '', ''])
    otpRefs.current[0]?.focus()
  }

  const handleOtpChange = (idx: number, value: string) => {
    const digit = value.replace(/\D/g, '').slice(-1)
    const next = [...otp]; next[idx] = digit; setOtp(next)
    if (digit && idx < 5) otpRefs.current[idx + 1]?.focus()
  }

  const handleOtpKeyDown = (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otp[idx] && idx > 0) {
      otpRefs.current[idx - 1]?.focus()
    } else if (e.key === 'ArrowLeft' && idx > 0) {
      otpRefs.current[idx - 1]?.focus()
    } else if (e.key === 'ArrowRight' && idx < 5) {
      otpRefs.current[idx + 1]?.focus()
    } else if (e.key === 'Enter') {
      verify()
    }
  }

  const handleOtpPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const text = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    if (!text) return
    e.preventDefault()
    const digits = text.padEnd(6, '').split('').slice(0, 6)
    setOtp(digits.map((d) => d || ''))
    const lastFilled = Math.min(text.length, 5)
    otpRefs.current[lastFilled]?.focus()
  }

  const verify = () => {
    const code = otp.join('')
    if (code.length !== 6) { toast.error('Enter the 6-digit code'); return }
    setVerifying(true)
    // Simulate network delay
    setTimeout(() => {
      setVerifying(false)
      if (code !== DEMO_OTP) {
        toast.error('Incorrect code. Try again.')
        setOtp(['', '', '', '', '', '']); otpRefs.current[0]?.focus()
        return
      }
      // Mask middle digits in the saved phone number for display
      const masked = number.length >= 4
        ? number.slice(0, 2) + 'X'.repeat(Math.max(0, number.length - 4)) + number.slice(-2)
        : number
      onVerified(`${country.code} ${masked}`)
    }, 600)
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-[440px]">
        <DialogHeader>
          <DialogTitle className="text-base flex items-center gap-2">
            <Smartphone className="h-4 w-4" />
            {step === 1 ? 'Change phone number' : 'Verify your new number'}
          </DialogTitle>
          <DialogDescription className="text-xs">
            {step === 1
              ? `Current number: ${currentPhone}. We'll send a 6-digit code to your new number to confirm.`
              : `Enter the 6-digit code we sent to ${formattedNew}.`}
          </DialogDescription>
        </DialogHeader>

        {step === 1 ? (
          <div className="space-y-3 py-2">
            <div>
              <Label className="text-xs">Country</Label>
              <Select value={country.code} onValueChange={(v) => { const c = COUNTRIES.find(x => x.code === v); if (c) { setCountry(c); setNumber('') } }}>
                <SelectTrigger className="h-9 text-xs mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {COUNTRIES.map(c => (
                    <SelectItem key={c.code} value={c.code} className="text-xs">
                      <span className="mr-2">{c.flag}</span>{c.label} ({c.code})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs">New phone number</Label>
              <div className="flex gap-2 mt-1">
                <div className="flex items-center px-3 rounded-md border bg-muted text-xs font-mono shrink-0">{country.code}</div>
                <Input
                  inputMode="numeric"
                  value={number}
                  onChange={(e) => setNumber(e.target.value.replace(/\D/g, '').slice(0, country.digits))}
                  placeholder={`${country.digits}-digit number`}
                  className="h-9 text-xs"
                  autoFocus
                  maxLength={country.digits}
                />
              </div>
              <p className="text-[10px] text-muted-foreground mt-1">
                {number.length}/{country.digits} digits
                {country.code === '+91' && ' · must start with 6, 7, 8, or 9'}
              </p>
            </div>
            <div className="rounded-md border bg-muted/30 p-3 text-[11px] text-muted-foreground">
              We'll send a one-time code via SMS. Standard rates may apply.
            </div>
          </div>
        ) : (
          <div className="space-y-3 py-2">
            <div>
              <Label className="text-xs">6-digit verification code</Label>
              <div className="flex gap-2 mt-2 justify-center">
                {otp.map((d, i) => (
                  <input
                    key={i}
                    ref={(el) => { otpRefs.current[i] = el }}
                    type="text"
                    inputMode="numeric"
                    value={d}
                    onChange={(e) => handleOtpChange(i, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(i, e)}
                    onPaste={i === 0 ? handleOtpPaste : undefined}
                    maxLength={1}
                    aria-label={`Digit ${i + 1}`}
                    className={cn(
                      'h-12 w-10 text-center text-lg font-mono font-semibold rounded-md border bg-background',
                      'focus:outline-none focus:ring-2 focus:ring-ring focus:border-ring',
                      d && 'border-primary',
                    )}
                  />
                ))}
              </div>
              <p className="text-[10px] text-muted-foreground text-center mt-2">
                Demo code: <span className="font-mono">{DEMO_OTP}</span>
              </p>
            </div>

            <div className="flex items-center justify-between text-[11px]">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="text-muted-foreground hover:text-foreground flex items-center gap-1"
              >
                <ChevronLeft className="h-3 w-3" />Use a different number
              </button>
              <button
                type="button"
                onClick={resendOtp}
                disabled={resendIn > 0}
                className={cn(
                  'flex items-center gap-1',
                  resendIn > 0 ? 'text-muted-foreground cursor-not-allowed' : 'text-primary hover:underline',
                )}
              >
                <RefreshCw className="h-3 w-3" />
                {resendIn > 0 ? `Resend in ${resendIn}s` : 'Resend code'}
              </button>
            </div>
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" size="sm" onClick={onClose}>Cancel</Button>
          {step === 1 ? (
            <Button size="sm" onClick={sendOtp} disabled={!canSendOtp}>
              <Send className="h-3.5 w-3.5 mr-1.5" />Send OTP
            </Button>
          ) : (
            <Button size="sm" onClick={verify} disabled={otp.join('').length !== 6 || verifying}>
              {verifying ? <RefreshCw className="h-3.5 w-3.5 mr-1.5 animate-spin" /> : <Check className="h-3.5 w-3.5 mr-1.5" />}
              {verifying ? 'Verifying…' : 'Verify & update'}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
