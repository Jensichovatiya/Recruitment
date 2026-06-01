import { useState, useEffect, useRef, useCallback } from 'react'
import careerSiteService from '@/Recruitment.API/master/careerSiteService'
import { CareerSiteSettingsDto, JobOpportunityDto } from '@/Recruitment.API/master/careerSiteTypes'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Switch } from '@/components/ui/switch'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import {
  Settings2, Globe, MapPin, Briefcase, Search, Mail,
  Building2, Palette, Layout, Type, Image as ImageIcon, Users,
  ExternalLink, Loader2, Save, CheckCircle2, AlertCircle,
  Monitor, Tablet, Smartphone, Eye, Upload, X, RefreshCw
} from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

/* ── Types ─────────────────────────────────────────────────────────────── */
type SiteConfig = CareerSiteSettingsDto & { settingsId?: number }

const DEFAULT_CONFIG: SiteConfig = {
  settingsId: 0,
  companyName: 'Tracket',
  tagline: 'Building the future of HR technology',
  about: 'We are a fast-growing HR tech company building innovative recruitment solutions.',
  email: 'hr@tracket.io', phone: '+91 98765-43210',
  website: 'www.tracket.io', address: 'Purwokerto, Indonesia',
  primaryColor: '#0f766e', accentColor: '#10b981',
  bgColor: '#ffffff', textColor: '#1f2937',
  headerLayout: 'left-aligned',
  showHero: true, heroTitle: '', heroSubtitle: '',
  jobListLayout: 'table',
  showSalary: true, showApplicants: false,
  showDeptFilter: true, showLocationFilter: true,
  showSearch: true, applyBtnText: 'Apply Now', applyBtnStyle: 'filled',
  footerLayout: 'simple',
  footerText: '© 2026 Tracket. All rights reserved.',
  showPoweredBy: true, showPrivacyLink: true, showTermsLink: true,
  logoUrl: '/tracket-logo.svg', coverUrl: '',
  customCss: '',
  pageTitle: '', metaDescription: '', customDomain: '',
}

