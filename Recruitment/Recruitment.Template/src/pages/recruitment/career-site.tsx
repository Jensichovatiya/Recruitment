import { useState, useEffect } from 'react'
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
  ExternalLink, Loader2
} from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

/* ── Site config type ─────────────────────────────────────────────────── */
type SiteConfig = CareerSiteSettingsDto & { settingsId?: number };

const DEFAULT_CONFIG: SiteConfig = {
  settingsId: 0,
  companyName: 'Tracket', tagline: 'Building the future of HR technology',
  about: 'We are a fast-growing HR tech company building innovative recruitment solutions.',
  email: 'hr@tracket.io', phone: '+91 98765-43210', website: 'www.tracket.io', address: 'Purwokerto, Indonesia',
  primaryColor: '#0f766e', accentColor: '#10b981', bgColor: '#ffffff', textColor: '#1f2937',
  headerLayout: 'left-aligned',
  showHero: true, heroTitle: '', heroSubtitle: '',
  jobListLayout: 'table',
  showSalary: true, showApplicants: false, showDeptFilter: true, showLocationFilter: true,
  showSearch: true, applyBtnText: 'Apply Now', applyBtnStyle: 'filled',
  footerLayout: 'simple',
  footerText: '© 2026 Tracket. All rights reserved.', showPoweredBy: true,
  showPrivacyLink: true, showTermsLink: true,
  logoUrl: '/tracket-logo.svg', coverUrl: '',
  customCss: '',
}

/* ══════════════════════════════════════════════════════════════════════════
   LIVE PREVIEW
   ══════════════════════════════════════════════════════════════════════════ */

