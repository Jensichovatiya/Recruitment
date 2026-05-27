import { useState } from 'react'
import {
  User, Lock, Bell, CreditCard, Shield, LogOut, Trash2,
  Eye, EyeOff, Download, Smartphone, Mail, Globe,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { CandidatePortalLayout } from '@/components/layout/candidate-portal-layout'
import { toast } from 'sonner'

export default function CandidateSettingsPage() {
  const [tab, setTab] = useState('account')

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
            <CardHeader className="pb-2"><CardTitle className="text-sm">Account info</CardTitle></CardHeader>
            <CardContent className="grid sm:grid-cols-2 gap-3">
              <div><Label className="text-xs">Username</Label><Input defaultValue="janedoe" className="mt-1 h-9 text-xs" /></div>
              <div><Label className="text-xs">Display name</Label><Input defaultValue="Jane Doe" className="mt-1 h-9 text-xs" /></div>
              <div><Label className="text-xs">Email</Label><Input defaultValue="jane@example.com" className="mt-1 h-9 text-xs" /></div>
              <div><Label className="text-xs">Phone</Label><Input defaultValue="+91 98xxxx2210" className="mt-1 h-9 text-xs" /></div>
              <div>
                <Label className="text-xs">Language</Label>
                <Select defaultValue="en">
                  <SelectTrigger className="mt-1 h-9 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="en">English</SelectItem>
                    <SelectItem value="hi">Hindi</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs">Timezone</Label>
                <Select defaultValue="ist">
                  <SelectTrigger className="mt-1 h-9 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="ist">India (GMT+5:30)</SelectItem></SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
          <Card className="border-destructive/30">
            <CardHeader className="pb-2"><CardTitle className="text-sm text-destructive">Danger zone</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              <DangerRow icon={Download} label="Export your data" desc="Get a copy of everything we have" />
              <DangerRow icon={LogOut} label="Sign out everywhere" desc="End all active sessions" />
              <DangerRow icon={Trash2} label="Delete account" desc="Permanently remove your account & data" destructive />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security" className="mt-4 space-y-4">
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm">Password</CardTitle></CardHeader>
            <CardContent className="grid sm:grid-cols-2 gap-3">
              <div><Label className="text-xs">Current password</Label><Input type="password" className="mt-1 h-9 text-xs" /></div>
              <div className="sm:col-span-1"></div>
              <div><Label className="text-xs">New password</Label><Input type="password" className="mt-1 h-9 text-xs" /></div>
              <div><Label className="text-xs">Confirm password</Label><Input type="password" className="mt-1 h-9 text-xs" /></div>
              <Button size="sm" className="w-fit">Update password</Button>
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
            <CardHeader className="pb-2"><CardTitle className="text-sm">Active sessions</CardTitle></CardHeader>
            <CardContent className="space-y-2 text-xs">
              {[
                { device: 'MacBook Pro · Chrome', loc: 'Bengaluru · Now', current: true },
                { device: 'iPhone 15 · Safari', loc: 'Bengaluru · 2h ago' },
                { device: 'Windows · Edge', loc: 'Mumbai · 3d ago' },
              ].map((s, i) => (
                <div key={i} className="flex items-center justify-between p-2 rounded border">
                  <div><p className="font-medium">{s.device}{s.current && <Badge variant="outline" className="ml-2 text-[9px]">current</Badge>}</p><p className="text-[10px] text-muted-foreground">{s.loc}</p></div>
                  {!s.current && <Button size="sm" variant="ghost" className="h-7 text-[10px] text-destructive">Revoke</Button>}
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications" className="mt-4 space-y-4">
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm">Email notifications</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              <Toggle label="Job match alerts" desc="When jobs match your interests" defaultChecked />
              <Toggle label="Application status" desc="When recruiters update your status" defaultChecked />
              <Toggle label="Recruiter messages" desc="When recruiters reach out" defaultChecked />
              <Toggle label="Course recommendations" desc="Weekly digest" />
              <Toggle label="Marketing emails" desc="Tips, success stories, promos" />
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm">Push & SMS</CardTitle></CardHeader>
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
              <Button size="sm" variant="outline">Change plan</Button>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm">Payment methods</CardTitle></CardHeader>
            <CardContent>
              <div className="p-3 rounded-md border flex items-center justify-between">
                <div className="flex items-center gap-2"><CreditCard className="h-4 w-4 text-primary" /><div><p className="text-xs font-medium">Visa ****4421</p><p className="text-[10px] text-muted-foreground">Expires 09/27</p></div></div>
                <Button size="sm" variant="ghost">Remove</Button>
              </div>
              <Button variant="outline" size="sm" className="mt-3">+ Add payment method</Button>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm">Invoices</CardTitle></CardHeader>
            <CardContent className="space-y-2 text-xs">
              {['Apr 2026 · ₹299', 'Mar 2026 · ₹299', 'Feb 2026 · ₹299'].map((inv, i) => (
                <div key={i} className="flex items-center justify-between p-2 rounded border">
                  <span>{inv}</span><Button size="sm" variant="ghost" className="h-7 text-[10px]"><Download className="h-3 w-3 mr-1" />PDF</Button>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="privacy" className="mt-4 space-y-4">
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm">Profile visibility</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              <Toggle label="Public profile" desc="Anyone can view tracket.com/jane" defaultChecked />
              <Toggle label="Visible to recruiters" desc="Show up in recruiter search" defaultChecked />
              <Toggle label="Show certificates publicly" desc="Verified credentials are searchable" defaultChecked />
              <Toggle label="Hide from current employer" desc="We'll block your work email's domain" />
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm">Data & cookies</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              <Toggle label="Personalised recommendations" desc="Use my activity to improve results" defaultChecked />
              <Toggle label="Analytics cookies" desc="Help us improve the product" defaultChecked />
              <Toggle label="Marketing cookies" desc="Show relevant ads" />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </CandidatePortalLayout>
  )
}

function Toggle({ label, desc, defaultChecked }: { label: string; desc: string; defaultChecked?: boolean }) {
  return (
    <div className="flex items-center justify-between border-b last:border-0 pb-3 last:pb-0">
      <div><p className="text-xs font-medium">{label}</p><p className="text-[10px] text-muted-foreground">{desc}</p></div>
      <Switch defaultChecked={defaultChecked} />
    </div>
  )
}

function DangerRow({ icon: Icon, label, desc, destructive }: { icon: any; label: string; desc: string; destructive?: boolean }) {
  return (
    <div className="flex items-center justify-between p-3 rounded border">
      <div className="flex items-center gap-3">
        <Icon className={`h-4 w-4 ${destructive ? 'text-destructive' : 'text-muted-foreground'}`} />
        <div><p className="text-xs font-medium">{label}</p><p className="text-[10px] text-muted-foreground">{desc}</p></div>
      </div>
      <Button size="sm" variant={destructive ? 'destructive' : 'outline'}>{destructive ? 'Delete' : 'Run'}</Button>
    </div>
  )
}