/* ══════════════════════════════════════════════════════════════════════════
   LIVE PREVIEW COMPONENT
══════════════════════════════════════════════════════════════════════════ */
function LivePreview({ config, device, jobs }: { config: SiteConfig; device: string; jobs: JobOpportunityDto[] }) {
  const [search, setSearch] = useState('')
  const [deptFilter, setDeptFilter] = useState('all')
  const [locFilter, setLocFilter] = useState('all')

  const departments = [...new Set(jobs.map(j => j.dept))]
  const locations   = [...new Set(jobs.map(j => j.location))]

  const filtered = jobs.filter(j => {
    if (search && !j.title.toLowerCase().includes(search.toLowerCase())) return false
    if (deptFilter !== 'all' && j.dept !== deptFilter) return false
    if (locFilter  !== 'all' && j.location !== locFilter)  return false
    return true
  })

  const isMobile = device === 'mobile'
  const primary  = config.primaryColor || '#0d9488'
  const tc       = config.textColor    || '#212121'

  return (
    <div
      className={cn(
        'mx-auto rounded-xl border shadow-sm overflow-hidden transition-all duration-300',
        device === 'mobile' ? 'max-w-[375px]' : device === 'tablet' ? 'max-w-[768px]' : 'max-w-full'
      )}
      style={{ backgroundColor: config.bgColor, color: tc }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-3 border-b" style={{ borderColor: `${primary}20` }}>
        <div className={cn('flex items-center gap-2.5', config.headerLayout === 'centered' && 'mx-auto')}>
          <img
            src={config.logoUrl || '/tracket-logo.svg'}
            alt="Logo"
            className="h-8 w-auto rounded-lg object-contain"
            onError={e => { (e.target as HTMLImageElement).src = '/tracket-logo.svg' }}
          />
          <span className="text-sm font-bold">{config.companyName}</span>
        </div>
        {config.headerLayout !== 'centered' && (
          <div className="flex items-center gap-3 text-xs" style={{ color: `${tc}99` }}>
            {!isMobile && <span>{config.email}</span>}
            {!isMobile && <span>{config.phone}</span>}
          </div>
        )}
      </div>

      {/* Hero */}
      {config.showHero && (
        <div className="relative">
          {config.coverUrl
            ? <img src={config.coverUrl} alt="Cover" className="h-44 w-full object-cover" />
            : <div className="h-44" style={{ background: `linear-gradient(135deg, ${primary}18, ${config.accentColor}12)` }} />
          }
          <div className="absolute inset-0 flex items-end px-6 pb-6">
            <div className="rounded-xl p-5 shadow-lg border w-full" style={{ backgroundColor: `${config.bgColor}f5` }}>
              <div className={cn('flex gap-4', isMobile && 'flex-col items-center text-center')}>
                <img
                  src={config.logoUrl || '/tracket-logo.svg'}
                  alt="Logo"
                  className="h-10 w-auto shrink-0 rounded-xl object-contain"
                  onError={e => { (e.target as HTMLImageElement).src = '/tracket-logo.svg' }}
                />
                <div>
                  <h2 className="text-lg font-bold">{config.heroTitle || config.companyName}</h2>
                  <p className="text-xs mt-0.5" style={{ color: `${tc}80` }}>
                    {config.heroSubtitle || config.tagline}
                  </p>
                  <div className={cn('flex gap-3 mt-1.5 text-[10px]', isMobile && 'justify-center flex-wrap')} style={{ color: `${tc}70` }}>
                    <span className="flex items-center gap-1"><Mail className="h-3 w-3" />{config.email}</span>
                    <span className="flex items-center gap-1"><Globe className="h-3 w-3" />{config.website}</span>
                    <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{config.address}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Job Listing */}
      <div className="px-6 py-6 space-y-4">
        <div className={cn('flex items-center justify-between gap-3', isMobile && 'flex-col items-start')}>
          <h3 className="text-lg font-bold">{filtered.length} Open Position{filtered.length !== 1 && 's'}</h3>
          <div className={cn('flex items-center gap-2 flex-wrap', isMobile && 'w-full')}>
            {config.showDeptFilter && (
              <select value={deptFilter} onChange={e => setDeptFilter(e.target.value)}
                className="h-8 rounded-md border px-2 text-xs bg-transparent" style={{ borderColor: `${tc}20` }}>
                <option value="all">All Departments</option>
                {departments.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            )}
            {config.showLocationFilter && (
              <select value={locFilter} onChange={e => setLocFilter(e.target.value)}
                className="h-8 rounded-md border px-2 text-xs bg-transparent" style={{ borderColor: `${tc}20` }}>
                <option value="all">All Locations</option>
                {locations.map(l => <option key={l} value={l}>{l}</option>)}
              </select>
            )}
            {config.showSearch && (
              <div className="relative">
                <Search className="absolute left-2.5 top-2 h-3.5 w-3.5" style={{ color: `${tc}50` }} />
                <input value={search} onChange={e => setSearch(e.target.value)}
                  placeholder="Search jobs..."
                  className="h-8 rounded-md border text-xs pl-8 w-[150px] bg-transparent px-3"
                  style={{ borderColor: `${tc}20` }} />
              </div>
            )}
          </div>
        </div>

        {/* Table */}
        {config.jobListLayout === 'table' && !isMobile && (
          <div className="rounded-lg border overflow-hidden" style={{ borderColor: `${tc}15` }}>
            <table className="w-full">
              <thead>
                <tr style={{ backgroundColor: `${tc}05` }} className="border-b text-left">
                  {['Position', 'Department', 'Location', 'Type'].map(h => (
                    <th key={h} className="px-4 py-2.5 text-xs font-medium" style={{ color: `${tc}60` }}>{h}</th>
                  ))}
                  {config.showApplicants && <th className="px-4 py-2.5 text-xs font-medium" style={{ color: `${tc}60` }}>Applicants</th>}
                  <th className="px-4 py-2.5 text-xs" />
                </tr>
              </thead>
              <tbody>
                {filtered.map(j => (
                  <tr key={j.id} className="border-b last:border-0" style={{ borderColor: `${tc}10` }}>
                    <td className="px-4 py-3">
                      <p className="text-sm font-medium">{j.title}</p>
                      {config.showSalary && <p className="text-[10px]" style={{ color: `${tc}60` }}>{j.salary}</p>}
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs px-2 py-0.5 rounded" style={{ backgroundColor: `${primary}15`, color: primary }}>{j.dept}</span>
                    </td>
                    <td className="px-4 py-3 text-xs" style={{ color: `${tc}70` }}>{j.location}</td>
                    <td className="px-4 py-3">
                      <span className="text-xs px-2 py-0.5 rounded" style={{ backgroundColor: `${tc}08` }}>{j.type}</span>
                    </td>
                    {config.showApplicants && (
                      <td className="px-4 py-3 text-xs">
                        <span className="flex items-center gap-1"><Users className="h-3 w-3" />{j.applicants}</span>
                      </td>
                    )}
                    <td className="px-4 py-3">
                      <button 
                        onClick={() => window.open(`/careers/jobs/${j.id}?preview=true`, '_blank')}
                        className="text-xs font-medium px-3 py-1.5 rounded-md transition-colors"
                        style={config.applyBtnStyle === 'filled'
                          ? { backgroundColor: primary, color: '#fff' }
                          : { border: `1px solid ${primary}`, color: primary }}>
                        {config.applyBtnText}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Cards */}
        {(config.jobListLayout === 'cards' || isMobile) && (
          <div className={cn('grid gap-3', isMobile ? 'grid-cols-1' : 'grid-cols-2')}>
            {filtered.map(j => (
              <div key={j.id} className="rounded-lg border p-4" style={{ borderColor: `${tc}15` }}>
                <p className="text-sm font-semibold">{j.title}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-[10px] px-1.5 py-0.5 rounded" style={{ backgroundColor: `${primary}15`, color: primary }}>{j.dept}</span>
                  <span className="text-[10px]" style={{ color: `${tc}60` }}>{j.location}</span>
                </div>
                {config.showSalary && <p className="text-xs mt-1.5" style={{ color: `${tc}60` }}>{j.salary}</p>}
                <div className="flex items-center justify-between mt-3">
                  <span className="text-[10px] px-1.5 py-0.5 rounded" style={{ backgroundColor: `${tc}08` }}>{j.type}</span>
                  <button 
                    onClick={() => window.open(`/careers/jobs/${j.id}?preview=true`, '_blank')}
                    className="text-xs font-medium px-3 py-1.5 rounded-md transition-colors"
                    style={config.applyBtnStyle === 'filled'
                      ? { backgroundColor: primary, color: '#fff' }
                      : { border: `1px solid ${primary}`, color: primary }}>
                    {config.applyBtnText}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Compact */}
        {config.jobListLayout === 'compact' && !isMobile && (
          <div className="space-y-2">
            {filtered.map(j => (
              <div key={j.id} className="flex items-center gap-4 rounded-lg border px-4 py-3" style={{ borderColor: `${tc}15` }}>
                <div className="flex-1">
                  <p className="text-sm font-medium">{j.title}</p>
                  <p className="text-[10px]" style={{ color: `${tc}60` }}>
                    {j.dept} · {j.location} · {j.type}{config.showSalary ? ` · ${j.salary}` : ''}
                  </p>
                </div>
                <button 
                  onClick={() => window.open(`/careers/jobs/${j.id}?preview=true`, '_blank')}
                  className="text-xs font-medium px-3 py-1.5 rounded-md shrink-0 transition-colors"
                  style={config.applyBtnStyle === 'filled'
                    ? { backgroundColor: primary, color: '#fff' }
                    : { border: `1px solid ${primary}`, color: primary }}>
                  {config.applyBtnText}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="px-6 py-4 border-t" style={{ borderColor: `${tc}10`, backgroundColor: `${tc}03` }}>
        {config.footerLayout === 'detailed' ? (
          <div className={cn('grid gap-4', isMobile ? 'grid-cols-1' : 'grid-cols-3')}>
            <div>
              <div className="flex items-center gap-2 mb-2">
                <img src={config.logoUrl || '/tracket-logo.svg'} alt="" className="h-6 w-6 rounded object-cover" onError={e => { (e.target as HTMLImageElement).style.display = 'none' }} />
                <span className="text-xs font-bold">{config.companyName}</span>
              </div>
              <p className="text-[10px]" style={{ color: `${tc}60` }}>{config.about.slice(0, 100)}{config.about.length > 100 ? '…' : ''}</p>
            </div>
            <div>
              <p className="text-xs font-semibold mb-2">Contact</p>
              <div className="space-y-1 text-[10px]" style={{ color: `${tc}70` }}>
                <p>{config.email}</p><p>{config.phone}</p><p>{config.address}</p>
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold mb-2">Links</p>
              <div className="space-y-1 text-[10px]" style={{ color: primary }}>
                {config.showPrivacyLink && <p className="cursor-pointer">Privacy Policy</p>}
                {config.showTermsLink   && <p className="cursor-pointer">Terms of Service</p>}
                <p className="cursor-pointer">Contact Us</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <img src={config.logoUrl || '/tracket-logo.svg'} alt="" className="h-6 w-6 rounded object-cover" onError={e => { (e.target as HTMLImageElement).style.display = 'none' }} />
              <span className="text-xs font-medium">{config.companyName}</span>
            </div>
            <div className="flex items-center gap-3 text-[10px]" style={{ color: `${tc}60` }}>
              <span>{config.footerText}</span>
              {config.showPoweredBy   && <span>Powered by Tracket</span>}
              {config.showPrivacyLink && <span className="cursor-pointer" style={{ color: primary }}>Privacy</span>}
              {config.showTermsLink   && <span className="cursor-pointer" style={{ color: primary }}>Terms</span>}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

/* ══════════════════════════════════════════════════════════════════════════
   IMAGE UPLOAD WIDGET
══════════════════════════════════════════════════════════════════════════ */
function ImageUploadWidget({
  value, onUpload, onRemove, type, height = 'h-16', label
}: {
  value: string; onUpload: (url: string) => void; onRemove: () => void
  type: 'logo' | 'cover'; height?: string; label: string
}) {
  const [uploading, setUploading] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const apiBase = import.meta.env.VITE_RECRUITMENT_API_URL || 'http://localhost:55462'

  const handleFile = async (file: File) => {
    if (!file) return
    setUploading(true)
    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('type', type)
      const res = await fetch(`${apiBase}/api/CareerSite/upload-image`, { method: 'POST', body: formData })
      const json = await res.json()
      if (json.success && json.data) {
        onUpload(`${apiBase}${json.data}`)
        toast.success(`${label} uploaded!`)
      } else {
        // Fall back to local preview (base64)
        const reader = new FileReader()
        reader.onloadend = () => onUpload(reader.result as string)
        reader.readAsDataURL(file)
      }
    } catch {
      // Fall back to base64 preview
      const reader = new FileReader()
      reader.onloadend = () => onUpload(reader.result as string)
      reader.readAsDataURL(file)
    } finally {
      setUploading(false)
    }
  }

  const hasValue = !!(value && value !== '/tracket-logo.svg')

  return (
    <div className="space-y-2">
      <Label className="text-xs">{label}</Label>
      <div className={cn('relative rounded-lg border overflow-hidden flex items-center justify-center bg-muted', height, type === 'logo' ? 'w-20' : 'w-full')}>
        {hasValue
          ? <img src={value} alt={label} className="h-full w-full object-cover" onError={e => { (e.target as HTMLImageElement).src = '/tracket-logo.svg' }} />
          : <div className="flex flex-col items-center gap-1 opacity-50">
              <ImageIcon className="h-5 w-5 text-muted-foreground" />
              <span className="text-[9px] text-muted-foreground">No {label.toLowerCase()}</span>
            </div>
        }
        {uploading && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/70">
            <Loader2 className="h-4 w-4 animate-spin text-primary" />
          </div>
        )}
      </div>
      <div className="flex gap-2">
        <label className="cursor-pointer">
          <input ref={inputRef} type="file" accept="image/*" className="hidden"
            onChange={e => { const f = e.target.files?.[0]; if (f) handleFile(f); e.target.value = '' }} />
          <Button variant="outline" size="sm" className="text-xs h-7 pointer-events-none" disabled={uploading}>
            <Upload className="mr-1.5 h-3 w-3" />{uploading ? 'Uploading…' : `Upload ${label}`}
          </Button>
        </label>
        {hasValue && (
          <Button variant="ghost" size="sm" className="text-xs h-7 text-destructive" onClick={onRemove}>
            <X className="mr-1 h-3 w-3" />Remove
          </Button>
        )}
      </div>
    </div>
  )
}

/* ══════════════════════════════════════════════════════════════════════════
   SETTINGS SIDEBAR
══════════════════════════════════════════════════════════════════════════ */
function SettingsSidebar({ config, update }: { config: SiteConfig; update: (p: Partial<SiteConfig>) => void }) {
  return (
    <ScrollArea className="h-[calc(100vh-theme(spacing.16)-theme(spacing.20))]">
      <Accordion type="multiple" defaultValue={['company', 'colors', 'header']}>

        {/* ── Company Info ─────────────────────────────────────────── */}
        <AccordionItem value="company" className="px-4">
          <AccordionTrigger className="py-3 text-sm font-semibold hover:no-underline">
            <div className="flex items-center gap-2"><Building2 className="h-4 w-4 text-primary" />Company Info</div>
          </AccordionTrigger>
          <AccordionContent className="pb-4 space-y-3">
            <div className="space-y-1.5"><Label className="text-xs">Company Name *</Label>
              <Input value={config.companyName} onChange={e => update({ companyName: e.target.value })} className="h-8 text-xs" placeholder="Acme Corp" /></div>
            <div className="space-y-1.5"><Label className="text-xs">Tagline</Label>
              <Input value={config.tagline} onChange={e => update({ tagline: e.target.value })} className="h-8 text-xs" placeholder="Your company tagline" /></div>
            <div className="space-y-1.5"><Label className="text-xs">About</Label>
              <Textarea value={config.about} onChange={e => update({ about: e.target.value })} rows={3} className="text-xs" placeholder="Describe your company..." /></div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1.5"><Label className="text-xs">Email</Label>
                <Input value={config.email} onChange={e => update({ email: e.target.value })} className="h-8 text-xs" placeholder="hr@company.com" /></div>
              <div className="space-y-1.5"><Label className="text-xs">Phone</Label>
                <Input value={config.phone} onChange={e => update({ phone: e.target.value })} className="h-8 text-xs" placeholder="+91 XXXXX XXXXX" /></div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1.5"><Label className="text-xs">Website</Label>
                <Input value={config.website} onChange={e => update({ website: e.target.value })} className="h-8 text-xs" placeholder="www.company.com" /></div>
              <div className="space-y-1.5"><Label className="text-xs">Address</Label>
                <Input value={config.address} onChange={e => update({ address: e.target.value })} className="h-8 text-xs" placeholder="City, Country" /></div>
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* ── Colors & Branding ─────────────────────────────────────── */}
        <AccordionItem value="colors" className="px-4">
          <AccordionTrigger className="py-3 text-sm font-semibold hover:no-underline">
            <div className="flex items-center gap-2"><Palette className="h-4 w-4 text-primary" />Colors &amp; Branding</div>
          </AccordionTrigger>
          <AccordionContent className="pb-4 space-y-3">
            {([
              ['Primary Color', 'primaryColor'],
              ['Accent Color',  'accentColor'],
              ['Background',    'bgColor'],
              ['Text Color',    'textColor'],
            ] as const).map(([lbl, key]) => (
              <div key={key} className="flex items-center justify-between">
                <Label className="text-xs">{lbl}</Label>
                <div className="flex items-center gap-1.5">
                  <Input value={config[key]} onChange={e => update({ [key]: e.target.value })}
                    className="h-7 w-[72px] text-[10px] font-mono text-right" />
                  <Input type="color" value={config[key]} onChange={e => update({ [key]: e.target.value })}
                    className="h-7 w-7 p-0.5 cursor-pointer rounded" />
                </div>
              </div>
            ))}
            <Separator />
            <ImageUploadWidget
              label="Logo"
              type="logo"
              height="h-14"
              value={config.logoUrl}
              onUpload={url => update({ logoUrl: url })}
              onRemove={() => update({ logoUrl: '/tracket-logo.svg' })}
            />
            <ImageUploadWidget
              label="Cover Image"
              type="cover"
              height="h-20"
              value={config.coverUrl}
              onUpload={url => update({ coverUrl: url })}
              onRemove={() => update({ coverUrl: '' })}
            />
          </AccordionContent>
        </AccordionItem>

        {/* ── Header & Hero ─────────────────────────────────────────── */}
        <AccordionItem value="header" className="px-4">
          <AccordionTrigger className="py-3 text-sm font-semibold hover:no-underline">
            <div className="flex items-center gap-2"><Layout className="h-4 w-4 text-primary" />Header &amp; Hero</div>
          </AccordionTrigger>
          <AccordionContent className="pb-4 space-y-3">
            <div className="space-y-1.5"><Label className="text-xs">Header Layout</Label>
              <Select value={config.headerLayout} onValueChange={v => update({ headerLayout: v as any })}>
                <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="left-aligned">Left Aligned</SelectItem>
                  <SelectItem value="centered">Centered</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center justify-between">
              <Label className="text-xs">Show Hero Section</Label>
              <Switch checked={config.showHero} onCheckedChange={c => update({ showHero: c })} />
            </div>
            {config.showHero && (
              <>
                <div className="space-y-1.5"><Label className="text-xs">Hero Title</Label>
                  <Input value={config.heroTitle} onChange={e => update({ heroTitle: e.target.value })} className="h-8 text-xs" placeholder="Join our team" /></div>
                <div className="space-y-1.5"><Label className="text-xs">Hero Subtitle</Label>
                  <Input value={config.heroSubtitle} onChange={e => update({ heroSubtitle: e.target.value })} className="h-8 text-xs" placeholder="Build something amazing" /></div>
              </>
            )}
          </AccordionContent>
        </AccordionItem>

        {/* ── Job Listing ───────────────────────────────────────────── */}
        <AccordionItem value="jobs" className="px-4">
          <AccordionTrigger className="py-3 text-sm font-semibold hover:no-underline">
            <div className="flex items-center gap-2"><Briefcase className="h-4 w-4 text-primary" />Job Listing</div>
          </AccordionTrigger>
          <AccordionContent className="pb-4 space-y-3">
            <div className="space-y-1.5"><Label className="text-xs">Layout Style</Label>
              <div className="grid grid-cols-3 gap-1">
                {(['table', 'cards', 'compact'] as const).map(l => (
                  <Button key={l} variant={config.jobListLayout === l ? 'default' : 'outline'}
                    size="sm" className="text-[10px] h-7 capitalize"
                    onClick={() => update({ jobListLayout: l })}>{l}</Button>
                ))}
              </div>
            </div>
            <div className="flex items-center justify-between"><Label className="text-xs">Show Search</Label><Switch checked={config.showSearch} onCheckedChange={c => update({ showSearch: c })} /></div>
            <div className="flex items-center justify-between"><Label className="text-xs">Show Salary</Label><Switch checked={config.showSalary} onCheckedChange={c => update({ showSalary: c })} /></div>
            <div className="flex items-center justify-between"><Label className="text-xs">Show Applicants</Label><Switch checked={config.showApplicants} onCheckedChange={c => update({ showApplicants: c })} /></div>
            <div className="flex items-center justify-between"><Label className="text-xs">Dept Filter</Label><Switch checked={config.showDeptFilter} onCheckedChange={c => update({ showDeptFilter: c })} /></div>
            <div className="flex items-center justify-between"><Label className="text-xs">Location Filter</Label><Switch checked={config.showLocationFilter} onCheckedChange={c => update({ showLocationFilter: c })} /></div>
            <Separator />
            <div className="space-y-1.5"><Label className="text-xs">Apply Button Text</Label>
              <Input value={config.applyBtnText} onChange={e => update({ applyBtnText: e.target.value })} className="h-8 text-xs" /></div>
            <div className="space-y-1.5"><Label className="text-xs">Button Style</Label>
              <div className="flex gap-1">
                <Button variant={config.applyBtnStyle === 'filled'  ? 'default' : 'outline'} size="sm" className="flex-1 text-xs h-7" onClick={() => update({ applyBtnStyle: 'filled'  })}>Filled</Button>
                <Button variant={config.applyBtnStyle === 'outline' ? 'default' : 'outline'} size="sm" className="flex-1 text-xs h-7" onClick={() => update({ applyBtnStyle: 'outline' })}>Outline</Button>
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* ── Footer ────────────────────────────────────────────────── */}
        <AccordionItem value="footer" className="px-4">
          <AccordionTrigger className="py-3 text-sm font-semibold hover:no-underline">
            <div className="flex items-center gap-2"><Type className="h-4 w-4 text-primary" />Footer</div>
          </AccordionTrigger>
          <AccordionContent className="pb-4 space-y-3">
            <div className="space-y-1.5"><Label className="text-xs">Footer Layout</Label>
              <div className="flex gap-1">
                <Button variant={config.footerLayout === 'simple'   ? 'default' : 'outline'} size="sm" className="flex-1 text-xs h-7" onClick={() => update({ footerLayout: 'simple'   })}>Simple</Button>
                <Button variant={config.footerLayout === 'detailed' ? 'default' : 'outline'} size="sm" className="flex-1 text-xs h-7" onClick={() => update({ footerLayout: 'detailed' })}>Detailed</Button>
              </div>
            </div>
            <div className="space-y-1.5"><Label className="text-xs">Footer Text</Label>
              <Input value={config.footerText} onChange={e => update({ footerText: e.target.value })} className="h-8 text-xs" placeholder="© 2026 Company. All rights reserved." /></div>
            <div className="flex items-center justify-between"><Label className="text-xs">Powered by Tracket</Label><Switch checked={config.showPoweredBy} onCheckedChange={c => update({ showPoweredBy: c })} /></div>
            <div className="flex items-center justify-between"><Label className="text-xs">Privacy Policy Link</Label><Switch checked={config.showPrivacyLink} onCheckedChange={c => update({ showPrivacyLink: c })} /></div>
            <div className="flex items-center justify-between"><Label className="text-xs">Terms Link</Label><Switch checked={config.showTermsLink} onCheckedChange={c => update({ showTermsLink: c })} /></div>
          </AccordionContent>
        </AccordionItem>

        {/* ── SEO & Domain ──────────────────────────────────────────── */}
        <AccordionItem value="seo" className="border-0 px-4">
          <AccordionTrigger className="py-3 text-sm font-semibold hover:no-underline">
            <div className="flex items-center gap-2"><Globe className="h-4 w-4 text-primary" />SEO &amp; Domain</div>
          </AccordionTrigger>
          <AccordionContent className="pb-4 space-y-3">
            <div className="space-y-1.5"><Label className="text-xs">Page Title</Label>
              <Input value={config.pageTitle} onChange={e => update({ pageTitle: e.target.value })} className="h-8 text-xs" placeholder="Careers at Acme Corp" /></div>
            <div className="space-y-1.5"><Label className="text-xs">Meta Description</Label>
              <Textarea value={config.metaDescription} onChange={e => update({ metaDescription: e.target.value })} rows={2} className="text-xs" placeholder="Explore open positions at..." /></div>
            <div className="space-y-1.5"><Label className="text-xs">Custom Domain</Label>
              <Input value={config.customDomain} onChange={e => update({ customDomain: e.target.value })} className="h-8 text-xs" placeholder="careers.yourcompany.com" /></div>
          </AccordionContent>
        </AccordionItem>

      </Accordion>
    </ScrollArea>
  )
}

/* ══════════════════════════════════════════════════════════════════════════
   MAIN PAGE
══════════════════════════════════════════════════════════════════════════ */
export default function CareerSitePage() {
  const [config, setConfig] = useState<SiteConfig>(DEFAULT_CONFIG)
  const [savedConfig, setSavedConfig] = useState<SiteConfig>(DEFAULT_CONFIG)
  const [jobs, setJobs] = useState<JobOpportunityDto[]>([])
  const [loading, setLoading] = useState(true)
  const [saveLoading, setSaveLoading] = useState(false)
  const [publishLoading, setPublishLoading] = useState(false)
  const [showSettings, setShowSettings] = useState(true)
  const [device, setDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop')
  const [lastSaved, setLastSaved] = useState<Date | null>(null)

  // Track unsaved changes
  const hasChanges = JSON.stringify(config) !== JSON.stringify(savedConfig)

  // ── Load data on mount ──────────────────────────────────────────────────
  const fetchData = useCallback(async (showToast = false) => {
    setLoading(true)
    try {
      const res = await careerSiteService.getCareerSiteData(true)
      if (res.success && res.data) {
        const settings = { ...DEFAULT_CONFIG, ...(res.data.settings || {}) } as SiteConfig
        setConfig(settings)
        setSavedConfig(settings)
        setJobs(res.data.jobs || [])
        if (showToast) toast.success('Settings refreshed')
      } else {
        toast.error('Failed to load settings — using defaults')
      }
    } catch (err) {
      console.error('fetchData error:', err)
      toast.error('Failed to connect to API')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchData() }, [fetchData])

  // ── Save handler ────────────────────────────────────────────────────────
  const handleSave = async () => {
    if (!config.companyName?.trim()) {
      toast.error('Company name is required')
      return
    }
    setSaveLoading(true)
    try {
      const res = await careerSiteService.updateSettings(config)
      if (res.success) {
        setSavedConfig({ ...config })
        setLastSaved(new Date())
        toast.success('Settings saved successfully', {
          description: 'Your career site has been updated.',
          icon: <CheckCircle2 className="h-4 w-4 text-green-500" />,
        })
        // Refresh from server to get the latest DB values
        await fetchData()
      } else {
        toast.error(res.message || 'Failed to save settings', {
          description: 'Please try again.',
          icon: <AlertCircle className="h-4 w-4 text-red-500" />,
        })
      }
    } catch (err) {
      console.error('Save error:', err)
      toast.error('An error occurred while saving')
    } finally {
      setSaveLoading(false)
    }
  }

  // ── Publish handler ─────────────────────────────────────────────────────
  const handlePublish = async () => {
    if (hasChanges) {
      toast.warning('You have unsaved changes. Save first before publishing.')
      return
    }
    setPublishLoading(true)
    try {
      const res = await careerSiteService.publishCareerSite()
      if (res.success) {
        toast.success('Career site published!', {
          description: 'Changes are now live on your public career page.',
        })
      } else {
        toast.error(res.message || 'Publish failed')
      }
    } catch (err) {
      toast.error('An error occurred while publishing')
    } finally {
      setPublishLoading(false)
    }
  }

  const update = (patch: Partial<SiteConfig>) => {
    setConfig(p => {
      const next = { ...p, ...patch }
      try {
        const bc = new BroadcastChannel('career-site-preview')
        bc.postMessage({ type: 'UPDATE_CONFIG', config: next })
        bc.close()
      } catch (e) {}
      return next
    })
  }

  // ── Discard changes ─────────────────────────────────────────────────────
  const handleDiscard = () => {
    setConfig({ ...savedConfig })
    toast.info('Changes discarded')
  }

  // ── Loading state ───────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="flex h-[60vh] w-full flex-col items-center justify-center gap-4">
        <div className="relative">
          <div className="absolute inset-0 rounded-full bg-primary/20 animate-ping" />
          <div className="relative h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        </div>
        <p className="text-sm text-muted-foreground animate-pulse">Loading career site settings…</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* ── Toolbar ──────────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Career Site</h1>
          <p className="text-xs text-muted-foreground">
            Customize your public-facing career page
            {lastSaved && (
              <span className="ml-2 text-green-600 dark:text-green-400">
                · Last saved {lastSaved.toLocaleTimeString()}
              </span>
            )}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap justify-end">
          {/* Device switcher */}
          <div className="flex rounded-lg border overflow-hidden">
            {([
              ['desktop', Monitor],
              ['tablet',  Tablet],
              ['mobile',  Smartphone],
            ] as const).map(([d, Icon]) => (
              <button key={d} onClick={() => setDevice(d)}
                className={cn('px-2.5 py-1.5 transition-colors', device === d ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted')}>
                <Icon className="h-3.5 w-3.5" />
              </button>
            ))}
          </div>

          {/* Refresh */}
          <Button variant="ghost" size="sm" onClick={() => fetchData(true)} disabled={loading || saveLoading}>
            <RefreshCw className="h-3.5 w-3.5" />
          </Button>

          {/* Settings toggle */}
          <Button variant={showSettings ? 'default' : 'outline'} size="sm" onClick={() => setShowSettings(!showSettings)}>
            <Settings2 className="mr-2 h-4 w-4" />Settings
          </Button>

          {/* Preview */}
          <Button variant="outline" size="sm" onClick={() => window.open('/careers?preview=true', '_blank')}>
            <Eye className="mr-2 h-4 w-4" />Preview
          </Button>

          {/* Discard (only when dirty) */}
          {hasChanges && (
            <Button variant="ghost" size="sm" onClick={handleDiscard} className="text-muted-foreground">
              <X className="mr-2 h-4 w-4" />Discard
            </Button>
          )}

          {/* Save */}
          <Button
            size="sm"
            onClick={handleSave}
            disabled={saveLoading || !hasChanges}
            className={cn(
              'transition-all',
              hasChanges
                ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/25'
                : 'opacity-60'
            )}
          >
            {saveLoading
              ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Saving…</>
              : <><Save className="mr-2 h-4 w-4" />Save{hasChanges ? ' *' : ''}</>
            }
          </Button>

          {/* Publish */}
          <Button size="sm" variant={hasChanges ? 'outline' : 'default'} onClick={handlePublish} disabled={publishLoading}>
            {publishLoading
              ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Publishing…</>
              : <><Globe className="mr-2 h-4 w-4" />Publish</>
            }
          </Button>
        </div>
      </div>

      {/* ── Unsaved changes banner ────────────────────────────────────────── */}
      {hasChanges && (
        <div className="flex items-center gap-3 rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 px-4 py-2.5 text-sm">
          <AlertCircle className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0" />
          <span className="text-amber-800 dark:text-amber-300 text-xs font-medium">
            You have unsaved changes. Click <strong>Save</strong> to persist them.
          </span>
          <div className="ml-auto flex gap-2">
            <Button variant="ghost" size="sm" className="h-6 text-xs" onClick={handleDiscard}>Discard</Button>
            <Button size="sm" className="h-6 text-xs" onClick={handleSave} disabled={saveLoading}>
              {saveLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : 'Save now'}
            </Button>
          </div>
        </div>
      )}

      {/* ── Editor: Preview + Sidebar ─────────────────────────────────────── */}
      <div className="flex gap-5">
        {/* Live Preview */}
        <div className="flex-1 min-w-0">
          <LivePreview config={config} device={device} jobs={jobs} />
        </div>

        {/* Settings Sidebar */}
        {showSettings && (
          <Card className="w-[320px] shrink-0 sticky top-4 self-start">
            <div className="flex items-center justify-between px-4 py-2.5 border-b">
              <h3 className="text-sm font-semibold">Settings</h3>
              <Button
                variant={hasChanges ? 'default' : 'ghost'}
                size="sm"
                className={cn('text-xs h-7', hasChanges && 'shadow-sm shadow-primary/20')}
                onClick={handleSave}
                disabled={saveLoading || !hasChanges}
              >
                {saveLoading
                  ? <><Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />Saving</>
                  : <><Save className="mr-1.5 h-3.5 w-3.5" />{hasChanges ? 'Save *' : 'Saved'}</>
                }
              </Button>
            </div>
            <SettingsSidebar config={config} update={update} />
          </Card>
        )}
      </div>
    </div>
  )
}
