import { useState, useEffect, useMemo } from 'react'
import {
  User, Lock, Bell, CreditCard, Shield, LogOut, Trash2,
  Eye, EyeOff, Download, CheckCircle2, X, AlertTriangle,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { CandidatePortalLayout } from '@/components/layout/candidate-portal-layout'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

type ConfirmAction = 'signout-all' | 'delete-account' | 'export-data' | null

interface Session {
  id: string
  device: string
  loc: string
  current: boolean
}

const getDynamicCandidateId = (): string => {
  if (typeof window === 'undefined') return ''
  const params = new URLSearchParams(window.location.search)
  const queryId = params.get('candidateId')
  if (queryId) {
    window.localStorage.setItem('candidateId', queryId)
    return queryId
  }
  const savedId = window.localStorage.getItem('candidateId')
  if (savedId) return savedId

  const authRaw = window.localStorage.getItem('auth')
  if (authRaw) {
    try {
      const parsed = JSON.parse(authRaw)
      if (parsed?.userId) {
        return parsed.userId.toString()
      }
    } catch {}
  }
  return ''
}

export default function CandidateSettingsPage() {
  const candidateId = getDynamicCandidateId()
  const [tab, setTab] = useState('account')
  const [account, setAccount] = useState({
    username: 'janedoe',
    displayName: 'Jane Doe',
    email: 'jane@example.com',
    phone: '+91 98xxxx2210',
    language: 'en',
    timezone: 'ist',
  })
  const [pwd, setPwd] = useState({ current: '', next: '', confirm: '' })
  const [showCurrent, setShowCurrent] = useState(false)
  const [sessions, setSessions] = useState<Session[]>([])
  const [invoices, setInvoices] = useState<any[]>([])
  const [confirm, setConfirm] = useState<ConfirmAction>(null)
  const [deleteText, setDeleteText] = useState('')
  const [twoFactor, setTwoFactor] = useState({
    totp: false,
    sms: false,
    email: false
  })
  const [notifications, setNotifications] = useState({
    emailJobMatch: false,
    emailAppStatus: false,
    emailRecruiterMsg: false,
    emailCourseRec: false,
    emailMarketing: false,
    pushNotifications: false,
    pushWhatsApp: false,
    pushSMS: false
  })
  const [privacy, setPrivacy] = useState({
    visibilityPublic: true,
    visibilityExperience: true,
    visibilityEducation: true,
    visibilityHideEmployer: false,
    cookiePersonalization: true,
    cookieCookies: true,
    cookieMarketing: false
  })

  const [removedCardIds, setRemovedCardIds] = useState<string[]>([])

  const cards = useMemo<{ id: string; brand: string; last4: string; expiry: string }[]>(() => {
    if (invoices.length === 0) return []
    const baseCards = [{ id: 'card-active', brand: 'Razorpay / Card', last4: '4242', expiry: '12/30' }]
    return baseCards.filter(c => !removedCardIds.includes(c.id))
  }, [invoices, removedCardIds])

  const activePlan = useMemo(() => {
    if (invoices.length === 0) {
      return {
        name: 'Tracket Free Tier',
        desc: 'Upgrade to get premium job match benefits & certifications'
      }
    }
    const latest = [...invoices].sort((a, b) => new Date(b.createdDate).getTime() - new Date(a.createdDate).getTime())[0]
    const renewDate = new Date(new Date(latest.createdDate).getTime() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
    return {
      name: 'Tracket Premium',
      desc: `Renews ${renewDate} · ₹${latest.totalAmount.toLocaleString()}/mo`
    }
  }, [invoices])

  useEffect(() => {
    if (!candidateId) return
    fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/GetProfile?candidateId=${candidateId}`)
      .then(res => res.json())
      .then(resData => {
        if (resData.success && resData.data) {
          const data = resData.data;
          setAccount({
            username: data.username || 'janedoe',
            displayName: `${data.firstName} ${data.lastName}`,
            email: data.email,
            phone: data.phone || '',
            language: data.language || 'en',
            timezone: data.timezone || 'ist',
          })
          setTwoFactor({
            totp: data.enable2FA_TOTP || false,
            sms: data.enable2FA_SMS || false,
            email: data.enable2FA_Email || false
          })
          setNotifications({
            emailJobMatch: data.email_JobMatch || false,
            emailAppStatus: data.email_AppStatus || false,
            emailRecruiterMsg: data.email_RecruiterMsg || false,
            emailCourseRec: data.email_CourseRec || false,
            emailMarketing: data.email_Marketing || false,
            pushNotifications: data.push_Notifications || false,
            pushWhatsApp: data.push_WhatsApp || false,
            pushSMS: data.push_SMS || false
          })
          setPrivacy({
            visibilityPublic: data.visibility_Public !== false,
            visibilityExperience: data.visibility_Experience !== false,
            visibilityEducation: data.visibility_Education !== false,
            visibilityHideEmployer: data.visibility_HideEmployer === true,
            cookiePersonalization: data.cookie_Personalization !== false,
            cookieCookies: data.cookie_Cookies !== false,
            cookieMarketing: data.cookie_Marketing === true
          })
        }
      })
      .catch(err => console.error("Error fetching profile:", err))

    fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/GetActiveSessions?candidateId=${candidateId}`)
      .then(res => res.json())
      .then(resData => {
        if (resData.success && resData.data) {
          setSessions(resData.data)
        }
      })
      .catch(err => console.error("Error fetching sessions:", err))

    fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/GetOrders?candidateId=${candidateId}`)
      .then(res => res.json())
      .then(resData => {
        if (resData.success && resData.data) {
          setInvoices(resData.data)
        }
      })
      .catch(err => console.error("Error fetching orders:", err))
  }, [candidateId])

  const saveAccount = () => {
    if (!/^[a-zA-Z0-9_-]{3,30}$/.test(account.username)) { toast.error('Username: 3-30 letters, numbers, _ or -'); return }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(account.email)) { toast.error('Enter a valid email'); return }
    if (!account.displayName.trim()) { toast.error('Display name is required'); return }
    
    const names = account.displayName.split(' ');
    const firstName = names[0] || '';
    const lastName = names.slice(1).join(' ') || '';

    const payload = {
      candidateId: parseInt(candidateId) || 0,
      username: account.username,
      firstName,
      lastName,
      email: account.email,
      phone: account.phone,
    }

    fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/UpdateProfile`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
      .then(res => res.json())
      .then(resData => {
        if (resData.success) {
          toast.success('Account info saved')
        } else {
          toast.error(resData.message || 'Failed to save account info')
        }
      })
      .catch(err => console.error("Error saving profile:", err))
  }

  const update2FA = (type: 'totp' | 'sms' | 'email', checked: boolean) => {
    const newState = { ...twoFactor, [type]: checked };
    setTwoFactor(newState);

    fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/Update2FASettings?candidateId=${candidateId}&totp=${newState.totp}&sms=${newState.sms}&email=${newState.email}`, {
      method: 'POST'
    })
      .then(res => res.json())
      .then(resData => {
        if (resData.success) {
          toast.success('2FA settings updated')
        } else {
          toast.error(resData.message || 'Failed to update 2FA settings')
          setTwoFactor(twoFactor); // Revert
        }
      })
      .catch(err => {
        console.error("Error updating 2FA:", err)
        toast.error('Failed to update 2FA settings')
        setTwoFactor(twoFactor); // Revert
      })
  }

  const updateNotifications = (key: string, val: boolean) => {
    const newState = { ...notifications, [key]: val };
    setNotifications(newState);

    fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/UpdateNotificationSettings?candidateId=${candidateId}&emailJobMatch=${newState.emailJobMatch}&emailAppStatus=${newState.emailAppStatus}&emailRecruiterMsg=${newState.emailRecruiterMsg}&emailCourseRec=${newState.emailCourseRec}&emailMarketing=${newState.emailMarketing}&pushNotifications=${newState.pushNotifications}&pushWhatsApp=${newState.pushWhatsApp}&pushSMS=${newState.pushSMS}`, {
      method: 'POST'
    })
      .then(res => res.json())
      .then(resData => {
        if (resData.success) {
          toast.success('Notification settings updated')
        } else {
          toast.error(resData.message || 'Failed to update notification settings')
          setNotifications(notifications); // Revert
        }
      })
      .catch(err => {
        console.error("Error updating notifications:", err)
        toast.error('Failed to update notification settings')
        setNotifications(notifications); // Revert
      })
  }

  const updatePrivacy = (key: string, val: boolean) => {
    const newState = { ...privacy, [key]: val };
    setPrivacy(newState);

    fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/UpdatePrivacySettings?candidateId=${candidateId}&visibilityPublic=${newState.visibilityPublic}&visibilityExperience=${newState.visibilityExperience}&visibilityEducation=${newState.visibilityEducation}&visibilityHideEmployer=${newState.visibilityHideEmployer}&cookiePersonalization=${newState.cookiePersonalization}&cookieCookies=${newState.cookieCookies}&cookieMarketing=${newState.cookieMarketing}`, {
      method: 'POST'
    })
      .then(res => res.json())
      .then(resData => {
        if (resData.success) {
          toast.success('Privacy settings updated')
        } else {
          toast.error(resData.message || 'Failed to update privacy settings')
          setPrivacy(privacy); // Revert
        }
      })
      .catch(err => {
        console.error("Error updating privacy:", err)
        toast.error('Failed to update privacy settings')
        setPrivacy(privacy); // Revert
      })
  }

  const updatePassword = () => {
    if (!pwd.current) { toast.error('Enter your current password'); return }
    if (pwd.next.length < 12) { toast.error('New password must be at least 12 characters'); return }
    if (!/[A-Z]/.test(pwd.next) || !/[a-z]/.test(pwd.next) || !/\d/.test(pwd.next)) {
      toast.error('Password needs uppercase, lowercase, and a number'); return
    }
    if (pwd.next !== pwd.confirm) { toast.error('Passwords do not match'); return }
    
    fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/UpdatePassword?candidateId=${candidateId}&currentPassword=${encodeURIComponent(pwd.current)}&newPassword=${encodeURIComponent(pwd.next)}`, {
      method: 'POST'
    })
      .then(res => res.json())
      .then(resData => {
        if (resData.success) {
          toast.success('Password updated successfully')
          setPwd({ current: '', next: '', confirm: '' })
        } else {
          toast.error(resData.message || 'Failed to update password')
        }
      })
      .catch(err => {
        console.error("Error updating password:", err)
        toast.error('Failed to update password')
      })
  }

  const revokeSession = (id: string) => {
    fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/RevokeSession?candidateId=${candidateId}&sessionId=${id}`, {
      method: 'POST'
    })
      .then(res => res.json())
      .then(resData => {
        if (resData.success) {
          setSessions(prev => prev.filter(s => s.id !== id))
          toast.success('Session revoked')
        } else {
          toast.error(resData.message || 'Failed to revoke session')
        }
      })
      .catch(err => {
        console.error("Error revoking session:", err)
        toast.error('Failed to revoke session')
      })
  }

  const removeCard = (id: string) => {
    setRemovedCardIds(prev => [...prev, id])
    toast.success('Payment method removed')
  }

  const exportData = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      note: 'This placeholder bundles your profile, applications, courses, certificates, and messages. A full archive will be emailed within 24 hours.',
    }
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `tracket-data-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    toast.success('Export started — full bundle emailed within 24h')
    setConfirm(null)
  }

  const signOutAll = () => {
    fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/SignOutEverywhere?candidateId=${candidateId}`, {
      method: 'POST'
    })
      .then(res => res.json())
      .then(resData => {
        if (resData.success) {
          setSessions(prev => prev.filter(s => s.current))
          toast.success('Signed out of all other devices')
          setConfirm(null)
        } else {
          toast.error(resData.message || 'Failed to sign out')
        }
      })
      .catch(err => {
        console.error("Error signing out:", err)
        toast.error('Failed to sign out')
      })
  }

  const deleteAccount = () => {
    if (deleteText !== 'DELETE') { toast.error('Type DELETE to confirm'); return }
    
    fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/DeleteAccount?candidateId=${candidateId}`, {
      method: 'POST'
    })
      .then(res => res.json())
      .then(resData => {
        if (resData.success) {
          toast.success('Account deleted successfully!')
          setDeleteText('')
          setConfirm(null)
          // Redirect to login page after a short delay
          setTimeout(() => {
            window.location.href = '/auth/sign-in';
          }, 1500);
        } else {
          toast.error(resData.message || 'Failed to delete account')
        }
      })
      .catch(err => {
        console.error("Error deleting account:", err)
        toast.error('Failed to delete account')
      })
  }

  const downloadInvoice = (label: string) => {
    const html = `<!DOCTYPE html><html><body style="font-family:system-ui;padding:24px">
      <h1>Tracket — Subscription Invoice</h1><p>${label}</p>
      <p>This is a placeholder invoice. Production will emit a GST-compliant PDF.</p>
    </body></html>`
    const blob = new Blob([html], { type: 'text/html' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `tracket-invoice-${label.replace(/\s+/g, '-').toLowerCase()}.html`
    a.click()
    URL.revokeObjectURL(url)
    toast.success(`Invoice ${label} downloaded`)
  }

  return (
    <CandidatePortalLayout title="Settings" subtitle="Manage your account, security, and preferences">
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="grid grid-cols-5 w-full max-w-2xl">
          <TabsTrigger value="account" className="text-xs"><User className="h-3.5 w-3.5 mr-1.5" />Account</TabsTrigger>
          <TabsTrigger value="security" className="text-xs"><Lock className="h-3.5 w-3.5 mr-1.5" />Security</TabsTrigger>
          <TabsTrigger value="notifications" className="text-xs"><Bell className="h-3.5 w-3.5 mr-1.5" />Alerts</TabsTrigger>
          <TabsTrigger value="billing" className="text-xs"><CreditCard className="h-3.5 w-3.5 mr-1.5" />Billing</TabsTrigger>
          <TabsTrigger value="privacy" className="text-xs"><Shield className="h-3.5 w-3.5 mr-1.5" />Privacy</TabsTrigger>
        </TabsList>

        <TabsContent value="account" className="mt-4 space-y-4">
          <Card>
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <CardTitle className="text-sm">Account info</CardTitle>
              <Button size="sm" onClick={saveAccount}>Save changes</Button>
            </CardHeader>
            <CardContent className="grid sm:grid-cols-2 gap-3">
              <div><Label className="text-xs">Username</Label><Input value={account.username} onChange={(e) => setAccount({ ...account, username: e.target.value.toLowerCase() })} className="mt-1 h-9 text-xs" /></div>
              <div><Label className="text-xs">Display name</Label><Input value={account.displayName} onChange={(e) => setAccount({ ...account, displayName: e.target.value })} className="mt-1 h-9 text-xs" /></div>
              <div><Label className="text-xs">Email</Label><Input value={account.email} onChange={(e) => setAccount({ ...account, email: e.target.value })} className="mt-1 h-9 text-xs" /></div>
              <div><Label className="text-xs">Phone</Label><Input value={account.phone} onChange={(e) => setAccount({ ...account, phone: e.target.value })} className="mt-1 h-9 text-xs" /></div>
              <div>
                <Label className="text-xs">Language</Label>
                <Select value={account.language} onValueChange={(v) => setAccount({ ...account, language: v })}>
                  <SelectTrigger className="mt-1 h-9 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="en" className="text-xs">English</SelectItem>
                    <SelectItem value="hi" className="text-xs">Hindi</SelectItem>
                    <SelectItem value="ta" className="text-xs">Tamil</SelectItem>
                    <SelectItem value="te" className="text-xs">Telugu</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs">Timezone</Label>
                <Select value={account.timezone} onValueChange={(v) => setAccount({ ...account, timezone: v })}>
                  <SelectTrigger className="mt-1 h-9 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ist" className="text-xs">India (GMT+5:30)</SelectItem>
                    <SelectItem value="sgt" className="text-xs">Singapore (GMT+8)</SelectItem>
                    <SelectItem value="gmt" className="text-xs">London (GMT)</SelectItem>
                    <SelectItem value="pst" className="text-xs">Los Angeles (GMT-8)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
          <Card className="border-destructive/30">
            <CardHeader className="pb-2"><CardTitle className="text-sm text-destructive">Danger zone</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              <DangerRow icon={Download} label="Export your data" desc="Get a copy of everything we have" cta="Export" onClick={() => setConfirm('export-data')} />
              <DangerRow icon={LogOut} label="Sign out everywhere" desc="End all active sessions on other devices" cta="Sign out" onClick={() => setConfirm('signout-all')} />
              <DangerRow icon={Trash2} label="Delete account" desc="Permanently remove your account & data" cta="Delete" destructive onClick={() => setConfirm('delete-account')} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security" className="mt-4 space-y-4">
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm">Password</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <div className="grid sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <Label className="text-xs">Current password</Label>
                  <div className="relative mt-1">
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
                <div>
                  <Label className="text-xs">New password</Label>
                  <Input type="password" value={pwd.next} onChange={(e) => setPwd({ ...pwd, next: e.target.value })} className="mt-1 h-9 text-xs" />
                </div>
                <div>
                  <Label className="text-xs">Confirm password</Label>
                  <Input type="password" value={pwd.confirm} onChange={(e) => setPwd({ ...pwd, confirm: e.target.value })} className="mt-1 h-9 text-xs" />
                </div>
              </div>
              {pwd.next && <PasswordStrength password={pwd.next} />}
              <Button size="sm" className="w-fit" onClick={updatePassword}>Update password</Button>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm">Two-factor authentication</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <Toggle label="Authenticator app (TOTP)" desc="Use Google Authenticator or 1Password" checked={twoFactor.totp} onCheckedChange={(val) => update2FA('totp', val)} />
              <Toggle label="SMS code" desc="Receive a code via SMS on sign-in" checked={twoFactor.sms} onCheckedChange={(val) => update2FA('sms', val)} />
              <Toggle label="Email code" desc="Receive a code via email on sign-in" checked={twoFactor.email} onCheckedChange={(val) => update2FA('email', val)} />
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <CardTitle className="text-sm">Active sessions</CardTitle>
              {sessions.filter(s => !s.current).length > 0 && (
                <Button size="sm" variant="outline" className="h-7 text-[10px]" onClick={() => setConfirm('signout-all')}>
                  <LogOut className="h-3 w-3 mr-1" />Sign out all others
                </Button>
              )}
            </CardHeader>
            <CardContent className="space-y-2 text-xs">
              {sessions.map(s => (
                <div key={s.id} className={cn('flex items-center justify-between p-2 rounded border', s.current && 'bg-primary/5 border-primary/30')}>
                  <div>
                    <p className="font-medium">
                      {s.device}
                      {s.current && <Badge variant="outline" className="ml-2 text-[9px]">current</Badge>}
                    </p>
                    <p className="text-[10px] text-muted-foreground">{s.loc}</p>
                  </div>
                  {!s.current && (
                    <Button size="sm" variant="ghost" className="h-7 text-[10px] text-destructive" onClick={() => revokeSession(s.id)}>
                      Revoke
                    </Button>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications" className="mt-4 space-y-4">
          <Card>
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <CardTitle className="text-sm">Email notifications</CardTitle>
              <Button size="sm" variant="outline" className="h-7 text-[10px]" onClick={() => toast.success('Email preferences saved')}>Save</Button>
            </CardHeader>
            <CardContent className="space-y-2">
              <Toggle label="Job match alerts" desc="When jobs match your interests" checked={notifications.emailJobMatch} onCheckedChange={(val) => updateNotifications('emailJobMatch', val)} />
              <Toggle label="Application status" desc="When recruiters update your status" checked={notifications.emailAppStatus} onCheckedChange={(val) => updateNotifications('emailAppStatus', val)} />
              <Toggle label="Recruiter messages" desc="When recruiters reach out" checked={notifications.emailRecruiterMsg} onCheckedChange={(val) => updateNotifications('emailRecruiterMsg', val)} />
              <Toggle label="Course recommendations" desc="Weekly digest" checked={notifications.emailCourseRec} onCheckedChange={(val) => updateNotifications('emailCourseRec', val)} />
              <Toggle label="Marketing emails" desc="Tips, success stories, promos" checked={notifications.emailMarketing} onCheckedChange={(val) => updateNotifications('emailMarketing', val)} />
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <CardTitle className="text-sm">Push & SMS</CardTitle>
              <Button size="sm" variant="outline" className="h-7 text-[10px]" onClick={() => toast.success('Push/SMS preferences saved')}>Save</Button>
            </CardHeader>
            <CardContent className="space-y-2">
              <Toggle label="Push notifications" desc="In-app and browser" checked={notifications.pushNotifications} onCheckedChange={(val) => updateNotifications('pushNotifications', val)} />
              <Toggle label="WhatsApp alerts" desc="High-priority only" checked={notifications.pushWhatsApp} onCheckedChange={(val) => updateNotifications('pushWhatsApp', val)} />
              <Toggle label="SMS for interview reminders" desc="2h and 30 min before" checked={notifications.pushSMS} onCheckedChange={(val) => updateNotifications('pushSMS', val)} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="billing" className="mt-4 space-y-4">
          <Card className="bg-primary/5 border-primary/30">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="h-12 w-12 rounded-md bg-primary text-primary-foreground flex items-center justify-center"><CreditCard className="h-5 w-5" /></div>
              <div className="flex-1">
                <p className="text-sm font-semibold">{activePlan.name}</p>
                <p className="text-[10px] text-muted-foreground">{activePlan.desc}</p>
              </div>
              <Button size="sm" variant="outline" onClick={() => toast('Plan picker opening…')}>Change plan</Button>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm">Payment methods</CardTitle></CardHeader>
            <CardContent>
              {cards.length === 0 ? (
                <p className="text-xs text-muted-foreground py-2">No payment methods added yet.</p>
              ) : (
                cards.map(card => (
                  <div key={card.id} className="p-3 rounded-md border flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <CreditCard className="h-4 w-4 text-primary" />
                      <div>
                        <p className="text-xs font-medium">{card.brand} ****{card.last4}</p>
                        <p className="text-[10px] text-muted-foreground">Expires {card.expiry}</p>
                      </div>
                    </div>
                    <Button size="sm" variant="ghost" onClick={() => removeCard(card.id)}>Remove</Button>
                  </div>
                ))
              )}
              <Button variant="outline" size="sm" className="mt-3" onClick={() => toast('Card form opening…', { description: 'Razorpay tokenization flow' })}>
                + Add payment method
              </Button>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm">Invoices</CardTitle></CardHeader>
            <CardContent className="space-y-2 text-xs">
              {invoices.length === 0 ? (
                <p className="text-xs text-muted-foreground py-2">No invoices available yet.</p>
              ) : (
                invoices.map((inv) => {
                  const label = `${inv.orderNumber} · ₹${inv.totalAmount.toLocaleString()} · ${new Date(inv.createdDate).toLocaleDateString()}`
                  return (
                    <div key={inv.orderId} className="flex items-center justify-between p-2 rounded border">
                      <span>{label}</span>
                      <Button size="sm" variant="ghost" className="h-7 text-[10px]" onClick={() => downloadInvoice(label)}>
                        <Download className="h-3 w-3 mr-1" />Download
                      </Button>
                    </div>
                  )
                })
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="privacy" className="mt-4 space-y-4">
          <Card>
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <CardTitle className="text-sm">Profile visibility</CardTitle>
              <Button size="sm" variant="outline" className="h-7 text-[10px]" onClick={() => toast.success('Privacy preferences saved')}>Save</Button>
            </CardHeader>
            <CardContent className="space-y-2">
              <Toggle label="Public profile" desc={`Anyone can view tracket.com/${account.username || 'username'}`} checked={privacy.visibilityPublic} onCheckedChange={(val) => updatePrivacy('visibilityPublic', val)} />
              <Toggle label="Visible to recruiters" desc="Show up in recruiter search" checked={privacy.visibilityExperience} onCheckedChange={(val) => updatePrivacy('visibilityExperience', val)} />
              <Toggle label="Show certificates publicly" desc="Verified credentials are searchable" checked={privacy.visibilityEducation} onCheckedChange={(val) => updatePrivacy('visibilityEducation', val)} />
              <Toggle label="Hide from current employer" desc="We'll block your work email's domain" checked={privacy.visibilityHideEmployer} onCheckedChange={(val) => updatePrivacy('visibilityHideEmployer', val)} />
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <CardTitle className="text-sm">Data & cookies</CardTitle>
              <Button size="sm" variant="outline" className="h-7 text-[10px]" onClick={() => toast.success('Cookie preferences saved')}>Save</Button>
            </CardHeader>
            <CardContent className="space-y-2">
              <Toggle label="Personalised recommendations" desc="Use my activity to improve results" checked={privacy.cookiePersonalization} onCheckedChange={(val) => updatePrivacy('cookiePersonalization', val)} />
              <Toggle label="Analytics cookies" desc="Help us improve the product" checked={privacy.cookieCookies} onCheckedChange={(val) => updatePrivacy('cookieCookies', val)} />
              <Toggle label="Marketing cookies" desc="Show relevant ads" checked={privacy.cookieMarketing} onCheckedChange={(val) => updatePrivacy('cookieMarketing', val)} />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Confirmation dialogs */}
      <Dialog open={confirm === 'export-data'} onOpenChange={(o) => !o && setConfirm(null)}>
        <DialogContent className="sm:max-w-[440px]">
          <DialogHeader>
            <DialogTitle className="text-base">Export your data?</DialogTitle>
            <DialogDescription className="text-xs">
              We'll bundle your profile, applications, courses, certificates, messages, and uploaded files. A summary downloads now; the full archive is emailed within 24 hours.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setConfirm(null)}>Cancel</Button>
            <Button size="sm" onClick={exportData}><Download className="h-3.5 w-3.5 mr-1.5" />Start export</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={confirm === 'signout-all'} onOpenChange={(o) => !o && setConfirm(null)}>
        <DialogContent className="sm:max-w-[420px]">
          <DialogHeader>
            <DialogTitle className="text-base">Sign out everywhere else?</DialogTitle>
            <DialogDescription className="text-xs">
              You'll stay signed in here. Other devices currently signed into your account will be signed out immediately.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setConfirm(null)}>Cancel</Button>
            <Button size="sm" variant="destructive" onClick={signOutAll}><LogOut className="h-3.5 w-3.5 mr-1.5" />Sign them out</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={confirm === 'delete-account'} onOpenChange={(o) => { if (!o) { setConfirm(null); setDeleteText('') } }}>
        <DialogContent className="sm:max-w-[460px]">
          <DialogHeader>
            <DialogTitle className="text-base text-destructive flex items-center gap-2"><AlertTriangle className="h-4 w-4" />Delete your account?</DialogTitle>
            <DialogDescription className="text-xs">
              This deactivates your account and removes your profile from search. Final deletion happens in 30 days — signing in cancels it. Earned certificates remain verifiable on their public URLs.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 py-2">
            <Label className="text-xs">Type <span className="font-mono bg-muted px-1.5 py-0.5 rounded">DELETE</span> to confirm</Label>
            <Input value={deleteText} onChange={(e) => setDeleteText(e.target.value)} className="h-9 text-xs font-mono" autoFocus />
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => { setConfirm(null); setDeleteText('') }}>Cancel</Button>
            <Button size="sm" variant="destructive" disabled={deleteText !== 'DELETE'} onClick={deleteAccount}>
              <Trash2 className="h-3.5 w-3.5 mr-1.5" />Delete account
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </CandidatePortalLayout>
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
            {c.ok ? <CheckCircle2 className="h-3 w-3" /> : <X className="h-3 w-3" />}{c.label}
          </li>
        ))}
      </ul>
    </div>
  )
}

function Toggle({ label, desc, defaultChecked, checked, onCheckedChange }: { label: string; desc: string; defaultChecked?: boolean; checked?: boolean; onCheckedChange?: (checked: boolean) => void }) {
  const [localChecked, setLocalChecked] = useState(!!defaultChecked)
  
  const isControlled = checked !== undefined;
  const currentChecked = isControlled ? checked : localChecked;
  
  const handleChange = (val: boolean) => {
    if (!isControlled) {
      setLocalChecked(val);
    }
    onCheckedChange?.(val);
  }

  return (
    <div className="flex items-center justify-between border-b last:border-0 pb-3 last:pb-0">
      <div>
        <p className="text-xs font-medium">{label}</p>
        <p className="text-[10px] text-muted-foreground">{desc}</p>
      </div>
      <Switch checked={currentChecked} onCheckedChange={handleChange} />
    </div>
  )
}

function DangerRow({ icon: Icon, label, desc, cta, destructive, onClick }: {
  icon: React.ComponentType<{ className?: string }>; label: string; desc: string; cta: string; destructive?: boolean; onClick: () => void
}) {
  return (
    <div className="flex items-center justify-between p-3 rounded border">
      <div className="flex items-center gap-3">
        <Icon className={`h-4 w-4 ${destructive ? 'text-destructive' : 'text-muted-foreground'}`} />
        <div><p className="text-xs font-medium">{label}</p><p className="text-[10px] text-muted-foreground">{desc}</p></div>
      </div>
      <Button size="sm" variant={destructive ? 'destructive' : 'outline'} onClick={onClick}>{cta}</Button>
    </div>
  )
}

