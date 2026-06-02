import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Save, Building2, Bell } from 'lucide-react'
import { toast } from 'sonner'

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold tracking-tight">Settings</h1><p className="text-sm text-muted-foreground">Configure your recruitment system</p></div>
        <Button onClick={() => toast.success('Settings saved')}><Save className="mr-2 h-4 w-4" />Save Settings</Button>
      </div>

      <Tabs defaultValue="general">
        <TabsList className="w-auto inline-flex">
          <TabsTrigger value="general"><Building2 className="mr-2 h-4 w-4" />General</TabsTrigger>
          <TabsTrigger value="notifications"><Bell className="mr-2 h-4 w-4" />Notifications</TabsTrigger>
        </TabsList>

        {/* General */}
        <TabsContent value="general" className="space-y-6">
          <Card>
            <CardHeader><CardTitle className="text-base">Organization</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Organization Name</Label><Input defaultValue="Tracket" /></div>
                <div className="space-y-2"><Label>Industry</Label>
                  <Select defaultValue="technology"><SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{['Technology', 'Healthcare', 'Manufacturing', 'Retail', 'Finance', 'Staffing Agency', 'Consultancy', 'Education', 'Construction', 'Logistics'].map((i) => <SelectItem key={i} value={i.toLowerCase()}>{i}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Primary Contact</Label><Input defaultValue="hr@tracket.io" /></div>
                <div className="space-y-2"><Label>Default Currency</Label>
                  <Select defaultValue="inr"><SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent><SelectItem value="usd">USD ($)</SelectItem><SelectItem value="eur">EUR (€)</SelectItem><SelectItem value="gbp">GBP (£)</SelectItem><SelectItem value="inr">INR (₹)</SelectItem></SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Default Timezone</Label>
                  <Select defaultValue="asia-kolkata"><SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent><SelectItem value="asia-kolkata">Asia/Kolkata (GMT+5:30)</SelectItem><SelectItem value="asia-jakarta">Asia/Jakarta (GMT+7)</SelectItem><SelectItem value="utc">UTC</SelectItem><SelectItem value="us-eastern">US/Eastern</SelectItem></SelectContent>
                  </Select>
                </div>
                <div className="space-y-2"><Label>Date Format</Label>
                  <Select defaultValue="dd-mm-yyyy"><SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent><SelectItem value="dd-mm-yyyy">DD/MM/YYYY</SelectItem><SelectItem value="mm-dd-yyyy">MM/DD/YYYY</SelectItem><SelectItem value="yyyy-mm-dd">YYYY-MM-DD</SelectItem></SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">Hiring Preferences</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between"><div><Label>Enable talent pool</Label><p className="text-[10px] text-muted-foreground">Passive candidate sourcing and nurturing</p></div><Switch defaultChecked /></div>
              <Separator />
              <div className="flex items-center justify-between"><div><Label>Require approval for job postings</Label><p className="text-[10px] text-muted-foreground">Jobs need manager approval before publishing</p></div><Switch /></div>
              <Separator />
              <div className="flex items-center justify-between"><div><Label>Auto-reject below score threshold</Label><p className="text-[10px] text-muted-foreground">Automatically reject candidates scoring below minimum</p></div><Switch /></div>
              <Separator />
              <div className="flex items-center justify-between"><div><Label>Enable offer letter generation</Label><p className="text-[10px] text-muted-foreground">Generate and send offer letters from the platform</p></div><Switch defaultChecked /></div>
              <Separator />
              <div className="flex items-center justify-between"><div><Label>Enable onboarding checklist</Label><p className="text-[10px] text-muted-foreground">Auto-create onboarding tasks for new hires</p></div><Switch defaultChecked /></div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">Branding</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Company Tagline</Label><Input defaultValue="Building the future of HR technology" /></div>
                <div className="space-y-2"><Label>Primary Brand Color</Label><Input type="color" defaultValue="#3b82f6" className="h-10 w-20" /></div>
              </div>
              <div className="space-y-2"><Label>About Us</Label><Textarea defaultValue="We are a fast-growing HR tech company building innovative recruitment solutions." rows={3} /></div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notifications */}
        <TabsContent value="notifications" className="space-y-6">
          <Card>
            <CardHeader><CardTitle className="text-base">Email Notifications — Team</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {[
                { label: 'New application received', desc: 'When a candidate applies to a job', on: true },
                { label: 'Interview scheduled', desc: 'When an interview is booked', on: true },
                { label: 'Offer status changed', desc: 'When an offer is accepted/rejected', on: true },
                { label: 'Candidate stage moved', desc: 'When a candidate moves in the pipeline', on: false },
                { label: 'Job posting expiring soon', desc: 'When a job posting is about to close', on: true },
                { label: 'Weekly hiring summary', desc: 'Weekly digest of recruitment activity', on: true },
              ].map((n, i) => (
                <div key={i}>
                  <div className="flex items-center justify-between">
                    <div><Label>{n.label}</Label><p className="text-[10px] text-muted-foreground">{n.desc}</p></div>
                    <Switch defaultChecked={n.on} />
                  </div>
                  {i < 5 && <Separator className="mt-4" />}
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">Email Notifications — Candidates</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {[
                { label: 'Application received confirmation', desc: 'Auto-send confirmation when they apply', on: true },
                { label: 'Interview invitation', desc: 'Send interview details and calendar link', on: true },
                { label: 'Rejection notification', desc: 'Notify when candidate is rejected', on: true },
                { label: 'Offer letter delivery', desc: 'Send offer letter via email', on: true },
              ].map((n, i) => (
                <div key={i}>
                  <div className="flex items-center justify-between">
                    <div><Label>{n.label}</Label><p className="text-[10px] text-muted-foreground">{n.desc}</p></div>
                    <Switch defaultChecked={n.on} />
                  </div>
                  {i < 3 && <Separator className="mt-4" />}
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">Push Notifications</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {[
                { label: 'Browser notifications', desc: 'Show desktop notifications', on: false },
                { label: 'Mobile push', desc: 'Send push to mobile app', on: false },
                { label: 'In-app notifications', desc: 'Show bell icon notifications', on: true },
              ].map((n, i) => (
                <div key={i}>
                  <div className="flex items-center justify-between">
                    <div><Label>{n.label}</Label><p className="text-[10px] text-muted-foreground">{n.desc}</p></div>
                    <Switch defaultChecked={n.on} />
                  </div>
                  {i < 2 && <Separator className="mt-4" />}
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
