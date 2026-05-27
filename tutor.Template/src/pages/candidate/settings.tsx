import { useState } from 'react'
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

const INITIAL_SESSIONS: Session[] = [
  { id: 's1', device: 'MacBook Pro · Chrome', loc: 'Bengaluru · Now', current: true },
  { id: 's2', device: 'iPhone 15 · Safari', loc: 'Bengaluru · 2h ago', current: false },
  { id: 's3', device: 'Windows · Edge', loc: 'Mumbai · 3d ago', current: false },
]

export default function CandidateSettingsPage() {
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
  const [sessions, setSessions] = useState<Session[]>(INITIAL_SESSIONS)
  const [confirm, setConfirm] = useState<ConfirmAction>(null)
  const [deleteText, setDeleteText] = useState('')
  const [cards, setCards] = useState([{ id: 'c1', brand: 'Visa', last4: '4421', expiry: '09/27' }])

  const saveAccount = () => {
    if (!/^[a-z0-9_-]{3,30}$/.test(account.username)) { toast.error('Username: 3-30 lowercase letters/numbers/_/-'); return }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(account.email)) { toast.error('Enter a valid email'); return }
    if (!account.displayName.trim()) { toast.error('Display name is required'); return }
    toast.success('Account info saved')
  }

  const updatePassword = () => {
    if (!pwd.current) { toast.error('Enter your current password'); return }
    if (pwd.next.length < 12) { toast.error('New password must be at least 12 characters'); return }
    if (!/[A-Z]/.test(pwd.next) || !/[a-z]/.test(pwd.next) || !/\d/.test(pwd.next)) {
      toast.error('Password needs uppercase, lowercase, and a number'); return
    }
    if (pwd.next !== pwd.confirm) { toast.error('Passwords do not match'); return }
    toast.success('Password updated')
    setPwd({ current: '', next: '', confirm: '' })
  }

  const revokeSession = (id: string) => {
    setSessions(prev => prev.filter(s => s.id !== id))
    toast.success('Session revoked')
  }

  const removeCard = (id: string) => {
    setCards(prev => prev.filter(c => c.id !== id))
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
    setSessions(prev => prev.filter(s => s.current))
    toast.success('Signed out of all other devices')
    setConfirm(null)
  }

  const deleteAccount = () => {
    if (deleteText !== 'DELETE') { toast.error('Type DELETE to confirm'); return }
    toast.success('Account deletion scheduled for 30 days. Sign in again to cancel.')
    setDeleteText('')
    setConfirm(null)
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
              <Toggle label="Authenticator app (TOTP)" desc="Use Google Authenticator or 1Password" defaultChecked />
              <Toggle label="SMS code" desc="Receive a code via SMS on sign-in" />
              <Toggle label="Email code" desc="Receive a code via email on sign-in" />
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
              <Toggle label="Job match alerts" desc="When jobs match your interests" defaultChecked />
              <Toggle label="Application status" desc="When recruiters update your status" defaultChecked />
              <Toggle label="Recruiter messages" desc="When recruiters reach out" defaultChecked />
              <Toggle label="Course recommendations" desc="Weekly digest" />
              <Toggle label="Marketing emails" desc="Tips, success stories, promos" />
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <CardTitle className="text-sm">Push & SMS</CardTitle>
              <Button size="sm" variant="outline" className="h-7 text-[10px]" onClick={() => toast.success('Push/SMS preferences saved')}>Save</Button>
            </CardHeader>
            <CardContent className="space-y-2">
              <Toggle label="Push notifications" desc="In-app and browser" defaultChecked />
              <Toggle label="WhatsApp alerts" desc="High-priority only" />
              <Toggle label="SMS for interview reminders" desc="2h and 30 min before" defaultChecked />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="billing" className="mt-4 space-y-4">
          <Card className="bg-primary/5 border-primary/30">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="h-12 w-12 rounded-md bg-primary text-primary-foreground flex items-center justify-center"><CreditCard className="h-5 w-5" /></div>
              <div className="flex-1">
                <p className="text-sm font-semibold">Tracket Pro</p>
                <p className="text-[10px] text-muted-foreground">Renews May 28, 2026 · ₹299/mo</p>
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
              {['Apr 2026 · ₹299', 'Mar 2026 · ₹299', 'Feb 2026 · ₹299'].map((inv) => (
                <div key={inv} className="flex items-center justify-between p-2 rounded border">
                  <span>{inv}</span>
                  <Button size="sm" variant="ghost" className="h-7 text-[10px]" onClick={() => downloadInvoice(inv)}>
                    <Download className="h-3 w-3 mr-1" />Download
                  </Button>
                </div>
              ))}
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
              <Toggle label="Public profile" desc="Anyone can view tracket.com/jane" defaultChecked />
              <Toggle label="Visible to recruiters" desc="Show up in recruiter search" defaultChecked />
              <Toggle label="Show certificates publicly" desc="Verified credentials are searchable" defaultChecked />
              <Toggle label="Hide from current employer" desc="We'll block your work email's domain" />
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <CardTitle className="text-sm">Data & cookies</CardTitle>
              <Button size="sm" variant="outline" className="h-7 text-[10px]" onClick={() => toast.success('Cookie preferences saved')}>Save</Button>
            </CardHeader>
            <CardContent className="space-y-2">
              <Toggle label="Personalised recommendations" desc="Use my activity to improve results" defaultChecked />
              <Toggle label="Analytics cookies" desc="Help us improve the product" defaultChecked />
              <Toggle label="Marketing cookies" desc="Show relevant ads" />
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

function Toggle({ label, desc, defaultChecked }: { label: string; desc: string; defaultChecked?: boolean }) {
  const [checked, setChecked] = useState(!!defaultChecked)
  return (
    <div className="flex items-center justify-between border-b last:border-0 pb-3 last:pb-0">
      <div>
        <p className="text-xs font-medium">{label}</p>
        <p className="text-[10px] text-muted-foreground">{desc}</p>
      </div>
      <Switch checked={checked} onCheckedChange={setChecked} />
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