function LivePreview({ config, device, jobs }: { config: SiteConfig; device: string; jobs: JobOpportunityDto[] }) {
  const [search, setSearch] = useState('')
  const [deptFilter, setDeptFilter] = useState('all')
  const [locFilter, setLocFilter] = useState('all')

  const departments = [...new Set(jobs.map((j) => j.dept))]
  const locations = [...new Set(jobs.map((j) => j.location))]

  const filtered = jobs.filter((j) => {
    if (search && !j.title.toLowerCase().includes(search.toLowerCase())) return false
    if (deptFilter !== 'all' && j.dept !== deptFilter) return false
    if (locFilter !== 'all' && j.location !== locFilter) return false
    return true
  })
  const isMobile = device === 'mobile'
  const primary = config.primaryColor || '#0d9488'
  const textColor = config.textColor || '#212121'

  return (
    <div className={cn('mx-auto rounded-lg border shadow-sm overflow-hidden transition-all',
      device === 'mobile' ? 'max-w-[375px]' : device === 'tablet' ? 'max-w-[768px]' : 'max-w-full'
    )} style={{ backgroundColor: config.bgColor, color: textColor }}>

      {/* ── Header ── */}
      <div className="flex items-center justify-between px-6 py-3 border-b" style={{ borderColor: `${primary}20` }}>
        <div className={cn('flex items-center gap-2.5', config.headerLayout === 'centered' && 'mx-auto')}>
          <img 
            src={config.logoUrl || '/tracket-logo.svg'} 
            alt="Logo" 
            className="h-8 w-auto rounded-lg object-contain" 
            onError={(e) => { (e.target as HTMLImageElement).src = '/tracket-logo.svg' }}
          />
          <span className="text-sm font-bold">{config.companyName}</span>
        </div>
        {config.headerLayout !== 'centered' && (
          <div className="flex items-center gap-3 text-xs" style={{ color: `${textColor}99` }}>
            {!isMobile && <span>{config.email}</span>}
            {!isMobile && <span>{config.phone}</span>}
          </div>
        )}
      </div>

      {/* ── Hero ── */}
      {config.showHero && (
        <div className="relative">
          {config.coverUrl
            ? <img src={config.coverUrl} alt="Cover" className="h-44 w-full object-cover" />
            : <div className="h-44" style={{ background: `linear-gradient(135deg, ${primary}15, ${config.accentColor}15)` }} />
          }
          <div className="absolute inset-0 flex items-end px-6 pb-6">
            <div className="rounded-lg p-5 shadow-lg border w-full" style={{ backgroundColor: `${config.bgColor}f5` }}>
              <div className={cn('flex gap-4', isMobile && 'flex-col items-center text-center')}>
                <img 
                  src={config.logoUrl || '/tracket-logo.svg'} 
                  alt="Logo" 
                  className="h-10 w-auto shrink-0 rounded-xl object-contain" 
                  onError={(e) => { (e.target as HTMLImageElement).src = '/tracket-logo.svg' }}
                />
                <div>
                  <h2 className="text-lg font-bold">{config.companyName}</h2>
                  <p className="text-xs mt-0.5" style={{ color: `${textColor}80` }}>{config.tagline}</p>
                  <div className={cn('flex gap-3 mt-1.5 text-[10px]', isMobile && 'justify-center flex-wrap')} style={{ color: `${textColor}70` }}>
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

      {/* ── Job Listing ── */}
      <div className="px-6 py-6 space-y-4">
        <div className={cn('flex items-center justify-between gap-3', isMobile && 'flex-col items-start')}>
          <h3 className="text-lg font-bold">{filtered.length} Job Opportunity</h3>
          <div className={cn('flex items-center gap-2 flex-wrap', isMobile && 'w-full')}>
            {config.showDeptFilter && (
              <select value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)}
                className="h-8 rounded-md border px-2 text-xs bg-transparent" style={{ borderColor: `${textColor}20` }}>
                <option value="all">All Departments</option>
                {departments.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            )}
            {config.showLocationFilter && (
              <select value={locFilter} onChange={(e) => setLocFilter(e.target.value)}
                className="h-8 rounded-md border px-2 text-xs bg-transparent" style={{ borderColor: `${textColor}20` }}>
                <option value="all">All Locations</option>
                {locations.map((l) => <option key={l} value={l}>{l}</option>)}
              </select>
            )}
            {config.showSearch && (
              <div className="relative"><Search className="absolute left-2.5 top-2 h-3.5 w-3.5" style={{ color: `${textColor}50` }} /><Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search jobs..." className="h-8 text-xs pl-8 w-[160px]" style={{ borderColor: `${textColor}20` }} /></div>
            )}
          </div>
        </div>

        {/* Table layout */}
        {config.jobListLayout === 'table' && !isMobile && (
          <div className="rounded-lg border overflow-hidden" style={{ borderColor: `${config.textColor}15` }}>
            <table className="w-full">
              <thead><tr style={{ backgroundColor: `${config.textColor}05` }} className="border-b text-left">
                <th className="px-4 py-2.5 text-xs font-medium" style={{ color: `${config.textColor}60` }}>Position</th>
                <th className="px-4 py-2.5 text-xs font-medium" style={{ color: `${config.textColor}60` }}>Department</th>
                <th className="px-4 py-2.5 text-xs font-medium" style={{ color: `${config.textColor}60` }}>Location</th>
                <th className="px-4 py-2.5 text-xs font-medium" style={{ color: `${config.textColor}60` }}>Type</th>
                {config.showApplicants && <th className="px-4 py-2.5 text-xs font-medium" style={{ color: `${config.textColor}60` }}>Applicants</th>}
                <th className="px-4 py-2.5 text-xs font-medium"></th>
              </tr></thead>
              <tbody>
                {filtered.map((j) => (
                  <tr key={j.id} className="border-b last:border-0" style={{ borderColor: `${config.textColor}10` }}>
                    <td className="px-4 py-3"><p className="text-sm font-medium">{j.title}</p>{config.showSalary && <p className="text-[10px]" style={{ color: `${config.textColor}60` }}>{j.salary}</p>}</td>
                    <td className="px-4 py-3"><span className="text-xs px-2 py-0.5 rounded" style={{ backgroundColor: `${primary}15`, color: primary }}>{j.dept}</span></td>
                    <td className="px-4 py-3 text-xs" style={{ color: `${config.textColor}70` }}>{j.location}</td>
                    <td className="px-4 py-3"><span className="text-xs px-2 py-0.5 rounded" style={{ backgroundColor: `${config.textColor}08` }}>{j.type}</span></td>
                    {config.showApplicants && <td className="px-4 py-3 text-xs"><span className="flex items-center gap-1"><Users className="h-3 w-3" />{j.applicants}</span></td>}
                    <td className="px-4 py-3">
                      <button 
                        onClick={() => window.open(`/careers/jobs/${j.id}/apply`, '_blank')}
                        className="text-xs font-medium px-3 py-1.5 rounded-md transition-colors" 
                        style={config.applyBtnStyle === 'filled' ? { backgroundColor: primary, color: '#fff' } : { border: `1px solid ${primary}`, color: primary }}
                      >
                        {config.applyBtnText}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Card layout */}
        {(config.jobListLayout === 'cards' || isMobile) && (
          <div className={cn('grid gap-3', isMobile ? 'grid-cols-1' : 'grid-cols-2')}>
            {filtered.map((j) => (
              <div key={j.id} className="rounded-lg border p-4" style={{ borderColor: `${config.textColor}15` }}>
                <p className="text-sm font-semibold">{j.title}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-[10px] px-1.5 py-0.5 rounded" style={{ backgroundColor: `${primary}15`, color: primary }}>{j.dept}</span>
                  <span className="text-[10px]" style={{ color: `${config.textColor}60` }}>{j.location}</span>
                </div>
                {config.showSalary && <p className="text-xs mt-1.5" style={{ color: `${config.textColor}60` }}>{j.salary}</p>}
                <div className="flex items-center justify-between mt-3">
                  <span className="text-[10px] px-1.5 py-0.5 rounded" style={{ backgroundColor: `${config.textColor}08` }}>{j.type}</span>
                  <button 
                    onClick={() => window.open(`/careers/jobs/${j.id}/apply`, '_blank')}
                    className="text-xs font-medium px-3 py-1.5 rounded-md" 
                    style={config.applyBtnStyle === 'filled' ? { backgroundColor: primary, color: '#fff' } : { border: `1px solid ${primary}`, color: primary }}
                  >
                    {config.applyBtnText}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Compact layout */}
        {config.jobListLayout === 'compact' && !isMobile && (
          <div className="space-y-2">
            {filtered.map((j) => (
              <div key={j.id} className="flex items-center gap-4 rounded-lg border px-4 py-3" style={{ borderColor: `${config.textColor}15` }}>
                <div className="flex-1">
                  <p className="text-sm font-medium">{j.title}</p>
                  <p className="text-[10px]" style={{ color: `${config.textColor}60` }}>{j.dept} · {j.location} · {j.type}{config.showSalary ? ` · ${j.salary}` : ''}</p>
                </div>
                <button 
                  onClick={() => window.open(`/careers/jobs/${j.id}/apply`, '_blank')}
                  className="text-xs font-medium px-3 py-1.5 rounded-md shrink-0" 
                  style={config.applyBtnStyle === 'filled' ? { backgroundColor: primary, color: '#fff' } : { border: `1px solid ${primary}`, color: primary }}
                >
                  {config.applyBtnText}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Footer ── */}
      <div className="px-6 py-4 border-t" style={{ borderColor: `${config.textColor}10`, backgroundColor: `${config.textColor}03` }}>
        {config.footerLayout === 'detailed' ? (
          <div className={cn('grid gap-4', isMobile ? 'grid-cols-1' : 'grid-cols-3')}>
            <div><div className="flex items-center gap-2 mb-2">{config.logoUrl ? <img src={config.logoUrl} alt="" className="h-6 w-6 rounded object-cover" /> : <div className="h-6 w-6 rounded flex items-center justify-center" style={{ backgroundColor: primary }}><Briefcase className="h-3 w-3 text-white" /></div>}<span className="text-xs font-bold">{config.companyName}</span></div><p className="text-[10px]" style={{ color: `${config.textColor}60` }}>{config.about.slice(0, 100)}...</p></div>
            <div><p className="text-xs font-semibold mb-2">Contact</p><div className="space-y-1 text-[10px]" style={{ color: `${config.textColor}70` }}><p>{config.email}</p><p>{config.phone}</p><p>{config.address}</p></div></div>
            <div><p className="text-xs font-semibold mb-2">Links</p><div className="space-y-1 text-[10px]" style={{ color: primary }}>{config.showPrivacyLink && <p className="cursor-pointer">Privacy Policy</p>}{config.showTermsLink && <p className="cursor-pointer">Terms of Service</p>}<p className="cursor-pointer">Contact Us</p></div></div>
          </div>
        ) : (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">{config.logoUrl ? <img src={config.logoUrl} alt="" className="h-6 w-6 rounded object-cover" /> : <div className="h-6 w-6 rounded flex items-center justify-center" style={{ backgroundColor: primary }}><Briefcase className="h-3 w-3 text-white" /></div>}<span className="text-xs font-medium">{config.companyName}</span></div>
            <div className="flex items-center gap-3 text-[10px]" style={{ color: `${config.textColor}60` }}>
              <span>{config.footerText}</span>
              {config.showPoweredBy && <span>Powered by Tracket</span>}
              {config.showPrivacyLink && <span className="cursor-pointer" style={{ color: primary }}>Privacy</span>}
              {config.showTermsLink && <span className="cursor-pointer" style={{ color: primary }}>Terms</span>}
            </div>
          </div>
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
      <Accordion type="multiple" defaultValue={['company', 'header']}>

        {/* Company */}
        <AccordionItem value="company" className="px-4">
          <AccordionTrigger className="py-3 text-sm font-semibold hover:no-underline"><div className="flex items-center gap-2"><Building2 className="h-4 w-4 text-primary" />Company Info</div></AccordionTrigger>
          <AccordionContent className="pb-4 space-y-3">
            <div className="space-y-1.5"><Label className="text-xs">Company Name</Label><Input value={config.companyName} onChange={(e) => update({ companyName: e.target.value })} className="h-8 text-xs" /></div>
            <div className="space-y-1.5"><Label className="text-xs">Tagline</Label><Input value={config.tagline} onChange={(e) => update({ tagline: e.target.value })} className="h-8 text-xs" /></div>
            <div className="space-y-1.5"><Label className="text-xs">About</Label><Textarea value={config.about} onChange={(e) => update({ about: e.target.value })} rows={3} className="text-xs" /></div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1.5"><Label className="text-xs">Email</Label><Input value={config.email} onChange={(e) => update({ email: e.target.value })} className="h-8 text-xs" /></div>
              <div className="space-y-1.5"><Label className="text-xs">Phone</Label><Input value={config.phone} onChange={(e) => update({ phone: e.target.value })} className="h-8 text-xs" /></div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1.5"><Label className="text-xs">Website</Label><Input value={config.website} onChange={(e) => update({ website: e.target.value })} className="h-8 text-xs" /></div>
              <div className="space-y-1.5"><Label className="text-xs">Address</Label><Input value={config.address} onChange={(e) => update({ address: e.target.value })} className="h-8 text-xs" /></div>
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* Colors */}
        <AccordionItem value="colors" className="px-4">
          <AccordionTrigger className="py-3 text-sm font-semibold hover:no-underline"><div className="flex items-center gap-2"><Palette className="h-4 w-4 text-primary" />Colors & Branding</div></AccordionTrigger>
          <AccordionContent className="pb-4 space-y-3">
            {([['Primary', 'primaryColor'], ['Accent', 'accentColor'], ['Background', 'bgColor'], ['Text', 'textColor']] as const).map(([label, key]) => (
              <div key={key} className="flex items-center justify-between">
                <Label className="text-xs">{label}</Label>
                <div className="flex items-center gap-1.5"><Input value={config[key]} onChange={(e) => update({ [key]: e.target.value })} className="h-7 w-[72px] text-[10px] font-mono text-right" /><Input type="color" value={config[key]} onChange={(e) => update({ [key]: e.target.value })} className="h-7 w-7 p-0.5 cursor-pointer rounded" /></div>
              </div>
            ))}
            <div className="space-y-1.5">
              <Label className="text-xs">Logo</Label>
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-lg border flex items-center justify-center bg-muted overflow-hidden shrink-0">
                  {config.logoUrl ? <img src={config.logoUrl} alt="Logo" className="h-full w-full object-cover" /> : <ImageIcon className="h-5 w-5 text-muted-foreground" />}
                </div>
                <div className="space-y-1">
                  <label className="cursor-pointer">
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => { 
                      const f = e.target.files?.[0]; 
                      if (f) {
                        const reader = new FileReader();
                        reader.onloadend = () => {
                          update({ logoUrl: reader.result as string });
                        };
                        reader.readAsDataURL(f);
                      }
                    }} />
                    <span className="text-xs font-medium text-primary hover:underline">Upload Logo</span>
                  </label>
                  {config.logoUrl && <button className="text-[10px] text-destructive hover:underline block" onClick={() => update({ logoUrl: '' })}>Remove</button>}
                </div>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Cover Image</Label>
              <div className="space-y-2">
                <div className="h-20 w-full rounded-lg border flex items-center justify-center bg-muted overflow-hidden">
                  {config.coverUrl ? <img src={config.coverUrl} alt="Cover" className="h-full w-full object-cover" /> : <div className="flex flex-col items-center gap-1"><ImageIcon className="h-5 w-5 text-muted-foreground" /><span className="text-[9px] text-muted-foreground">No cover image</span></div>}
                </div>
                <div className="flex gap-2">
                  <label className="cursor-pointer">
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => { 
                      const f = e.target.files?.[0]; 
                      if (f) {
                        const reader = new FileReader();
                        reader.onloadend = () => {
                          update({ coverUrl: reader.result as string });
                        };
                        reader.readAsDataURL(f);
                      }
                    }} />
                    <Button variant="outline" size="sm" className="text-xs h-7 pointer-events-none">Upload Cover</Button>
                  </label>
                  {config.coverUrl && <Button variant="ghost" size="sm" className="text-xs h-7 text-destructive" onClick={() => update({ coverUrl: '' })}>Remove</Button>}
                </div>
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* Header */}
        <AccordionItem value="header" className="px-4">
          <AccordionTrigger className="py-3 text-sm font-semibold hover:no-underline"><div className="flex items-center gap-2"><Layout className="h-4 w-4 text-primary" />Header & Hero</div></AccordionTrigger>
          <AccordionContent className="pb-4 space-y-3">
            <div className="space-y-1.5"><Label className="text-xs">Header Layout</Label>
              <Select value={config.headerLayout} onValueChange={(v) => update({ headerLayout: v as any })}><SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="left-aligned">Left Aligned</SelectItem><SelectItem value="centered">Centered</SelectItem></SelectContent></Select>
            </div>
            <div className="flex items-center justify-between"><Label className="text-xs">Show Hero Section</Label><Switch checked={config.showHero} onCheckedChange={(c) => update({ showHero: c })} /></div>
          </AccordionContent>
        </AccordionItem>

        {/* Job List */}
        <AccordionItem value="jobs" className="px-4">
          <AccordionTrigger className="py-3 text-sm font-semibold hover:no-underline"><div className="flex items-center gap-2"><Briefcase className="h-4 w-4 text-primary" />Job Listing</div></AccordionTrigger>
          <AccordionContent className="pb-4 space-y-3">
            <div className="space-y-1.5"><Label className="text-xs">Layout Style</Label>
              <div className="grid grid-cols-3 gap-1">
                {(['table', 'cards', 'compact'] as const).map((l) => (
                  <Button key={l} variant={config.jobListLayout === l ? 'default' : 'outline'} size="sm" className="text-[10px] h-7 capitalize" onClick={() => update({ jobListLayout: l })}>{l}</Button>
                ))}
              </div>
            </div>
            <div className="flex items-center justify-between"><Label className="text-xs">Show Search</Label><Switch checked={config.showSearch} onCheckedChange={(c) => update({ showSearch: c })} /></div>
            <div className="flex items-center justify-between"><Label className="text-xs">Show Salary</Label><Switch checked={config.showSalary} onCheckedChange={(c) => update({ showSalary: c })} /></div>
            <div className="flex items-center justify-between"><Label className="text-xs">Show Applicants</Label><Switch checked={config.showApplicants} onCheckedChange={(c) => update({ showApplicants: c })} /></div>
            <div className="flex items-center justify-between"><Label className="text-xs">Dept Filter</Label><Switch checked={config.showDeptFilter} onCheckedChange={(c) => update({ showDeptFilter: c })} /></div>
            <div className="flex items-center justify-between"><Label className="text-xs">Location Filter</Label><Switch checked={config.showLocationFilter} onCheckedChange={(c) => update({ showLocationFilter: c })} /></div>
            <Separator />
            <div className="space-y-1.5"><Label className="text-xs">Apply Button Text</Label><Input value={config.applyBtnText} onChange={(e) => update({ applyBtnText: e.target.value })} className="h-8 text-xs" /></div>
            <div className="space-y-1.5"><Label className="text-xs">Button Style</Label>
              <div className="flex gap-1">
                <Button variant={config.applyBtnStyle === 'filled' ? 'default' : 'outline'} size="sm" className="flex-1 text-xs h-7" onClick={() => update({ applyBtnStyle: 'filled' })}>Filled</Button>
                <Button variant={config.applyBtnStyle === 'outline' ? 'default' : 'outline'} size="sm" className="flex-1 text-xs h-7" onClick={() => update({ applyBtnStyle: 'outline' })}>Outline</Button>
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* Footer */}
        <AccordionItem value="footer" className="px-4">
          <AccordionTrigger className="py-3 text-sm font-semibold hover:no-underline"><div className="flex items-center gap-2"><Type className="h-4 w-4 text-primary" />Footer</div></AccordionTrigger>
          <AccordionContent className="pb-4 space-y-3">
            <div className="space-y-1.5"><Label className="text-xs">Footer Layout</Label>
              <div className="flex gap-1">
                <Button variant={config.footerLayout === 'simple' ? 'default' : 'outline'} size="sm" className="flex-1 text-xs h-7" onClick={() => update({ footerLayout: 'simple' })}>Simple</Button>
                <Button variant={config.footerLayout === 'detailed' ? 'default' : 'outline'} size="sm" className="flex-1 text-xs h-7" onClick={() => update({ footerLayout: 'detailed' })}>Detailed</Button>
              </div>
            </div>
            <div className="space-y-1.5"><Label className="text-xs">Footer Text</Label><Input value={config.footerText} onChange={(e) => update({ footerText: e.target.value })} className="h-8 text-xs" /></div>
            <div className="flex items-center justify-between"><Label className="text-xs">Powered by Tracket</Label><Switch checked={config.showPoweredBy} onCheckedChange={(c) => update({ showPoweredBy: c })} /></div>
            <div className="flex items-center justify-between"><Label className="text-xs">Privacy Policy Link</Label><Switch checked={config.showPrivacyLink} onCheckedChange={(c) => update({ showPrivacyLink: c })} /></div>
            <div className="flex items-center justify-between"><Label className="text-xs">Terms Link</Label><Switch checked={config.showTermsLink} onCheckedChange={(c) => update({ showTermsLink: c })} /></div>
          </AccordionContent>
        </AccordionItem>

        {/* SEO */}
        <AccordionItem value="seo" className="border-0 px-4">
          <AccordionTrigger className="py-3 text-sm font-semibold hover:no-underline"><div className="flex items-center gap-2"><Globe className="h-4 w-4 text-primary" />SEO & Domain</div></AccordionTrigger>
          <AccordionContent className="pb-4 space-y-3">
            <div className="space-y-1.5"><Label className="text-xs">Page Title</Label><Input defaultValue={`Careers - ${config.companyName}`} className="h-8 text-xs" /></div>
            <div className="space-y-1.5"><Label className="text-xs">Meta Description</Label><Textarea defaultValue={config.tagline} rows={2} className="text-xs" /></div>
            <div className="space-y-1.5"><Label className="text-xs">Custom Domain</Label><Input defaultValue={`careers.${config.website}`} className="h-8 text-xs" /></div>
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
  const [jobs, setJobs] = useState<JobOpportunityDto[]>([])
  const [loading, setLoading] = useState(true)
  const [saveLoading, setSaveLoading] = useState(false)
  const [publishLoading, setPublishLoading] = useState(false)
  const [showSettings, setShowSettings] = useState(true)
  const [device, setDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop')

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setLoading(true)
    try {
      const res = await careerSiteService.getCareerSiteData()
      if (res.success) {
        // Merge with DEFAULT_CONFIG carefully: ignore empty strings or nulls from DB
        const s: any = res.data.settings || {}
        const mergedSettings: any = { ...DEFAULT_CONFIG }
        
        for (const key of Object.keys(DEFAULT_CONFIG)) {
          if (s[key] !== undefined && s[key] !== null && s[key] !== '') {
            mergedSettings[key] = s[key]
          }
        }
        
        setConfig(mergedSettings)
        setJobs(res.data.jobs || [])
      }
    } catch (error) {
      console.error('Error fetching career site data:', error)
      toast.error('Failed to load career site settings')
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    // Basic Validation
    if (!config.companyName?.trim()) {
      toast.error('Company Name is required')
      return
    }
    if (!config.email?.trim()) {
      toast.error('Email is required')
      return
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(config.email)) {
      toast.error('Please enter a valid email address')
      return
    }
    if (config.phone && config.phone.trim().length < 5) {
      toast.error('Please enter a valid phone number')
      return
    }

    setSaveLoading(true)
    try {
      const res = await careerSiteService.updateSettings(config)
      if (res.success) {
        toast.success('Settings saved successfully')
        await fetchData() // Refresh data to get the latest settingsId and values
      } else {
        toast.error(res.message || 'Failed to save settings')
      }
    } catch (error) {
      console.error('Error saving settings:', error)
      toast.error('An error occurred while saving')
    } finally {
      setSaveLoading(false)
    }
  }

  const handlePublish = async () => {
    setPublishLoading(true)
    try {
      const res = await careerSiteService.publishCareerSite()
      if (res.success) {
        toast.success('Career site published successfully!')
      } else {
        toast.error(res.message || 'Failed to publish')
      }
    } catch (error) {
      console.error('Error publishing site:', error)
      toast.error('An error occurred while publishing')
    } finally {
      setPublishLoading(false)
    }
  }

  const update = (patch: Partial<SiteConfig>) => setConfig((p) => ({ ...p, ...patch }))

  if (loading) {
    return (
      <div className="flex h-[400px] w-full flex-col items-center justify-center gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-primary opacity-20" />
        <p className="text-xs text-muted-foreground animate-pulse">Loading career site...</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Career Site</h1>
          <p className="text-xs text-muted-foreground">Customize your public-facing career page</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex rounded-md border">
            {(['desktop', 'tablet', 'mobile'] as const).map((d) => (
              <button key={d} onClick={() => setDevice(d)} className={cn('px-2.5 py-1.5 text-xs font-medium transition-colors capitalize', device === d ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted')}>{d}</button>
            ))}
          </div>
          <Button variant={showSettings ? 'default' : 'outline'} size="sm" onClick={() => setShowSettings(!showSettings)}><Settings2 className="mr-2 h-4 w-4" />Settings</Button>
          <Button variant="outline" size="sm" onClick={() => window.open('/careers', '_blank')}><ExternalLink className="mr-2 h-4 w-4" />Preview</Button>
          <Button size="sm" onClick={handlePublish} disabled={publishLoading}>
            {publishLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Globe className="mr-2 h-4 w-4" />}
            Publish
          </Button>
        </div>
      </div>

      {/* Editor: Preview + Settings */}
      <div className="flex gap-5">
        <div className="flex-1 min-w-0">
          <LivePreview config={config} device={device} jobs={jobs} />
        </div>
        {showSettings && (
          <Card className="w-[320px] shrink-0 sticky top-4 self-start">
            <div className="flex items-center justify-between px-4 py-2.5 border-b">
              <h3 className="text-sm font-semibold">Settings</h3>
              <Button variant="ghost" size="sm" className="text-xs h-7" onClick={handleSave} disabled={saveLoading}>
                {saveLoading ? <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" /> : <Settings2 className="mr-1.5 h-3.5 w-3.5" />}
                Save
              </Button>
            </div>
            <SettingsSidebar config={config} update={update} />
          </Card>
        )}
      </div>
    </div>
  )
}
