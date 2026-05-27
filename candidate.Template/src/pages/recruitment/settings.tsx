import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Save, Building2, Bell, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import settingsService from '@/Recruitment.API/master/settingsService'

export default function SettingsPage() {
  const [settings, setSettings] = useState<any>({
    settingsId: 0,
    organizationName: '',
    industry: '',
    primaryContactEmail: '',
    defaultCurrency: '',
    defaultTimezone: '',
    dateFormat: '',
    enableTalentPool: false,
    requireApprovalForJobPosting: false,
    autoRejectBelowScore: false,
    enableOfferLetterGeneration: false,
    enableOnboardingChecklist: false,
    companyTagline: '',
    primaryBrandColor: '#3b82f6',
    aboutUs: '',
    
    // Notifications
    newApplicationReceived: false,
    interviewScheduled: false,
    offerStatusChanged: false,
    candidateStageMoved: false,
    jobPostingExpiringSoon: false,
    weeklyHiringSummary: false,
    applicationReceivedConfirmation: false,
    interviewInvitation: false,
    rejectionNotification: false,
    offerLetterDelivery: false,
    browserNotifications: false,
    mobilePush: false,
    inAppNotifications: false,
  })

  const [loading, setLoading] = useState(false)
  const [industries, setIndustries] = useState<{id: string, name: string}[]>([])
  const [currencies, setCurrencies] = useState<{id: string, name: string}[]>([])
  const [timezones, setTimezones] = useState<{id: string, name: string}[]>([])
  const [dateFormats, setDateFormats] = useState<{id: string, name: string}[]>([])
  const [activeTab, setActiveTab] = useState('general')
  const [notificationsLoaded, setNotificationsLoaded] = useState(false)

  useEffect(() => {
    const fetchLookups = async () => {
      try {
        const [indRes, curRes, tzRes, dfRes] = await Promise.all([
          settingsService.getLookupsByCategory('Industry'),
          settingsService.getLookupsByCategory('Currency'),
          settingsService.getLookupsByCategory('Timezone'),
          settingsService.getLookupsByCategory('DateFormat'),
        ])
        
        if (indRes.success) setIndustries(indRes.data)
        if (curRes.success) setCurrencies(curRes.data)
        if (tzRes.success) setTimezones(tzRes.data)
        if (dfRes.success) setDateFormats(dfRes.data)
      } catch (error) {
        console.error('Failed to fetch lookups', error)
      }
    }
    fetchLookups()
  }, [])

  useEffect(() => {
    const fetchSettings = async () => {
      setLoading(true)
      try {
        const res = await settingsService.getSettings()
        if (res.success && res.data && res.data.length > 0) {
          setSettings((prev: any) => ({ ...prev, ...res.data[0] }))
        }
      } catch (error) {
        toast.error('Failed to fetch settings')
      } finally {
        setLoading(false)
      }
    }
    fetchSettings()
  }, [])

  useEffect(() => {
    const fetchNotifications = async () => {
      if (activeTab === 'notifications' && !notificationsLoaded) {
        setLoading(true)
        try {
          const res = await settingsService.getSystemSettings()
          if (res.success && res.data && res.data.length > 0) {
            setSettings((prev: any) => ({ ...prev, ...res.data[0] }))
            setNotificationsLoaded(true)
          }
        } catch (error) {
          toast.error('Failed to fetch notification settings')
        } finally {
          setLoading(false)
        }
      }
    }
    fetchNotifications()
  }, [activeTab, notificationsLoaded])

  const handleSave = async () => {
    setLoading(true)
    try {
      if (activeTab === 'general') {
        const payload = {
          settingsId: settings.settingsId,
          organizationName: settings.organizationName,
          industry: settings.industry,
          primaryContactEmail: settings.primaryContactEmail,
          defaultCurrency: settings.defaultCurrency,
          defaultTimezone: settings.defaultTimezone,
          dateFormat: settings.dateFormat,
          enableTalentPool: settings.enableTalentPool,
          requireApprovalForJobPosting: settings.requireApprovalForJobPosting,
          autoRejectBelowScore: settings.autoRejectBelowScore,
          enableOfferLetterGeneration: settings.enableOfferLetterGeneration,
          enableOnboardingChecklist: settings.enableOnboardingChecklist,
          companyTagline: settings.companyTagline,
          primaryBrandColor: settings.primaryBrandColor,
          aboutUs: settings.aboutUs,
        }
        console.log('Payload being sent:', payload)
        const res = await settingsService.saveSettings(payload)
        if (res.success) {
          toast.success('Settings updated successfully')
        } else {
          toast.error(res.message || 'Failed to save settings')
        }
      } else if (activeTab === 'notifications') {
        const payload = {
          settingsId: settings.settingsId,
          newApplicationReceived: settings.newApplicationReceived,
          interviewScheduled: settings.interviewScheduled,
          offerStatusChanged: settings.offerStatusChanged,
          candidateStageMoved: settings.candidateStageMoved,
          jobPostingExpiringSoon: settings.jobPostingExpiringSoon,
          weeklyHiringSummary: settings.weeklyHiringSummary,
          applicationReceivedConfirmation: settings.applicationReceivedConfirmation,
          interviewInvitation: settings.interviewInvitation,
          rejectionNotification: settings.rejectionNotification,
          offerLetterDelivery: settings.offerLetterDelivery,
          browserNotifications: settings.browserNotifications,
          mobilePush: settings.mobilePush,
          inAppNotifications: settings.inAppNotifications,
        }
        const res = await settingsService.saveSystemSettings(payload)
        if (res.success) {
          toast.success('Settings updated successfully')
        } else {
          toast.error(res.message || 'Failed to save notification settings')
        }
      }
    } catch (error) {
      toast.error('Error saving settings')
    } finally {
      setLoading(false)
    }
  }

  const teamNotifications = [
    { key: 'newApplicationReceived', label: 'New application received', desc: 'When a candidate applies to a job' },
    { key: 'interviewScheduled', label: 'Interview scheduled', desc: 'When an interview is booked' },
    { key: 'offerStatusChanged', label: 'Offer status changed', desc: 'When an offer is accepted/rejected' },
    { key: 'candidateStageMoved', label: 'Candidate stage moved', desc: 'When a candidate moves in the pipeline' },
    { key: 'jobPostingExpiringSoon', label: 'Job posting expiring soon', desc: 'When a job posting is about to close' },
    { key: 'weeklyHiringSummary', label: 'Weekly hiring summary', desc: 'Weekly digest of recruitment activity' },
  ]

  const candidateNotifications = [
    { key: 'applicationReceivedConfirmation', label: 'Application received confirmation', desc: 'Auto-send confirmation when they apply' },
    { key: 'interviewInvitation', label: 'Interview invitation', desc: 'Send interview details and calendar link' },
    { key: 'rejectionNotification', label: 'Rejection notification', desc: 'Notify when candidate is rejected' },
    { key: 'offerLetterDelivery', label: 'Offer letter delivery', desc: 'Send offer letter via email' },
  ]

  const pushNotifications = [
    { key: 'browserNotifications', label: 'Browser notifications', desc: 'Show desktop notifications' },
    { key: 'mobilePush', label: 'Mobile push', desc: 'Send push to mobile app' },
    { key: 'inAppNotifications', label: 'In-app notifications', desc: 'Show bell icon notifications' },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold tracking-tight">Settings</h1><p className="text-sm text-muted-foreground">Configure your recruitment system</p></div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => { setSettings((prev: any) => ({ ...prev, settingsId: 0 })); toast.info('Form reset for new profile. Click Save to add.'); }} disabled={loading}>
            Add New
          </Button>
          <Button onClick={handleSave} disabled={loading}>
            {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
            Save Settings
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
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
                <div className="space-y-2"><Label>Organization Name</Label><Input value={settings.organizationName} onChange={(e) => setSettings({...settings, organizationName: e.target.value})} /></div>
                <div className="space-y-2"><Label>Industry</Label>
                  <Select value={settings.industry} onValueChange={(v) => setSettings({...settings, industry: v})}>
                    <SelectTrigger><SelectValue placeholder="Select industry" /></SelectTrigger>
                    <SelectContent>
                      {industries.map((i) => (
                        <SelectItem key={i.id} value={i.id}>{i.name}</SelectItem>
                      ))}
                      {industries.length === 0 && (
                        ['Technology', 'Healthcare', 'Manufacturing', 'Retail', 'Finance', 'Staffing Agency', 'Consultancy', 'Education', 'Construction', 'Logistics'].map((i) => (
                          <SelectItem key={i.toLowerCase()} value={i.toLowerCase()}>{i}</SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Primary Contact</Label><Input value={settings.primaryContactEmail} onChange={(e) => setSettings({...settings, primaryContactEmail: e.target.value})} /></div>
                <div className="space-y-2"><Label>Default Currency</Label>
                  <Select value={settings.defaultCurrency} onValueChange={(v) => setSettings({...settings, defaultCurrency: v})}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {currencies.map((c) => (
                        <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                      ))}
                      {currencies.length === 0 && (
                        <><SelectItem value="usd">USD ($)</SelectItem><SelectItem value="eur">EUR (€)</SelectItem><SelectItem value="gbp">GBP (£)</SelectItem><SelectItem value="inr">INR (₹)</SelectItem></>
                      )}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Default Timezone</Label>
                  <Select value={settings.defaultTimezone} onValueChange={(v) => setSettings({...settings, defaultTimezone: v})}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {timezones.map((t) => (
                        <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>
                      ))}
                      {timezones.length === 0 && (
                        <><SelectItem value="asia-kolkata">Asia/Kolkata (GMT+5:30)</SelectItem><SelectItem value="asia-jakarta">Asia/Jakarta (GMT+7)</SelectItem><SelectItem value="utc">UTC</SelectItem><SelectItem value="us-eastern">US/Eastern</SelectItem></>
                      )}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2"><Label>Date Format</Label>
                  <Select value={settings.dateFormat} onValueChange={(v) => setSettings({...settings, dateFormat: v})}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {dateFormats.map((d) => (
                        <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>
                      ))}
                      {dateFormats.length === 0 && (
                        <><SelectItem value="dd-mm-yyyy">DD/MM/YYYY</SelectItem><SelectItem value="mm-dd-yyyy">MM/DD/YYYY</SelectItem><SelectItem value="yyyy-mm-dd">YYYY-MM-DD</SelectItem></>
                      )}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">Hiring Preferences</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between"><div><Label>Enable talent pool</Label><p className="text-[10px] text-muted-foreground">Passive candidate sourcing and nurturing</p></div><Switch checked={settings.enableTalentPool} onCheckedChange={(v) => setSettings({...settings, enableTalentPool: v})} /></div>
              <Separator />
              <div className="flex items-center justify-between"><div><Label>Require approval for job postings</Label><p className="text-[10px] text-muted-foreground">Jobs need manager approval before publishing</p></div><Switch checked={settings.requireApprovalForJobPosting} onCheckedChange={(v) => setSettings({...settings, requireApprovalForJobPosting: v})} /></div>
              <Separator />
              <div className="flex items-center justify-between"><div><Label>Auto-reject below score threshold</Label><p className="text-[10px] text-muted-foreground">Automatically reject candidates scoring below minimum</p></div><Switch checked={settings.autoRejectBelowScore} onCheckedChange={(v) => setSettings({...settings, autoRejectBelowScore: v})} /></div>
              <Separator />
              <div className="flex items-center justify-between"><div><Label>Enable offer letter generation</Label><p className="text-[10px] text-muted-foreground">Generate and send offer letters from the platform</p></div><Switch checked={settings.enableOfferLetterGeneration} onCheckedChange={(v) => setSettings({...settings, enableOfferLetterGeneration: v})} /></div>
              <Separator />
              <div className="flex items-center justify-between"><div><Label>Enable onboarding checklist</Label><p className="text-[10px] text-muted-foreground">Auto-create onboarding tasks for new hires</p></div><Switch checked={settings.enableOnboardingChecklist} onCheckedChange={(v) => setSettings({...settings, enableOnboardingChecklist: v})} /></div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">Branding</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Company Tagline</Label><Input value={settings.companyTagline} onChange={(e) => setSettings({...settings, companyTagline: e.target.value})} /></div>
                <div className="space-y-2"><Label>Primary Brand Color</Label><Input type="color" value={settings.primaryBrandColor} onChange={(e) => setSettings({...settings, primaryBrandColor: e.target.value})} className="h-10 w-20" /></div>
              </div>
              <div className="space-y-2"><Label>About Us</Label><Textarea value={settings.aboutUs} onChange={(e) => setSettings({...settings, aboutUs: e.target.value})} rows={3} /></div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notifications */}
        <TabsContent value="notifications" className="space-y-6">
          <Card>
            <CardHeader><CardTitle className="text-base">Email Notifications — Team</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {teamNotifications.map((n, i) => (
                <div key={i}>
                  <div className="flex items-center justify-between">
                    <div><Label>{n.label}</Label><p className="text-[10px] text-muted-foreground">{n.desc}</p></div>
                    <Switch checked={settings[n.key]} onCheckedChange={(v) => setSettings({...settings, [n.key]: v})} />
                  </div>
                  {i < teamNotifications.length - 1 && <Separator className="mt-4" />}
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">Email Notifications — Candidates</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {candidateNotifications.map((n, i) => (
                <div key={i}>
                  <div className="flex items-center justify-between">
                    <div><Label>{n.label}</Label><p className="text-[10px] text-muted-foreground">{n.desc}</p></div>
                    <Switch checked={settings[n.key]} onCheckedChange={(v) => setSettings({...settings, [n.key]: v})} />
                  </div>
                  {i < candidateNotifications.length - 1 && <Separator className="mt-4" />}
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">Push Notifications</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {pushNotifications.map((n, i) => (
                <div key={i}>
                  <div className="flex items-center justify-between">
                    <div><Label>{n.label}</Label><p className="text-[10px] text-muted-foreground">{n.desc}</p></div>
                    <Switch checked={settings[n.key]} onCheckedChange={(v) => setSettings({...settings, [n.key]: v})} />
                  </div>
                  {i < pushNotifications.length - 1 && <Separator className="mt-4" />}
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
