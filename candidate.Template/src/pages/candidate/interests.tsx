import { useEffect, useState } from 'react'
import {
  Heart, MapPin, DollarSign, Briefcase, Building2, Bell,
  Save, Plus, Globe,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Slider } from '@/components/ui/slider'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { DatePicker } from '@/components/ui/date-picker'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'
import { CandidatePortalLayout } from '@/components/layout/candidate-portal-layout'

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

export default function CandidateInterestsPage() {
  const candidateId = getDynamicCandidateId()
  const [openToWork, setOpenToWork] = useState(true)
  const [salaryRange, setSalaryRange] = useState([15, 35])
  const [roles, setRoles] = useState<string[]>([])
  const [locations, setLocations] = useState<string[]>([])
  const [industries, setIndustries] = useState<string[]>([])
  const [workModes, setWorkModes] = useState<string[]>([])
  const [companySizes, setCompanySizes] = useState<string[]>([])
  const [emailAlerts, setEmailAlerts] = useState(true)
  const [whatsappAlerts, setWhatsappAlerts] = useState(false)
  const [locationInput, setLocationInput] = useState('')
  const [roleInput, setRoleInput] = useState('')
  const [availableFrom, setAvailableFrom] = useState<Date | undefined>(undefined)
  const [noticePeriod, setNoticePeriod] = useState('30 days')
  const [yearsOfExperience, setYearsOfExperience] = useState('3')

  const [roleSuggest, setRoleSuggest] = useState<string[]>([])
  const [industrySuggest, setIndustrySuggest] = useState<string[]>([])
  const [companySizeSuggest, setCompanySizeSuggest] = useState<string[]>([])
  const [workModeSuggest, setWorkModeSuggest] = useState<string[]>([])
  const [noticePeriodSuggest, setNoticePeriodSuggest] = useState<string[]>([])

  useEffect(() => {
    if (!candidateId) return
    // Fetch Dropdowns
    fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/GetDropdowns`)
      .then(res => res.json())
      .then(resData => {
        if (resData.success && resData.data) {
          const data = resData.data;
          setRoleSuggest(data.filter((x: any) => x.lookupType === 'Role').map((x: any) => x.lookupValue));
          setIndustrySuggest(data.filter((x: any) => x.lookupType === 'Industry').map((x: any) => x.lookupValue));
          setCompanySizeSuggest(data.filter((x: any) => x.lookupType === 'CompanySize').map((x: any) => x.lookupValue));
          setWorkModeSuggest(data.filter((x: any) => x.lookupType === 'WorkMode').map((x: any) => x.lookupValue));
          setNoticePeriodSuggest(data.filter((x: any) => x.lookupType === 'NoticePeriod').map((x: any) => x.lookupValue));
        }
      });

    // Fetch Candidate Interests
    fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/GetInterestsByCandidateId?candidateId=${candidateId}`)
      .then(res => res.json())
      .then(resData => {
        if (resData.success && resData.data) {
          const data = resData.data;
          setOpenToWork(data.openToWork);
          setSalaryRange([data.salaryMin, data.salaryMax]);
          setRoles(data.roles || []);
          setLocations(data.locations || []);
          setIndustries(data.industries || []);
          setWorkModes(data.workModes || []);
          setCompanySizes(data.companySizes || []);
          setEmailAlerts(data.emailAlerts);
          setWhatsappAlerts(data.whatsappAlerts);
          setNoticePeriod(data.noticePeriod || '30');
          setYearsOfExperience(data.yearsOfExperience?.toString() || '3');
          if (data.availableFrom) setAvailableFrom(new Date(data.availableFrom));
        }
      });
  }, [candidateId])

  const saveInterests = (overrides: any = {}) => {
    const payload = {
      candidateId: parseInt(candidateId),
      openToWork,
      noticePeriod,
      availableFrom: availableFrom ? availableFrom.toISOString().split('T')[0] : null,
      yearsOfExperience: parseInt(yearsOfExperience),
      salaryMin: salaryRange[0],
      salaryMax: salaryRange[1],
      emailAlerts,
      whatsappAlerts,
      roles,
      locations,
      industries,
      workModes,
      companySizes,
      ...overrides
    };

    fetch(`${import.meta.env.VITE_CANDIDATE_API_URL}/api/Candidate/SaveInterests`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
      .then(res => res.json())
      .then(r => {
        if (r.success) {
          toast.success('Preferences updated');
        } else {
          toast.error(r.message || 'Failed to update preferences');
        }
      });
  }

  const toggle = (arr: string[], setter: (v: string[]) => void, v: string, key: string) => {
    const next = arr.includes(v) ? arr.filter(x => x !== v) : [...arr, v];
    setter(next);
    saveInterests({ [key]: next });
  }

  const addRole = () => {
    const v = roleInput.trim()
    if (!v || roles.includes(v)) return
    const next = [...roles, v];
    setRoles(next);
    setRoleInput('');
    saveInterests({ roles: next });
  }

  const addLocation = () => {
    const v = locationInput.trim()
    if (!v || locations.includes(v)) return
    const next = [...locations, v];
    setLocations(next);
    setLocationInput('');
    saveInterests({ locations: next });
  }

  const handleSave = () => {
    saveInterests();
  }


  return (
    <CandidatePortalLayout
      title="Job Interests"
      subtitle="Tell us what you're looking for — we'll match jobs and notify you"
      actions={<Button size="sm" onClick={handleSave}><Save className="mr-1.5 h-3.5 w-3.5" />Save</Button>}
    >
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left: status */}
        <Card className="lg:col-span-1 h-fit">
          <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><Heart className="h-4 w-4" />Job-search status</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-3 rounded-md border">
              <div>
                <p className="text-xs font-medium">Open to opportunities</p>
                <p className="text-[10px] text-muted-foreground">Recruiters can find you</p>
              </div>
              <Switch checked={openToWork} onCheckedChange={setOpenToWork} />
            </div>
            <div>
              <Label className="text-xs">Notice period</Label>
              <Select value={noticePeriod} onValueChange={setNoticePeriod}>
                <SelectTrigger className="mt-1 h-9 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {noticePeriodSuggest.map((v) => (
                    <SelectItem key={v} value={v}>{v}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs">Available from</Label>
              <DatePicker
                value={availableFrom}
                onValueChange={setAvailableFrom}
                placeholder="Pick a date"
                minDate={new Date()}
                className="mt-1 h-9 text-xs"
              />
            </div>
            <div>
              <Label className="text-xs">Years of experience</Label>
              <Input type="number" value={yearsOfExperience} onChange={(e) => setYearsOfExperience(e.target.value)} className="mt-1 h-9 text-xs" />
            </div>
          </CardContent>
        </Card>

        {/* Right column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Roles */}
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><Briefcase className="h-4 w-4" />Preferred roles</CardTitle></CardHeader>
            <CardContent>
              <div className="flex gap-2 mb-3">
                <Input
                  placeholder="Add a role"
                  value={roleInput}
                  onChange={(e) => setRoleInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addRole())}
                  className="h-9 text-xs"
                />
                <Button size="sm" onClick={addRole}>Add</Button>
              </div>
              <div className="flex flex-wrap gap-1.5 mb-3">
                {roles.map((r) => (
                  <Badge key={r} variant="secondary" className="text-xs gap-1 pr-1">
                    {r}
                    <button onClick={() => {
                      const next = roles.filter(x => x !== r);
                      setRoles(next);
                      saveInterests({ roles: next });
                    }} className="ml-1 hover:text-destructive">×</button>
                  </Badge>
                ))}
              </div>
              <p className="text-[10px] text-muted-foreground mb-2">Suggestions</p>
              <div className="flex flex-wrap gap-1.5">
                {roleSuggest.filter(r => !roles.includes(r)).map((r) => (
                  <button
                    key={r}
                    onClick={() => {
                      const next = [...roles, r];
                      setRoles(next);
                      saveInterests({ roles: next });
                    }}
                    className="text-[10px] px-2 py-1 rounded-md border hover:bg-accent"
                  >
                    <Plus className="inline h-3 w-3 mr-0.5" />{r}
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Salary */}
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><DollarSign className="h-4 w-4" />Expected salary</CardTitle></CardHeader>
            <CardContent>
              <p className="text-xs">₹{salaryRange[0]}L – ₹{salaryRange[1]}L per annum</p>
              <Slider
                value={salaryRange}
                onValueChange={setSalaryRange}
                min={3}
                max={80}
                step={1}
                className="mt-3"
              />
              <div className="flex justify-between text-[10px] text-muted-foreground mt-1">
                <span>₹3L</span>
                <span>₹80L</span>
              </div>
            </CardContent>
          </Card>

          {/* Locations */}
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><MapPin className="h-4 w-4" />Preferred locations</CardTitle></CardHeader>
            <CardContent>
              <div className="flex gap-2 mb-3">
                <Input
                  placeholder="Add a city or 'Remote'"
                  value={locationInput}
                  onChange={(e) => setLocationInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addLocation())}
                  className="h-9 text-xs"
                />
                <Button size="sm" onClick={addLocation}>Add</Button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {locations.map((l) => (
                  <Badge key={l} variant="secondary" className="text-xs gap-1 pr-1">
                    {l === 'Remote' ? <Globe className="h-3 w-3" /> : <MapPin className="h-3 w-3" />}
                    {l}
                    <button onClick={() => {
                      const next = locations.filter(x => x !== l);
                      setLocations(next);
                      saveInterests({ locations: next });
                    }} className="ml-1 hover:text-destructive">×</button>
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Work mode */}
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm">Work arrangement</CardTitle></CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-2">
                {workModeSuggest.map((m) => (
                  <button
                    key={m}
                    onClick={() => toggle(workModes, setWorkModes, m, 'workModes')}
                    className={cn(
                      'p-3 rounded-md border text-xs transition-colors',
                      workModes.includes(m) ? 'border-primary bg-primary/5 text-primary font-medium' : 'hover:bg-accent',
                    )}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Industries */}
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><Building2 className="h-4 w-4" />Industries of interest</CardTitle></CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-1.5">
                {industrySuggest.map((i) => (
                  <button
                    key={i}
                    onClick={() => toggle(industries, setIndustries, i, 'industries')}
                    className={cn(
                      'text-xs px-2.5 py-1 rounded-md border transition-colors',
                      industries.includes(i) ? 'border-primary bg-primary/5 text-primary font-medium' : 'hover:bg-accent',
                    )}
                  >
                    {i}
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Company size */}
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm">Company size</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-2">
                {companySizeSuggest.map((s) => (
                  <label key={s} className="flex items-center gap-2 text-xs cursor-pointer">
                    <Checkbox
                      checked={companySizes.includes(s)}
                      onCheckedChange={() => toggle(companySizes, setCompanySizes, s, 'companySizes')}
                    />
                    {s}
                  </label>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Alerts */}
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><Bell className="h-4 w-4" />Job alerts</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <div><p className="text-xs font-medium">Email alerts</p><p className="text-[10px] text-muted-foreground">Daily digest of matching jobs</p></div>
                <Switch checked={emailAlerts} onCheckedChange={setEmailAlerts} />
              </div>
              <div className="flex items-center justify-between">
                <div><p className="text-xs font-medium">WhatsApp alerts</p><p className="text-[10px] text-muted-foreground">High-priority matches only</p></div>
                <Switch checked={whatsappAlerts} onCheckedChange={setWhatsappAlerts} />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </CandidatePortalLayout>
  )
}

